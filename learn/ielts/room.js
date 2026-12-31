/* room.js — IELTS READING / LISTENING CHƠI CẢ PHÒNG (TJ 2026-12-23: "xem TOEIC rồi làm cho IELTS").
   Host chọn đề + phạm vi + giờ, bấm Bắt đầu -> mọi máy trong phòng tự mở bài, chung giờ; mỗi người tự làm, nộp bài (hoặc hết giờ) mới chấm; bảng điểm chung + xem lại lời giải.
   Chạy trong khung thẻ của game (js/learn.js), js/swclass.js chỉ chuyển tin:
     "lr" host -> phòng, nhắc lại mỗi 2 giây (người vào trễ / tải lại trang vẫn vào đúng ván): {kind, run, ph:"play"|"end"|"close", set, parts, left (giây CÒN LẠI, không gửi giờ đồng hồ), aud, au, board}
     "la" người chơi -> host: {kind, run, pid, name, avatar, n, tot, sub, score}
   Bài làm lưu theo VÁN (run) ở máy mỗi người, không dùng chung với trang luyện một mình. Chấm tại máy (js: IeltsCore trong ielts-lr.js). Chưa ghi vào Lịch sử & Xếp hạng. */
(function () {
  "use strict";
  var KIND = new URLSearchParams(location.search).get("kind") === "listening" ? "iell" : "ielr", LIS = KIND === "iell", PW = LIS ? "Section" : "Passage";
  var CORE = window.IeltsCore, TESTS = [], CTX = { inRoom: false, isHost: false, me: null, players: [], room: "" };
  var H = null;      /* host: {run,set,parts,endAt,ph,aud,hp,P:{pid:{...,at}}} */
  var Z = null;      /* ván trên máy này: {run,ph,set,parts,tEnd,aud,ans,sub,res,cur,vq,board,seen} */
  var quit = "", CFG = null, app = document.getElementById("app"), askQuit = 0, askSub = 0, lastSend = 0;
  function $(s) { return app.querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lang() { var l = ""; try { l = window.parent.document.documentElement.lang; } catch (e) {} return /^(en|es|zh)/.test(l) ? l.slice(0, 2) : "vi"; }
  function L(vi, en, es, zh) { var l = lang(); return l === "vi" ? vi : l === "es" ? es || en : l === "zh" ? zh || en : en; }
  function toParent(m) { try { if (window.parent !== window) window.parent.postMessage(m, location.origin); } catch (e) {} }
  function send(p) { p.kind = KIND; toParent({ type: "sw-class-send", p: p }); }
  function rd(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ava(a) { return '<span class="av">' + (/^https?:/.test(a || "") ? '<img src="' + esc(a) + '" alt="">' : esc(a || "🐣")) + "</span>"; }
  function fmt(s) { s = Math.max(0, Math.ceil(s)); var m = Math.floor(s / 60); s %= 60; return m + ":" + (s < 10 ? "0" : "") + s; }
  function test(id) { return TESTS.filter(function (t) { return t.id === id; })[0]; }
  function allParts(t) { return (t && (t.passages || t.sections)) || []; }
  function parts() { var a = allParts(test(Z.set)); return Z.parts.map(function (i) { return a[i]; }).filter(Boolean); }
  function qsOf(p) { var o = []; p.questionGroups.forEach(function (g) { g.questions.forEach(function (q) { o.push(q.q); }); }); return o; }
  function total() { return parts().reduce(function (n, p) { return n + qsOf(p).length; }, 0); }
  function done() { return parts().reduce(function (n, p) { return n + qsOf(p).filter(function (q) { return Z.ans[q]; }).length; }, 0); }
  function band(sc, tot) { return tot === 40 ? CORE.getBand(sc, !LIS) : ""; }
  function sel(list, cur) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(cur) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join(""); }

  /* ---------- màn chọn đề (host) / màn chờ ---------- */
  function setup() {
    if (!TESTS.length) return;
    /* trong khung của trang game mà chưa biết mình là host hay khách (chưa có sw-ctx) -> chỉ chờ, KHÔNG vẽ màn chọn đề của host (máy người chơi từng thấy nút Bắt đầu) */
    if (window.parent !== window && !CTX.inRoom) { app.innerHTML = '<p class="sub" style="padding:20px">⏳ ' + L("Đang vào phòng…", "Joining the room…", "Entrando en la sala…", "正在进入房间…") + "</p>"; return; }
    if (CTX.inRoom && !CTX.isHost) { app.innerHTML = '<div class="scroll"><div class="w"><div class="card"><h2>🎓 IELTS ' + (LIS ? "Listening" : "Reading") + "</h2>" + L("Chờ host chọn đề và bắt đầu…", "Waiting for the host to pick a test and start…", "Esperando a que el anfitrión elija y empiece…", "等待主持人选题并开始…") + "</div></div></div>"; return; }
    if (!CFG) CFG = Object.assign({ set: TESTS[TESTS.length - 1].id, parts: null, min: 0, aud: "all", hp: true }, rd("tjwl_ielts_room_" + KIND) || {});
    if (!test(CFG.set)) CFG.set = TESTS[0].id;
    var P = allParts(test(CFG.set)); if (!CFG.parts || !CFG.parts.length) CFG.parts = P.map(function (x, i) { return i; });
    var def = CFG.parts.length * (LIS ? 8 : 20), n = CFG.parts.reduce(function (a, i) { return a + qsOf(P[i]).length; }, 0);
    app.innerHTML = '<div class="scroll"><div class="w">' +
      (CTX.inRoom ? '<div class="card"><div class="row"><div><div class="sub">' + L("Mã phòng", "Room code", "Código de sala", "房间码") + '</div><div class="code">' + esc(CTX.room) + '</div></div><span class="sp"></span><button class="b soft" data-a="users">👥 ' + L("Quản lý người chơi", "Manage players", "Gestionar jugadores", "管理玩家") + '</button><button class="b soft" data-a="copy">🔗 ' + L("Copy link mời", "Copy invite link", "Copiar enlace", "复制邀请链接") + '</button></div><div class="pl">' +
        (CTX.players || []).map(function (p) { return "<span>" + ava(p.avatar) + "<b>" + esc(p.name || "?") + "</b></span>"; }).join("") + "</div></div>" : "") +
      '<div class="card"><h2>🎓 IELTS ' + (LIS ? "Listening" : "Reading") + '</h2><div class="grid">' +
      '<label style="grid-column:1/-1">' + L("Đề", "Test", "Examen", "试题") + ' <select data-c="set">' + sel(TESTS.map(function (t, i) { return [t.id, "Test " + (i + 1) + " — " + t.title.replace(/^.*?—\s*/, "")]; }), CFG.set) + "</select></label>" +
      "<label>" + L("Thời gian (phút)", "Time (minutes)", "Tiempo (minutos)", "时间（分钟）") + ' <input type="number" min="1" max="180" data-c="min" value="' + (CFG.min || def) + '"></label>' +
      (LIS ? "<label>🔊 " + L("Tiếng đọc", "Audio", "Audio", "声音") + ' <select data-c="aud">' + sel([["all", L("Mỗi máy tự phát (đeo tai nghe)", "Each device plays its own", "Cada dispositivo reproduce el suyo", "每台设备自行播放")], ["host", L("Chỉ máy host phát (nghe qua HelloTalk / loa)", "Only the host's device plays", "Solo suena el del anfitrión", "仅主持人设备播放")], ["off", L("Không phát", "No audio", "Sin audio", "不播放")]], CFG.aud) + "</select></label>" : "") +
      '</div><div class="row" style="margin-top:10px">' + P.map(function (p, i) { return '<label class="chk"><input type="checkbox" data-p="' + i + '"' + (CFG.parts.indexOf(i) >= 0 ? " checked" : "") + "> " + PW + " " + (i + 1) + "</label>"; }).join("") + "</div>" +
      '<ul class="sub" style="margin:4px 0 8px;padding-left:20px">' + P.map(function (p, i) { return "<li>" + PW + " " + (i + 1) + ": " + esc(p.title.replace(/^Section \d+\s*—\s*/, "")) + " (" + p.qRange.join("–") + ")</li>"; }).join("") + "</ul>" +
      (CTX.inRoom ? '<label class="chk"><input type="checkbox" data-c="hp"' + (CFG.hp ? " checked" : "") + "> " + L("Host cũng chơi", "Host plays too", "El anfitrión también juega", "主持人也参加") + "</label>" : "") +
      '<div class="row" style="margin-top:12px"><button class="b big" data-a="start">▶ ' + L("Bắt đầu", "Start", "Empezar", "开始") + '</button><span class="sub">' + n + " " + L("câu · làm xong nộp bài mới chấm", "questions · marked after you submit", "preguntas · se corrige al entregar", "题 · 交卷后评分") + "</span></div></div>" +
      '<p class="sub">' + L("Đề do AI soạn theo dạng bài IELTS, không phải đề thi thật.", "AI-written practice in the IELTS format, not a real past paper.", "Práctica escrita por IA con formato IELTS, no es un examen real.", "AI 按雅思题型编写的练习，并非真题。") + "</p></div></div>";
  }
  function start() {
    var t = test(CFG.set), min = Math.max(1, Math.min(180, +CFG.min || CFG.parts.length * (LIS ? 8 : 20)));
    wr("tjwl_ielts_room_" + KIND, { set: CFG.set, aud: CFG.aud, hp: CFG.hp });
    H = { run: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), set: t.id, parts: CFG.parts.slice().sort(), endAt: Date.now() + min * 60000, ph: "play", aud: CFG.aud, hp: CFG.hp || !CTX.inRoom, P: {}, t0: Date.now() };
    quit = ""; beat(); toParent({ type: "sw-focus", on: true });
  }

  /* ---------- host: nhịp phát, gom điểm ---------- */
  var lastRoom = "";
  function hkey() { return "tjwl_ielts_host_" + KIND + ":" + (CTX.room || ""); }   /* ván đã lưu khoá theo phòng */
  function board() {
    var on = {}; (CTX.players || []).forEach(function (p) { on[p.id] = p; });
    var ids = Object.keys(on); Object.keys(H.P).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    var a = ids.filter(function (id) { return H.hp || !CTX.me || id !== CTX.me.id; }).map(function (id) { var x = H.P[id] || {}, p = on[id] || x; return { id: id, name: p.name, avatar: p.avatar, n: x.n || 0, sub: x.sub ? 1 : 0, score: H.ph === "end" && x.sub ? x.score : null }; });
    if (H.ph === "end") a.sort(function (x, y) { return (y.score == null ? -1 : y.score) - (x.score == null ? -1 : x.score); });
    return a;
  }
  function beat() {
    if (!H) return;
    var p = { t: "lr", run: H.run, ph: H.ph, set: H.set, parts: H.parts, left: Math.max(0, Math.round((H.endAt - Date.now()) / 1000)), aud: H.aud, au: AU.on ? AU.pi + 1 : 0, board: board(), hp: H.hp ? 1 : 0 };
    if (CTX.inRoom) send(p);
    try { sessionStorage.setItem(hkey(), JSON.stringify(H)); } catch (e) {}
    onRun(p); admin();
  }
  function admin() {
    if (!CTX.inRoom || !CTX.isHost) return;
    toParent({ type: "sw-admin", p: H ? { on: true, kind: KIND, phase: H.ph, left: fmt((H.endAt - Date.now()) / 1000), players: board(), tot: Z ? total() : 0 } : { on: false } });
  }
  function hostTick() {
    if (!H) return;
    if (H.ph === "play") {
      var on = (CTX.players || []).filter(function (p) { return H.hp || !CTX.me || p.id !== CTX.me.id; });
      var all = on.length && Date.now() - H.t0 > 6000 && on.every(function (p) { return H.P[p.id] && H.P[p.id].sub; });
      if (!CTX.inRoom && Z && Z.sub) all = true;
      if (all || Date.now() > H.endAt + 4000) H.ph = "end";   /* +4 giây: chờ bài tự nộp lúc hết giờ bay về */
    }
    beat();
  }
  function endNow() { if (H && H.ph === "play") { H.endAt = Date.now(); beat(); } }   /* mọi máy thấy còn 0 giây -> tự nộp -> 4 giây sau có bảng điểm */
  function closeRun() {
    if (!H) return; H.ph = "close"; beat(); var bye = { t: "lr", run: H.run, ph: "close" }; if (CTX.inRoom) [1500, 5000].forEach(function (ms) { setTimeout(function () { send(Object.assign({}, bye)); }, ms); });   /* máy vừa mở khoá lỡ tin đầu */
    H = null; try { sessionStorage.removeItem(hkey()); } catch (e) {} admin();
  }

  /* ---------- nhận trạng thái ván ---------- */
  function onRun(p) {
    if (p.run === quit && p.ph !== "close") return;
    if (p.ph === "close") { if (Z && Z.run === p.run) { AU.stop(); Z = null; toParent({ type: "sw-focus", on: false }); if (CTX.inRoom && !CTX.isHost) toParent({ type: "sw-leave" }); setup(); } return; }
    if (!TESTS.length || !test(p.set)) return;
    var fresh = !Z || Z.run !== p.run;
    if (fresh) {
      AU.stop(); var sv = rd("tjwl_ielts_run_" + KIND); if (!sv || sv.run !== p.run) sv = { run: p.run, ans: {}, sub: 0 };
      Z = { run: p.run, ph: p.ph, set: p.set, parts: p.parts, tEnd: 0, ans: sv.ans || {}, sub: 0, res: null, cur: 0, vq: false, board: p.board || [] };
      Z.play = !(CTX.isHost && !p.hp); Z.tEnd = Date.now() + p.left * 1000;
      if (sv.sub) grade();
      if (p.ph === "end") { Z.view = "board"; if (!Z.sub) Z.play = false; }   /* vào phòng khi ván đã xong: chỉ xem bảng điểm */
      askSub = askQuit = 0; toParent({ type: "sw-focus", on: p.ph === "play" });
    }
    var tE = Date.now() + p.left * 1000; if (Math.abs(tE - Z.tEnd) > 1500) Z.tEnd = tE;
    Z.board = p.board || []; Z.aud = p.aud; Z.au = p.au; Z.seen = Date.now();
    if (p.ph === "end" && Z.ph !== "end") { Z.ph = "end"; if (!Z.sub && Z.play) submit(true); AU.stop(); toParent({ type: "sw-focus", on: false }); Z.view = "board"; paint(); return; }
    if (fresh) paint(); else paintLive();
  }
  function save() { wr("tjwl_ielts_run_" + KIND, { run: Z.run, ans: Z.ans, sub: Z.sub }); }
  function report(now) {
    if (!Z || !Z.play || !CTX.me && CTX.inRoom) return; if (!now && Date.now() - lastSend < 1200) return; lastSend = Date.now();
    var m = CTX.me || { id: "me", name: "Bạn", avatar: "🐣" }, p = { t: "la", run: Z.run, pid: m.id, name: m.name, avatar: m.avatar, n: done(), tot: total(), sub: Z.sub ? 1 : 0, score: Z.res ? Z.res.score : null };
    if (H) onAns(p); else send(p);
  }
  function onAns(p) { if (H && H.ph === "play" && p.run === H.run && p.pid) { H.P[p.pid] = { name: p.name, avatar: p.avatar, n: p.n, sub: p.sub, score: p.score }; } }
  function grade() { Z.res = CORE.gradeParts(parts(), Z.ans); Z.sub = 1; }
  function submit(quiet) { if (!Z || Z.sub) return; grade(); save(); AU.stop(); report(true); if (!quiet) { Z.view = "rev"; paint(); } }

  /* ---------- vẽ ---------- */
  function stem(q) { return esc(q.stem || "").replace(/\{\{gap\}\}/g, "<i></i>") ; }
  function resBox(q, ok, right) {
    var ev = q.evidence || {};
    return '<div class="r' + (ok ? " ok" : "") + '"><b>' + (ok ? "✓ " + L("Đúng", "Correct", "Correcto", "正确") : "✗ " + L("Sai", "Wrong", "Incorrecto", "错误")) + "</b> · " + L("đáp án", "answer", "respuesta", "答案") + ": <b>" + esc(right) + "</b>" +
      (ev.quote ? "<br>" + (ev.ref ? '<button class="b soft" style="min-height:36px;padding:3px 10px;margin:6px 0" data-ev="' + esc(ev.ref) + '">🔍 ' + (LIS ? L("Xem trong lời thoại", "See transcript", "Ver transcripción", "查看原文") : L("Đoạn ", "Paragraph ", "Párrafo ", "段落 ") + esc(ev.ref)) + "</button><br>" : "") + "<q>" + esc(ev.quote) + "</q>" : "") +
      (lang() === "vi" && q.explanationVi ? "<br>" + esc(q.explanationVi) : "") + "</div>";
  }
  function groupHTML(g) {
    var rev = !!Z.sub, dis = rev || !Z.play ? " disabled" : "", h = '<div class="g"><div class="in">' + esc(g.instructionEn) + "</div>" + (lang() === "vi" ? '<div class="sub">' + esc(g.instructionVi) + "</div>" : "") + (g.wordLimitLabel ? '<span class="lim">' + esc(g.wordLimitLabel) + "</span>" : "") + (g.contextTitle ? "<div><b>" + esc(g.contextTitle) + "</b></div>" : "") + (g.svgMarkup ? '<div class="svg">' + g.svgMarkup + "</div>" : "");
    var multi = g.type === "mcq_multi", so = g.sharedOptions;
    if (multi) {
      var pk = g.questions.map(function (q) { return Z.ans[q.q]; }).filter(Boolean), cs = g.correctSet || g.questions.map(function (q) { return q.answer; });
      h += g.questions.map(function (q) { return '<span id="q' + q.q + '" class="no">' + q.q + "</span>"; }).join("") + so.map(function (o) { var on = pk.indexOf(o.key) >= 0, c = rev ? (cs.indexOf(o.key) >= 0 ? " ok" : on ? " no2" : "") : on ? " on" : ""; return '<button type="button" class="o' + c + '" aria-pressed="' + on + '" data-m="' + esc(g.groupId) + '" data-k="' + esc(o.key) + '"' + dis + "><b>" + esc(o.key) + "</b><span>" + esc(o.text) + "</span></button>"; }).join("") +
        (rev ? g.questions.map(function (q) { var r = Z.res.results[q.q]; return resBox(q, r.isCorrect, cs.join(", ")); }).join("") : "");
      return h + "</div>";
    }
    var letters = so && so.every(function (o) { return /^(Location|Paragraph) /.test(o.text); });
    if (so && !letters) h += '<div class="box">' + so.map(function (o) { return "<div><b>" + esc(o.key) + "</b> · " + esc(o.text) + "</div>"; }).join("") + "</div>";
    g.questions.forEach(function (q) {
      var v = Z.ans[q.q] || "", r = rev ? Z.res.results[q.q] : null;
      h += '<div class="q" id="q' + q.q + '"><div class="st"><span class="no">' + q.q + "</span>" + (q.targetParagraph ? "<b>Paragraph " + esc(q.targetParagraph) + "</b> " : "") + stem(q) + "</div>";
      if (q.options) h += q.options.map(function (o) { var c = rev ? (CORE.norm(o.key) === CORE.norm(q.answer) ? " ok" : v === o.key ? " no2" : "") : v === o.key ? " on" : ""; return '<button type="button" class="o' + c + '" aria-pressed="' + (v === o.key) + '" data-q="' + q.q + '" data-k="' + esc(o.key) + '"' + dis + ">" + (o.key === o.text ? "" : "<b>" + esc(o.key) + "</b>") + "<span>" + esc(o.text) + "</span></button>"; }).join("");
      else if (so) h += '<select data-s="' + q.q + '" aria-label="' + q.q + '"' + dis + '><option value="">— ' + L("Chọn cho câu ", "Choose for question ", "Elige para la ", "选择第 ") + q.q + (lang() === "zh" ? " 题" : "") + " —</option>" + sel(so.map(function (o) { return [o.key, letters ? o.key : o.key + " · " + o.text]; }), v) + "</select>";
      else h += '<input type="text" data-t="' + q.q + '" aria-label="' + q.q + '" value="' + esc(v) + '" placeholder="' + esc(g.wordLimitLabel || "") + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"' + dis + ">";
      if (r) h += resBox(q, r.isCorrect, q.answer);
      h += "</div>";
    });
    return h + "</div>";
  }
  function leftHTML(p) {
    if (LIS) return "<h1>" + esc(p.title) + "</h1>" + p.turns.map(function (t) { var s = p.speakers.filter(function (x) { return x.speakerId === t.speakerId; })[0]; return '<div class="turn" id="ev-' + esc(t.turnId) + '"><b>' + esc(s ? s.label : "") + "</b><div>" + esc(t.text) + "</div></div>"; }).join("");
    return "<h1>" + esc(p.title) + "</h1>" + (p.subtitle ? '<p class="sub" style="margin:0 0 12px">' + esc(p.subtitle) + "</p>" : "") + p.paragraphs.map(function (x) { var id = x.id || x.label; return '<div class="para" id="ev-' + esc(id) + '"><b>' + esc(id) + "</b><p>" + esc(x.text) + "</p></div>"; }).join("") +
      (p.glossary && p.glossary.length ? '<div class="box">' + p.glossary.map(function (g) { return "<div><b>" + esc(g.term) + "</b>: " + esc(g.def || g.definition) + "</div>"; }).join("") + "</div>" : "");
  }
  function rows() {
    var me = CTX.me ? CTX.me.id : "me", tot = total(), b = Z.board.length ? Z.board : [{ id: me, name: L("Bạn", "You", "Tú", "你"), avatar: "🐣", score: Z.res ? Z.res.score : null, sub: Z.sub }];
    return '<ol class="bd">' + b.map(function (r, i) { var bn = r.score != null ? band(r.score, tot) : ""; return '<li class="' + (r.id === me ? "me" : "") + '"><b>' + (["🥇", "🥈", "🥉"][i] || i + 1) + "</b>" + ava(r.avatar) + '<span class="n">' + esc(r.name || "?") + '</span><span class="s">' + (r.score == null ? L("chưa nộp", "not submitted", "sin entregar", "未交卷") : r.score + "/" + tot + (bn ? " · Band ~" + bn : "")) + "</span></li>"; }).join("") + "</ol>";
  }
  function paint() {
    if (!Z) return setup();
    if (Z.view === "board" || (!Z.play && Z.view !== "rev")) return paintBoard();
    var P = parts(), p = P[Z.cur] || P[0], one = LIS && !Z.sub, rev = !!Z.sub;
    var pos = Z._pos || {}, key = Z.cur + (rev ? "r" : "");
    app.innerHTML = '<div class="top' + (CTX.isHost && CTX.inRoom ? " hst" : "") + '"><button class="x" data-a="quit" aria-label="' + L("Thoát", "Leave", "Salir", "退出") + '">✕</button><span class="tm" role="timer"></span><span class="sub cnt"></span><span class="sp"></span>' +
      (rev ? '<button class="b soft" data-a="board" aria-label="' + L("Bảng điểm", "Scores", "Puntuación", "成绩榜") + '">🏆 <span class="pw">' + L("Bảng điểm", "Scores", "Puntuación", "成绩榜") + "</span></button>" : '<button class="b" data-a="submit">' + (askSub ? L("Nộp luôn? Bấm lần nữa", "Submit now? Tap again", "¿Entregar? Pulsa otra vez", "确定交卷？再点一次") : L("Nộp bài", "Submit", "Entregar", "交卷")) + "</button>") +
      (CTX.isHost && H && H.ph === "play" ? '<button class="b soft" data-a="end">■ ' + L("Kết thúc cả phòng", "End for everyone", "Terminar para todos", "结束全场") + "</button>" : "") + "</div>" +
      '<div class="tabs">' + P.map(function (x, i) { return '<button data-part="' + i + '" class="' + (i === Z.cur ? "on" : "") + '"><span class="' + (one ? "" : "pw") + '">' + PW + " </span>" + (Z.parts[i] + 1) + "</button>"; }).join("") +
      (one ? "" : '<button class="sw' + (Z.vq ? "" : " on") + '" data-a="vl">' + '<span class="pw">' + (LIS ? "📜 " : "📖 ") + "</span>" + (LIS ? L("Lời thoại", "Transcript", "Transcripción", "原文") : L("Bài đọc", "Text", "Texto", "文章")) + '</button><button class="sw' + (Z.vq ? " on" : "") + '" data-a="vq"><span class="pw">✍️ </span>' + L("Câu hỏi", "Questions", "Preguntas", "题目") + "</button>") + "</div>" +
      '<div class="live"></div>' + (LIS && !rev ? '<div class="aud"></div>' : "") +
      '<div class="panes' + (one ? " one" : "") + (Z.vq ? " vq" : "") + '"><div class="L">' + (one ? "" : leftHTML(p)) + '</div><div class="R">' + (one ? "<h1>" + esc(p.title) + "</h1>" : "") + p.questionGroups.map(groupHTML).join("") + (Z.cur < P.length - 1 ? '<button class="b soft" data-part="' + (Z.cur + 1) + '">' + PW + " " + (Z.parts[Z.cur + 1] + 1) + " →</button>" : "") + "</div></div>" +
      '<div class="dots"></div>';
    var l = $(".L"), r = $(".R"); if (pos[key]) { l.scrollTop = pos[key][0]; r.scrollTop = pos[key][1]; }
    paintLive(); paintDots(); paintAud(); tick();
  }
  function paintDots() {
    var d = $(".dots"); if (!d) return;
    d.innerHTML = parts().map(function (p, i) { return qsOf(p).map(function (q) { var c = Z.sub ? (Z.res.results[q].isCorrect ? "ok" : "no2") : Z.ans[q] ? "a" : ""; return '<button data-go="' + q + '" data-pi="' + i + '" class="' + c + '">' + q + "</button>"; }).join(""); }).join("");
    var c = $(".cnt"); if (c) c.textContent = Z.sub ? Z.res.score + "/" + total() + (band(Z.res.score, total()) ? " · Band ~" + band(Z.res.score, total()) : "") : done() + "/" + total();
  }
  function paintLive() {
    var e = $(".live"); if (e) { var tot = total(), me = CTX.me && CTX.me.id, h = CTX.inRoom ? Z.board.map(function (r) { return '<span class="p' + (r.id === me ? " me" : "") + (r.sub ? " done" : "") + '">' + ava(r.avatar) + "<em>" + esc(r.name || "?") + "</em><b>" + (r.sub ? "✓" : r.n + "/" + tot) + "</b></span>"; }).join("") : ""; if (e._h !== h) { e._h = h; var x = e.scrollLeft; e.innerHTML = h; e.scrollLeft = x; } }
    else if ($("[data-bd]")) { var b = $("[data-bd]"), h2 = Z.ph === "end" ? rows() : prog(); if (b._h !== h2) { b._h = h2; b.innerHTML = h2; } }
    paintAud();
  }
  function prog() { var tot = total(); return '<ol class="bd">' + Z.board.map(function (r) { return "<li>" + ava(r.avatar) + '<span class="n">' + esc(r.name || "?") + '</span><span class="s">' + (r.sub ? "✓ " + L("đã nộp", "submitted", "entregado", "已交卷") : r.n + "/" + tot) + "</span></li>"; }).join("") + "</ol>"; }
  function paintBoard() {
    var end = Z.ph === "end", tot = total();
    app.innerHTML = '<div class="top' + (CTX.isHost && CTX.inRoom ? " hst" : "") + '"><button class="x" data-a="quit" aria-label="✕">✕</button><span class="tm" role="timer"></span><b>' + (end ? "🏆 " + L("Kết quả", "Results", "Resultados", "结果") : L("Cả phòng đang làm bài", "Everyone is working", "Todos trabajan", "全房间正在作答")) + "</b></div>" + (LIS && !end ? '<div class="aud"></div>' : "") + '<div class="scroll"><div class="w">' +
      (Z.res && Z.play ? '<div class="card"><div class="sub">' + L("Điểm của bạn", "Your score", "Tu puntuación", "你的成绩") + '</div><div class="big2">' + Z.res.score + "/" + tot + "</div>" + (band(Z.res.score, tot) ? "<b>Band ~" + band(Z.res.score, tot) + '</b> <span class="sub">' + L("(ước tính)", "(estimate)", "(estimado)", "（估算）") + "</span>" : "") + '<div class="row" style="margin-top:10px"><button class="b" data-a="rev">📖 ' + L("Xem lại bài + lời giải", "Review answers", "Revisar respuestas", "查看解析") + "</button></div></div>" : "") +
      '<div class="card" data-bd>' + (end ? rows() : prog()) + "</div>" + (!end && Z.play ? '<p class="sub wait">' + L("Chờ mọi người nộp bài hoặc hết giờ để xem điểm cả phòng.", "Scores appear when everyone submits or time runs out.", "La clasificación sale cuando todos entreguen o acabe el tiempo.", "所有人交卷或时间结束后显示全房间成绩。") + "</p>" : "") +
      (H ? '<div class="row">' + (end ? '<button class="b big" data-a="close">' + (CTX.inRoom ? L("Xong, về chọn đề", "Done, pick another test", "Listo, elegir otro", "完成，返回选题") : L("Làm đề khác", "Another test", "Otro examen", "换一套题")) + "</button>" : '<button class="b bad" data-a="end">■ ' + L("Kết thúc cả phòng", "End for everyone", "Terminar para todos", "结束全场") + "</button>") + "</div>" : "") + "</div></div>";
    paintAud(); tick();
  }
  function tick() {
    if (!Z) return;
    if (!H && CTX.inRoom && Z.ph === "play" && Date.now() - Z.seen > 15000) { var wt = $(".wait"); if (wt) wt.textContent = "⚠ " + L("Mất kết nối với host. Điểm của bạn vẫn được tính trên máy này; bấm ✕ để về phòng.", "Lost connection to the host. Your own score is kept on this device; tap ✕ to go back to the room.", "Sin conexión con el anfitrión. Tu puntuación sigue en este dispositivo; pulsa ✕ para volver.", "与主持人的连接已断开。你的成绩保留在本机，点 ✕ 返回房间。"); } var left = (Z.tEnd - Date.now()) / 1000, e = $(".tm");
    if (e) { e.textContent = Z.ph === "end" ? "" : fmt(left); e.classList.toggle("low", left < 60); }
    if (Z.ph === "play" && left <= 0 && Z.play && !Z.sub) { submit(true); Z.view = "board"; paint(); }
    if (askSub && Date.now() > askSub) { askSub = 0; paintSub(); } if (askQuit && Date.now() > askQuit) { askQuit = 0; var x = $(".x"); if (x) x.textContent = "✕"; }
  }
  function paintSub() { var b = $('[data-a="submit"]'); if (b) b.textContent = askSub ? L("Nộp luôn? Bấm lần nữa", "Submit now? Tap again", "¿Entregar? Pulsa otra vez", "确定交卷？再点一次") : L("Nộp bài", "Submit", "Entregar", "交卷"); }
  function keep() { var l = $(".L"), r = $(".R"); if (Z && r) { Z._pos = Z._pos || {}; Z._pos[Z.cur + (Z.sub ? "r" : "")] = [l.scrollTop, r.scrollTop]; } }

  /* ---------- 🔊 giọng máy đọc kịch bản nghe ---------- */
  var AU = { on: false, pi: 0, ti: 0, tok: 0, rate: 1, at: {},
    ok: function () { return !!window.speechSynthesis; },
    voice: function (sp) {
      var vs = speechSynthesis.getVoices(), pref = (sp.accentPref || []).concat(["en-GB", "en-US"]), f = sp.gender === "female";
      for (var i = 0; i < pref.length; i++) { var m = vs.filter(function (v) { return v.lang.replace("_", "-").toLowerCase() === pref[i].toLowerCase(); }); if (m.length) return m.filter(function (v) { return f ? /female|zira|hazel|susan|samantha|karen|libby|sonia|aria|jenny|natasha|kate|serena|moira/i.test(v.name) : /\bmale|david|mark|george|daniel|ryan|guy|william|oliver|alex|james/i.test(v.name); })[0] || m[0]; }
      return vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
    },
    play: function (pi) { if (!AU.ok()) return; AU.stop(); AU.pi = pi; AU.ti = AU.at[pi] || 0; AU.si = 0; AU.on = true; AU.tok++; AU.say(AU.tok); paintAud(); },
    say: function (tok) {
      if (!Z || tok !== AU.tok || !AU.on) return; var p = parts()[AU.pi], t = p && p.turns[AU.ti]; AU.at[AU.pi] = AU.ti;
      if (!t) { AU.at[AU.pi] = 0; AU.on = false; paintAud(); return; }
      var sp = p.speakers.filter(function (s) { return s.speakerId === t.speakerId; })[0] || {}, bits = AU.cut(t.text), u = new SpeechSynthesisUtterance(bits[AU.si]), v = AU.voice(sp), gone = false;
      if (v) u.voice = v; u.lang = v ? v.lang : "en-GB"; u.rate = AU.rate * (sp.rateMultiplier || 1); u.pitch = sp.pitch || 1; AU.u = u;   /* giữ tham chiếu: Chrome dọn mất utterance thì onend không tới */
      function next() { if (gone || tok !== AU.tok) return; gone = true; clearTimeout(AU.wd); if (AU.si < bits.length - 1) { AU.si++; setTimeout(function () { AU.say(tok); }, 120); return; } AU.si = 0; AU.ti++; setTimeout(function () { AU.say(tok); }, Math.min(3000, t.pauseAfterMs || 400)); }
      u.onend = next; u.onerror = function (e) { if (tok !== AU.tok) return; if (e.error === "not-allowed") { AU.stop(); paintAud(); } else next(); };
      clearTimeout(AU.wd); AU.wd = setTimeout(function () { if (tok === AU.tok && !gone) { speechSynthesis.cancel(); next(); } }, 8000 + bits[AU.si].length * 160 / u.rate);   /* Chrome đôi khi không báo onend: quá lâu thì sang câu kế */
      speechSynthesis.speak(u); paintAud();
    },
    /* Chrome hay đứng tiếng ở câu dài >~15 giây: cắt lượt nói thành từng câu, câu quá dài cắt tiếp ở dấu phẩy */
    cut: function (x) { var o = []; (x.match(/[^.!?]+[.!?]+["'’”)]*\s*|[^.!?]+$/g) || [x]).forEach(function (a) { var l = o.length - 1; if (l >= 0 && (/\b(Mr|Mrs|Ms|Dr|St|vs|e\.g|i\.e)\.\s*$/.test(o[l]) || /\d\.$/.test(o[l]) && /^\d/.test(a))) o[l] += a; else o.push(a); });
      return [].concat.apply([], o.map(function (a) { if (a.length < 200) return [a]; var r = [""]; a.replace(/([,;:])\s/g, "$1\u0001").split("\u0001").forEach(function (b) { if (r[r.length - 1].length + b.length > 180 && r[r.length - 1]) r.push(b); else r[r.length - 1] += (r[r.length - 1] ? " " : "") + b; }); return r; })).filter(function (a) { return /\w/.test(a); }); },
    stop: function () { clearTimeout(AU.wd); var was = AU.on; AU.on = false; AU.tok++; if (was && AU.ok()) speechSynthesis.cancel(); }   /* chỉ huỷ khi CHÍNH mình đang đọc */
  };
  function paintAud() {
    var e = $(".aud"); if (!e || !Z) return; var mine = Z.aud === "all" ? Z.play : Z.aud === "host" && CTX.isHost, h, pi = Z.cur, pt = parts()[pi];
    if (Z.aud === "off") h = '<span class="sub">🔇 ' + L("Host không bật tiếng đọc cho ván này.", "Audio is off for this round.", "Audio desactivado en esta partida.", "本局不播放声音。") + "</span>";
    else if (!mine) h = "<span>📢 " + (Z.au ? L("Host đang phát ", "Host is playing ", "El anfitrión reproduce ", "主持人正在播放 ") + PW + " " + (Z.parts[Z.au - 1] + 1) : L("Host sẽ phát tiếng, nghe qua HelloTalk hoặc loa.", "The host will play the audio.", "El anfitrión pondrá el audio.", "由主持人播放声音。")) + "</span>";
    else if (!AU.ok()) h = "<span>⚠ " + L("Trình duyệt này không có giọng đọc. Thử Chrome hoặc Safari.", "This browser has no speech voice. Try Chrome or Safari.", "Este navegador no tiene voz. Prueba Chrome o Safari.", "此浏览器不支持朗读，请用 Chrome 或 Safari。") + "</span>";
    else {
      var on = AU.on && AU.pi === pi, n = pt.turns.length, i = on ? AU.ti : AU.at[pi] || 0;
      h = (Z.play ? "" : '<select data-a="apart" aria-label="' + PW + '">' + sel(Z.parts.map(function (x, k) { return [k, PW + " " + (x + 1)]; }), pi) + "</select>") + '<button class="b" data-a="' + (on ? "apause" : "aplay") + '">' + (on ? "⏸ " + L("Tạm dừng", "Pause", "Pausa", "暂停") : "🔊 " + (i ? L("Nghe tiếp ", "Resume ", "Seguir ", "继续 ") : L("Nghe ", "Play ", "Escuchar ", "播放 ")) + PW + " " + (Z.parts[pi] + 1)) + "</button>" + (i && !on ? '<button class="b soft" data-a="are">↺ ' + L("Từ đầu", "Restart", "Desde el inicio", "从头") + "</button>" : "") +
        '<select data-a="rate" aria-label="' + L("Tốc độ", "Speed", "Velocidad", "速度") + '">' + sel([[0.8, "0.8x"], [0.9, "0.9x"], [1, "1x"], [1.1, "1.1x"]], AU.rate) + '</select><span class="sub">' + (i ? i + 1 : 0) + "/" + n + "</span>";
    }
    if (e._h !== h) { e._h = h; e.innerHTML = h; }
  }

  /* ---------- thao tác ---------- */
  function set(q, v) { if (!Z || Z.sub || !Z.play) return; if (v) Z.ans[q] = v; else delete Z.ans[q]; save(); paintDots(); report(false); dirty = true; }
  var dirty = false;
  app.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || b.disabled) return; var d = b.dataset;
    if (d.q) { set(+d.q, d.k); app.querySelectorAll('[data-q="' + d.q + '"]').forEach(function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); return; }
    if (d.m) {
      var g; parts().forEach(function (p) { p.questionGroups.forEach(function (x) { if (x.groupId === d.m) g = x; }); });
      var qs = g.questions.map(function (q) { return q.q; }), s = qs.map(function (q) { return Z.ans[q]; }).filter(Boolean), at = s.indexOf(d.k);
      if (at >= 0) s.splice(at, 1); else { s.push(d.k); if (s.length > qs.length) s.shift(); }
      qs.forEach(function (q, i) { set(q, s[i] || ""); }); app.querySelectorAll('[data-m="' + d.m + '"]').forEach(function (x) { var on = s.indexOf(x.dataset.k) >= 0; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); return;
    }
    if (d.part) { keep(); Z.cur = +d.part; paint(); return; }
    if (d.go) { keep(); Z.cur = +d.pi; Z.vq = true; paint(); var t = document.getElementById("q" + d.go); if (t) t.scrollIntoView({ block: "center" }); return; }
    if (d.ev) { Z.vq = false; keep(); $(".panes").classList.remove("vq"); app.querySelectorAll(".sw").forEach(function (x, i) { x.classList.toggle("on", i === 0); }); var v = document.getElementById("ev-" + d.ev); if (v) { v.scrollIntoView({ block: "center" }); v.classList.add("hl"); setTimeout(function () { v.classList.remove("hl"); }, 3000); } return; }
    switch (d.a) {
      case "users": case "copy": toParent({ type: "sw-do", a: d.a }); break;
      case "start": if (CFG.parts.length) start(); break;
      case "submit": if (askSub) { askSub = 0; submit(false); } else { askSub = Date.now() + 4000; paintSub(); } break;
      case "end": endNow(); break; case "close": closeRun(); break;
      case "board": keep(); Z.view = "board"; paint(); break; case "rev": Z.view = "rev"; paint(); break;
      case "vl": case "vq": Z.vq = d.a === "vq"; $(".panes").classList.toggle("vq", Z.vq); app.querySelectorAll(".sw").forEach(function (x) { x.classList.toggle("on", x === b); }); break;
      case "aplay": AU.play(Z.cur); break; case "are": AU.at[Z.cur] = 0; AU.play(Z.cur); break; case "apause": AU.stop(); paintAud(); break;
      case "quit":
        if (H && Z.ph === "end") { closeRun(); break; }
        if (Z.ph === "play" && !askQuit) { askQuit = Date.now() + 4000; b.textContent = "✕?"; b.title = L("Bấm lần nữa để thoát", "Tap again to leave", "Pulsa otra vez para salir", "再点一次退出"); break; }
        if (H) { closeRun(); break; }
        quit = Z.run; AU.stop(); Z = null; toParent({ type: "sw-focus", on: false }); if (CTX.inRoom) toParent({ type: "sw-leave" }); setup(); break;
    }
  });
  app.addEventListener("input", function (e) { if (e.target.dataset.t) set(+e.target.dataset.t, e.target.value.trim()); });
  app.addEventListener("change", function (e) {
    var t = e.target, c = t.dataset.c;
    if (t.dataset.s) return set(+t.dataset.s, t.value);
    if (t.dataset.a === "apart") { Z.cur = +t.value; paintAud(); return; }   /* host không chơi: chọn Section để phát */
    if (t.dataset.a === "rate") { AU.rate = +t.value; if (AU.on) { AU.at[AU.pi] = AU.ti; AU.play(AU.pi); } return; }
    if (t.dataset.p) { var i = +t.dataset.p, at = CFG.parts.indexOf(i); if (t.checked) { if (at < 0) CFG.parts.push(i); } else if (CFG.parts.length > 1) CFG.parts.splice(at, 1); CFG.parts.sort(); CFG.min = 0; return setup(); }
    if (c === "set") { CFG.set = t.value; CFG.parts = null; CFG.min = 0; setup(); } else if (c === "min") CFG.min = Math.max(1, Math.min(180, +t.value || 0)); else if (c === "aud") CFG.aud = t.value; else if (c === "hp") CFG.hp = t.checked;
  });

  /* ---------- nối với game ---------- */
  window.addEventListener("message", function (e) {
    var d = e.data; if (e.origin !== location.origin || !d) return;
    if (d.type === "sw-ctx") {
      if (d.room) { if (lastRoom && d.room !== lastRoom) { location.reload(); return; } lastRoom = d.room; }   /* đổi phòng mà khung còn sống -> nạp lại, không mang ván phòng cũ sang */
      var sig = JSON.stringify([d.inRoom, d.isHost, d.room, (d.players || []).map(function (p) { return p.id + p.name; }), lang()]), ch = sig !== CTX.sig; CTX = { inRoom: d.inRoom, isHost: d.isHost, me: d.me, players: d.players || [], room: d.room, sig: sig };
      if (H && CTX.inRoom && !CTX.isHost) H = null;   /* đã nhường host */
      if (!H && CTX.isHost && CTX.inRoom) { var s = null; try { s = JSON.parse(sessionStorage.getItem(hkey()) || "null"); } catch (x) {} if (s && s.ph !== "close" && s.endAt > Date.now() - 600000) { H = s; H.t0 = Date.now(); beat(); } }   /* host tải lại trang giữa ván: chạy tiếp */
      if (ch && !Z) { var f = document.activeElement; if (!f || !/INPUT|SELECT/.test(f.tagName)) setup(); else CTX.sig = ""; }
    }
    else if (d.type === "sw-lr" && d.p) { if (d.p.t === "lr") { if (!CTX.isHost) onRun(d.p); } else if (d.p.t === "la") onAns(d.p); }
    else if (d.type === "sw-cmd" && d.cmd === "end") { if (H && H.ph === "end") closeRun(); else endNow(); }
    else if (d.type === "sw-lr-close") { if (H) closeRun(); }
  });
  function hello() { if (window.parent !== window) toParent({ type: "sw-hello", kind: KIND }); }
  var s = document.createElement("script"); s.src = "data/" + (LIS ? "listening" : "reading") + ".js?v=4";
  s.onload = function () { TESTS = (LIS ? window.IELTS_LISTENING : window.IELTS_READING) || []; if (window.parent === window) CTX.isHost = true; setup(); hello(); };
  s.onerror = function () { app.innerHTML = '<div class="w">⚠ ' + L("Không tải được đề, kiểm tra mạng rồi tải lại trang.", "Could not load the tests. Check the network and reload.", "No se pudo cargar. Recarga la página.", "无法加载试题，请刷新页面。") + "</div>"; };
  document.head.appendChild(s); if (AU.ok()) speechSynthesis.getVoices();
  setInterval(hello, 3000); setInterval(hostTick, 2000); setInterval(tick, 500);
  setInterval(function () { if (Z && Z.ph === "play" && (dirty || Date.now() - lastSend > 5000)) { dirty = false; report(true); } }, 1500);
  window.addEventListener("pagehide", function () { AU.stop(); });
})();
