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
      players: "người", full: "đủ người", wait2: "Chờ 2 giây rồi gửi tiếp…",
      off: "🔒 Đang tắt", del: "Xoá sảnh", delQ: "Xoá? Bấm lại", delOk: "Đã xoá {n} — lịch sử điểm vẫn giữ", delErr: "Không xoá được: ", admT: "Chế độ TJ", admS: "{a} sảnh đang mở · {b} đang tắt (chỉ TJ thấy) · {r} phòng · {o} người online", hall: "🏢 Các sảnh", hallSub: "Chọn một sảnh để chơi cùng mọi người", back: "← Các sảnh", liveH: "🔴 Đang chơi", liveJoin: "Vào", liveWatch: "👀 Xem", liveDuel: "⚔ Thách đấu", liveHost: "phòng của ", catS: "⭐ Sảnh", closed: "Sảnh này đang tạm đóng để nâng cấp. Quay lại sau nhé!", sanhH: "🏢 Các sảnh", lvH: "Level", lvN: "level", ctaSanh: "Vào sảnh →", backAll: "← Các sảnh", catW: "🔤 Từ vựng & Nghe", catT: "🎯 TOEIC", catI: "🎓 IELTS", catP: "💼 Chuyên ngành", ai: "🤖 AI chấm", aOpen: "🟢 Mở", aCode: "🔑 Cần mã", aMember: "💎 Thành viên", aAdmin: "👑 bạn là admin",
      live: "đang online", rooms: "phòng", playing: "đang chơi", noPz: "Chưa có sảnh nào.", enter: "Vào sảnh →", unlocked: "🔓 Đã mở khoá",
      pvLive: "Đang diễn ra", pvNone: "Chưa có ván nào đang chơi. Lát quay lại nhé!", hot: "🔥 Đông nhất", hi: "Chào {n} 👋", hiSub: "Hôm nay mình vào sảnh nào?", goT: "Chơi ngay", goS: "Vào ngay 1 phòng đang có người, chưa có thì mở phòng mới", createT: "Tạo phòng", duelT: "Thách đấu 1-1", createS: "Phòng mới, gửi link mời bạn", lTg: "🎯 Tôi học", lMl: "💬 Nghĩa bằng", rkT: "🏆 Bảng xếp hạng", rkW: "Tuần", rkM: "Tháng", rkA: "Từ đầu", rkG: "ván", rk0: "Chưa có ai ghi điểm. Chơi ván đầu tiên nhé!", rkErr: "Chưa tải được bảng xếp hạng.", rkN: "Điểm = số câu đúng, cộng dồn mọi phòng trong sảnh. Cùng máy là giữ điểm.", moreR: "Xem thêm {n} phòng", duelS: "Đấu nhanh với 1 người", roomsH: "Phòng đang mở", chatH: "💬 Trò chuyện cả sảnh", noneT: "Sảnh đang trống", none2: "Bấm ⚡ Chơi ngay để mở phòng đầu tiên. Ai vào sảnh cũng thấy và vào chơi cùng bạn!", ctaGo: "Vào chơi →", ctaCode: "🔑 Nhập mã", ctaAsk: "💎 Xin vào", empty: "Chưa có sảnh nào mở. TJ sẽ mở sớm thôi!", pvWatch: "👀 Xem", codeP: "Nhập mã sảnh", unlock: "Mở khoá", badCode: "Mã chưa đúng.",
      askH: "💎 Xin vào sảnh này", askP: "Lời nhắn cho TJ (tên, bạn muốn học gì…)", askSend: "Gửi TJ", askOk: "✓ Đã gửi. TJ sẽ gửi mã cho bạn.", close: "Đóng", vocabOf: "Từ vựng: " },
    en: { title: "🏠 Plaza", online: "online", none: "No rooms yet — tap ＋ New room to open the first one.", create: "＋ New room", quick: "⚡ Quick join", duel: "⚔ Challenge",
      wait: "WAITING", play: "PLAYING", join: "Join →", watch: "👀 Watch", accept: "⚔ Accept →", roomOf: "Room of ", duelOf: " challenges", duelWait: "waiting for an opponent", duelOn: "in a duel",
      vocab: "🎮 Vocabulary", nopick: "no lesson picked yet", chat: "Message the plaza…", send: "Send", bug: "🐞 Report a problem", rules: "Learning: ", creating: "Creating room…", err: "Could not create the room: ",
      bugH: "🐞 Report a problem to TJ", bugP: "Short description: what went wrong, when (e.g. mic on but others can't hear me)…", bugSend: "Send", bugCancel: "Cancel", bugOk: "✓ Sent, thank you!", bugCopy: "Could not send — the report was copied, please paste it to TJ.",
      players: "players", full: "full", wait2: "Wait 2 seconds before sending again…",
      off: "🔒 Off", del: "Delete plaza", delQ: "Delete? Click again", delOk: "Deleted {n} — score history kept", delErr: "Could not delete: ", admT: "Admin view", admS: "{a} plazas open · {b} off (only you see them) · {r} rooms · {o} online", hall: "🏢 Plazas", hallSub: "Pick a plaza to play with everyone", back: "← All plazas", liveH: "🔴 Playing now", liveJoin: "Join", liveWatch: "👀 Watch", liveDuel: "⚔ Challenge", liveHost: "room of ", catS: "⭐ Plazas", closed: "This plaza is closed for an upgrade. Check back soon!", sanhH: "🏢 Plazas", lvH: "Levels", lvN: "levels", ctaSanh: "Open →", backAll: "← All plazas", catW: "🔤 Vocabulary & Listening", catT: "🎯 TOEIC", catI: "🎓 IELTS", catP: "💼 Professional", ai: "🤖 AI scored", aOpen: "🟢 Open", aCode: "🔑 Code needed", aMember: "💎 Members", aAdmin: "👑 you are admin",
      live: "online", rooms: "rooms", playing: "playing", noPz: "No plazas yet.", enter: "Enter plaza →", unlocked: "🔓 Unlocked",
      pvLive: "Happening now", pvNone: "No games running right now. Check back soon!", hot: "🔥 Busiest", hi: "Hi {n} 👋", hiSub: "Which plaza today?", goT: "Play now", goS: "Jump into a room with players, or open a new one", createT: "New room", duelT: "1-1 challenge", createS: "Open a room, invite friends", lTg: "🎯 I'm learning", lMl: "💬 Meanings in", rkT: "🏆 Leaderboard", rkW: "Week", rkM: "Month", rkA: "All time", rkG: "games", rk0: "No scores yet. Play the first game!", rkErr: "Could not load the ranking.", rkN: "Points = correct answers, added up across every room here. Same device keeps your points.", moreR: "Show {n} more rooms", duelS: "Quick match vs 1 player", roomsH: "Open rooms", chatH: "💬 Plaza chat", noneT: "The plaza is empty", none2: "Tap ⚡ Play now to open the first room. Everyone in the plaza will see it and can join you!", ctaGo: "Play →", ctaCode: "🔑 Enter code", ctaAsk: "💎 Ask to join", empty: "No plazas open yet. TJ will open one soon!", pvWatch: "👀 Watch", codeP: "Plaza code", unlock: "Unlock", badCode: "Wrong code.",
      askH: "💎 Ask to join", askP: "Message to TJ (your name, what you want to learn…)", askSend: "Send to TJ", askOk: "✓ Sent. TJ will send you a code.", close: "Close", vocabOf: "Vocabulary: " }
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
    if (rulesOf(row).deleted || (rulesOf(row).hidden && !isAdm())) { HL.closed = true; hall(); return; }   /* sảnh đã xoá: link cũ -> Các Sảnh + báo tạm đóng */
    if (!canEnter(row)) return hall(row.code);   /* sảnh khoá: về Các Sảnh + mở thẻ xem trước */
    P.row = row;
    try { if (a.G.ch) { a.G.ch.untrack(); a.sb.removeChannel(a.G.ch); } } catch (e) {}
    a.G.ch = null; a.G.room = null; a.G.st = null; a.G.isHost = false;
    try { history.replaceState(null, "", location.pathname + "?room=" + encodeURIComponent(row.code) + (/[?&]embed=1/.test(location.search) ? "&embed=1" : "")); } catch (e) {}
    build(); a.show("s-plaza"); paintLang(); paint();
    connect();
    if (/[?&]duel=1/.test(location.search)) { try { history.replaceState(null, "", location.pathname + "?room=" + encodeURIComponent(row.code) + emb()); } catch (e) {} setTimeout(function () { var d = $('[data-pz="duel"]'); if (d) d.click(); }, 2500); }
    /* (bỏ 2026-12-07: TJ không muốn tự vào phòng chờ — người chơi tự bấm ⚡ Chơi ngay / Vào) */
  }
  function build() {
    var s = $("#s-plaza"); if (!s || s.dataset.built) return; s.dataset.built = "1";
    try { s.classList.toggle("pz-solo", sessionStorage.getItem("tjwl_pz_solo") === "1"); } catch (e) {}
    s.innerHTML =
      '<button type="button" class="g-bplnk pz-backhall" data-pz="hall"></button>' +
      '<div class="pz-hero"><span class="pz-tile"></span><div class="pz-hinfo"><h1 class="pz-title"></h1><div class="pz-rules"></div></div><div class="pz-online"></div></div>' +
      '<div class="pz-lang"><div class="pz-lrow"><span class="pz-lh" data-pzlh="tg"></span><span class="pz-lchips" data-pzl="tg"></span></div><div class="pz-lrow"><span class="pz-lh" data-pzlh="ml"></span><span class="pz-lchips" data-pzl="ml"></span></div></div>' +
      '<div class="pz-acts">' +
        '<button type="button" class="pz-go fx-wave" data-pz="quick"><span class="pz-go-ic" aria-hidden="true">⚡</span><span><b class="pz-go-t"></b><small class="pz-go-s"></small></span></button>' +
        '<button type="button" class="pz-sec" data-pz="create"><span class="pz-sec-ic" aria-hidden="true">＋</span><span><b class="pz-sec-t"></b><small class="pz-sec-s"></small></span></button>' +
        '<button type="button" class="pz-sec" data-pz="duel"><span class="pz-sec-ic" aria-hidden="true">⚔</span><span><b class="pz-sec-t"></b><small class="pz-sec-s"></small></span></button>' +
      "</div>" +
      '<div class="g-sub pz-msg" id="pz-msg" role="status" aria-live="polite"></div>' +
      '<h2 class="pz-roomsh"></h2>' +
      '<div class="pz-rooms" id="pz-rooms"></div>' +
      '<div class="g-card pz-chat"><div class="pz-chath"></div><div class="pz-msgs" id="pz-msgs"></div><div class="pz-in"><input class="g-input" id="pz-text" maxlength="200" autocomplete="off"><button type="button" class="g-btn g-btn-sm" data-pz="send"></button></div></div>' +
      '<aside class="pz-rank" aria-live="polite"><div class="pz-rkh"><b class="pz-rkt"></b><span class="pz-rktabs"><button type="button" data-pzrk="week" class="on"></button><button type="button" data-pzrk="month"></button><button type="button" data-pzrk="all"></button></span></div><div class="pz-rkb" id="pz-rkb"></div><p class="pz-rkn"></p></aside>' +
      '<div class="pz-foot"><button type="button" class="g-btn g-btn-soft g-btn-sm" data-pz="bug"></button></div>';
    s.addEventListener("click", onClick);
    $("#pz-text").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); sendChat(); } });
  }
  function paintStatic() {
    var ru = rulesOf(P.row);
    $("#s-plaza").style.setProperty("--hc", colorOf(P.row));
    $(".pz-tile").textContent = iconOf(P.row); $("#s-plaza").style.setProperty("--hc", colorOf(P.row)); $("#s-plaza").style.setProperty("--hc2", themeOf(P.row).c2 || colorOf(P.row));
    $(".pz-title").textContent = rulesOf(P.row).group || gName(P.row);   /* không nói "level" với người chơi */
    var sc = "";   /* TJ 2026-12-07: không hiện tên bộ từ vựng (vd a Kim Quất) cho người chơi */
    $(".pz-rules").textContent = descOf(P.row); if (sc && (multi(P.row) || gameKey(P.row) === "vocab" || gameKey(P.row) === "dict")) $(".pz-rules").textContent += " · " + sc;
    $(".pz-go-t").textContent = t("goT"); $(".pz-go-s").textContent = t("goS");
    $('[data-pz="create"] .pz-sec-t').textContent = t("createT"); $('[data-pz="duel"] .pz-sec-t').textContent = t("duelT"); $('[data-pz="create"] .pz-sec-s').textContent = t("createS"); $('[data-pz="duel"] .pz-sec-s').textContent = t("duelS");
    $(".pz-chath").textContent = t("chatH");
    $('[data-pz="send"]').textContent = t("send"); $("#pz-text").placeholder = t("chat"); $("#pz-text").setAttribute("aria-label", t("chat")); $('[data-pz="bug"]').textContent = t("bug"); $('[data-pz="hall"]').textContent = t("back");
  }
  /* 🌐 Tôi học + Tiếng mẹ đẻ (TJ 2026-12-07): chọn 1 lần ở sảnh, máy nhớ (dùng chung khoá với game: tjwl_game_mytgt_v1 / tjwl_game_lang_v1).
     Từ vựng: phòng học đúng tiếng của người tạo; Chơi ngay / Thách đấu chỉ ghép phòng cùng tiếng. Dictation: mỗi người theo tiếng mình. TOEIC luôn tiếng Anh. */
  var LANGS = [["en", "🇺🇸", "English"], ["zh", "🇨🇳", "中文"], ["es", "🇪🇸", "Español"], ["vi", "🇻🇳", "Tiếng Việt"]];
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  var TG_ON = true;   /* TJ 2026-12-07: đa ngôn ngữ (trước đó tạm chỉ tiếng Anh) — ẩn hàng "Tôi học", ai cũng học English. Có bộ từ tiếng khác thì đổi thành true */
  function myTg() { if (!TG_ON) return "en"; var v = lsGet("tjwl_game_mytgt_v1"); return /^(en|zh|es|vi)$/.test(v) ? v : "en"; }
  function myMl() { var v = lsGet("tjwl_game_lang_v1"); if (/^(en|zh|es|vi)$/.test(v)) return v; var l = (navigator.language || "").slice(0, 2).toLowerCase(); return { vi: "vi", es: "es", zh: "zh", en: "en" }[l] || "vi"; }
  function flagOf(l) { return { en: "EN", zh: "中文", es: "ES", vi: "VI" }[l] || "EN"; }   /* nhãn chữ (Windows không hiện cờ emoji) */
  function paintLang() {
    var tg = myTg(), ml = myMl();
    if (!TG_ON) { try { localStorage.setItem("tjwl_game_mytgt_v1", JSON.stringify("en")); } catch (e) {} var a0 = A(); if (a0 && a0.G) a0.G.myTgt = "en"; var r0 = document.querySelector('[data-pzl="tg"]'); if (r0) r0.parentNode.hidden = true; }   /* Dictation cũng học English */
    [].forEach.call(document.querySelectorAll("[data-pzl]"), function (box) {
      var k = box.dataset.pzl, cur = k === "tg" ? tg : ml;
      box.innerHTML = LANGS.map(function (z) { return '<button type="button" data-pzlv="' + z[0] + '"' + (z[0] === cur ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + ">" + z[1] + " " + esc(z[2]) + "</button>"; }).join("");
    });
    var h1 = $('[data-pzlh="tg"]'), h2 = $('[data-pzlh="ml"]'); if (h1) h1.textContent = t("lTg"); if (h2) h2.textContent = t("lMl");
  }
  function setLang(k, v) {
    var a = A();
    try { localStorage.setItem(k === "tg" ? "tjwl_game_mytgt_v1" : "tjwl_game_lang_v1", JSON.stringify(v)); } catch (e) {}
    if (a && a.G) { if (k === "tg") a.G.myTgt = v; else { a.G.myLang = v; a.G.langSet = true; } }
    paintLang(); paint();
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
    paintRank();
    var rs = listRooms(), box = $("#pz-rooms");
    $(".pz-roomsh").textContent = t("roomsH") + (rs.length ? " · " + rs.length : "");
    if (!rs.length) { box.innerHTML = '<div class="pz-none"><span>🎲</span><b>' + esc(t("noneT")) + "</b><p>" + esc(t("none2")) + "</p></div>"; return; }
    var MORE = 6, hid = rs.length > MORE && !P.more ? rs.length - MORE : 0;
    box.innerHTML = rs.slice(0, hid ? MORE : rs.length).map(function (r) {
      var G1 = GAMES[r.g] || GAMES.vocab;
      var duel = r.kind === "duel", playing = r.phase === "play", n = r.n || 0, full = duel ? n >= 2 : n >= MAXP;
      var head = (false ? '<span class="pz-flag" title="' + esc(t("lTg")) + '">' + flagOf(r.l || "en") + "</span> " : "") + (duel ? esc(r.owner) + esc(t("duelOf")) : esc(t("roomOf") + r.owner));
      var badge = duel ? (n >= 2 ? t("duelOn") : t("duelWait")) : playing ? t("play") : t("wait");
      var btn = duel ? (n >= 2 ? t("watch") : t("accept")) : t("join");
      var who = (r.who || []).slice(0, 5).map(function (w) { return '<span class="pz-av" title="' + esc(w.n) + '">' + av(w.a) + "</span>"; }).join("") + (n > 5 ? '<span class="pz-more">+' + (n - 5) + "</span>" : "");
      return '<div class="pz-room' + (playing ? " pz-on" : "") + (duel ? " pz-duel" : "") + (full && !duel ? " pz-full" : "") + '">' +
        '<div class="pz-rh"><span class="pz-rtile" aria-hidden="true">' + (duel ? "⚔" : G1.i) + '</span><span class="pz-rhead"><b>' + head + '</b><span class="pz-what">' + esc((duel ? "" : (A().uiLang() === "en" ? G1.en : G1.vi) + " · ") + (r.title || t("nopick"))) + '</span></span><span class="pz-badge">' + esc(badge) + "</span></div>" +
        '<div class="pz-rf"><span class="pz-who">' + who + '</span><span class="pz-cnt">' + n + (duel ? "/2" : "/" + MAXP) + "</span>" +
        '<button type="button" class="pz-join" data-pzgo="' + esc(r.code) + '"' + (full && !duel ? " disabled" : "") + ">" + esc(full && !duel ? t("full") : btn) + "</button></div></div>";
    }).join("") + (hid ? '<button type="button" class="pz-moreb" data-pz="more">' + esc(t("moreR").replace("{n}", hid)) + "</button>" : "");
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
    delete ru.plaza; ru.parent = P.row.code; ru.owner = a.G.me.id; ru.ownerName = a.G.me.name; ru.kind = kind; ru.tgt = myTg(); if (!Array.isArray(ru.games)) ru.games = ["vocab"];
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
  /* 🏆 Bảng xếp hạng SẢNH: cộng dồn mọi phòng của sảnh (phòng con rules.parent = mã sảnh); tuần (7 ngày gần nhất) / mọi thời gian; xếp theo số câu đúng (TJ 2026-12-07) */
  P.rk = "week";
  async function paintRank(force) {
    var a = A(), box = $("#pz-rkb"); if (!a || !box || !P.row) return;
    $(".pz-rkt").textContent = t("rkT"); $('[data-pzrk="week"]').textContent = t("rkW"); $('[data-pzrk="all"]').textContent = t("rkA"); $('[data-pzrk="month"]').textContent = t("rkM"); $(".pz-rkn").textContent = t("rkN");
    [].forEach.call(document.querySelectorAll("[data-pzrk]"), function (b) { b.classList.toggle("on", b.dataset.pzrk === P.rk); });
    if (!force && P.rkAt && Date.now() - P.rkAt < 60000 && P.rkFor === P.row.code + P.rk) return;
    P.rkAt = Date.now(); P.rkFor = P.row.code + P.rk;
    try {
      if (!P.rkIds || P.rkIdsFor !== P.row.code) {
        var rr = await a.sb.from("game_rooms").select("id").eq("rules->>parent", P.row.code).order("created_at", { ascending: false }).limit(1000);
        P.rkIds = [P.row.id].concat((rr.data || []).map(function (x) { return x.id; })); P.rkIdsFor = P.row.code;
      }
      var agg = {}, ids = P.rkIds;
      for (var i = 0; i < ids.length; i += 150) {
        var data = [];
        for (var pg = 0; pg < 50; pg++) {   /* Supabase trả tối đa 1000 dòng/lần -> lấy từng trang (audit 2026-12-07) */
          var q = a.sb.from("game_results").select("player_id,rank,correct,wrong,game_players(name,avatar)").in("room_id", ids.slice(i, i + 150)).order("id").range(pg * 1000, pg * 1000 + 999);
          if (P.rk !== "all") q = q.gte("created_at", new Date(Date.now() - (P.rk === "month" ? 30 : 7) * 864e5).toISOString());
          var r = await q; if (r.error) throw r.error;
          data = data.concat(r.data || []); if ((r.data || []).length < 1000) break;
        }
        data.forEach(function (x) { var g = agg[x.player_id] || (agg[x.player_id] = { p: x.game_players || {}, c: 0, w: 0, n: 0, win: 0 }); g.c += x.correct || 0; g.w += x.wrong || 0; g.n++; if (x.rank === 1) g.win++; });
      }
      var rows = Object.keys(agg).map(function (k) { return Object.assign({ id: k }, agg[k]); }).filter(function (g) { return g.c + g.w > 0; }).sort(function (x, y) { return y.c - x.c || x.w - y.w; });
      var me = a.G.me && a.G.me.id, mi = rows.findIndex(function (g) { return g.id === me; });
      var line = function (g, i) { return '<div class="pz-rkr' + (g.id === me ? " me" : "") + '"><span class="pz-av">' + av(g.p.avatar) + '</span><span class="pz-rkno">' + (i + 1) + '.</span><span class="pz-rknm">' + esc(g.p.name || "?") + '<small>' + g.n + " " + esc(t("rkG")) + (g.win ? " · 🏆" + g.win : "") + '</small></span><b class="pz-rkc">' + g.c + "</b></div>"; };
      box.innerHTML = rows.length ? rows.slice(0, 10).map(line).join("") + (mi >= 10 ? '<div class="pz-rkgap">⋯</div>' + line(rows[mi], mi) : "") : '<p class="pz-rk0">' + esc(t("rk0")) + "</p>";
    } catch (e) { box.innerHTML = '<p class="pz-rk0">' + esc(t("rkErr")) + "</p>"; P.rkAt = 0; }
  }
  function onClick(e) {
    var lv = e.target.closest("[data-pzlv]"); if (lv) return setLang(lv.closest("[data-pzl]").dataset.pzl, lv.dataset.pzlv);
    var rk = e.target.closest("[data-pzrk]"); if (rk) { P.rk = rk.dataset.pzrk; return paintRank(true); }
    var g = e.target.closest("[data-pzgo]"); if (g && !g.disabled) return go(g.dataset.pzgo);
    var b = e.target.closest("[data-pz]"); if (!b) return;
    var k = b.dataset.pz;
    if (k === "send") return sendChat();
    if (k === "hall") return goHall();
    if (k === "bug") return report();
    if (k === "more") { P.more = true; return paint(); }
    if (k === "create") return createRoom("room");
    if (k === "duel") {   /* có người đang chờ đấu -> nhận luôn, không thì mở thẻ chờ */
      var wd = listRooms().find(function (r) { return r.kind === "duel" && (r.n || 0) < 2; });   /* đấu khác tiếng được -> không lọc theo tiếng */
      return wd ? go(wd.code) : createRoom("duel");
    }
    if (k === "quick") {   /* phòng đang chờ còn chỗ -> phòng đang chơi còn chỗ -> tạo mới */
      var rs = listRooms().filter(function (r) { return r.kind !== "duel" && (r.n || 0) < MAXP; });
      rs.forEach(function (r) { r._k = (r.n || 0) + Math.random() * 0.9; });   /* ghép kiểu Quick play: phòng đông người trước (vui hơn, đủ đối thủ), bằng nhau thì ngẫu nhiên; đang chơi cũng vào chơi tiếp */
      var pick = rs.sort(function (a, b) { return b._k - a._k; })[0];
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
    var info = { t: "r", code: a.G.room.code, kind: ru.kind || "room", l: ru.tgt || "en", owner: ru.ownerName || (a.G.me && a.G.me.name) || "?", phase: st.phase || "lobby", title: String(st.title || "").slice(0, 60), g: ((document.querySelector("#g-learn [data-learn].on") || {}).dataset || {}).learn || "vocab", n: who.length, who: who.slice(0, 6), made: Date.parse(a.G.room.created_at) || 0, at: now };
    var key = JSON.stringify([info.phase, info.title, info.g, info.n, info.who]);
    if (!P.rch) {
      P.rch = a.sb.channel("plaza:" + ru.parent, { config: { presence: { key: "r:" + a.G.room.code } } });
      var ch = P.rch; P.rKey = "";
      ch.subscribe(function (s) { if (s === "SUBSCRIBED" && P.rch === ch) { P.rKey = key; ch.track(info); } });
      return;
    }
    if (key !== P.rKey) { P.rKey = key; P.rch.track(info); }
  }

  /* ⚔ 2 người bấm Thách đấu gần như cùng lúc -> 2 phòng chờ riêng. Phòng chờ dò kênh sảnh: có trận khác đang chờ & "trước" mình (tạo sớm hơn, bằng thì mã nhỏ hơn) -> trả về để mình chuyển sang (audit 2026-12-07) */
  function duelPeer() {
    var a = A(); if (!a || !P.rch || !a.G.room) return null;
    var me = a.G.room.code, mm = Date.parse(a.G.room.created_at) || 0, ps = P.rch.presenceState(), best = null;
    Object.keys(ps).forEach(function (k) {
      if (k.indexOf("r:") !== 0) return; var x = ps[k][ps[k].length - 1];
      if (!x || x.kind !== "duel" || x.code === me || (x.n || 0) !== 1 || x.phase === "play") return;
      var xm = x.made || 0; if (!(xm < mm || (xm === mm && x.code < me))) return;
      if (!best || xm < (best.made || 0)) best = x;
    });
    return best;
  }
  /* ---------- 🏠 CÁC SẢNH (TJ 2026-12-07): ai cũng thấy mọi sảnh; sảnh khoá vẫn hiện + xem trước + xem ván đang chơi ----------
     rules của sảnh: name, icon, desc, access "open" | "code" | "member", codeHash = sha256("<mã sảnh>:<MÃ MỞ>") (không lưu mã trần vì bảng đọc công khai).
     Máy đã mở khoá nhớ ở localStorage tjwl_hall_keys_v1 = { <mã sảnh>: codeHash } — TJ đổi mã thì máy cũ phải nhập lại.
     Số người / phòng lấy theo PRESENCE kênh "plaza:<mã>" (chỉ nghe, không track -> không tính mình là người online). */
  var HL = { rows: [], chs: {}, t: 0 };
  document.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; var m = document.getElementById("hl-pv") || document.getElementById("pz-bug"); if (m) m.remove(); });   /* Esc đóng hộp kể cả khi nút vừa bấm mất focus */
  var LS_KEYS = "tjwl_hall_keys_v1";
  function keys() { try { return JSON.parse(localStorage.getItem(LS_KEYS) || "{}") || {}; } catch (e) { return {}; } }
  function setKey(code, h) { var k = keys(); k[code] = h; try { localStorage.setItem(LS_KEYS, JSON.stringify(k)); } catch (e) {} }
  function access(row) { var x = rulesOf(row).access; return x === "code" || x === "member" ? x : "open"; }
  function isAdm() { var a = A(); return !!(a && a.isAdmin && a.isAdmin()); }
  function canEnter(row) { var ru = rulesOf(row); return access(row) === "open" || isAdm() || (!!ru.codeHash && keys()[row.code] === ru.codeHash); }
  async function hash(code, s) {
    var d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(code).toUpperCase() + ":" + String(s).trim().toUpperCase()));
    return Array.prototype.map.call(new Uint8Array(d), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  function emb() { return /[?&]embed=1/.test(location.search) ? "&embed=1" : ""; }
  function goHall() { location.href = location.pathname + "?hall=1" + emb(); }
  var COLS = ["#e07a5f", "#3d9970", "#5b7fde", "#b565d9", "#d9a441", "#2fa3b5", "#d65a7e"];
  /* 🎮 Mỗi sảnh = 1 game (TJ 2026-12-07 "có bao nhiêu game là bấy nhiêu sảnh"); thiếu tên / biểu tượng / mô tả thì lấy mặc định ở đây */
  var GAMES = {
    vocab: { i: "🎮", c: "#58cc02", g: "w", vi: "Từ vựng", en: "Vocabulary", dv: "Đoán nghĩa thật nhanh, đua điểm cùng cả phòng", de: "Guess meanings fast and race the room", code: "TUVUNG", acc: "open" },
    dict: { i: "🎧", c: "#1cb0f6", g: "w", vi: "Dictation", en: "Dictation", dv: "Nghe câu rồi gõ lại, luyện tai và chính tả", de: "Listen, then type it back", code: "DICT", acc: "open" },
    barron: { i: "📘", c: "#5b7fde", g: "w", vi: "Barron 600", en: "Barron 600", dv: "600 từ TOEIC thiết yếu, có Words in Context", de: "600 essential TOEIC words, with Words in Context", code: "BARRON", acc: "open" },
    toeic: { i: "🎯", c: "#ff4b4b", g: "t", vi: "TOEIC", en: "TOEIC", dv: "Luyện đề Listening và Reading theo từng Part", de: "Listening and Reading practice by Part", code: "TOEIC", acc: "member" },
    sp: { i: "🎤", c: "#ff9600", g: "t", vi: "TOEIC Speaking", en: "TOEIC Speaking", dv: "Luyện nói, AI chấm điểm ước tính", de: "Speaking practice, AI-estimated score", code: "TOEICSP", acc: "member", ai: 1 },
    wr: { i: "✍️", c: "#ce82ff", g: "t", vi: "TOEIC Writing", en: "TOEIC Writing", dv: "Luyện viết, AI chấm điểm ước tính", de: "Writing practice, AI-estimated score", code: "TOEICWR", acc: "member", ai: 1 },
    ielts: { i: "🎓", c: "#2fa3b5", g: "i", vi: "IELTS Speaking", en: "IELTS Speaking", dv: "50 chủ đề, AI chấm band ước tính", de: "50 topics, AI-estimated band", code: "IELTSSP", acc: "member", ai: 1 },
    ielw: { i: "📝", c: "#d65a7e", g: "i", vi: "IELTS Writing", en: "IELTS Writing", dv: "13 đề Task 1 và Task 2, AI chấm band ước tính", de: "13 prompts, Task 1 and Task 2, AI-estimated band", code: "IELTSWR", acc: "member", ai: 1 },
    ea: { i: "🧾", c: "#d9a441", g: "p", vi: "EA", en: "EA", dv: "Ôn luyện EA cùng mọi người", de: "Practise EA together", code: "EAPREP", acc: "open" },
    dm: { i: "📣", c: "#3d9970", g: "p", vi: "Digital Marketing", en: "Digital Marketing", dv: "Ôn kiến thức Digital Marketing", de: "Brush up on Digital Marketing", code: "DMKT", acc: "open" }
  };
  var GORD = Object.keys(GAMES), CATS = ["w", "t", "i", "p"];
  /* 🎨 Kiểu thẻ sảnh có sẵn (TJ 2026-12-07 "để sẵn các format đẹp"): màu 2 đầu cho ô biểu tượng + biểu tượng mặc định */
  var THEMES = {
    auto: { n: "✨ Tự động theo game" },
    free: { n: "🟢 Free", c: "#58cc02", c2: "#1cb0f6", i: "🆓" },
    silver: { n: "🥈 Silver", c: "#c9d3dd", c2: "#6b7785", i: "🥈" },
    gold: { n: "🥇 Gold", c: "#ffc800", c2: "#e5762b", i: "🥇" },
    diamond: { n: "💎 Kim Cương", c: "#4fd1ff", c2: "#a855f7", i: "💎" },
    ruby: { n: "❤️ Ruby", c: "#ff4b6e", c2: "#a3124a", i: "💗" },
    galaxy: { n: "🌌 Galaxy", c: "#6d5dfc", c2: "#d946ef", i: "🌌" }
  };
  function gamesOf(row) { var g = rulesOf(row).games; var ks = Array.isArray(g) && g.length ? g.map(function (k) { return k || "vocab"; }) : GORD.slice(); return ks.filter(function (k) { return GAMES[k]; }); }
  function multi(row) { return gamesOf(row).length > 1; }
  function themeOf(row) { var ru = rulesOf(row), t0 = THEMES[ru.theme]; if (t0 && t0.c) return t0; var gs = gamesOf(row), a = GAMES[gs[0]] || GAMES.vocab, b = GAMES[gs[1]] || a; return { c: a.c, c2: multi(row) ? b.c : a.c, i: multi(row) ? "⭐" : a.i }; }
  function iconOf(row) { return rulesOf(row).icon || (THEMES[rulesOf(row).theme] && THEMES[rulesOf(row).theme].i) || (multi(row) ? themeOf(row).i : gm(row).i); }
  function descOf(row) { var ru = rulesOf(row), en = A() && A().uiLang && A().uiLang() === "en"; if (ru.desc) return ru.desc; if (!multi(row)) return en ? gm(row).de : gm(row).dv; return (en ? "Includes: " : "Gồm: ") + gamesOf(row).map(function (k) { return en ? GAMES[k].en : GAMES[k].vi; }).join(", "); }
  function gIcons(row) { if (!multi(row)) return ""; var gs = gamesOf(row); return '<span class="hl-gicons">' + gs.slice(0, 6).map(function (k) { return '<span title="' + esc(GAMES[k].vi) + '" style="--gc:' + GAMES[k].c + '">' + GAMES[k].i + "</span>"; }).join("") + (gs.length > 6 ? "<i>+" + (gs.length - 6) + "</i>" : "") + "</span>"; }
  function gameKey(row) { var g = rulesOf(row).games; var k = Array.isArray(g) && g.length ? g[0] || "vocab" : "vocab"; return GAMES[k] ? k : "vocab"; }
  function gm(row) { return GAMES[gameKey(row)]; }
  function gName(row) { var ru = rulesOf(row), m = gm(row); if (ru.name) return ru.name; if (multi(row)) { var t0 = THEMES[ru.theme]; return t0 && t0.c ? t0.n.replace(/^\S+\s/, "Sảnh ") : "Sảnh " + row.code; } return A() && A().uiLang && A().uiLang() === "en" ? m.en : m.vi; }
  function colorOf(row) { var c = rulesOf(row).color || themeOf(row).c; if (c) return c; var h = 0; String(row.code).split("").forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) >>> 0; }); return COLS[h % COLS.length]; }
  function statsOf(ch) {
    var o = { online: 0, rooms: [], playing: 0, av: [] }; if (!ch) return o;
    var seen = {}, addAv = function (n, a) { n = String(n || ""); if (!n || seen[n] || o.av.length >= 4) return; seen[n] = 1; o.av.push({ n: n, a: a }); };
    var ps = ch.presenceState();
    Object.keys(ps).forEach(function (k) {
      var p = ps[k][ps[k].length - 1]; if (!p) return;
      if (k.indexOf("u:") === 0) { o.online++; addAv(p.n, p.a); }
      else if (k.indexOf("r:") === 0 && p.code) { o.rooms.push(p); o.online += p.n || 0; if (p.phase === "play") o.playing++; (p.who || []).forEach(function (w) { addAv(w.n, w.a); }); }
    });
    return o;
  }
  function badgeOf(row) { var x = access(row); return x === "code" ? t("aCode") : x === "member" ? t("aMember") : t("aOpen"); }
  async function hall(openCode) {
    if (/[?&]closed=1/.test(location.search)) HL.closed = true;   /* về từ sảnh đang tắt để nâng cấp -> dòng chào thành thông báo tạm đóng */
    var a = A(); if (!a) return;
    try { if (a.G.ch) { a.G.ch.untrack(); a.sb.removeChannel(a.G.ch); } } catch (e) {}
    a.G.ch = null; a.G.room = null; a.G.st = null; a.G.isHost = false;
    HL.grp = new URLSearchParams(location.search).get("sanh") || null;
    try { history.replaceState(null, "", location.pathname + "?hall=1" + (HL.grp ? "&sanh=" + encodeURIComponent(HL.grp) : "") + emb()); } catch (e) {}
    var s = $("#s-hall");
    if (!s.dataset.built) {
      s.dataset.built = "1";
      s.innerHTML = '<div class="hl-head"><h1 class="hl-title"></h1><div class="hl-sub"></div><div class="hl-total" hidden></div></div><div class="hl-grid" id="hl-grid"></div>';
      s.addEventListener("click", function (e) {
        var lg = e.target.closest("[data-hlgo]"); if (lg) return go(lg.dataset.hlgo);
        var lw = e.target.closest("[data-hlwatch]"); if (lw) { window.open(location.pathname + "?room=" + encodeURIComponent(lw.dataset.hlwatch) + "&view=screen", "_blank"); return; }
        var dl = e.target.closest("[data-hldel]"); if (dl) { e.preventDefault(); e.stopPropagation(); return delSanh(dl.dataset.hldel); }   /* 🗑 TJ xoá sảnh — trước [data-hlg] vì nút nằm TRONG thẻ */
        var sg = e.target.closest("[data-hlg]"); if (sg) { var g1 = grpRows(sg.dataset.hlg); return g1.length === 1 ? cardClick(g1[0].code) : setGrp(sg.dataset.hlg); }   /* sảnh chỉ 1 level -> vào thẳng */
        if (e.target.closest("[data-hlback]")) return setGrp(null);
        var c = e.target.closest("[data-hl]"); if (c) cardClick(c.dataset.hl);
      });
    }
    var nm = a.G.me && a.G.me.name ? String(a.G.me.name).split(/\s+/).pop() : ""; $(".hl-title").textContent = nm ? t("hi").replace("{n}", nm) : t("hall"); $(".hl-sub").textContent = nm ? t("hiSub") : t("hallSub");
    a.show("s-hall");
    $("#hl-grid").className = "hl-grid"; $("#hl-grid").innerHTML = '<div class="hl-card hl-skel"><span class="hl-tile"></span><i></i><i></i><i></i></div>'.repeat(3);
    var r = await a.sb.from("game_rooms").select("id,code,title,scope,rules,created_at").eq("rules->>plaza", "true").order("created_at");
    var adm0 = isAdm();   /* 🛠 TJ thấy cả sảnh đang TẮT (mờ, nhãn 🔒, xếp cuối) — người chơi không thấy (TJ 2026-12-07) */
    HL.rows = (r.data || []).filter(function (x) { return !rulesOf(x).deleted && (adm0 || !rulesOf(x).hidden); });   /* 🗑 đã xoá: không ai thấy (dòng vẫn còn để giữ lịch sử điểm) */
    HL.rows = HL.rows.filter(function (x) { return !rulesOf(x).hidden; }).concat(HL.rows.filter(function (x) { return rulesOf(x).hidden; }));
    try { sessionStorage.setItem("tjwl_pz_solo", HL.rows.length === 1 ? "1" : "0"); } catch (e) {}
    if (HL.rows.length === 1 && !openCode && canEnter(HL.rows[0])) { location.replace(location.pathname + "?room=" + encodeURIComponent(HL.rows[0].code) + emb()); return; }   /* chỉ 1 sảnh 1 level: không có màn chọn level — tới thẳng màn sảnh (3 nút + phòng đang mở), KHÔNG tự vào phòng (TJ 2026-12-07) */   /* TJ 2026-12-07: chỉ 1 level đang mở -> vào thẳng, không qua màn chọn */
    var bySn = HL.grp && HL.rows.find(function (x) { return x.code === HL.grp; }); if (bySn) HL.grp = rulesOf(bySn).group || null;   /* link sảnh theo MÃ level -> đổi tên sảnh link vẫn chạy */
    if (openCode) { var oh = HL.rows.find(function (x) { return x.code === openCode; }); if (oh && rulesOf(oh).group) { HL.grp = rulesOf(oh).group; try { history.replaceState(null, "", location.pathname + "?hall=1&sanh=" + encodeURIComponent(HL.grp) + emb()); } catch (e) {} } }
    if (HL.grp && grpRows(HL.grp).length === 1 && !openCode) { HL.grp = null; try { history.replaceState(null, "", location.pathname + "?hall=1" + emb()); } catch (e) {} }   /* sảnh 1 level: không có màn chọn level */
    paintHall();
    HL.rows.slice(0, 16).forEach(function (row) {
      if (HL.chs[row.code]) return;
      var ch = a.sb.channel("plaza:" + row.code, { config: { presence: { key: "v:" + Math.random().toString(36).slice(2, 8) } } });
      ch.on("presence", { event: "sync" }, function () { clearTimeout(HL.t); HL.t = setTimeout(function () { paintHall(); paintPreview(); }, 150); });
      ch.subscribe(function (x) { if (x === "SUBSCRIBED") ch.track({ t: "v" }); }); HL.chs[row.code] = ch;   /* phải track (khoá v:, không đếm) thì server mới gửi danh sách presence */
    });
    if (openCode) { var hit = HL.rows.find(function (x) { return x.code === openCode; }); if (hit) preview(hit); }
  }
  /* 🏢 1 sảnh = 1 thẻ ngoài; bấm vào mới thấy các level (TJ 2026-12-07) */
  function setGrp(v) {
    HL.grp = v || null; HL.shown = false;
    try { history.replaceState(null, "", location.pathname + "?hall=1" + (HL.grp ? "&sanh=" + encodeURIComponent(HL.grp) : "") + emb()); } catch (e) {}
    paintHall(); try { window.scrollTo(0, 0); } catch (e) {}
  }
  var RANK = { free: 1, silver: 2, gold: 3, ruby: 4, galaxy: 5, diamond: 6 };
  function lvSort(a, b) { return (RANK[rulesOf(a).theme] || 9) - (RANK[rulesOf(b).theme] || 9) || String(a.created_at).localeCompare(String(b.created_at)); }
  function grpRows(k) { return HL.rows.filter(function (x) { return rulesOf(x).group === k; }).sort(lvSort); }
  function grpIcon(rs) { var x = rs.map(function (r) { return rulesOf(r).gIcon; }).filter(Boolean)[0]; return x || "🏢"; }
  function grpDesc(rs) { return rs.map(function (r) { return rulesOf(r).gDesc; }).filter(Boolean)[0] || ""; }
  /* 🔥 Sảnh đang có người lên đầu (TJ 2026-12-07): đang mở trước đang tắt, rồi đông người, nhiều phòng; bằng nhau giữ thứ tự cũ */
  function rowsOfKey(k) { return String(k).charAt(0) === "#" ? HL.rows.filter(function (x) { return x.code === String(k).slice(1); }) : grpRows(k); }
  function actOf(rs) { var on = 0, rm = 0; rs.forEach(function (r) { var st = statsOf(HL.chs[r.code]); on += st.online; rm += st.rooms.length; }); return { off: rs.every(function (r) { return rulesOf(r).hidden; }) ? 1 : 0, on: on, rm: rm }; }
  function actCmp(a, b) { return a.off - b.off || b.on - a.on || b.rm - a.rm; }
  function delBtn(k) {
    if (!isAdm()) return "";
    var arm = HL.delArm && HL.delArm.k === k && Date.now() < HL.delArm.until;
    return '<span class="hl-del' + (arm ? " arm" : "") + '" role="button" tabindex="0" data-hldel="' + esc(k) + '" title="' + esc(t("del")) + '" aria-label="' + esc(t("del")) + '">' + (arm ? esc(t("delQ")) : "🗑") + "</span>";
  }
  /* 🗑 Xoá sảnh (chỉ TJ): bấm 2 lần trong 4 giây (không dùng hộp hỏi của trình duyệt). XOÁ MỀM: đánh dấu rules.deleted + hidden,
     KHÔNG xoá dòng game_rooms — xoá thật sẽ kéo theo (cascade) ván/điểm đã chơi ở sảnh. Khôi phục: bỏ "deleted" trong rules. */
  async function delSanh(k) {
    if (!isAdm()) return;
    var rs = rowsOfKey(k); if (!rs.length) return;
    clearTimeout(HL.delT);
    if (!HL.delArm || HL.delArm.k !== k || Date.now() > HL.delArm.until) {
      HL.delArm = { k: k, until: Date.now() + 4000 }; paintHall();
      HL.delT = setTimeout(function () { HL.delArm = null; paintHall(); }, 4100); return;
    }
    HL.delArm = null;
    var a = A(), now = new Date().toISOString(), err = null, name = k.charAt(0) === "#" ? gName(rs[0]) : k;
    for (var i = 0; i < rs.length; i++) {
      var ru = Object.assign({}, rulesOf(rs[i]), { deleted: now, hidden: true });
      var u = await a.sb.from("game_rooms").update({ rules: ru }).eq("id", rs[i].id);
      if (u.error) { err = u.error; break; }
      rs[i].rules = ru;
      try { if (HL.chs[rs[i].code]) { a.sb.removeChannel(HL.chs[rs[i].code]); delete HL.chs[rs[i].code]; } } catch (e) {}
    }
    HL.rows = HL.rows.filter(function (x) { return !rulesOf(x).deleted; });
    HL.msg = err ? t("delErr") + err.message : t("delOk").replace("{n}", name);
    clearTimeout(HL.msgT); HL.msgT = setTimeout(function () { HL.msg = ""; paintHall(); }, 6000);
    if (HL.grp && !grpRows(HL.grp).length) setGrp(null); else paintHall();
  }
  function sanhCard(k, idx, anim) {
    var rs = grpRows(k), lo = rs[0], hi = rs[rs.length - 1], on = 0, rm = 0, avs = [];
    rs.forEach(function (r) { var st = statsOf(HL.chs[r.code]); on += st.online; rm += st.rooms.length; st.av.forEach(function (w) { if (avs.length < 4 && !avs.some(function (v) { return v.n === w.n; })) avs.push(w); }); });
    var pills = rs.map(function (r) { var ok = canEnter(r); return '<span class="hl-lvpill' + (ok ? "" : " lk") + (rulesOf(r).hidden ? " off" : "") + '" style="--hc:' + esc(colorOf(r)) + '">' + esc(iconOf(r)) + " " + esc(gName(r)) + (ok ? "" : " 🔒") + "</span>"; }).join("");
    var off = rs.every(function (r) { return rulesOf(r).hidden; });
    var av0 = avs.map(function (w) { return '<span class="hl-av" title="' + esc(w.n) + '">' + av(w.a) + "</span>"; }).join("");
    return '<button type="button" class="hl-card hl-open hl-sanh' + (off ? " hl-off" : "") + (anim ? " hl-in" : "") + '" data-hlg="' + esc(k) + '" style="--hc:' + esc(colorOf(lo)) + ";--hc2:" + esc(colorOf(hi)) + ";--i:" + idx + '">' +
      '<span class="hl-top"><span class="hl-tile">' + esc(grpIcon(rs)) + '</span>' + delBtn(k) + (off ? '<span class="hl-pill hl-offp">' + esc(t("off")) + "</span>" : "") + (rs.length > 1 ? '<span class="hl-pill">' + rs.length + " " + esc(t("lvN")) + "</span>" : "") + "</span>" +
      '<b class="hl-name">' + esc(k) + "</b>" + (grpDesc(rs) ? '<span class="hl-desc">' + esc(grpDesc(rs)) + "</span>" : "") +
      (rs.length > 1 ? '<span class="hl-lvpills">' + pills + "</span>" : "") +
      '<span class="hl-foot"><span class="hl-live' + (on ? " on" : "") + '"><i></i>' + (av0 ? '<span class="hl-avs">' + av0 + "</span>" : "") + on + " " + esc(t("live")) + '<span class="hl-rm"> · ' + rm + " " + esc(t("rooms")) + "</span></span>" +
      '<span class="hl-cta fx-wave">' + esc(rs.length > 1 ? t("ctaSanh") : t("ctaGo")) + "</span></span></button>";
  }
  function paintHall() {
    var g = $("#hl-grid"); if (!g) return;
    if (!HL.rows.length) { g.innerHTML = '<div class="hl-none"><span>🏠</span><p>' + esc(t("empty")) + "</p></div>"; return; }
    var anim = !HL.shown; HL.shown = true;   /* chỉ lần vẽ đầu có hiệu ứng hiện lần lượt (presence vẽ lại liên tục) */
    var hot = null, mx = 0; HL.rows.forEach(function (r) { var n0 = statsOf(HL.chs[r.code]).online; if (n0 > mx) { mx = n0; hot = r.code; } });
    var tot = 0; HL.rows.forEach(function (r) { tot += statsOf(HL.chs[r.code]).online; });
    var tt = $(".hl-total"); if (tt) { tt.textContent = tot ? "🟢 " + tot + " " + t("live") : ""; tt.hidden = !tot; }
    g.className = "hl-groups";
    var card = function (row, idx) {
      var ru = rulesOf(row), st = statsOf(HL.chs[row.code]), acc = access(row), ok = canEnter(row), col = colorOf(row);
      var sc = [];   /* TJ 2026-12-07: bỏ chip tên bộ từ vựng trên thẻ level */
      var lock = acc !== "open" && !ok, off1 = !!ru.hidden;
      var avs = st.av.map(function (w) { return '<span class="hl-av" title="' + esc(w.n) + '">' + av(w.a) + "</span>"; }).join("");
      var pill = acc !== "open" && ok ? (isAdm() && !keys()[row.code] ? t("aAdmin") : t("unlocked")) : badgeOf(row);
      var cta = !lock ? t("ctaGo") : acc === "member" ? t("ctaAsk") : t("ctaCode");
      if (off1) pill = t("off");
      return '<button type="button" class="hl-card hl-' + acc + (off1 ? " hl-off" : "") + (lock ? " hl-locked" : "") + (anim ? " hl-in" : "") + (row.code === hot ? " hl-hot" : "") + '" data-hl="' + esc(row.code) + '" style="--hc:' + esc(col) + ";--hc2:" + esc(themeOf(row).c2 || col) + ";--i:" + idx + '">' +
        (row.code === hot ? '<span class="hl-hotchip">' + esc(t("hot")) + "</span>" : "") +
        '<span class="hl-top"><span class="hl-tile">' + esc(iconOf(row)) + '</span>' + delBtn("#" + row.code) + '<span class="hl-pill">' + esc(pill) + "</span></span>" +
        '<b class="hl-name">' + esc(gName(row)) + "</b>" +
        '<span class="hl-desc">' + esc(descOf(row)) + "</span>" + gIcons(row) +
        '<span class="hl-chips">' + (!multi(row) && gm(row).ai ? '<span class="hl-chip hl-ai">' + esc(t("ai")) + "</span>" : "") + (multi(row) || gameKey(row) === "vocab" || gameKey(row) === "dict" ? sc : []).map(function (x) { return '<span class="hl-chip">' + esc(x) + "</span>"; }).join("") + "</span>" +
        '<span class="hl-foot"><span class="hl-live' + (st.online ? " on" : "") + '"><i></i>' + (avs ? '<span class="hl-avs">' + avs + "</span>" : "") + st.online + " " + esc(t("live")) + '<span class="hl-rm"> · ' + st.rooms.length + " " + esc(t("rooms")) + "</span></span>" +
        '<span class="hl-cta' + (lock ? "" : " fx-wave") + '">' + esc(cta) + "</span></span>" +
        "</button>";
    };
    /* 🔴 Đang chơi: gom phòng của MỌI game ra ngoài (TJ 2026-12-07) — phòng đang chơi trước, đông trước */
    var live = [];
    HL.rows.forEach(function (row) { statsOf(HL.chs[row.code]).rooms.forEach(function (r) { live.push({ r: r, row: row }); }); });
    live.sort(function (x, y) { return (y.r.phase === "play") - (x.r.phase === "play") || (y.r.n || 0) - (x.r.n || 0); });
    if (HL.grp && !grpRows(HL.grp).length) HL.grp = null;
    var gAll = {}; HL.rows.forEach(function (x) { gAll[rulesOf(x).group || ("#" + x.code)] = 1; }); var only = Object.keys(gAll); HL.solo = only.length === 1 && only[0].charAt(0) !== "#";   /* TJ 2026-12-07: mới công bố 1 sảnh -> vào thẳng sảnh đó */
    if (HL.solo) HL.grp = only[0];
    if (HL.grp) live = live.filter(function (x) { return rulesOf(x.row).group === HL.grp; });
    /* 🔴 Đang chơi dạng hàng mảnh (TJ 2026-12-07 "nhỏ gọn thanh mảnh, 1 màn hình xem được nhiều phòng") */
    var lv = live.slice(0, 30).map(function (x) {
      var r = x.r, row = x.row, ok = canEnter(row), duel = r.kind === "duel", full = duel ? (r.n || 0) >= 2 : (r.n || 0) >= 8;
      var gk = GAMES[r.g] ? r.g : gameKey(row), G0 = GAMES[gk], en = A().uiLang() === "en", play = r.phase === "play";
      var who = (r.who || []).slice(0, 3).map(function (w) { return '<span class="hl-av" title="' + esc(w.n) + '">' + av(w.a) + "</span>"; }).join("");
      var sub = (en ? G0.en : G0.vi) + " · " + (HL.grp ? "" : (rulesOf(row).group ? rulesOf(row).group + " · " : "")) + iconOf(row) + " " + gName(row) + " · " + (duel ? "⚔ " : "") + (r.owner || "?");
      return '<div class="hl-lv' + (play ? " on" : "") + '" style="--gc:' + G0.c + '">' +
        '<span class="hl-lvic" aria-hidden="true">' + G0.i + "</span>" +
        '<span class="hl-lvtx"><b>' + esc(r.title || t("nopick")) + "</b><small>" + esc(sub) + "</small></span>" +
        '<span class="hl-lvst' + (play ? " on" : "") + '" title="' + esc(play ? t("play") : t("wait")) + '"><i></i>' + (r.n || 0) + "/" + (duel ? 2 : 8) + "</span>" +
        '<span class="hl-lvwho">' + who + "</span>" +
        '<span class="hl-lvbtns"><button type="button" class="hl-lvbtn hl-lvw" data-hlwatch="' + esc(r.code) + '" title="' + esc(t("liveWatch")) + '" aria-label="' + esc(t("liveWatch")) + '">👀</button>' +
        (ok && !full ? '<button type="button" class="hl-lvbtn" data-hlgo="' + esc(r.code) + '">' + esc(t("liveJoin")) + "</button>" : "") + "</span></div>";
    }).join("");
    if (HL.grp && !grpRows(HL.grp).length) HL.grp = null;
    var gk0 = {}; HL.rows.forEach(function (x) { var k = rulesOf(x).group || ("#" + x.code); gk0[k] = gk0[k] || !rulesOf(x).hidden; }); var nAll = Object.keys(gk0).length, nOff = Object.keys(gk0).filter(function (k) { return !gk0[k]; }).length, nRm = live.length, nOn = tot;   /* đếm theo SẢNH (gom level cùng group) */
    var admBar = isAdm() ? '<div class="hl-admbar"><b>🛠 ' + esc(t("admT")) + "</b><span>" + esc(t("admS").replace("{a}", nAll - nOff).replace("{b}", nOff).replace("{r}", nRm).replace("{o}", nOn)) + "</span>" + (HL.msg ? '<span class="hl-admmsg">' + esc(HL.msg) + "</span>" : "") + "</div>" : "";
    var html = admBar + (lv ? '<section class="hl-livebox"><h2 class="hl-sec">' + esc(t("liveH")) + " · " + live.length + '</h2><div class="hl-lvrow">' + lv + "</div></section>" : "");
    var order = HL.rows.map(function (row, idx) { return { row: row, idx: idx }; });
    var n = 0, sb1 = $(".hl-sub"); if (sb1 && !HL.grp) sb1.textContent = HL.closed ? t("closed") : A().G.me && A().G.me.name ? t("hiSub") : t("hallSub");
    if (HL.grp) {   /* trong 1 sảnh: hero + các level */
      var gr = grpRows(HL.grp);
      g.innerHTML = '<div class="hl-sview">' + (HL.solo ? "" : '<button type="button" class="g-bplnk hl-sback" data-hlback>' + esc(t("backAll")) + "</button>") +
        (lv ? html : "") + '<section class="hl-grp"><h2 class="hl-sec">' + esc(t("lvH")) + '</h2><div class="hl-grid">' + gr.map(function (r, i) { return card(r, i); }).join("") + "</div></section></div>";
      var sub0 = $(".hl-sub"); if (sub0) sub0.textContent = HL.closed ? t("closed") : grpIcon(gr) + " " + HL.grp + (grpDesc(gr) ? " · " + grpDesc(gr) : "");   /* TJ 2026-12-07: bỏ khung hero, tên sảnh lên dòng chào */
      return;
    }
    /* 🏢 Sảnh có level (TJ 2026-12-07): các thẻ cùng rules.group gom 1 khối, xếp Free → Silver → … → Kim Cương */
    var gseen = [], gl = {};
    order.forEach(function (x) { var k = rulesOf(x.row).group; if (!k) return; if (!gl[k]) { gl[k] = []; gseen.push(k); } gl[k].push(x); });
    order = order.filter(function (x) { return !rulesOf(x.row).group; });
    var tiers = order.filter(function (x) { return multi(x.row); });
    var tops = gseen.map(function (k, i) { return { k: k, i: i, a: actOf(grpRows(k)) }; }).concat(tiers.map(function (x, i) { return { x: x, i: gseen.length + i, a: actOf([x.row]) }; }));
    tops.sort(function (p, q) { return actCmp(p.a, q.a) || p.i - q.i; });
    var top = tops.map(function (o) { return o.k != null ? sanhCard(o.k, n++, anim) : card(o.x.row, n++); });
    if (top.length) html += '<section class="hl-grp"><h2 class="hl-sec">' + esc(t("sanhH")) + '</h2><div class="hl-grid">' + top.join("") + "</div></section>";
    CATS.forEach(function (c) {
      var rs = order.filter(function (x) { return !multi(x.row) && gm(x.row).g === c; }).sort(function (a, b) { return actCmp(actOf([a.row]), actOf([b.row])) || GORD.indexOf(gameKey(a.row)) - GORD.indexOf(gameKey(b.row)) || a.idx - b.idx; });
      if (!rs.length) return;
      html += '<section class="hl-grp"><h2 class="hl-sec">' + esc(t("cat" + c.toUpperCase())) + '</h2><div class="hl-grid">' + rs.map(function (x) { return card(x.row, n++); }).join("") + "</div></section>";
    });
    g.innerHTML = html;
  }
  function cardClick(code) {
    var row = HL.rows.find(function (x) { return x.code === code; }); if (!row) return;
    if (canEnter(row)) return go(code);
    preview(row);
  }
  var PV = { row: null };
  function preview(row) {
    PV.row = row;
    var old = document.getElementById("hl-pv"); if (old) old.remove();
    var ru = rulesOf(row), acc = access(row);
    var d = document.createElement("div"); d.id = "hl-pv"; d.className = "pz-modal"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", ru.name || row.code);
    d.innerHTML = '<div class="g-card pz-mbox hl-pv" style="--hc:' + esc(colorOf(row)) + '">' +
      '<div class="hl-pvhead"><span class="hl-ic">' + esc(ru.icon || "🎮") + '</span><div><b>' + esc(ru.name || row.code) + '</b><div class="g-sub">' + esc(badgeOf(row)) + (ru.desc ? " · " + esc(ru.desc) : "") + "</div></div></div>" +
      '<h4>' + esc(t("pvLive")) + '</h4><div class="hl-pvrooms" id="hl-pvrooms"></div>' +
      '<div class="g-row hl-pvcode"><input class="g-input" id="hl-code" maxlength="20" autocomplete="off" placeholder="' + esc(t("codeP")) + '" aria-label="' + esc(t("codeP")) + '"><button type="button" class="g-btn" data-pv="unlock">' + esc(t("unlock")) + "</button></div>" +
      '<p class="g-sub" id="hl-msg" role="status" aria-live="polite"></p>' +
      (acc === "member" ? '<details class="hl-ask"><summary>' + esc(t("askH")) + '</summary><textarea class="g-input" rows="3" maxlength="500" placeholder="' + esc(t("askP")) + '" aria-label="' + esc(t("askP")) + '"></textarea><button type="button" class="g-btn g-btn-soft" data-pv="ask">' + esc(t("askSend")) + "</button></details>" : "") +
      '<div class="g-row"><button type="button" class="g-btn g-btn-soft" data-pv="x">' + esc(t("close")) + "</button></div></div>";
    document.body.appendChild(d);
    paintPreview();
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") d.remove(); if (e.key === "Enter" && e.target.id === "hl-code") { e.preventDefault(); unlock(d); } });
    d.addEventListener("click", function (e) {
      if (e.target === d) return d.remove();
      var w = e.target.closest("[data-pvwatch]"); if (w) { window.open(location.pathname + "?room=" + encodeURIComponent(w.dataset.pvwatch) + "&view=screen", "_blank"); return; }
      var b = e.target.closest("[data-pv]"); if (!b) return;
      if (b.dataset.pv === "x") return d.remove();
      if (b.dataset.pv === "unlock") return unlock(d);
      if (b.dataset.pv === "ask") return ask(d, b);
    });
    setTimeout(function () { var i = $("#hl-code"); if (i) i.focus(); }, 50);
  }
  function paintPreview() {
    var box = $("#hl-pvrooms"); if (!box || !PV.row) return;
    var rs = statsOf(HL.chs[PV.row.code]).rooms;
    if (!rs.length) { box.innerHTML = '<p class="g-sub">' + esc(t("pvNone")) + "</p>"; return; }
    box.innerHTML = rs.slice(0, 6).map(function (r) {
      return '<div class="hl-pvroom"><span>' + (r.kind === "duel" ? "⚔ " : "🎮 ") + esc(r.owner) + ' · <span class="g-sub">' + esc(r.title || t("nopick")) + " · " + (r.n || 0) + " " + esc(t("players")) + "</span></span>" +
        (r.phase === "play" ? '<button type="button" class="g-btn g-btn-soft g-btn-sm" data-pvwatch="' + esc(r.code) + '">' + esc(t("pvWatch")) + "</button>" : '<span class="pz-badge">' + esc(t("wait")) + "</span>") + "</div>";
    }).join("");
  }
  async function unlock(d) {
    var i = $("#hl-code"), m = $("#hl-msg"), row = PV.row, ru = rulesOf(row); if (!i || !row) return;
    var v = i.value.trim(); if (!v) { i.focus(); return; }
    var h = await hash(row.code, v);
    if (!ru.codeHash || h !== ru.codeHash) { m.textContent = t("badCode"); i.select(); return; }
    setKey(row.code, h); m.textContent = t("unlocked"); setTimeout(function () { d.remove(); go(row.code); }, 400);
  }
  async function ask(d, b) {
    var a = A(), ta = d.querySelector(".hl-ask textarea"), m = $("#hl-msg"), note = (ta.value || "").trim();
    if (!note) { ta.focus(); return; }
    b.disabled = true;
    var row = { room_code: PV.row.code, player_id: a.G.me ? a.G.me.id : null, player_name: a.G.me ? a.G.me.name : null, ua: navigator.userAgent.slice(0, 300), note: "[Xin vào sảnh " + PV.row.code + "] " + note.slice(0, 500), info: { kind: "unlock", plaza: PV.row.code, ui: a.uiLang(), at: new Date().toISOString() } };
    var r = await a.sb.from("game_issues").insert(row);
    if (!r.error) { m.textContent = t("askOk"); ta.value = ""; b.disabled = false; return; }
    try { await navigator.clipboard.writeText(row.note); } catch (x) {}
    m.textContent = t("bugCopy"); b.disabled = false;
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

  /* ❄ Tuyết rơi mùa Giáng sinh (TJ 2026-12-07): 1/12 – 6/1; nút ❄ góc dưới để tắt / bật (nhớ theo máy) */
  (function snow() {
    try {
      var d = new Date(), m = d.getMonth(), dd = d.getDate();
      if (!(m === 11 || (m === 0 && dd <= 6))) return;
      if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var KEY = "tjwl_snow_off_v1", box = null;
      var make = function () {
        box = document.createElement("div"); box.id = "fx-snow"; box.setAttribute("aria-hidden", "true");
        var h = ""; for (var i = 0; i < 42; i++) { var sz = 6 + Math.random() * 12; h += '<i style="left:' + (Math.random() * 100).toFixed(1) + "%;font-size:" + sz.toFixed(0) + "px;animation-duration:" + (7 + Math.random() * 9).toFixed(1) + "s," + (2.5 + Math.random() * 3).toFixed(1) + "s;animation-delay:-" + (Math.random() * 14).toFixed(1) + "s,-" + (Math.random() * 3).toFixed(1) + "s;opacity:" + (0.45 + Math.random() * 0.5).toFixed(2) + '">' + (Math.random() < 0.35 ? "❅" : "•") + "</i>"; }
        box.innerHTML = h; document.body.appendChild(box);
      };
      var btn = document.createElement("button"); btn.type = "button"; btn.id = "fx-snowbtn";
      var paint = function () { var off = localStorage.getItem(KEY) === "1"; btn.textContent = off ? "❄️" : "☃️"; btn.title = off ? "Bật tuyết rơi" : "Tắt tuyết rơi"; btn.setAttribute("aria-label", btn.title); if (off && box) { box.remove(); box = null; } if (!off && !box) make(); };
      btn.addEventListener("click", function () { localStorage.setItem(KEY, localStorage.getItem(KEY) === "1" ? "0" : "1"); paint(); });
      var go0 = function () { document.body.appendChild(btn); paint(); };
      if (document.body) go0(); else document.addEventListener("DOMContentLoaded", go0);
    } catch (e) {}
  })();
  window.Plaza = { GAMES: GAMES, THEMES: THEMES, open: open, hall: hall, hash: hash, roomTick: roomTick, duelPeer: duelPeer, report: report, repaint: function () { if (P.row) { paintLang(); paint(); paintChat(); } } };
})();
