/* plaza.js — 🏠 SẢNH (TJ 2026-12-07): "phòng mẹ" — TJ đưa 1 link, ai vào cũng thấy các phòng đang chơi gì / có ai,
   tự ＋ Tạo phòng, ⚡ Vào nhanh, ⚔ Thách đấu 1-1, chat chữ chung, 🐞 Báo lỗi.
   · Sảnh = 1 dòng game_rooms có rules.plaza = true (TJ tạo trong 🛠 Quản lý phòng). Quy định (game được chơi, Hub/Notebook/Page)
     của sảnh được CHÉP sang mọi phòng con -> "game chơi gì TJ quy định chung cho link đó". Tạm thời chỉ game Từ vựng.
   · Phòng con = dòng game_rooms mới, host_id trống, rules = quy định sảnh + { parent: <mã sảnh>, owner: <id người chơi tạo>, kind: "room" | "duel" }.
     Chủ phòng là NGƯỜI CHƠI tạo phòng (game.js isRoomCtrl), không cần hồ sơ WordLoop.
   · Danh sách phòng lấy theo PRESENCE (realtime), KHÔNG ghi DB: host của mỗi phòng con vào kênh "plaza:<mã sảnh>" với key "r:<mã phòng>"
     và báo tình trạng (đang chờ / đang chơi, ai trong phòng). Host đóng tab / đóng phòng -> phòng tự biến mất khỏi sảnh.
   · Chat sảnh: chỉ trong bộ nhớ (30 tin), không lưu Supabase — cùng lý do chat phòng (RLS mở).
   · 🐞 Báo lỗi: ghi vào bảng game_issues (tools/game_issues.sql); chưa có bảng -> copy nội dung để gửi TJ qua Zalo.
   game.js gọi: Plaza.open(row) khi mã phòng là sảnh · Plaza.roomTick() mỗi lần host phòng con gửi trạng thái · Plaza.report() (nút 🐞 trong phòng). */
(function () {
  "use strict";
  var A = function () { return window.GameAPI; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var L = {
    vi: { title: "🏠 Sảnh", online: "người đang online", none: "Chưa có phòng nào — bấm ＋ Tạo phòng để mở phòng đầu tiên.", create: "＋ Tạo phòng", quick: "⚡ Vào nhanh", duel: "⚔ Thách đấu",
      wait: "ĐANG CHỜ", play: "ĐANG CHƠI", join: "Vào →", watch: "👀 Xem", accept: "⚔ Nhận →", roomOf: "Phòng của ", duelOf: " thách đấu", duelWait: "chờ đối thủ", duelOn: "đang đấu",
      vocab: "🎮 Từ vựng", nopick: "chưa chọn bài", chat: "Nhắn cả sảnh…", send: "Gửi", bug: "🐞 Báo lỗi", rules: "Học: ", creating: "Đang tạo phòng…", err: "Không tạo được phòng: ",
      bugH: "🐞 Báo lỗi cho TJ", bugP: "Mô tả ngắn: lỗi gì, lúc nào (vd: bật mic mà người khác không nghe)…", bugSend: "Gửi", bugCancel: "Huỷ", bugOk: "✓ Đã gửi, cảm ơn bạn!", bugCopy: "Chưa gửi lên được — đã copy nội dung, bạn dán gửi TJ qua Zalo nhé.",
      players: "người", full: "đủ người", wait2: "Chờ 2 giây rồi gửi tiếp…" },
    en: { title: "🏠 Plaza", online: "online", none: "No rooms yet — tap ＋ New room to open the first one.", create: "＋ New room", quick: "⚡ Quick join", duel: "⚔ Challenge",
      wait: "WAITING", play: "PLAYING", join: "Join →", watch: "👀 Watch", accept: "⚔ Accept →", roomOf: "Room of ", duelOf: " challenges", duelWait: "waiting for an opponent", duelOn: "in a duel",
      vocab: "🎮 Vocabulary", nopick: "no lesson picked yet", chat: "Message the plaza…", send: "Send", bug: "🐞 Report a problem", rules: "Learning: ", creating: "Creating room…", err: "Could not create the room: ",
      bugH: "🐞 Report a problem to TJ", bugP: "Short description: what went wrong, when (e.g. mic on but others can't hear me)…", bugSend: "Send", bugCancel: "Cancel", bugOk: "✓ Sent, thank you!", bugCopy: "Could not send — the report was copied, please paste it to TJ.",
      players: "players", full: "full", wait2: "Wait 2 seconds before sending again…" }
  };
  function t(k) { var a = A(), l = a ? a.uiLang() : "vi"; return (L[l] || L.en)[k] || L.en[k] || k; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function av(a) { a = String(a || "🐣"); return /^(https?:|data:)/.test(a) ? '<img class="pz-avimg" src="' + esc(a) + '" alt="">' : esc(a); }
  var P = { row: null, ch: null, chat: [], lastSend: 0, rch: null, rKey: "", rLast: 0, rTimer: null };
  var MAXP = 8;

  /* ---------- màn Sảnh ---------- */
  function rulesOf(row) { return row && row.rules && typeof row.rules === "object" ? row.rules : {}; }
  async function open(row) {
    var a = A(); if (!a) return;
    if (!a.G.me) return a.renderNameScreen();
    P.row = row;
    try { if (a.G.ch) { a.G.ch.untrack(); a.sb.removeChannel(a.G.ch); } } catch (e) {}
    a.G.ch = null; a.G.room = null; a.G.st = null; a.G.isHost = false;
    try { history.replaceState(null, "", location.pathname + "?room=" + encodeURIComponent(row.code) + (/[?&]embed=1/.test(location.search) ? "&embed=1" : "")); } catch (e) {}
    build(); a.show("s-plaza"); paint();
    connect();
  }
  function build() {
    var s = $("#s-plaza"); if (!s || s.dataset.built) return; s.dataset.built = "1";
    s.innerHTML =
      '<div class="pz-head"><div><h1 class="pz-title"></h1><div class="g-sub pz-rules"></div></div><div class="pz-online g-sub"></div></div>' +
      '<div class="pz-rooms" id="pz-rooms"></div>' +
      '<div class="pz-acts"><button type="button" class="g-btn g-btn-soft" data-pz="quick"></button><button type="button" class="g-btn" data-pz="create"></button><button type="button" class="g-btn g-btn-soft" data-pz="duel"></button></div>' +
      '<div class="g-sub pz-msg" id="pz-msg" role="status" aria-live="polite"></div>' +
      '<div class="g-card pz-chat"><div class="pz-msgs" id="pz-msgs"></div><div class="pz-in"><input class="g-input" id="pz-text" maxlength="200" autocomplete="off"><button type="button" class="g-btn g-btn-sm" data-pz="send"></button></div></div>' +
      '<div class="pz-foot"><button type="button" class="g-btn g-btn-soft g-btn-sm" data-pz="bug"></button></div>';
    s.addEventListener("click", onClick);
    $("#pz-text").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); sendChat(); } });
  }
  function paintStatic() {
    var ru = rulesOf(P.row);
    $(".pz-title").textContent = t("title") + " " + P.row.code;
    var sc = (P.row.scope || []).map(function (x) { return x.title; }).filter(Boolean).join(", ");
    $(".pz-rules").textContent = t("rules") + t("vocab").replace(/^\S+\s/, "") + (sc ? " · " + sc : "");
    $('[data-pz="quick"]').textContent = t("quick"); $('[data-pz="create"]').textContent = t("create"); $('[data-pz="duel"]').textContent = t("duel");
    $('[data-pz="send"]').textContent = t("send"); $("#pz-text").placeholder = t("chat"); $("#pz-text").setAttribute("aria-label", t("chat")); $('[data-pz="bug"]').textContent = t("bug");
    void ru;
  }
  function listRooms() {
    if (!P.ch) return [];
    var ps = P.ch.presenceState(), out = [];
    Object.keys(ps).forEach(function (k) { if (k.indexOf("r:") !== 0) return; var p = ps[k][ps[k].length - 1]; if (p && p.code) out.push(p); });
    return out.sort(function (a, b) { return (a.phase === "play") - (b.phase === "play") || (a.made || 0) - (b.made || 0); });
  }
  function onlineCount() {
    if (!P.ch) return 0; var ps = P.ch.presenceState(), n = 0;
    Object.keys(ps).forEach(function (k) { if (k.indexOf("u:") === 0) n++; else if (k.indexOf("r:") === 0) { var p = ps[k][ps[k].length - 1]; n += p && p.n ? p.n : 0; } });
    return n;
  }
  function paint() {
    if (!$("#s-plaza") || $("#s-plaza").hidden) return;
    paintStatic();
    $(".pz-online").textContent = "🟢 " + onlineCount() + " " + t("online");
    var rs = listRooms(), box = $("#pz-rooms");
    if (!rs.length) { box.innerHTML = '<p class="g-sub pz-none">' + esc(t("none")) + "</p>"; return; }
    box.innerHTML = rs.map(function (r) {
      var duel = r.kind === "duel", playing = r.phase === "play", n = r.n || 0, full = duel ? n >= 2 : n >= MAXP;
      var head = duel ? "⚔ " + esc(r.owner) + esc(t("duelOf")) : esc(t("roomOf") + r.owner);
      var badge = duel ? (n >= 2 ? t("duelOn") : t("duelWait")) : playing ? t("play") : t("wait");
      var btn = duel ? (n >= 2 ? t("watch") : t("accept")) : t("join");
      var who = (r.who || []).slice(0, 6).map(function (w) { return '<span class="pz-av" title="' + esc(w.n) + '">' + av(w.a) + "</span>"; }).join("") + (n > 6 ? '<span class="pz-more">+' + (n - 6) + "</span>" : "");
      return '<div class="g-card pz-room' + (playing ? " pz-on" : "") + (duel ? " pz-duel" : "") + '">' +
        '<div class="pz-rh"><b>' + head + '</b><span class="pz-badge">' + esc(badge) + "</span></div>" +
        '<div class="g-sub pz-what">' + esc(t("vocab")) + " · " + esc(r.title || t("nopick")) + "</div>" +
        '<div class="pz-rf"><span class="pz-who">' + who + '</span><span class="g-sub">' + n + (duel ? "/2" : "/" + MAXP) + "</span>" +
        '<button type="button" class="g-btn g-btn-sm' + (full && !duel ? " g-btn-soft" : "") + '" data-pzgo="' + esc(r.code) + '"' + (full && !duel ? " disabled" : "") + ">" + esc(full && !duel ? t("full") : btn) + "</button></div></div>";
    }).join("");
  }
  function paintChat() {
    var b = $("#pz-msgs"); if (!b) return;
    b.innerHTML = P.chat.map(function (m) { return '<div class="pz-cm"><b>' + esc(m.n) + ":</b> " + esc(m.x) + "</div>"; }).join("");
    b.scrollTop = b.scrollHeight;
  }
  function connect() {
    var a = A(), code = P.row.code;
    if (P.ch) { try { a.sb.removeChannel(P.ch); } catch (e) {} }
    P.ch = a.sb.channel("plaza:" + code, { config: { broadcast: { self: true }, presence: { key: "u:" + a.G.me.id + ":" + Math.random().toString(36).slice(2, 7) } } });
    P.ch.on("presence", { event: "sync" }, paint);
    P.ch.on("broadcast", { event: "pchat" }, function (m) { var d = m.payload || {}; if (!d.x) return; P.chat.push({ n: String(d.n || "?").slice(0, 30), x: String(d.x).slice(0, 200) }); if (P.chat.length > 30) P.chat.shift(); paintChat(); });
    P.ch.subscribe(function (st) { if (st === "SUBSCRIBED") P.ch.track({ t: "u", id: a.G.me.id, n: a.G.me.name, a: a.G.me.avatar, at: Date.now() }); });
  }
  function sendChat() {
    var a = A(), i = $("#pz-text"), x = (i.value || "").trim(); if (!x || !P.ch) return;
    if (Date.now() - P.lastSend < 2000) { i.classList.add("pz-wait"); i.title = t("wait2"); setTimeout(function () { i.classList.remove("pz-wait"); i.title = ""; }, 900); return; } P.lastSend = Date.now();   /* báo nhẹ thay vì im lặng (audit UI) */
    P.ch.send({ type: "broadcast", event: "pchat", payload: { n: a.G.me.name, x: x.slice(0, 200) } }); i.value = "";
  }
  function go(code) { location.href = location.pathname + "?room=" + encodeURIComponent(code) + (/[?&]embed=1/.test(location.search) ? "&embed=1" : ""); }
  function newCode() { var c = "", al = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; for (var i = 0; i < 5; i++) c += al[Math.floor(Math.random() * al.length)]; return "R" + c; }
  async function createRoom(kind) {
    if (P.busy) return; P.busy = true;   /* chống bấm đúp tạo 2 phòng (audit UI) */
    var acts = document.querySelectorAll(".pz-acts button"); acts.forEach(function (b) { b.disabled = true; });
    var done = function () { P.busy = false; acts.forEach(function (b) { b.disabled = false; }); };
    var a = A(), ru = JSON.parse(JSON.stringify(rulesOf(P.row))), msg = $("#pz-msg");
    delete ru.plaza; ru.parent = P.row.code; ru.owner = a.G.me.id; ru.ownerName = a.G.me.name; ru.kind = kind; if (!Array.isArray(ru.games)) ru.games = ["vocab"];
    msg.textContent = t("creating");
    for (var tries = 0; tries < 3; tries++) {
      var code = newCode();
      var r = await a.sb.from("game_rooms").insert({ code: code, host_id: null, title: P.row.title || "", scope: P.row.scope || [], mode: kind === "duel" ? "free" : P.row.mode || "kahoot", qtype: P.row.qtype || "meaning",
        minutes: kind === "duel" ? 3 : P.row.minutes || 5, q_seconds: P.row.q_seconds || 15, meaning_lang: P.row.meaning_lang || "vi", rules: ru });
      if (!r.error) return go(code);
      if (!/duplicate|unique/i.test(r.error.message)) { msg.textContent = t("err") + r.error.message; return done(); }
    }
    msg.textContent = t("err") + "code"; done();
  }
  function onClick(e) {
    var g = e.target.closest("[data-pzgo]"); if (g && !g.disabled) return go(g.dataset.pzgo);
    var b = e.target.closest("[data-pz]"); if (!b) return;
    var k = b.dataset.pz;
    if (k === "send") return sendChat();
    if (k === "bug") return report();
    if (k === "create") return createRoom("room");
    if (k === "duel") {   /* có người đang chờ đấu -> nhận luôn, không thì mở thẻ chờ */
      var wd = listRooms().find(function (r) { return r.kind === "duel" && (r.n || 0) < 2; });
      return wd ? go(wd.code) : createRoom("duel");
    }
    if (k === "quick") {   /* phòng đang chờ còn chỗ -> phòng đang chơi còn chỗ -> tạo mới */
      var rs = listRooms().filter(function (r) { return r.kind !== "duel" && (r.n || 0) < MAXP; });
      var pick = rs.find(function (r) { return r.phase !== "play"; }) || rs[0];
      return pick ? go(pick.code) : createRoom("room");
    }
  }

  /* ---------- phòng con: host báo tình trạng lên sảnh ---------- */
  function roomTick() {
    var a = A(); if (!a || !a.G.room) return;
    var ru = rulesOf(a.G.room); if (!ru.parent) return;
    if (!a.G.isHost) { if (P.rch) { try { a.sb.removeChannel(P.rch); } catch (e) {} P.rch = null; } return; }
    var now = Date.now(); if (now - P.rLast < 1500) { clearTimeout(P.rTimer); P.rTimer = setTimeout(roomTick, 1600); return; }
    P.rLast = now;
    var st = a.G.st || {}, on = (a.G.online || []).filter(function (p) { return p && p.id; });
    var who = on.map(function (p) { return { n: String(p.name || "?").slice(0, 24), a: p.avatar || "" }; });
    var info = { t: "r", code: a.G.room.code, kind: ru.kind || "room", owner: ru.ownerName || (a.G.me && a.G.me.name) || "?", phase: st.phase || "lobby", title: String(st.title || "").slice(0, 60), n: who.length, who: who.slice(0, 6), made: Date.parse(a.G.room.created_at) || 0, at: now };
    var key = JSON.stringify([info.phase, info.title, info.n, info.who]);
    if (!P.rch) {
      P.rch = a.sb.channel("plaza:" + ru.parent, { config: { presence: { key: "r:" + a.G.room.code } } });
      var ch = P.rch; P.rKey = "";
      ch.subscribe(function (s) { if (s === "SUBSCRIBED" && P.rch === ch) { P.rKey = key; ch.track(info); } });
      return;
    }
    if (key !== P.rKey) { P.rKey = key; P.rch.track(info); }
  }

  /* ---------- 🐞 Báo lỗi ---------- */
  function report() {
    var a = A(); if (!a) return;
    var old = document.getElementById("pz-bug"); if (old) old.remove();
    var d = document.createElement("div"); d.id = "pz-bug"; d.className = "pz-modal"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", t("bugH"));
    d.innerHTML = '<div class="g-card pz-mbox"><h3>' + esc(t("bugH")) + '</h3><textarea class="g-input" rows="4" maxlength="800" placeholder="' + esc(t("bugP")) + '"></textarea>' +
      '<div class="g-row"><button type="button" class="g-btn" data-b="send">' + esc(t("bugSend")) + '</button><button type="button" class="g-btn g-btn-soft" data-b="x">' + esc(t("bugCancel")) + '</button></div><p class="g-sub" data-b="msg"></p></div>';
    document.body.appendChild(d);
    var ta0 = d.querySelector("textarea"); if (ta0) ta0.setAttribute("aria-label", t("bugP"));
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") d.remove(); });   /* Esc đóng (audit UI) */
    d.addEventListener("click", async function (e) {
      var b = e.target.closest("[data-b]"); if (!b && e.target === d) return d.remove(); if (!b) return;
      if (b.dataset.b === "x") return d.remove();
      if (b.dataset.b !== "send") return;
      b.disabled = true;
      var note = d.querySelector("textarea").value.trim().slice(0, 800), g = a.G;
      var info = { ver: a.ver, path: location.pathname, plaza: P.row ? P.row.code : null, phase: g.st ? g.st.phase : null, host: !!g.isHost, online: (g.online || []).length,
        screen: screen.width + "x" + screen.height, dpr: window.devicePixelRatio, lang: navigator.language, ui: a.uiLang(), net: navigator.connection ? navigator.connection.effectiveType : null,
        voice: window.Voice && Voice.diag ? Voice.diag() : null, at: new Date().toISOString() };
      var row = { room_code: g.room ? g.room.code : P.row ? P.row.code : null, player_id: g.me ? g.me.id : null, player_name: g.me ? g.me.name : null, ua: navigator.userAgent.slice(0, 300), note: note, info: info };
      var r = await a.sb.from("game_issues").insert(row);
      var m = d.querySelector('[data-b="msg"]');
      if (!r.error) { m.textContent = t("bugOk"); setTimeout(function () { d.remove(); }, 1500); return; }
      var txt = JSON.stringify(row, null, 1);
      try { await navigator.clipboard.writeText(txt); } catch (x) { window.prompt("Copy:", txt); }
      m.textContent = t("bugCopy"); b.disabled = false;
    });
    setTimeout(function () { var ta = d.querySelector("textarea"); if (ta) ta.focus(); }, 50);
  }

  window.Plaza = { open: open, roomTick: roomTick, report: report, repaint: function () { if (P.row) { paint(); paintChat(); } } };
})();
