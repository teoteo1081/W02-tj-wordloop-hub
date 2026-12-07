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
    vi: { title: "🏠 Sảnh", online: "người đang online", none: "Bấm Chơi ngay để mở phòng đầu tiên. Ai vào sảnh cũng thấy và vào chơi cùng bạn.", create: "＋ Tạo phòng", quick: "⚡ Chơi ngay", duel: "⚔ Thách đấu 1-1",
      quickSub: "Vào phòng đang chờ hoặc mở phòng mới", createSub: "Tự chọn bài học", duelSub: "Đấu nhanh 3 phút", roomsH: "Phòng đang mở", emptyH: "Sảnh đang trống", chatH: "Trò chuyện cả sảnh", chatEmpty: "Chưa có tin nhắn. Chào mọi người một câu nhé!", duelTag: "Đấu 1-1",
      wait: "ĐANG CHỜ", play: "ĐANG CHƠI", join: "Vào →", watch: "👀 Xem", accept: "⚔ Nhận →", roomOf: "Phòng của ", duelOf: " thách đấu", duelWait: "chờ đối thủ", duelOn: "đang đấu",
      vocab: "🎮 Từ vựng", nopick: "chưa chọn bài", chat: "Nhắn cả sảnh…", send: "Gửi", bug: "🐞 Báo lỗi", rules: "Học: ", creating: "Đang tạo phòng…", err: "Không tạo được phòng: ",
      bugH: "🐞 Báo lỗi cho TJ", bugP: "Mô tả ngắn: lỗi gì, lúc nào (vd: bật mic mà người khác không nghe)…", bugSend: "Gửi", bugCancel: "Huỷ", bugOk: "✓ Đã gửi, cảm ơn bạn!", bugCopy: "Chưa gửi lên được — đã copy nội dung, bạn dán gửi TJ qua Zalo nhé.",
      players: "người", full: "Đủ người", wait2: "Chờ 2 giây rồi gửi tiếp…",
      hall: "🏠 Các Sảnh", hallSub: "Chọn một sảnh để chơi cùng mọi người", back: "← Các Sảnh", aOpen: "Mở", aCode: "Cần mã", aMember: "Thành viên", aAdmin: "Admin",
      live: "đang online", rooms: "phòng", playing: "đang chơi", noPz: "Chưa có sảnh nào.", enter: "Vào sảnh →", unlocked: "✓ Đã mở khoá",
      pvLive: "Đang diễn ra", pvNone: "Chưa có ván nào đang chơi. Lát quay lại nhé!", hot: "🔥 Đông nhất", ctaGo: "Vào chơi", ctaCode: "Nhập mã", ctaAsk: "Xin vào", empty: "Chưa có sảnh nào mở. TJ sẽ mở sớm thôi!", pvWatch: "Xem", codeP: "Nhập mã sảnh", unlock: "Mở khoá", badCode: "Mã chưa đúng.",
      askH: "Xin vào sảnh này", askP: "Lời nhắn cho TJ (tên, bạn muốn học gì…)", askSend: "Gửi TJ", askOk: "✓ Đã gửi. TJ sẽ gửi mã cho bạn.", close: "Đóng", vocabOf: "Từ vựng: " },
    en: { title: "🏠 Plaza", online: "online", none: "Tap Play now to open the first room. Anyone in this plaza can see it and join you.", create: "＋ New room", quick: "⚡ Play now", duel: "⚔ 1v1 Duel",
      quickSub: "Join an open room or start a new one", createSub: "Host and pick lessons", duelSub: "Quick 3-minute match", roomsH: "Open rooms", emptyH: "No rooms open yet", chatH: "Plaza chat", chatEmpty: "No messages yet. Say hello to everyone!", duelTag: "1v1 Duel",
      wait: "WAITING", play: "PLAYING", join: "Join →", watch: "👀 Watch", accept: "⚔ Accept →", roomOf: "Room of ", duelOf: " challenges", duelWait: "waiting for an opponent", duelOn: "in a duel",
      vocab: "🎮 Vocabulary", nopick: "no lesson picked yet", chat: "Message the plaza…", send: "Send", bug: "🐞 Report a problem", rules: "Learning: ", creating: "Creating room…", err: "Could not create the room: ",
      bugH: "🐞 Report a problem to TJ", bugP: "Short description: what went wrong, when (e.g. mic on but others can't hear me)…", bugSend: "Send", bugCancel: "Cancel", bugOk: "✓ Sent, thank you!", bugCopy: "Could not send — the report was copied, please paste it to TJ.",
      players: "players", full: "Full", wait2: "Wait 2 seconds before sending again…",
      hall: "🏠 Plazas", hallSub: "Pick a plaza to play with everyone", back: "← Plazas", aOpen: "Open", aCode: "Code needed", aMember: "Members", aAdmin: "Admin",
      live: "online", rooms: "rooms", playing: "playing", noPz: "No plazas yet.", enter: "Enter plaza →", unlocked: "✓ Unlocked",
      pvLive: "Happening now", pvNone: "No games running right now. Check back soon!", hot: "🔥 Busiest", ctaGo: "Play", ctaCode: "Enter code", ctaAsk: "Ask to join", empty: "No plazas open yet. TJ will open one soon!", pvWatch: "Watch", codeP: "Plaza code", unlock: "Unlock", badCode: "Wrong code.",
      askH: "Ask to join", askP: "Message to TJ (your name, what you want to learn…)", askSend: "Send to TJ", askOk: "✓ Sent. TJ will send you a code.", close: "Close", vocabOf: "Vocabulary: " }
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
    if (!canEnter(row)) return hall(row.code);   /* sảnh khoá: về Các Sảnh + mở thẻ xem trước */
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
      '<div class="pz-topbar">' +
        '<button type="button" class="pz-backhall" data-pz="hall"></button>' +
      '</div>' +
      '<div class="pz-head">' +
        '<div class="pz-hleft">' +
          '<span class="pz-tile" aria-hidden="true"></span>' +
          '<div class="pz-hmeta">' +
            '<h1 class="pz-title"></h1>' +
            '<p class="pz-desc" hidden></p>' +
            '<div class="pz-rules"></div>' +
          '</div>' +
        '</div>' +
        '<div class="pz-online"></div>' +
      '</div>' +
      '<div class="pz-acts">' +
        '<button type="button" class="pz-act pz-act-main" data-pz="quick"></button>' +
        '<button type="button" class="pz-act pz-act-sub" data-pz="create"></button>' +
        '<button type="button" class="pz-act pz-act-duel" data-pz="duel"></button>' +
      '</div>' +
      '<div class="g-sub pz-msg" id="pz-msg" role="status" aria-live="polite"></div>' +
      '<div class="pz-body">' +
        '<div class="pz-rooms-sec">' +
          '<div class="pz-sechead">' +
            '<h2 class="pz-sech"></h2>' +
            '<span class="pz-rcnt" hidden></span>' +
          '</div>' +
          '<div class="pz-rooms" id="pz-rooms"></div>' +
        '</div>' +
        '<div class="pz-chat">' +
          '<div class="pz-chhead"><span class="pz-chtitle"></span></div>' +
          '<div class="pz-msgs" id="pz-msgs"></div>' +
          '<div class="pz-in">' +
            '<input class="g-input" id="pz-text" maxlength="200" autocomplete="off">' +
            '<button type="button" class="pz-send" data-pz="send"></button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="pz-foot">' +
        '<button type="button" class="pz-bugbtn" data-pz="bug"></button>' +
      '</div>';
    s.addEventListener("click", onClick);
    $("#pz-text").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); sendChat(); } });
  }
  function paintStatic() {
    var s = $("#s-plaza"); if (!s || !P.row) return;
    var ru = rulesOf(P.row);
    s.style.setProperty("--hc", colorOf(P.row));
    var icBack = '<svg class="pz-svg pz-svg-bk" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M12.5 8h-9M7 4.5L3.5 8 7 11.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var icBolt = '<svg class="pz-svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M11.3 2.2L4.2 11h5.1l-.9 6.8L15.8 9h-5.1l.6-6.8z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="currentColor" fill-opacity=".18"/></svg>';
    var icPlus = '<svg class="pz-svg" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 3.8v10.4M3.8 9h10.4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
    var icSword = '<svg class="pz-svg" width="17" height="17" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13.5 2.5L2.8 13.2M3.8 9.2l3 3M2.5 2.5l10.7 10.7M12.2 9.2l-3 3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var icChat = '<svg class="pz-svg" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 3.5h10A1.5 1.5 0 0 1 14.5 5v5.8A1.5 1.5 0 0 1 13 12.3H6.6L3.4 14.5v-2.2H3A1.5 1.5 0 0 1 1.5 10.8V5A1.5 1.5 0 0 1 3 3.5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    var icSend = '<svg class="pz-svg" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M14 2.5L7.4 9.1M14 2.5l-4 11-2.6-4.4-4.4-2.6 11-4z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    var tile = $(".pz-tile", s); if (tile) tile.textContent = ru.icon || "🏠";
    $(".pz-title", s).textContent = ru.name || t("title").replace(/^\S+\s/, "") + " " + P.row.code;
    var desc = $(".pz-desc", s);
    if (desc) { desc.textContent = ru.desc || ""; desc.hidden = !ru.desc; }

    var vocabLbl = t("vocab").replace(/^\S+\s/, "");
    var sc = (P.row.scope || []).map(function (x) { return x.title; }).filter(Boolean);
    $(".pz-rules", s).innerHTML =
      '<span class="pz-rlbl">' + esc(t("rules").trim()) + '</span>' +
      '<span class="pz-chip pz-chip-main">' + esc(vocabLbl) + '</span>' +
      sc.slice(0, 4).map(function (x) { return '<span class="pz-chip">' + esc(x) + '</span>'; }).join("") +
      (sc.length > 4 ? '<span class="pz-chip pz-chip-more">+' + (sc.length - 4) + '</span>' : "");

    $('[data-pz="hall"]', s).innerHTML = icBack + '<span>' + esc(t("back").replace(/^←\s*/, "")) + '</span>';
    $('[data-pz="quick"]', s).innerHTML = '<span class="pz-act-ic">' + icBolt + '</span><span class="pz-act-tx"><b>' + esc(t("quick").replace(/^⚡\s*/, "")) + '</b><small>' + esc(t("quickSub")) + '</small></span>';
    $('[data-pz="create"]', s).innerHTML = '<span class="pz-act-ic">' + icPlus + '</span><span class="pz-act-tx"><b>' + esc(t("create").replace(/^＋\s*/, "")) + '</b><small>' + esc(t("createSub")) + '</small></span>';
    $('[data-pz="duel"]', s).innerHTML = '<span class="pz-act-ic">' + icSword + '</span><span class="pz-act-tx"><b>' + esc(t("duel").replace(/^⚔\s*/, "")) + '</b><small>' + esc(t("duelSub")) + '</small></span>';
    $(".pz-sech", s).textContent = t("roomsH");
    $(".pz-chtitle", s).innerHTML = icChat + '<span>' + esc(t("chatH")) + '</span>';
    $('[data-pz="send"]', s).innerHTML = '<span>' + esc(t("send")) + '</span>' + icSend;
    var inp = $("#pz-text"); inp.placeholder = t("chat"); inp.setAttribute("aria-label", t("chat"));
    var msgs = $("#pz-msgs"); if (msgs) msgs.dataset.empty = t("chatEmpty");
    $('[data-pz="bug"]', s).textContent = t("bug");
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
    var s = $("#s-plaza"); if (!s || s.hidden) return;
    paintStatic();
    var on = onlineCount();
    var ol = $(".pz-online", s);
    if (ol) {
      ol.classList.toggle("on", on > 0);
      ol.innerHTML = '<i class="pz-tdot" aria-hidden="true"></i><b>' + on + '</b> ' + esc(t("online"));
    }
    var rs = listRooms(), box = $("#pz-rooms");
    var rc = $(".pz-rcnt", s);
    if (rc) {
      var playingCnt = rs.filter(function (x) { return x.phase === "play"; }).length;
      rc.textContent = rs.length ? rs.length + " " + t("rooms") + (playingCnt ? " · " + playingCnt + " " + t("playing") : "") : "";
      rc.hidden = !rs.length;
    }
    var icArrow = '<svg class="pz-svg pz-svg-ar" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8h9m-3.5-3.5L12.5 8 9 11.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var icSword = '<svg class="pz-svg" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13.5 2.5L2.8 13.2M3.8 9.2l3 3M2.5 2.5l10.7 10.7M12.2 9.2l-3 3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var icEye = '<svg class="pz-svg" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1.8 8s2.3-4.2 6.2-4.2S14.2 8 14.2 8s-2.3 4.2-6.2 4.2S1.8 8 1.8 8z" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="1.8" stroke="currentColor" stroke-width="1.5"/></svg>';
    var icPad = '<svg class="pz-svg" width="17" height="17" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.5" y="4.5" width="13" height="7" rx="3.5" stroke="currentColor" stroke-width="1.5"/><path d="M5.2 6.7v2.6M3.9 8h2.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="10.3" cy="7.3" r=".8" fill="currentColor"/><circle cx="11.8" cy="8.7" r=".8" fill="currentColor"/></svg>';
    if (!rs.length) {
      box.innerHTML =
        '<div class="pz-none">' +
          '<div class="pz-none-ic" aria-hidden="true">' + icPad + '</div>' +
          '<b class="pz-none-h">' + esc(t("emptyH")) + '</b>' +
          '<p class="pz-none-p">' + esc(t("none")) + '</p>' +
        '</div>';
      return;
    }
    var vocabLbl = t("vocab").replace(/^\S+\s/, "");
    box.innerHTML = rs.map(function (r) {
      var duel = r.kind === "duel", playing = r.phase === "play", n = r.n || 0, full = duel ? n >= 2 : n >= MAXP;
      var head = duel ? esc(r.owner) + esc(t("duelOf")) : esc(t("roomOf") + r.owner);
      var state = duel ? (n >= 2 ? "duel-on" : "duel-wait") : full ? "full" : playing ? "play" : "wait";
      var badge = duel ? (n >= 2 ? t("duelOn") : t("duelWait")) : full ? t("full") : playing ? t("play") : t("wait");
      var btnHtml = full && !duel
        ? esc(t("full"))
        : duel
          ? (n >= 2 ? icEye + '<span>' + esc(t("watch").replace(/^👀\s*/, "")) + '</span>' : icSword + '<span>' + esc(t("accept").replace(/^⚔\s*/, "").replace(/\s*→$/, "")) + '</span>' + icArrow)
          : '<span>' + esc(t("join").replace(/\s*→$/, "")) + '</span>' + icArrow;
      var btnCls = full && !duel ? "pz-go pz-go-full" : duel ? (n >= 2 ? "pz-go pz-go-watch" : "pz-go pz-go-duel") : "pz-go pz-go-join";
      var who = (r.who || []).slice(0, 5).map(function (w) { return '<span class="pz-av" title="' + esc(w.n) + '">' + av(w.a) + "</span>"; }).join("") + (n > 5 ? '<span class="pz-more">+' + (n - 5) + "</span>" : "");
      var lesson = r.title ? '<span class="pz-lesson">' + esc(r.title) + '</span>' : '<span class="pz-lesson pz-nopick">' + esc(t("nopick")) + '</span>';
      return '<article class="pz-room pz-st-' + state + (playing ? " pz-on" : "") + (duel ? " pz-duel" : "") + (full && !duel ? " pz-full" : "") + '">' +
        '<div class="pz-rh">' +
          '<span class="pz-rtile" aria-hidden="true">' + (duel ? icSword : icPad) + '</span>' +
          '<span class="pz-badge pz-b-' + state + '"><i class="pz-bdot" aria-hidden="true"></i>' + esc(badge) + '</span>' +
        '</div>' +
        '<div class="pz-rmain">' +
          '<b class="pz-rname">' + head + '</b>' +
          '<div class="pz-what">' +
            '<span class="pz-rtag">' + esc(duel ? t("duelTag") : vocabLbl) + '</span>' +
            lesson +
          '</div>' +
        '</div>' +
        '<div class="pz-rf">' +
          '<div class="pz-pinfo">' +
            (who ? '<span class="pz-who">' + who + '</span>' : '') +
            '<span class="pz-cnt">' + n + (duel ? "/2" : "/" + MAXP) + '</span>' +
          '</div>' +
          '<button type="button" class="' + btnCls + '" data-pzgo="' + esc(r.code) + '"' + (full && !duel ? " disabled" : "") + '>' + btnHtml + '</button>' +
        '</div>' +
      '</article>';
    }).join("");
  }
  function paintChat() {
    var b = $("#pz-msgs"); if (!b) return;
    var a = A(), me = a && a.G && a.G.me ? a.G.me.name : "";
    b.innerHTML = P.chat.map(function (m) {
      var mine = me && m.n === me;
      return '<div class="pz-cm' + (mine ? " pz-cm-me" : "") + '"><b class="pz-cn">' + esc(m.n) + '</b><span class="pz-cx">' + esc(m.x) + '</span></div>';
    }).join("");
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
    if (k === "hall") return goHall();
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
  function colorOf(row) { var c = rulesOf(row).color; if (c) return c; var h = 0; String(row.code).split("").forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) >>> 0; }); return COLS[h % COLS.length]; }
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
    var a = A(); if (!a) return;
    try { if (a.G.ch) { a.G.ch.untrack(); a.sb.removeChannel(a.G.ch); } } catch (e) {}
    a.G.ch = null; a.G.room = null; a.G.st = null; a.G.isHost = false;
    try { history.replaceState(null, "", location.pathname + "?hall=1" + emb()); } catch (e) {}
    var s = $("#s-hall");
    if (!s.dataset.built) {
      s.dataset.built = "1";
      s.innerHTML =
        '<div class="hl-head">' +
          '<div class="hl-hleft"><h1 class="hl-title"></h1><p class="hl-sub"></p></div>' +
          '<div class="hl-total" hidden></div>' +
        '</div>' +
        '<div class="hl-grid" id="hl-grid"></div>';
      s.addEventListener("click", function (e) { var c = e.target.closest("[data-hl]"); if (c) cardClick(c.dataset.hl); });
    }
    $(".hl-title").textContent = t("hall"); $(".hl-sub").textContent = t("hallSub");
    a.show("s-hall");
    $("#hl-grid").innerHTML = (
      '<div class="hl-card hl-skel" aria-hidden="true">' +
        '<span class="hl-top"><span class="hl-tile"></span><span class="hl-sk-pill"></span></span>' +
        '<span class="hl-sk-line hl-sk-title"></span>' +
        '<span class="hl-sk-line hl-sk-desc"></span>' +
        '<span class="hl-chips"><span class="hl-sk-chip"></span><span class="hl-sk-chip"></span></span>' +
        '<span class="hl-foot"><span class="hl-stats"><span class="hl-sk-line hl-sk-stat"></span><span class="hl-sk-line hl-sk-sub"></span></span><span class="hl-sk-cta"></span></span>' +
      '</div>'
    ).repeat(3);
    var r = await a.sb.from("game_rooms").select("id,code,title,scope,rules,created_at").eq("rules->>plaza", "true").order("created_at");
    HL.rows = (r.data || []).filter(function (x) { return !rulesOf(x).hidden; });
    paintHall();
    HL.rows.slice(0, 16).forEach(function (row) {
      if (HL.chs[row.code]) return;
      var ch = a.sb.channel("plaza:" + row.code, { config: { presence: { key: "v:" + Math.random().toString(36).slice(2, 8) } } });
      ch.on("presence", { event: "sync" }, function () { clearTimeout(HL.t); HL.t = setTimeout(function () { paintHall(); paintPreview(); }, 150); });
      ch.subscribe(function (x) { if (x === "SUBSCRIBED") ch.track({ t: "v" }); }); HL.chs[row.code] = ch;   /* phải track (khoá v:, không đếm) thì server mới gửi danh sách presence */
    });
    if (openCode) { var hit = HL.rows.find(function (x) { return x.code === openCode; }); if (hit) preview(hit); }
  }
  function paintHall() {
    var g = $("#hl-grid"); if (!g) return;
    if (!HL.rows.length) { g.innerHTML = '<div class="hl-none"><div class="hl-none-ic" aria-hidden="true">🏠</div><p>' + esc(t("empty")) + "</p></div>"; return; }
    var anim = !HL.shown; HL.shown = true;   /* chỉ lần vẽ đầu có hiệu ứng hiện lần lượt (presence vẽ lại liên tục) */
    var hot = null, mx = 0; HL.rows.forEach(function (r) { var n0 = statsOf(HL.chs[r.code]).online; if (n0 > mx) { mx = n0; hot = r.code; } });
    var tot = 0; HL.rows.forEach(function (r) { tot += statsOf(HL.chs[r.code]).online; });
    var tt = $(".hl-total");
    if (tt) {
      tt.innerHTML = tot ? '<i class="hl-tdot" aria-hidden="true"></i><b>' + tot + "</b> " + esc(t("live")) : "";
      tt.hidden = !tot;
    }
    var icArrow = '<svg class="hl-svg hl-svg-ar" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8h9m-3.5-3.5L12.5 8 9 11.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var icKey = '<svg class="hl-svg" width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="5.5" cy="8.5" r="3" stroke="currentColor" stroke-width="1.6"/><path d="M8 7l5.5-4.5M11.5 4.2l1.5 1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var icLock = '<svg class="hl-svg" width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3.2" y="7.2" width="9.6" height="6.6" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 7.2V5.3a2.5 2.5 0 0 1 5 0v1.9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    var icCheck = '<svg class="hl-svg" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var icStar = '<svg class="hl-svg" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.2l1.7 3.5 3.8.5-2.8 2.7.7 3.8L8 10.9 4.6 12.7l.7-3.8-2.8-2.7 3.8-.5L8 2.2z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    var vocabLbl = t("vocab").replace(/^\S+\s/, "");
    g.innerHTML = HL.rows.map(function (row, idx) {
      var ru = rulesOf(row), st = statsOf(HL.chs[row.code]), acc = access(row), ok = canEnter(row), col = colorOf(row);
      var sc = (row.scope || []).map(function (x) { return x.title; }).filter(Boolean).slice(0, 3);
      var lock = acc !== "open" && !ok;
      var avs = st.av.slice(0, 3).map(function (w) { return '<span class="hl-av" title="' + esc(w.n) + '">' + av(w.a) + "</span>"; }).join("");
      var pillKind = acc !== "open" && ok ? (isAdm() && !keys()[row.code] ? "admin" : "unlocked") : acc;
      var pillTxt = (pillKind === "admin" ? t("aAdmin") : pillKind === "unlocked" ? t("unlocked") : badgeOf(row)).replace(/^✓\s*/, "");
      var pillIc = pillKind === "open" ? '<i class="hl-pdot" aria-hidden="true"></i>' : pillKind === "code" ? icKey : pillKind === "member" ? icLock : pillKind === "unlocked" ? icCheck : icStar;
      var ctaHtml = !lock ? esc(t("ctaGo")) + icArrow : acc === "member" ? icLock + esc(t("ctaAsk")) : icKey + esc(t("ctaCode"));
      var rmText = st.rooms.length + " " + esc(t("rooms")) + (st.playing ? " · " + st.playing + " " + esc(t("playing")) : "");
      return '<button type="button" class="hl-card hl-' + acc + (lock ? " hl-locked" : "") + (anim ? " hl-in" : "") + (row.code === hot ? " hl-hot" : "") + '" data-hl="' + esc(row.code) + '" style="--hc:' + esc(col) + ";--i:" + idx + '">' +
        '<span class="hl-top">' +
          '<span class="hl-tile" aria-hidden="true">' + esc(ru.icon || "🎮") + "</span>" +
          '<span class="hl-badges">' +
            (row.code === hot ? '<span class="hl-hotchip">' + esc(t("hot")) + "</span>" : "") +
            '<span class="hl-pill hl-pill-' + pillKind + '">' + pillIc + esc(pillTxt) + "</span>" +
          "</span>" +
        "</span>" +
        '<span class="hl-main">' +
          '<b class="hl-name">' + esc(ru.name || row.code) + "</b>" +
          (ru.desc ? '<span class="hl-desc">' + esc(ru.desc) + "</span>" : "") +
        "</span>" +
        '<span class="hl-chips"><span class="hl-chip hl-chip-main">' + esc(vocabLbl) + "</span>" + sc.map(function (x) { return '<span class="hl-chip">' + esc(x) + "</span>"; }).join("") + "</span>" +
        '<span class="hl-foot">' +
          '<span class="hl-stats">' +
            '<span class="hl-live' + (st.online ? " on" : "") + '"><i aria-hidden="true"></i>' + (avs ? '<span class="hl-avs">' + avs + "</span>" : "") + '<span class="hl-live-t">' + st.online + " " + esc(t("live")) + "</span></span>" +
            '<span class="hl-rm">' + rmText + "</span>" +
          "</span>" +
          '<span class="hl-cta">' + ctaHtml + "</span>" +
        "</span>" +
      "</button>";
    }).join("");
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
    var icClose = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    var icKey = '<svg class="hl-svg" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="5.5" cy="8.5" r="3" stroke="currentColor" stroke-width="1.6"/><path d="M8 7l5.5-4.5M11.5 4.2l1.5 1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var icLock = '<svg class="hl-svg" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3.2" y="7.2" width="9.6" height="6.6" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 7.2V5.3a2.5 2.5 0 0 1 5 0v1.9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    var icChev = '<svg class="hl-ask-chev" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var badgeIc = acc === "member" ? icLock : acc === "code" ? icKey : '<i class="hl-pdot" aria-hidden="true"></i>';
    var d = document.createElement("div"); d.id = "hl-pv"; d.className = "pz-modal"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", ru.name || row.code);
    d.innerHTML =
      '<div class="g-card pz-mbox hl-pv" style="--hc:' + esc(colorOf(row)) + '">' +
        '<span class="hl-sheet-bar" aria-hidden="true"></span>' +
        '<div class="hl-pvhead">' +
          '<span class="hl-tile hl-pvtile" aria-hidden="true">' + esc(ru.icon || "🎮") + "</span>" +
          '<div class="hl-pvmeta">' +
            '<b class="hl-pvname">' + esc(ru.name || row.code) + "</b>" +
            '<div class="hl-pvsub"><span class="hl-pill hl-pill-' + acc + '">' + badgeIc + esc(badgeOf(row)) + "</span>" + (ru.desc ? '<span class="hl-pvdesc">' + esc(ru.desc) + "</span>" : "") + "</div>" +
          "</div>" +
          '<button type="button" class="hl-pvx" data-pv="x" aria-label="' + esc(t("close")) + '" title="' + esc(t("close")) + '">' + icClose + "</button>" +
        "</div>" +
        '<div class="hl-pvsec">' +
          '<h4>' + esc(t("pvLive")) + "</h4>" +
          '<div class="hl-pvrooms" id="hl-pvrooms"></div>' +
        "</div>" +
        '<div class="hl-pvcode">' +
          '<input class="g-input hl-code-in" id="hl-code" maxlength="20" autocomplete="off" placeholder="' + esc(t("codeP")) + '" aria-label="' + esc(t("codeP")) + '">' +
          '<button type="button" class="g-btn hl-unlock-btn" data-pv="unlock">' + esc(t("unlock")) + "</button>" +
        "</div>" +
        '<p class="hl-msg" id="hl-msg" role="status" aria-live="polite"></p>' +
        (acc === "member"
          ? '<details class="hl-ask"><summary><span class="hl-ask-lbl">' + icLock + esc(t("askH")) + "</span>" + icChev + '</summary><div class="hl-ask-body"><textarea class="g-input" rows="3" maxlength="500" placeholder="' + esc(t("askP")) + '" aria-label="' + esc(t("askP")) + '"></textarea><button type="button" class="g-btn g-btn-soft hl-ask-btn" data-pv="ask">' + esc(t("askSend")) + "</button></div></details>"
          : "") +
      "</div>";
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
    if (!rs.length) { box.innerHTML = '<p class="hl-pvempty">' + esc(t("pvNone")) + "</p>"; return; }
    var icEye = '<svg class="hl-svg" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1.8 8s2.3-4.2 6.2-4.2S14.2 8 14.2 8s-2.3 4.2-6.2 4.2S1.8 8 1.8 8z" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="1.8" stroke="currentColor" stroke-width="1.5"/></svg>';
    box.innerHTML = rs.slice(0, 6).map(function (r) {
      return '<div class="hl-pvroom">' +
        '<div class="hl-pvr-info">' +
          '<b class="hl-pvr-owner">' + (r.kind === "duel" ? "⚔ " : "") + esc(r.owner) + "</b>" +
          '<span class="hl-pvr-meta">' + esc(r.title || t("nopick")) + " · " + (r.n || 0) + " " + esc(t("players")) + "</span>" +
        "</div>" +
        (r.phase === "play"
          ? '<button type="button" class="hl-watch-btn" data-pvwatch="' + esc(r.code) + '">' + icEye + esc(t("pvWatch")) + "</button>"
          : '<span class="hl-pvr-wait">' + esc(t("wait")) + "</span>") +
      "</div>";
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

  window.Plaza = { open: open, hall: hall, hash: hash, roomTick: roomTick, report: report, repaint: function () { if (P.row) { paint(); paintChat(); } } };
})();
