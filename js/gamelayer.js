/* gamelayer.js — thẻ "🎮 Game" trên thanh trên cùng, ngay sau "📖 Learning" (TJ 2026-10-01).
   Bê NGUYÊN game.html vào 1 lớp phủ (iframe, cùng origin nên dùng chung localStorage -> nhận đúng hồ sơ TJ).
   Iframe chỉ tạo lần đầu bấm và GIỮ SỐNG khi quay lại học (ẩn chứ không xoá) -> phòng/ván đang chơi không bị ngắt.
   Chỉ hiện cho hồ sơ TJ (khớp HOST_PROFILE_ID trong js/game.js và menu "🎮 Mở phòng game" trong app.js). */
(function (w) {
  "use strict";
  var TJ_ID = "f3fd95c9-06e8-4d39-b6f2-efc113d436cf";
  var btn = w.$("#btn-game"), layer = w.$("#game-layer"), learn = w.$("#btn-learning");
  var mbtn = w.$("#mnav-game");   /* điện thoại: thanh trên cùng tràn -> nút 🎮 ở thanh điều hướng dưới đáy */
  if (!btn || !layer) return;
  var learnWasHidden = true;

  function isTJ() { return !!(w.Auth && w.Auth.user && w.Auth.user.id === TJ_ID && !w.Auth.viewAsUserId && w.DB && w.DB.mode === "cloud"); }
  var settled = false;   /* chưa biết chắc là ai (đang đăng nhập / mạng chậm) -> KHÔNG đóng game vừa mở lại */
  /* chỉ coi là "chắc chắn KHÔNG phải TJ" khi kho đang Cloud và đăng nhập người khác. Mất mạng -> DB rơi về Local, Auth thành hồ sơ máy
     -> KHÔNG đóng game, không xoá dấu mở lại (QA 2026-10-04: F5 lúc mất mạng bị kẹt ở Learning) */
  /* 🏠 PHÒNG RIÊNG (TJ 2026-12-06): hồ sơ có phòng đứng tên (game_rooms.host_id) cũng có thẻ 🎮 Game như TJ — game.js tự đưa vào đúng phòng của họ */
  var own = { uid: null, code: null, rid: null, done: false, only: false };
  function curUid() { return w.Auth && w.Auth.user && !w.Auth.viewAsUserId && w.DB && w.DB.mode === "cloud" ? w.Auth.user.id : null; }
  function loadOwn() {
    var u = curUid(); if (!u || u === TJ_ID || own.uid === u || !w.DB.sb) return;
    own.uid = u; own.code = null; own.done = false; own.only = false;
    w.DB.sb.from("game_rooms").select("id,code,rules").eq("host_id", u).order("created_at").limit(1).then(function (r) {
      if (own.uid !== u) return;
      if (r && r.error) { own.uid = null; return; }   /* lỗi mạng: lần sau hỏi lại */
      own.code = r && r.data && r.data[0] ? r.data[0].code : null; own.rid = own.code ? r.data[0].id : null; own.done = !(r && r.error);
      var ru = own.code && r.data[0].rules; own.only = !!own.code && !(ru && ru.onlyGame === false);   /* phòng riêng mặc định "Chỉ Game" (TJ 2026-12-07) */
      syncBtn();
      if (own.code) { try { if (w.App && w.App.renderBlocks) w.App.renderBlocks(); } catch (e) {} }   /* thẻ Block vẽ trước khi biết -> vẽ lại để hiện nút 🎮 / 🖤 / 🎧 */
    }, function () { if (own.uid === u) { own.uid = null; } });
  }
  function isOwner() { var u = curUid(); return !!(u && u !== TJ_ID && own.uid === u && own.code); }
  function canGame() { return isTJ() || isOwner(); }
  /* chỉ coi là "chắc chắn KHÔNG được chơi" khi kho Cloud, đăng nhập người khác VÀ đã tra xong là họ không có phòng */
  function notTJ() { var u = curUid(); return !!(u && u !== TJ_ID && own.uid === u && own.done && !own.code); }
  /* 🔒 CHỈ GAME (TJ 2026-12-07): chủ phòng riêng chỉ thấy Game (vẫn có cột Hub / Notebook / Pages để chọn bài), không vào Learning, không sửa / xoá / thêm gì */
  function onlyOn() { return isOwner() && own.only; }
  (function () { var st = document.createElement("style"); st.textContent =
    "body.only-game #btn-home,body.only-game #btn-journey,body.only-game #btn-wordset,body.only-game #btn-fixwrong,body.only-game #btn-courses,body.only-game #btn-learning," +
    "body.only-game #btn-add-hub,body.only-game #btn-add-notebook,body.only-game #btn-add-page,body.only-game #btn-add-section,body.only-game .section-actions,body.only-game .tab-add," +
    "body.only-game .dots,body.only-game [data-menu],body.only-game #mnav-courses,body.only-game .mobile-nav [data-m=main]," +
    "body.only-game #mi-admin,body.only-game #mi-ai-report,body.only-game #mi-cleanup,body.only-game #mi-edit,body.only-game #mi-export,body.only-game #mi-import,body.only-game #mi-print," +
    "body.only-game #mi-share-overview,body.only-game #mi-view-toggle,body.only-game #mi-players,body.only-game #mi-cloud,body.only-game #mi-switch," +
    "body.only-game #btn-board,body.only-game .gl-empty{display:none!important}" +
    /* TJ 2026-12-07: người chơi không cần số liệu học (bộ đếm từ, Cloud, Admin, chu kỳ Tony Buzan); thanh trên 1 hàng, nút dồn sang PHẢI */
    "body.only-game #word-counter,body.only-game #mode-pill,body.only-game #role-badge,body.only-game .sidebar-foot,body.only-game #sidebar-lb-mini{display:none!important}body.only-game .sidebar-left>.sidebar-scroll{max-height:none}" +   /* TJ 2026-12-07: phòng riêng không cần ô Ranking cột trái (xếp hạng xem trong game, theo phòng) */
    " @media(min-width:861px){body.only-game{--topbar-h:52px}body.only-game .topbar{flex-wrap:nowrap;height:calc(var(--topbar-h) + env(safe-area-inset-top))}" +
    "body.only-game .topbar-right{order:0;flex:0 1 auto;margin-left:auto;justify-content:flex-end;overflow:visible}body.only-game .topbar-right>*{flex:0 0 auto}}" +   /* TJ 2026-12-07: bỏ nút 🖤 Bảng trên cùng (mở bảng bằng nút trên thẻ Block); ẩn mục không có Block */
    " @media(max-width:860px){body.only-game .sidebar.open{z-index:960}body.only-game .drawer-backdrop{z-index:950}}";   /* điện thoại: ngăn kéo Notebook / Pages nổi TRÊN lớp game (z 900) */
    document.head.appendChild(st); })();
  document.addEventListener("dragstart", function (e) { if (document.body.classList.contains("only-game")) e.preventDefault(); }, true);   /* không kéo thả đổi chỗ Hub / Notebook */
  function applyOnly() {
    var on = onlyOn(), was = document.body.classList.contains("only-game");
    document.body.classList.toggle("only-game", on);
    if (on !== was) refreshLb();   /* ô Ranking đổi sang xếp hạng người chơi game */
    if (on && !isOpen()) open();
  }
  function syncBtn() {
    loadOwn();
    applyOnly();
    if (canGame() || notTJ()) settled = true;
    btn.hidden = !canGame() && !(isOpen() && !notTJ()); if (mbtn) mbtn.hidden = btn.hidden;
    if (notTJ() && isOpen()) { close(); kill(); }
  }
  function kill() { while (layer.firstChild) layer.removeChild(layer.firstChild); }   /* không phải TJ -> bỏ hẳn iframe: trước chỉ ẩn, game vẫn chạy & ngồi trong phòng TJ như "người chơi ma" */
  function isOpen() { return !layer.hidden; }

  /* 🖤 CHẾ ĐỘ BẢNG (TJ 2026-10-05): bảng mở -> lớp game chỉ phủ VÙNG GIỮA (#workspace) — thanh trên, cột Notebooks / Pages (có ghim)
     giữ y nguyên như Learning; ghim cột thì vùng hẹp lại, bỏ ghim thì rộng ra (theo kích thước #workspace). */
  var fitOn = false, fitRO = null;
  var fitPoll = 0;
  function fitRect() {
    var ws = w.$("#workspace"); if (!ws || !fitOn) return;
    if (w.innerWidth <= 860) { layer.style.top = layer.style.left = layer.style.width = layer.style.right = ""; return; }   /* điện thoại: khung game phủ từ ngay dưới thanh trên (bỏ thanh Section / đường dẫn phía trên) — CSS .game-layer lo vị trí */
    var r = ws.getBoundingClientRect(); if (r.width < 50 || r.height < 50) return;
    layer.style.top = Math.round(r.top) + "px"; layer.style.left = Math.round(r.left) + "px";
    layer.style.width = Math.round(r.width) + "px"; layer.style.right = "auto";
  }
  /* ⏳ lần mở bảng đầu mất vài giây (nạp game + vào phòng): báo để không tưởng bấm hụt (AGY thử 2026-12-15) */
  var waitEl = null, waitT = 0;
  function boardPill(msg, ms, then) {
    clearTimeout(waitT);
    if (!waitEl) {
      waitEl = document.createElement("div"); waitEl.id = "board-pill"; waitEl.setAttribute("role", "status");
      waitEl.style.cssText = "position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);z-index:400;box-sizing:border-box;width:max-content;max-width:min(86vw,420px);padding:14px 20px;border-radius:14px;background:#2b2724;color:#fff;border:1px solid #5a4632;box-shadow:0 8px 28px rgba(0,0,0,.45);font-weight:600;line-height:1.45;text-align:center;pointer-events:none;opacity:0;transition:opacity .2s";
      document.body.appendChild(waitEl); void waitEl.offsetWidth;
    }
    waitEl.textContent = msg; waitEl.style.opacity = "1";
    waitT = setTimeout(then || function () { boardWait(false); }, ms);
  }
  var boardOpening = false;   /* đang "⏳ Đang mở bảng…" */
  function boardWait(on) {
    boardOpening = !!on;
    if (!on) { clearTimeout(waitT); if (waitEl) waitEl.style.opacity = "0"; return; }
    boardPill("⏳ Đang mở bảng…", 25000, function () { boardOpening = false; boardPill("📶 Bảng mở lâu quá. Kiểm tra mạng rồi bấm lại giúp mình nhé!", 4500); });
  }
  /* game báo không mở được (mục rỗng / đang có ván): trả về đúng màn đang đứng rồi nhắc nhẹ */
  w.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== "tjwl-board-no") return;
    if (e.data.on) { if (!fitOn) setBoardState(true, !!e.data.doc); }   /* bảng của phòng vẫn đang mở: giữ nguyên bài đang chiếu */
    else if (boardMode) { var g0 = gameOpened; leaveBoard(); if (g0) open(); }
    boardPill(String(e.data.msg || ""), 4500);
  });
  function setFit(on) {
    on = (!!on || gameOpened) && isOpen();   /* thẻ 🎮 Game đang mở: LUÔN giữ 2 cột Notebooks / Pages như Bảng (TJ 2026-10-06) */
    if (on === fitOn) { if (on) fitRect(); return; }
    fitOn = on; layer.classList.toggle("board-fit", on); if (on) boardWait(false);
    clearInterval(fitPoll);
    if (on) fitPoll = setInterval(fitRect, 200);   /* TJ 2026-10-06: ẩn Notebooks / Pages mà bảng không bung theo -> ResizeObserver chỉ báo khi BỀ RỘNG đổi; cột trái co + cột phải giãn cùng lúc (rộng giữ nguyên, vị trí đổi) thì lệch -> kiểm tra cả vị trí 5 lần/giây */
    if (!on) { layer.style.top = layer.style.left = layer.style.width = layer.style.right = ""; if (fitRO) { fitRO.disconnect(); fitRO = null; } return; }
    fitRect();
    var ws = w.$("#workspace");
    if (w.ResizeObserver && ws) { fitRO = new w.ResizeObserver(fitRect); fitRO.observe(ws); }
  }
  w.addEventListener("resize", function () { if (fitOn) fitRect(); });
  /* Bảng mở + đã có Block -> lớp game phủ vùng giữa (bảng đang hiện bài).
     Bảng mở nhưng CHƯA có Block -> ẩn lớp game, màn hình Learning (danh sách Block, ghim y chang) hiện trên NỀN BẢNG (xanh + viền nâu);
     bấm 1 Block thì Block đó lên bảng (TJ 2026-10-05: "khi chưa vào block thì bảng thấy nguyên màn hình Learning"). */
  var boardOnState = false, bb = null;
  function setBoardState(on, doc) {
    boardOnState = !!on;
    var idle = !!on && !doc;
    setFit(!!on && !!doc);
    layer.classList.toggle("board-idle", idle);
    layer.style.visibility = idle ? "hidden" : ""; layer.style.pointerEvents = idle ? "none" : "";   /* ẩn ngay trong JS (không phụ thuộc CSS cũ trong bộ nhớ đệm) */
    document.body.classList.toggle("board-skin", idle);
    if (bb) bb.classList.toggle("active", !!on);
  }
  /* CHẾ ĐỘ BẢNG = một chế độ của Learning (TJ 2026-10-05: "bảng là chế độ khác lấy giao diện của Learning, Learning đâu mất rồi"):
     vào chế độ bảng thì Learning LUÔN hiện (nền bảng); lớp game chỉ lộ ra đúng vùng giữa khi bảng đã có Block, không bao giờ phủ kín Learning. */
  var boardMode = false, seenOn = false, gameOpened = false, boardLearnWas = true;
  function refreshLb() { try { if (w.App && w.App.renderSidebarLbMini) w.App.renderSidebarLbMini(true); } catch (e) {} }   /* ô Xếp hạng cột trái: chế độ bảng = người chơi game, mọi thời gian */   /* gameOpened = thẻ 🎮 Game đã mở bằng open(); chế độ bảng KHÔNG gọi open() nên không đụng tới nút Learning / Game */
  /* rời Bảng dù vào bằng cách nào: nút Bảng của WordLoop (boardMode) hoặc nút Bảng trong game (boardOnState + lớp game bị ẩn theo kiểu "idle", boardMode=false) */
  function leaveBoardAny() {
    if (boardMode) leaveBoard();
    else if (boardOnState) { setBoardState(false, false); if (gameOpened) setFit(true); }
  }
  function enterBoard() {
    boardMode = true; seenOn = false;
    try { if (w.App && w.App.showBlockList) w.App.showBlockList(); } catch (e) {}   /* Learning về màn danh sách Block */
    layer.hidden = false; layer.classList.add("board-idle");   /* lớp game có mặt nhưng ẨN (visibility) cho tới khi có Block */
    layer.style.visibility = "hidden"; layer.style.pointerEvents = "none";
    document.body.classList.add("board-skin", "board-mode");
    w.$$(".mobile-nav button").forEach(function (x) { x.classList.remove("active"); });   /* đang ở Bảng: nút "Học" không được sáng */
    boardLearnWas = learn.hidden; learn.hidden = false;   /* nút "📖 Learning" hiện để quay về Learning, như khi đang ở màn khác */
    boardOnState = true; if (bb) bb.classList.add("active");
    try { sessionStorage.setItem("tjwl_board_mode", "1"); } catch (e) {}   /* F5 -> ở yên trong bảng (TJ 2026-10-05) */
    refreshLb();
  }
  function leaveBoard() {
    boardWait(false);
    try { sessionStorage.removeItem("tjwl_board_mode"); } catch (e) {}
    setFit(false);
    boardOnState = false; boardMode = false; seenOn = false;
    layer.style.visibility = ""; layer.style.pointerEvents = ""; layer.classList.remove("board-idle");
    document.body.classList.remove("board-skin", "board-mode"); if (bb) bb.classList.remove("active");
    layer.hidden = true;
    if (!gameOpened) { var mm = w.$('.mobile-nav [data-m="main"]'); if (mm) mm.classList.add("active"); learn.hidden = boardLearnWas; document.body.classList.remove("game-focus"); }   /* về WordLoop: trả lại thanh trên + thanh đáy (game đang có ván từng giấu chúng) */
    refreshLb();
  }
  /* TJ 2026-10-06: "Admin bấm Bảng thì ở trên là avatar, bên dưới là những người đang trong phòng game" — màn danh sách Block (Learning trên nền bảng)
     không có lớp game, nên Learning tự vẽ 2 dải này từ danh sách game gửi sang (tjwl-board-people). Chỉ hiện khi body.board-skin. */
  var lbdPeople = null;
  function lbdAv(a) { a = String(a || ""); return /^https?:/.test(a) ? '<img alt="" src="' + w.esc(a) + '">' : '<span class="lbd-av">' + w.esc(a || "👤") + "</span>"; }
  var LFLAG = { vi: "🇻🇳", en: "🇺🇸", zh: "🇨🇳", es: "🇪🇸" };
  var lbdKey = "";
  function lbdRender() {
    var ws = w.$("#workspace"), d = lbdPeople; if (!ws || !d) return;
    var key = JSON.stringify(d); if (key === lbdKey && w.$("#lbd-me") && w.$("#lbd-people")) return; lbdKey = key;   /* dữ liệu không đổi thì KHÔNG vẽ lại: vẽ lại liên tục làm mất cú bấm nút (nhấn xuống 1 nút, thả ra nút mới) */
    var top = w.$("#lbd-me"), bot = w.$("#lbd-people");
    if (!top) { top = document.createElement("div"); top.id = "lbd-me"; top.className = "lbd-me"; }
    if (!bot) { bot = document.createElement("div"); bot.id = "lbd-people"; bot.className = "lbd-people"; }
    if (ws.firstChild !== top) ws.insertBefore(top, ws.firstChild);
    if (ws.lastChild !== bot) ws.appendChild(bot);
    var m = d.me;
    top.innerHTML = m ? '<span class="lbd-ring">' + lbdAv(m.avatar) + (m.host ? "<i>👑</i>" : "") + "</span><b>" + w.esc(m.name || "") + '</b>' + (isTJ() ? '<button type="button" class="lbd-users" id="lbd-users" title="Mở thẻ Quản lý người chơi (pop-up)">👥 Quản lý người chơi</button>' : "") + (canGame() ? '<button type="button" class="lbd-users" id="lbd-file" title="Mở file (PDF, ảnh, Word/Excel…) lên bảng ngay, không cần chọn Block">📁 Mở file</button>' : "") + '<span class="lbd-hint">Chọn 1 Block để mở lên bảng cho cả phòng</span><button type="button" class="lbd-close" id="lbd-close" title="Đóng Bảng, về phòng chờ (Esc)">← Về phòng chờ</button>' : "";
    var L = (d.people || []).slice().sort(function (a, b) { return (b.id === d.mine) - (a.id === d.mine) || (!!b.host - !!a.host) || String(a.name || "").localeCompare(String(b.name || "")); });
    bot.innerHTML = L.map(function (p) { return '<div class="lbd-p' + (p.id === d.mine ? " me" : "") + '" title="' + w.esc(p.name || "") + '"><span class="lbd-ring">' + lbdAv(p.avatar) + (p.host ? "<i>👑</i>" : "") + (LFLAG[p.lang] ? "<u>" + LFLAG[p.lang] + "</u>" : "") + "</span><b>" + w.esc(p.name || "?") + "</b></div>"; }).join("");
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#lbd-users")) openUsers(); });
  /* 📁 Mở file (màn danh sách Block của Bảng): lớp game đang ẩn -> hiện tạm để thư viện file (trong khung game) bấm được; đóng thư viện mà chưa có file thì ẩn lại */
  document.addEventListener("click", function (e) {
    if (!(e.target.closest && e.target.closest("#lbd-file")) || !layer.firstChild) return;
    layer.style.visibility = "visible"; layer.style.pointerEvents = "auto";
    try { layer.firstChild.contentWindow.postMessage({ type: "tjwl-game-lib" }, location.origin); } catch (er) {}
  });
  w.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== "tjwl-lib-closed") return;
    if (document.body.classList.contains("board-skin") && layer.classList.contains("board-idle")) { layer.style.visibility = "hidden"; layer.style.pointerEvents = "none"; }
  });
  /* ✕ Về phòng chờ (và phím Esc khi đang ở màn Bảng, không có menu/hộp thoại nào đang mở) = thoát Bảng, mở lại thẻ Game ở phòng chờ */
  function backToLobby() {
    if (!boardMode && !boardOnState) return;
    closeBoardMode();
    if (boardMode) { leaveBoard(); if (!isOpen()) open(); }   /* vào bảng từ nút Bảng của WordLoop */
    else { setBoardState(false, false); if (gameOpened) setFit(true); }   /* vào bảng từ nút Bảng BÊN TRONG game (boardMode=false, game vẫn mở): chỉ tắt bảng + lộ lại phòng chờ */
  }
  var lbdBackAt = 0;
  document.addEventListener("pointerdown", function (e) { if (e.target.closest && e.target.closest("#lbd-close")) { lbdBackAt = Date.now(); backToLobby(); } });   /* bấm xuống là chạy (không chờ thả ra) */
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#lbd-close") && Date.now() - lbdBackAt > 800) backToLobby(); });   /* bàn phím / trường hợp không có pointerdown */
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !e.defaultPrevented && (boardMode || (boardOnState && document.body.classList.contains("board-skin")))) backToLobby(); });   /* chế độ Bảng: nút Quản lý người chơi (pop-up) trên hàng avatar đầu trang, TJ 2026-10-08 */
  w.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== "tjwl-board-people") return;
    lbdPeople = e.data; lbdRender();
  });
  /* 🎯 Game đang LÀM BÀI TEST -> ẩn thanh trên cùng + thanh điều hướng dưới đáy của WordLoop để câu hỏi + đáp án vừa 1 màn không cuộn
     (js/game.js syncTestFocus gửi tjwl-game-focus; tay nắm ở mép trên của game bật lại tạm thời). Đóng game / tải lại -> luôn trả thanh về. */
  w.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== "tjwl-game-focus") return;
    document.body.classList.toggle("game-focus", !!e.data.on && isOpen());
  });
  /* thanh WordLoop đang hiện tạm khi chơi: báo cho game biết chuột có đang ở trên thanh không (game chỉ tự ẩn lại khi chuột đã rời) */
  var hovLast = false;
  document.addEventListener("mouseover", function (e) {
    var over = !!(e.target.closest && e.target.closest(".topbar, #sidebar-left, #sidebar-right, .mobile-nav"));
    if (over === hovLast) return; hovLast = over;
    try { if (layer.firstChild && layer.firstChild.contentWindow) layer.firstChild.contentWindow.postMessage({ type: "tjwl-parent-hover", on: over }, location.origin); } catch (er) {}
  });
  /* "Game →" trên Bảng (game.js playBlock): rời chế độ Bảng rồi hiện thẻ Game (phòng chờ đã chọn sẵn Block). Trước đây không ai nhận tin này nên nút không làm gì. */
  w.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== "tjwl-game-show") return;
    leaveBoardAny();
    if (!isOpen()) open();
  });
  w.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== "tjwl-board-on") return;
    var on = !!e.data.on, doc = !!e.data.doc;
    if (on) seenOn = true;
    if (!on && boardMode) { if (seenOn) close(); return; }   /* khung game báo bảng đã đóng -> thoát chế độ bảng (trước khi bảng từng mở thì bỏ qua) */
    /* mở Bảng từ nút BÊN TRONG game: cũng phải đóng Fix lỗi sai / Journey / Trang chủ đang mở phía sau (như enterBoard), không thì màn đó nằm đè trên bảng. isOpen(): máy khác mở Bảng lúc mình đang làm Fix lỗi sai (Game đã đóng) thì KHÔNG được đóng ngang */
    if (on && !doc && !boardOnState && isOpen()) { try { if (w.App && w.App.showBlockList) w.App.showBlockList(); } catch (er) {} }
    setBoardState(on, doc);
    if (on && doc && e.data.bid) followBoard(e.data.bid, e.data.at);
  });

  function open() {
    if (!layer.firstChild) {
      var f = document.createElement("iframe");
      f.src = "game.html?embed=1&t=" + Date.now();   /* &t: luôn lấy game.html MỚI (Ctrl+F5 WordLoop không làm mới iframe -> từng kẹt bản cũ, TJ 2026-10-02) */
      f.title = "WordLoop Game";
      f.allow = "clipboard-write; autoplay";
      layer.appendChild(f);
    }
    if (w.Speech && w.Speech.stop) w.Speech.stop();
    learnWasHidden = learn.hidden;
    learn.hidden = false;          /* "📖 Learning" = về lại trang đang học */
    layer.hidden = false;
    try { sessionStorage.setItem("tjwl_game_open", "1"); localStorage.setItem("tjwl_game_open_at", String(Date.now())); if (!/tjwl_game/.test(w.name || "")) w.name = (w.name || "") + " tjwl_game"; } catch (e) {}   /* F5 khi đang ở Game -> mở lại Game (TJ 2026-10-02) */
    btn.classList.add("active");
    if (mbtn) { w.$$(".mobile-nav button").forEach(function (x) { x.classList.toggle("active", x === mbtn); }); }
    document.body.classList.add("game-on");
    gameOpened = true;
    setFit(true);
    pgDecorate();   /* ô tick Page có ngay lúc mở game (không đợi vòng 0,7 giây) */
    askTopic();
  }
  function close() {
    boardWait(false);
    leaveRoomBoard();
    try { sessionStorage.removeItem("tjwl_board_mode"); } catch (e) {}
    if (boardMode && !gameOpened) { leaveBoard(); return; }   /* chỉ đang ở chế độ bảng: thoát bảng, giữ nguyên nút Learning / Game */
    gameOpened = false; document.body.classList.remove("game-focus");
    setFit(false);
    boardOnState = false; boardMode = false; seenOn = false; layer.style.visibility = ""; layer.style.pointerEvents = ""; layer.classList.remove("board-idle"); document.body.classList.remove("board-skin", "board-mode"); if (bb) bb.classList.remove("active"); refreshLb();
    layer.hidden = true;
    try { sessionStorage.removeItem("tjwl_game_open"); localStorage.removeItem("tjwl_game_open_at"); w.name = String(w.name || "").replace(/\s*tjwl_game/g, ""); } catch (e) {}
    learn.hidden = learnWasHidden;
    btn.classList.remove("active");
    if (mbtn) mbtn.classList.remove("active");
    document.body.classList.remove("game-on");
  }
  /* TJ 2026-10-06: "Bấm game là ra trang game, bấm bảng là ra trang bảng, đừng kẹt bảng trong game" —
     🎮 khi đang ở chế độ bảng: tắt bảng (cả phòng về game) rồi mở trang game; bảng phòng còn bật thì cũng tắt để trang game không bị bảng đè. */
  /* 🎮 khi đang ở Bảng (vào từ nút Bảng hay từ trong game, máy tính lẫn điện thoại): cả phòng rời Bảng, mở trang game.
     Trước: điện thoại bấm 🎮 thì game đóng luôn, người chơi kẹt lại ở Bảng (TJ 2026-12-19). */
  function boardToGame() {
    if (!boardMode && !boardOnState) return false;
    closeBoardMode(); leaveBoardAny(); if (!isOpen()) open(); else askTopic();
    return true;
  }
  btn.addEventListener("click", function () {
    if (boardToGame()) return;
    if (isOpen()) { if (onlyOn()) return; close(); return; }   /* Chỉ Game: không có Learning để quay về */
    open();
  });

  /* 🖤 nút "Bảng" cạnh "Game": bật bảng ở màn DANH SÁCH Block (màn hình Learning trên nền bảng) / tắt bảng (TJ 2026-10-05) */
  bb = document.createElement("button"); bb.id = "btn-board"; bb.type = "button";
  bb.className = String(btn.className || "").replace(/\bactive\b/g, "").trim(); bb.textContent = "🖤 Bảng"; bb.title = "Bật / tắt bảng chung";
  bb.hidden = btn.hidden; btn.parentNode.insertBefore(bb, btn.nextSibling);
  setInterval(function () { bb.hidden = btn.hidden; }, 1000);
  bb.addEventListener("click", function () {
    if (boardMode) { closeBoardMode(); return; }
    if (gameOpened) dropGame();   /* đang ở trang game -> rời trang game, sang trang bảng */
    openBoardIdle();
  });
  function dropGame() {
    gameOpened = false; btn.classList.remove("active"); if (mbtn) mbtn.classList.remove("active"); learn.hidden = learnWasHidden;
    document.body.classList.remove("game-on");
    try { sessionStorage.removeItem("tjwl_game_open"); localStorage.removeItem("tjwl_game_open_at"); w.name = String(w.name || "").replace(/\s*tjwl_game/g, ""); } catch (e) {}
  }
  function openBoardIdle() {
    if (!layer.firstChild) {
      var f = document.createElement("iframe");
      f.src = "game.html?embed=1&t=" + Date.now() + "&boardidle=1";
      f.title = "WordLoop Game"; f.allow = "clipboard-write; autoplay";
      layer.appendChild(f);
    } else { try { layer.firstChild.contentWindow.postMessage({ type: "tjwl-game-boardopen" }, location.origin); } catch (e) {} }
    enterBoard();   /* không gọi open(): lớp game không được phủ Learning */
  }
  /* host rời Bảng sang Học / Journey…: đóng Bảng cho cả phòng, không để người chơi kẹt ở màn cũ (game.js chỉ nghe khi máy này đang là host) */
  function leaveRoomBoard() { if (boardOnState && layer.firstChild) try { layer.firstChild.contentWindow.postMessage({ type: "tjwl-game-boardclose", leave: 1 }, location.origin); } catch (e) {} }
  function closeBoardMode() { try { layer.firstChild.contentWindow.postMessage({ type: "tjwl-game-boardclose" }, location.origin); } catch (e) {} }

  /* Mở game với chủ đề chọn sẵn (nút 🎮 trên Block card / chuột phải "🎮 Mở phòng game"). Game chưa mở -> tạo iframe
     với ?scope=; đã mở -> gửi postMessage để game đổi chủ đề tại chỗ (không tải lại, giữ phòng/người chơi). */
  function openScope(table, id, title, mode) {   /* mode: "vocab" | "dict" (nút 🎮 / 🎧 trên thẻ Block) — bỏ trống = giữ loại đang chọn */
    if (boardMode || boardOnState) { closeBoardMode(); leaveBoardAny(); }   /* đang ở chế độ Bảng (từ nút Bảng của WordLoop HOẶC nút Bảng trong game): rời Bảng để thấy trang game (lớp game đang bị ẩn) */
    if (!layer.firstChild) {
      var f = document.createElement("iframe");
      f.src = "game.html?embed=1&t=" + Date.now() + "&scope=" + encodeURIComponent(table + ":" + id) + "&title=" + encodeURIComponent(title || "") + (mode ? "&dmode=" + mode : "");
      f.title = "WordLoop Game";
      f.allow = "clipboard-write; autoplay";
      layer.appendChild(f);
    } else {
      toGame({ type: "tjwl-game-scope", scope: [{ table: table, id: id, title: title || id }], mode: mode || "" });
    }
    if (!isOpen()) open();
  }

  /* 👥 Quản lý người chơi (menu TJ · Admin) = POP-UP (không chuyển trang, không đụng thẻ Game / phòng đang chạy): khung iframe nạp game.html?usersonly=1 (chỉ màn quản lý, không vào phòng). */
  function openUsers() {
    var m = w.$("#modal-players"), f = w.$("#players-frame"); if (!m || !f) return;
    f.src = "game.html?embed=1&usersonly=1&t=" + Date.now();   /* nạp mới mỗi lần mở -> danh sách luôn mới */
    m.hidden = false;
  }
  function closeUsers() { var m = w.$("#modal-players"), f = w.$("#players-frame"); if (m) m.hidden = true; if (f) f.src = "about:blank"; }
  (function () {
    var m = w.$("#modal-players"), x = w.$("#players-close"); if (!m) return;
    if (x) x.addEventListener("click", closeUsers);
    m.addEventListener("click", function (e) { if (e.target === m) closeUsers(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !m.hidden) closeUsers(); });
  })();

  /* 🖤 Mở bảng cho 1 mục (Block/Batch/Page/Section/Notebook/Hub): mở thẻ Game (giữ phòng đang mở), game tự mở bảng với MỌI Block trong mục. */
  /* khung game còn đang tải (điện thoại vài giây) mà đã bấm Notebook / Block khác: trước đây tin bị mất, cột nhảy ngược về bài cũ -> giữ lại lần bấm CUỐI, tải xong thì gửi */
  layer.addEventListener("load", function (e) { var f = e.target; if (f !== layer.firstChild) return; f._ok = true; if (f._q) { var m = f._q; f._q = null; try { f.contentWindow.postMessage(m, location.origin); } catch (er) {} } }, true);
  function toGame(msg) { var f = layer.firstChild; if (!f) return; if (!f._ok) { f._q = msg; return; } try { f.contentWindow.postMessage(msg, location.origin); } catch (e) {} }
  function openBoard(table, id, title) {
    var sc = [{ table: table, id: id, title: title || id }];
    if (!layer.firstChild) {
      var f = document.createElement("iframe");
      f.src = "game.html?embed=1&t=" + Date.now() + "&scope=" + encodeURIComponent(table + ":" + id) + "&title=" + encodeURIComponent(title || "") + "&board=1";
      f.title = "WordLoop Game";
      f.allow = "clipboard-write; autoplay";
      layer.appendChild(f);
    } else {
      toGame({ type: "tjwl-game-board", scope: sc });
    }
    if (!(boardOnState && fitOn)) { enterBoard(); if (!fitOn) boardWait(true); }   /* Learning luôn hiện; lớp game chỉ lộ ra đúng vùng giữa khi bảng có Block. Bảng đang có bài (fitOn): giữ nguyên lớp game, KHÔNG ẩn rồi chờ tin báo (bấm Page/Mở bảng lúc đang có bài bị kẹt ở danh sách Block) */
  }

  /* TJ 2026-10-06: thẻ Game có 2 cột Notebooks (trái) + Pages (phải) y như Bảng, thay cho "Mở cây chủ đề"/📚 trong game.
     Đang ở thẻ Game: bấm 1 Notebook / Section / Page = chọn làm chủ đề ván (không chuyển trang Learning bên dưới). */
  /* 🛠 quy định của phòng (game.js gửi tjwl-room-rules khi vào phòng): đang ở thẻ Game thì ẩn Hub / Notebook không được phép trong 2 cột của WordLoop */
  var RR = null, nbAll = null;
  (function () { var st = document.createElement("style"); st.textContent = ".gl-deny{display:none!important} .gl-pgck{width:16px;height:16px;margin:0 8px 0 0;vertical-align:-3px;accent-color:#d97757;cursor:pointer;flex:none}"; document.head.appendChild(st); })();
  w.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== "tjwl-room-rules") return;
    RR = e.data.rules || null;
    if (RR && !nbAll && w.DB && w.DB.getAllNotebooksLite) w.DB.getAllNotebooksLite().then(function (a) { nbAll = a || []; applyRR(); }, function () {});
    applyRR();
  });
  function rrOn() { return !!(RR && ["hubs", "nbs", "secs", "pages"].some(function (k) { return Array.isArray(RR[k]); }) && gameOpened && isOpen()); }
  function rin(k, id) { return Array.isArray(RR[k]) && RR[k].indexOf(id) >= 0; }
  function nbFull(n, list, d) {   /* cho NGUYÊN Notebook (chính nó, Hub của nó hoặc Notebook cha) */
    if (!n || d > 20) return false;
    if (rin("hubs", n.hub_id) || rin("nbs", n.id)) return true;
    var p = n.parent_notebook_id && list.find(function (x) { return x.id === n.parent_notebook_id; });
    return !!p && nbFull(p, list, d + 1);
  }
  function nbOk(n, list, d) { return nbFull(n, list, d) || (!!n && rin("nbsAny", n.id)); }   /* thấy được (nguyên hoặc 1 phần) */
  function applyRR() {
    var on = rrOn();
    if (!on) { w.$$(".gl-deny").forEach(function (x) { x.classList.remove("gl-deny"); }); return; }
    var list = nbAll || ((w.S && w.S.notebooks) || []);
    w.$$("#sidebar-left [data-nb]").forEach(function (el) { var n = list.find(function (x) { return x.id === el.dataset.nb; }); el.classList.toggle("gl-deny", !!n && !nbOk(n, list, 0)); });
    if (nbAll) w.$$("#hub-tabs .hub-tab[data-hub]").forEach(function (el) { var id = el.dataset.hub; el.classList.toggle("gl-deny", !nbAll.some(function (n) { return n.hub_id === id && nbOk(n, nbAll, 0); })); });
    var cur = w.S && w.S.notebookId && list.find(function (x) { return x.id === w.S.notebookId; });
    var full = !!cur && nbFull(cur, list, 0), part = !!cur && nbOk(cur, list, 0), secs = (w.S && w.S.sections) || [], pgs = (w.S && w.S.pages) || [];
    var secFull = function (id) { return full || rin("secs", id); };
    w.$$("[data-sec]").forEach(function (el) { if (el.closest("#sidebar-left") && el.dataset.nb) return; var id = el.dataset.sec; el.classList.toggle("gl-deny", !!cur && !(secFull(id) || (part && rin("secsAny", id)))); });
    w.$$("#sidebar-right [data-page]").forEach(function (el) { var p = pgs.find(function (x) { return x.id === el.dataset.page; }); el.classList.toggle("gl-deny", !!cur && !(full || (p && secFull(p.section_id)) || rin("pages", el.dataset.page))); });
  }
  /* ☑ tick nhiều Page (TJ 2026-12-06): đang ở thẻ Game, mỗi Page ở cột phải có ô tick. Bấm tên Page = chỉ Page đó; tick thêm = gộp nhiều Page;
     bỏ tick hết = cả Notebook đang mở. Bấm Notebook / Section = bỏ hết tick. */
  var pgSet = [], pgNb = null;
  function pgDecorate() {
    var on = gameOpened && fitOn && isOpen() && !document.body.classList.contains("board-skin");
    if (!on) { w.$$(".gl-pgck").forEach(function (c) { c.remove(); }); return; }
    var nbId = w.S && w.S.notebookId; if (nbId !== pgNb) { pgNb = nbId; pgSet = []; }
    w.$$("#sidebar-right [data-page]").forEach(function (el) {
      var c = el.querySelector(".gl-pgck");
      if (!c) { c = document.createElement("input"); c.type = "checkbox"; c.className = "gl-pgck"; c.setAttribute("aria-label", "Chọn Page này cho ván"); el.insertBefore(c, el.firstChild); }
      c.checked = pgSet.some(function (p) { return p.id === el.dataset.page; });
    });
  }
  function pgName(el) { var c = el.cloneNode(true); c.querySelectorAll("button, input, .dots").forEach(function (x) { x.remove(); }); return String(c.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60); }
  function sendScope(list, mode) {
    if (!layer.firstChild) return;
    try { layer.firstChild.contentWindow.postMessage({ type: "tjwl-game-scope", scope: list, mode: mode || "" }, location.origin); } catch (e) {}
  }
  /* 🗂 mục KHÔNG có Block (game.js tính từ cây, gửi tjwl-nonempty): chủ phòng riêng (Chỉ Game) không thấy Hub / Notebook / Section / Page rỗng */
  var NE = null;
  w.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== "tjwl-nonempty") return;
    var mk = function (a) { var o = {}; (a || []).forEach(function (id) { o[id] = 1; }); return o; };
    NE = { hubs: mk(e.data.hubs), nbs: mk(e.data.nbs), secs: mk(e.data.secs), pages: mk(e.data.pages) };
    applyNE();
  });
  function applyNE() {
    var on = !!NE && document.body.classList.contains("only-game");
    if (!on) { w.$$(".gl-empty").forEach(function (x) { x.classList.remove("gl-empty"); }); return; }
    w.$$("#hub-tabs .hub-tab[data-hub]").forEach(function (el) { el.classList.toggle("gl-empty", !NE.hubs[el.dataset.hub]); });
    w.$$("#sidebar-left [data-nb]").forEach(function (el) { el.classList.toggle("gl-empty", !NE.nbs[el.dataset.nb]); });
    w.$$("[data-sec]").forEach(function (el) { if (el.dataset.nb || el.closest("#sidebar-left")) return; el.classList.toggle("gl-empty", !NE.secs[el.dataset.sec]); });
    w.$$("#sidebar-right [data-page]").forEach(function (el) { el.classList.toggle("gl-empty", !NE.pages[el.dataset.page]); });
  }
  setInterval(function () { pgDecorate(); applyRR(); applyNE(); }, 700);
  /* TJ 2026-12-07 ("lúc đầu không có ô rồi nhảy giật hiện ô"): cột Pages vừa vẽ lại là gắn ô tick NGAY (MutationObserver chạy trước khi trình duyệt vẽ),
     vòng 0,7 giây ở trên chỉ còn là dự phòng. Gắn ô không tạo vòng lặp: ô đã có thì không chèn thêm. */
  (function () {
    var sr = document.getElementById("sidebar-right"); if (!sr || !w.MutationObserver) return;
    var busy = false;
    new MutationObserver(function () { if (busy) return; busy = true; try { pgDecorate(); applyRR(); applyNE(); } finally { busy = false; } }).observe(sr, { childList: true, subtree: true });
  })();
  function pickScope(e) {   /* TJ 2026-11-04: vào Bảng bằng nút Bảng thì gameOpened=false -> trước đây bấm Page khác lọt xuống điều hướng Learning (bảng không đổi); nay boardOnState + có bài (fitOn) cũng tính */
    if (!boardOpening && (!((gameOpened || boardOnState) && fitOn) || document.body.classList.contains("board-skin")) || e.target.closest("[data-menu], .dots")) return;   /* boardOpening: Bảng đang mở dở mà bấm Notebook / Page khác -> lần bấm CUỐI lên bảng (2026-12-19) */   /* màn danh sách Block của Bảng (board-skin): bấm Notebook/Page = DUYỆT sang mục khác bình thường để chọn Block (trước: bị chặn thành "chọn chủ đề ván" nên không đi đâu được) */
    var ck = e.target.closest(".gl-pgck") || (!boardOnState && e.target.closest("#sidebar-right [data-page]") && e.target.closest("#sidebar-right [data-page]").querySelector(".gl-pgck"));   /* TJ 2026-12-07 ("chọn nhiều cái xong chọn cái tiếp nó mất hết"): bấm TÊN Page cũng là tick / bỏ tick cộng dồn (trước: bấm tên = chỉ Page đó, xoá hết tick) */
    if (ck && !boardOnState) {   /* ☑ tick / bỏ tick 1 Page (không chuyển trang) */
      e.stopImmediatePropagation(); if (!e.target.closest(".gl-pgck")) e.preventDefault();   /* bấm chữ: không mở Page; bấm đúng ô: để trình duyệt tự đổi dấu tick */
      var pe = ck.closest("[data-page]"), pid = pe && pe.dataset.page; if (!pid) return;
      var at = pgSet.findIndex(function (p) { return p.id === pid; });
      if (at >= 0) pgSet.splice(at, 1); else pgSet.push({ table: "pages", id: pid, title: pgName(pe) });
      if (pgSet.length) sendScope(pgSet.slice());
      else if (w.S && w.S.notebookId) { var nb0 = (w.S.notebooks || []).find(function (x) { return x.id === w.S.notebookId; }); sendScope([{ table: "notebooks", id: w.S.notebookId, title: nb0 ? nb0.name : "" }]); }
      pgDecorate(); return;
    }
    var el = e.target.closest("[data-nb],[data-sec],[data-page]"); if (!el) return;
    pgSet = el.dataset.page ? [{ table: "pages", id: el.dataset.page, title: pgName(el) }] : [];   /* bấm tên Page = chỉ Page đó; Notebook / Section = bỏ tick */
    var t = el.dataset.nb ? "notebooks" : el.dataset.sec ? "sections" : "pages", id = el.dataset.nb || el.dataset.sec || el.dataset.page;
    var nm = String(el.getAttribute("title") || el.textContent || "").replace(/[⋯\s]+$/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
    e.stopImmediatePropagation(); e.preventDefault();
    if (boardOnState) { openBoard(t, id, nm); try { if (w.App && w.App.navTo) w.App.navTo(t, id); } catch (er) {} return; }   /* TJ 2026-10-14: bảng đang mở -> bấm Notebook/Section/Page = đưa mục đó lên bảng (không chỉ chọn chủ đề ván) */
    openScope(t, id, nm);
    try { if (w.App && w.App.navTo) w.App.navTo(t, id); } catch (er) {}   /* đồng bộ: cột Pages + đường dẫn đổi theo mục vừa chọn */
    w.$$("#sidebar-left .game-pick, #sidebar-right .game-pick").forEach(function (x) { x.classList.remove("game-pick"); }); el.classList.add("game-pick");
  }
  ["#sidebar-left", "#sidebar-right"].forEach(function (s) { var a = w.$(s); if (a) a.addEventListener("click", pickScope, true); });

  /* ══ CỘT NOTEBOOK / PAGES LUÔN KHỚP BÀI CỦA PHÒNG (TJ 2026-12-19: "Notebook và Pages không đi với nhau") ══
     Mở Game: cột nhảy tới đúng chủ đề phòng đang nhớ + tick đúng Page; phòng chưa có chủ đề -> lấy Page đang mở.
     Trên Bảng: lật sang Block khác thì cột Pages nhảy theo. Đang mở dở 1 Block để học thì không đụng (kẻo mất chỗ đang học). */
  var needTopic = false;
  document.addEventListener("tjwl-nb-loaded", function () { if (needTopic) setTimeout(function () { if (gameOpened && !boardOnState) { needTopic = false; askTopic(); } }, 300); });
  function askTopic() { if (layer.firstChild) try { layer.firstChild.contentWindow.postMessage({ type: "tjwl-topic-ask" }, location.origin); } catch (e) {} }
  function studying() { var d = w.$("#screen-detail"); return !!(d && !d.hidden); }
  function pageIn(id) { return ((w.S && w.S.pages) || []).some(function (p) { return p.id === id; }); }
  w.addEventListener("message", function (e) {
    if (e.origin === location.origin && e.data && e.data.type === "tjwl-open-drawer" && gameOpened && w.App.openDrawer) { w.App.openDrawer(e.data.side === "right" ? "right" : "left"); return; }
    if (e.origin !== location.origin || !e.data || e.data.type !== "tjwl-topic" || !e.data.vocab) return;
    if (gameOpened && !boardOnState && (!w.S || !w.App || !w.App.goTo)) { needTopic = true; return; }   /* WordLoop còn đang khởi động -> hỏi lại khi tải xong */
    if (!gameOpened || !fitOn || boardOnState || !w.App.goTo) return;
    var sc = e.data.scope || [], at = e.data.at;
    if (!sc.length) {
      var pg = e.data.host && (w.S.pages || []).find(function (p) { return p.id === w.S.pageId; });
      needTopic = !!e.data.host && !pg;   /* Notebook chưa tải xong (mạng chậm): tải xong thì hỏi lại, đừng để chủ đề trống mãi */
      if (pg) try { layer.firstChild.contentWindow.postMessage({ type: "tjwl-topic-default", page: { id: pg.id, title: pg.name } }, location.origin); } catch (er) {}
      return;
    }
    if (!at || studying()) return;
    var tick = sc.every(function (p) { return p.table === "pages"; }) ? sc.map(function (p) { return { table: "pages", id: p.id, title: p.title }; }) : [];
    var mark = function () { pgNb = w.S.notebookId; pgSet = tick; pgDecorate(); };
    var here = w.S.notebookId === at.nb && (tick.length ? tick.some(function (p) { return p.id === w.S.pageId; }) || tick.length > 1 && pageIn(at.page) : (!at.page || w.S.pageId === at.page) && (!at.sec || w.S.sectionId === at.sec));
    if (here) mark(); else w.App.goTo(at).then(function () { if (w.S.notebookId === at.nb) mark(); });
  });
  function followBoard(bid, at) {
    if (!w.S || !w.App || !w.App.goTo || studying()) return;
    if (!at) { var b = (w.S.blocks || []).find(function (x) { return x.id === bid; }), bt = b && (w.S.batches || []).find(function (x) { return x.id === b.batch_id; }), p = bt && (w.S.pages || []).find(function (x) { return x.id === bt.page_id; }); if (!p) return; at = { hub: w.S.hubId, nb: w.S.notebookId, sec: p.section_id, page: p.id, batch: bt.id }; }
    if (w.S.notebookId === at.nb && w.S.pageId === at.page && w.S.batchId === at.batch) return;
    w.App.goTo(at);
  }
  /* 📱 Điện thoại: lớp game / Bảng che mất hàng Hub và Section -> đưa 2 hàng này vào đầu ngăn Notebook và ngăn Pages */
  (function () {
    var st = document.createElement("style"); st.textContent =
      ".gl-chips{display:none}@media(max-width:860px){body.game-on .gl-chips:not(:empty),body.board-mode:not(.board-skin) .gl-chips:not(:empty){display:flex;gap:.4rem;overflow-x:auto;padding:.55rem .5rem .5rem;border-bottom:1px solid var(--border);scrollbar-width:none;flex:none}}" +
      ".gl-chips::-webkit-scrollbar{display:none}.gl-chip{flex:0 0 auto;min-height:38px;padding:.35rem .85rem;border-radius:99px;border:1px solid var(--border);background:var(--bg-card);color:var(--text);font-size:.82rem;font-weight:600;cursor:pointer;white-space:nowrap}" +
      ".gl-chip.on{border-color:#d97757;color:#fff;background:#b85c3e}" +
      "body.game-on:not(.board-skin) #page-list .nav-item.active:not(:has(.gl-pgck:checked)){background:none;border-left-color:transparent}";   /* thẻ Game: Page sáng = Page có tick, không tô Page không nằm trong chủ đề */
    document.head.appendChild(st);
    function bar(side, id, label) { var a = w.$(side); if (!a) return null; var d = document.createElement("div"); d.id = id; d.className = "gl-chips"; d.setAttribute("role", "group"); d.setAttribute("aria-label", label); a.insertBefore(d, a.firstChild); return d; }
    var hb = bar("#sidebar-left", "gl-hubs", "Hub"), sb0 = bar("#sidebar-right", "gl-secs", "Section"), kh = "", ks = "";
    function hid(sel) { var x = document.querySelector(sel); return !x || x.classList.contains("gl-deny") || x.classList.contains("gl-empty"); }
    function paint() {
      if (!w.S || w.innerWidth > 860) return;
      var mk = function (el, list, cur, at, orig) {
        var L = (list || []).filter(function (x) { return !hid(orig + '[' + at + '="' + x.id + '"]'); });
        var h = L.length > 1 ? L.map(function (x) { return '<button type="button" class="gl-chip' + (x.id === cur ? " on" : "") + '" data-glid="' + w.esc(x.id) + '">' + w.esc(x.name || "") + "</button>"; }).join("") : "";
        return h;
      };
      var h1 = mk(hb, w.S.hubs, w.S.hubId, "data-hub", "#hub-tabs "), h2 = mk(sb0, w.S.sections, w.S.sectionId, "data-sec", "#section-list ");
      if (hb && h1 !== kh) { kh = h1; hb.innerHTML = h1; } if (sb0 && h2 !== ks) { ks = h2; sb0.innerHTML = h2; }
    }
    function tap(table, side) { return function (e) {
      var c = e.target.closest("[data-glid]"); if (!c) return; e.stopPropagation();
      if (table === "sections") { var t = { table: "sections", id: c.dataset.glid, title: c.textContent }; if (boardOnState) openBoard(t.table, t.id, t.title); else openScope(t.table, t.id, t.title); }
      w.App.navTo(table, c.dataset.glid); if (w.App.openDrawer) w.App.openDrawer(side); paint();   /* giữ ngăn mở để chọn tiếp Notebook / Page */
    }; }
    if (hb) hb.addEventListener("click", tap("hubs", "left")); if (sb0) sb0.addEventListener("click", tap("sections", "right"));
    /* ngăn kéo đóng lại -> nút đang sáng ở thanh đáy trở về 🎮 Game (trước: vẫn sáng "Notebook") */
    var L = w.$("#sidebar-left"), R = w.$("#sidebar-right");
    if (w.MutationObserver) [L, R].forEach(function (a) { if (a) new MutationObserver(function () {
      paint();
      if (!gameOpened || !mbtn || L.classList.contains("open") || R.classList.contains("open")) return;
      w.$$(".mobile-nav button").forEach(function (x) { x.classList.toggle("active", x === mbtn); });
    }).observe(a, { attributes: true, attributeFilter: ["class"] }); });
    setInterval(paint, 700);
  })();

  /* "📖 Learning": đang mở game thì chỉ đóng game (màn bên dưới vẫn y như lúc rời đi) */
  learn.addEventListener("click", function (e) {
    if (!isOpen()) return;
    if (boardMode && !gameOpened) { leaveRoomBoard(); leaveBoard(); return; }   /* chế độ bảng: thoát bảng rồi để app tự xử lý nút Learning (không ẩn nút) */
    e.stopImmediatePropagation(); e.preventDefault();
    close();
  }, true);
  /* bấm bất cứ nút điều hướng nào khác trên thanh trên cùng (hub, Trang chủ, Journey, Ôn riêng…) -> rời game */
  w.$(".topbar").addEventListener("click", function (e) {
    if (!isOpen() || e.target.closest("#btn-game") || e.target.closest("#btn-learning")) return;
    if (e.target.closest(".hub-tab") && (boardOnState || gameOpened)) {   /* 2026-12-19: ở thẻ Game cũng vậy */   /* đang ở Bảng: bấm Hub = đổi cột Notebook, KHÔNG thoát bảng (TJ 2026-12-15); điện thoại thì mở luôn ngăn Notebook để chọn tiếp */
      if (!e.target.closest("[data-menu]") && w.innerWidth <= 860) setTimeout(function () { var l = w.$("#sidebar-left"), b = w.$("#btn-drawer-left"); if (l && b && !l.classList.contains("open")) b.click(); }, 0);
      return;
    }
    if (e.target.closest(".hub-tab, #btn-home, #btn-journey, #btn-wordset, #btn-fixwrong, #brand")) close();
  }, true);
  /* app.js gán onclick cho MỌI nút .mobile-nav (mở drawer theo data-m) -> nút 🎮 chặn ở pha capture (chạy trước onclick) */
  if (mbtn) mbtn.addEventListener("click", function (e) {
    e.stopImmediatePropagation(); e.preventDefault();
    if (boardToGame()) return;
    if (isOpen()) { if (onlyOn()) return; close(); var main = w.$('.mobile-nav button[data-m="main"]'); if (main) main.classList.add("active"); } else open();
  }, true);
  w.$$(".mobile-nav button").forEach(function (b) { if (b !== mbtn) b.addEventListener("click", function () {
    if ((boardOnState || gameOpened) && /^(left|right|user)$/.test(b.dataset.m || "")) return;   /* 2026-12-19: thẻ Game cũng vậy — trước chạm Notebook / Pages là game đóng, bài chọn không vào phòng, người chơi đứng ở màn cũ */   /* đang ở Bảng: Notebook / Pages chỉ mở ngăn kéo ĐÈ lên bảng để chọn bài khác (trước: thoát bảng, chọn notebook mới mà bảng vẫn kẹt bài cũ — TJ 2026-12-15) */
    if (isOpen() && !onlyOn()) close();
  }, true); });   /* Chỉ Game: Notebook / Pages mở ngăn kéo đè lên game, không đóng game */

  if (w.Auth && w.Auth.onChange) w.Auth.onChange(syncBtn);
  /* F5 / mất mạng tự tải lại / trình duyệt tự nạp lại tab khi đang ở Game -> MỞ LẠI GAME NGAY (TJ 2026-10-04: "bị trả về trang
     learning hoặc trang ngẫu nhiên"). Trước: chờ nhận ra hồ sơ TJ tối đa 30 giây, mạng chậm là bỏ cuộc. Nay mở luôn,
     chỉ đóng khi đã chắc chắn KHÔNG phải TJ. Dự phòng localStorage (≤ 15 phút) nếu trình duyệt mất sessionStorage. */
  var wasOpen = false;
  /* dự phòng localStorage CHỈ cho đúng tab đã mở game (đánh dấu window.name: giữ qua F5, tab khác không có) — trước đây
     mọi tab mới cùng trình duyệt đều tự mở game trong 15 phút (QA 2026-10-04) */
  try { wasOpen = sessionStorage.getItem("tjwl_game_open") === "1" || (/tjwl_game/.test(w.name || "") && Date.now() - (+localStorage.getItem("tjwl_game_open_at") || 0) < 15 * 60000); } catch (e) {}
  if (wasOpen) open();
  else {   /* F5 đang ở chế độ bảng: dựng lại khung game (nó tự khôi phục bảng + Block đang mở) và vào lại chế độ bảng */
    var wasBoard = false; try { wasBoard = sessionStorage.getItem("tjwl_board_mode") === "1"; } catch (e) {}
    if (wasBoard) {
      var fb = document.createElement("iframe");
      fb.src = "game.html?embed=1&t=" + Date.now(); fb.title = "WordLoop Game"; fb.allow = "clipboard-write; autoplay";
      layer.appendChild(fb);
      enterBoard();
      setTimeout(function () { if (boardMode && !seenOn) { try { fb.contentWindow.postMessage({ type: "tjwl-game-boardopen" }, location.origin); } catch (e) {} } }, 9000);
    }
  }
  var tries = 0, t = setInterval(function () {   /* Auth.init chạy bất đồng bộ */
    syncBtn();
    if (++tries > 120) { settled = true; syncBtn(); }
    if (settled) clearInterval(t);
  }, 1000);
  syncBtn();
  /* ?game=1[&scope=<table>:<id>&title=…&board=1] (game.html mở riêng chuyển về đây): mở thẻ Game, có scope thì chọn sẵn / mở bảng */
  try {
    var qg = new URLSearchParams(location.search);
    if (qg.get("game") === "1") {
      var sc0 = qg.get("scope"), ix = sc0 ? sc0.indexOf(":") : -1;
      if (ix > 0) (qg.get("board") === "1" ? openBoard : openScope)(sc0.slice(0, ix), sc0.slice(ix + 1), qg.get("title") || ""); else open();
      history.replaceState(null, "", location.pathname);
    }
  } catch (e) {}
  w.GameLayer = { open: open, close: close, isOpen: isOpen, openScope: openScope, openBoard: openBoard, openUsers: openUsers, canGame: canGame, isTJ: isTJ, ownRoom: function () { return onlyOn() ? { id: own.rid, code: own.code } : null; } };
})(window);
