/* detail.js — MÀN HÌNH HỌC CHI TIẾT CỦA 1 BLOCK
   Gồm 3 tab: Bài học & Đọc | Active Recall Quiz | Tiến trình trí nhớ  */
(function (w) {
  "use strict";

  var D = { blockId: null, _quiz: null, _passagePlain: "" };
  var cfg = w.APP_CONFIG || {};

  function S() { return w.S; }
  function block() { return S().blocks.find(function (b) { return b.id === D.blockId; }); }
  function words() {
    return S().words.filter(function (x) { return x.block_id === D.blockId; })
      .sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
  }

  /* Copy văn bản ra clipboard, dùng chung cho nút Copy ở vocab table /
     đoạn văn / glossary. Đổi tạm chữ trên nút để xác nhận đã copy. */
  function copyText(btn, text) {
    var restore = btn.textContent;
    function ok() {
      btn.textContent = "✓ Đã copy"; btn.classList.add("done");
      setTimeout(function () { btn.textContent = restore; btn.classList.remove("done"); }, 1500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(function () {
        w.toast("Trình duyệt chặn copy tự động", "err");
      });
    } else {
      w.toast("Trình duyệt này không hỗ trợ copy tự động", "err");
    }
  }

  /* ══════════════ MỞ / ĐÓNG ══════════════ */
  /* Nhớ đúng vị trí đang học (Block nào + tab nào) qua mỗi lần refresh
     trang — khỏi phải bấm lại từ đầu Notebook > Section > Page > Batch >
     Block mỗi lần F5. */
  var LS_LAST_BLOCK = "tjwl_last_block_v1";
  function saveLastBlock(tab) {
    try {
      if (D.blockId) localStorage.setItem(LS_LAST_BLOCK, JSON.stringify({ blockId: D.blockId, tab: tab || "study" }));
    } catch (e) {}
  }
  function clearLastBlock() {
    try { localStorage.removeItem(LS_LAST_BLOCK); } catch (e) {}
  }
  /* Gọi sau khi boot() đã nạp xong Notebook đang chọn — nếu Block đã lưu
     còn tồn tại trong Notebook đó thì mở lại đúng Block + đúng tab. */
  D.restoreLast = function () {
    var saved;
    try { saved = JSON.parse(localStorage.getItem(LS_LAST_BLOCK)); } catch (e) { saved = null; }
    if (!saved || !saved.blockId) return false;
    var exists = (S().blocks || []).some(function (b) { return b.id === saved.blockId; });
    if (!exists) { clearLastBlock(); return false; }
    D.open(saved.blockId, saved.tab);
    return true;
  };

  /* Nhãn nút đọc bài theo trạng thái Speech: đang đọc / ▶ Đọc tiếp (có
     điểm dừng dở — kể cả đang tạm dừng vì tra từ) / 🎧 Nghe US. Nút
     "⏮ Từ đầu" chỉ hiện khi có điểm dừng dở. */
  D.paintReadBtn = function () {
    var btn = w.$("#btn-read"), rs = w.$("#btn-read-restart");
    if (!btn) return;
    var reading = w.Speech.passageActive() && !w.Speech.pausedForWord();
    var canResume = w.Speech.hasResume();
    btn.textContent = reading ? "🔊 Đang đọc…" : canResume ? "▶ Đọc tiếp" : "🎧 Nghe US";
    btn.title = canResume && !reading ? "Đọc tiếp từ câu đang dừng" : "";
    if (rs) rs.hidden = !(canResume || reading);
  };

  D.open = function (blockId, tab) {
    /* Đang chạy chuỗi "🧪 Kiểm tra tất cả" (App.reviewQueue) mà Block mở ra
       KHÔNG PHẢI do chính chuỗi đó điều hướng (App._reviewNavigating) — tức
       người dùng tự bấm sang Block khác (menu, ←/→ thường, restoreLast...)
       -> hiểu là họ muốn rời chuỗi, tự thoát cho gọn thay vì để thanh
       review-bar đứng đó chỉ sai vị trí. */
    if (w.App && w.App.reviewQueue && !w.App._reviewNavigating) w.App.exitReview();
    /* Đổi Block -> dừng bài đọc của Block cũ + bỏ điểm "Đọc tiếp" của nó */
    if (w.Speech) { w.Speech.stop(); w.Speech.clearResume(); }
    /* Hẹn giờ tự chấm câu cuối (Từng câu/Nghĩa) đặt cho Block ĐANG RỜI ĐI —
       nếu không clear ở đây, chuyển Block nhanh trong lúc hẹn giờ (1.1-1.7s)
       còn đang chờ sẽ khiến nó chạy SAU khi D._exam/D._meaningQuiz đã đổi
       sang Block mới (hoặc về null) -> D.submitFinal()/D.submitMeaning() ăn
       nhầm dữ liệu Block mới, hoặc ném lỗi vì exam là null. */
    clearTimeout(D._autoNext);
    clearTimeout(D._autoNextMeaning);
    D.blockId = blockId;
    D._exam = null;
    D._meaningQuiz = null;   /* mỗi Block một bộ từ khác nhau, không dùng lại đề Block cũ */
    D._dictationQuiz = null;
    D.si = null;
    D.mi = null;
    D.di = null;
    D._srcTab = "paste";
    D._pasteDraft = "";
    /* Reset ô prompt AI về mặc định mỗi lần mở Block khác — tránh lỡ mang
       prompt tự sửa của Block trước sang nhầm Block này. */
    var promptBox = w.$("#regen-prompt");
    if (promptBox) promptBox.value = w.Context.DEFAULT_PROMPT_TEMPLATE;
    var b = block();
    if (!b) return;

    w.$("#screen-blocks").hidden = true;
    w.$("#screen-detail").hidden = false;
    w.$("#btn-back").hidden = false;
    w.$("#workspace").scrollTop = 0;
    w.$("#detail-title").textContent = "📕 " + b.name + " — Collocation Builder";

    D.showTab(tab && w.$("#pane-" + tab) ? tab : "study");   /* tab lưu cũ không còn (vd "final") -> khỏi sập lúc mở app (QA) */
    D.renderStats();
    D.renderStudy();
    D.renderProgress();
    D.renderBatchNav();
    if (w.App && w.App.renderBatches) w.App.renderBatches();   /* chip Batch đổi sang hiện tên Block này */
    if (w.App && w.App.renderCrumb) w.App.renderCrumb();        /* đường dẫn đầu trang nối thêm tên Block */
    var readingBox = w.$("#passage-content-block");
    var showReading = readingBox.dataset.openReading === "true" || (isFullVocabBlock(b) && w.$("#passage-src a"));
    if ((!tab || tab === "study") && showReading) {
      w.requestAnimationFrame(function () {
        if (D.blockId === blockId && w.$("#pane-study").classList.contains("active")) {
          readingBox.scrollIntoView({ block: "start" });
        }
      });
    }
  };

  /* ══════════════ CHUYỂN BLOCK TRƯỚC / SAU (trong tab Bài học) ══════════════
     Cho học liên tục — trong cùng Batch thì chuyển Block; hết Block của
     Batch hiện tại rồi mới lăn qua Batch kế/trước (mở Block đầu của Batch
     sau, hoặc Block cuối của Batch trước), không phải quay ra cột Pages. */
  function blockNavInfo() {
    var b = block();
    if (!b) return null;
    var curBatch = S().batches.find(function (x) { return x.id === b.batch_id; });
    if (!curBatch) return null;
    var batchList = w.App.batchesOf(curBatch.page_id);
    var batchIdx = batchList.findIndex(function (x) { return x.id === curBatch.id; });
    var blockList = w.App.blocksOf(curBatch.id);
    var blockIdx = blockList.findIndex(function (x) { return x.id === b.id; });
    return { batchList: batchList, batchIdx: batchIdx, curBatch: curBatch, blockList: blockList, blockIdx: blockIdx };
  }

  D.renderBatchNav = function () {
    /* #bn-pos ("Block X/Y · Batch Z") đã BỎ theo yêu cầu (gây rối mắt,
       không cần thiết) — luôn giữ hidden, không set chữ nữa. Chỉ còn cặp
       nút ←/→ chuyển Block. */
    var buttons = w.$("#bn-buttons"), pos = w.$("#bn-pos");
    if (pos) pos.hidden = true;
    if (!buttons) return;
    var info = blockNavInfo();
    if (!info || info.blockIdx < 0) {
      buttons.hidden = true;
      return;
    }

    buttons.hidden = false;
    /* Không tự tắt nút ←/→ nữa — giờ hết Block/Batch của Page này thì lăn
       tiếp qua Page/Notebook khác (D.gotoAdjacentBlock -> App.stepBatch),
       nên rất hiếm khi THẬT SỰ hết đường đi; chỉ khi đã ở đầu/cuối cả Hub
       thì bấm mới báo toast, khỏi tính trước tốn công (phải soi hết mọi
       Notebook khác mới biết chắc). */
    w.$("#bn-prev").disabled = false;
    w.$("#bn-next").disabled = false;
  };

  D.gotoAdjacentBlock = async function (dir) {
    var info = blockNavInfo();
    if (!info || info.blockIdx < 0) return;

    /* còn Block trong cùng Batch -> chỉ đổi Block, không đụng Batch */
    var nextIdx = info.blockIdx + dir;
    if (nextIdx >= 0 && nextIdx < info.blockList.length) {
      D.open(info.blockList[nextIdx].id);
      return;
    }

    /* hết Block của Batch này -> lăn qua Batch kế/trước, xuyên cả Page
       và Notebook khác nếu cần (App.stepBatch trong app.js — dùng chung
       với nút ←/→ đổi Batch ở màn danh sách Block), không còn giới hạn
       trong 1 Page như trước. */
    var moved = await w.App.stepBatch(dir);
    if (!moved) {
      w.toast(dir > 0 ? "Đây là Block cuối cùng của Hub này" : "Đây là Block đầu tiên của Hub này", "err");
      return;
    }
    var targetBlocks = w.App.blocksOf(w.S.batchId);
    if (!targetBlocks.length) { w.toast("Batch kế tiếp chưa có Block nào", "err"); return; }
    /* Batch sau -> mở Block ĐẦU; Batch trước -> mở Block CUỐI (đúng chỗ
       mình vừa học dở nếu đang lùi lại). */
    D.open(dir > 0 ? targetBlocks[0].id : targetBlocks[targetBlocks.length - 1].id);
  };

  D.close = function () {
    /* App.jumpTo() (dùng bởi App.reviewGoto để nhảy sang Block kế trong
       chuỗi) LUÔN gọi leaveDetail() -> D.close() trước khi mở Block mới, kể
       cả khi không thật sự "rời" Chi tiết Block — chỉ đổi sang Block khác
       trong cùng chuỗi. Phải chừa cờ App._reviewNavigating giống D.open(),
       không thì mỗi bước ←/▶ trong chuỗi ôn tự huỷ luôn chuỗi ngay lập tức. */
    if (w.App && w.App.reviewQueue && !w.App._reviewNavigating) w.App.exitReview();
    clearTimeout(D._autoNext);
    clearTimeout(D._autoNextMeaning);
    w.Speech.stop();
    pdfSheet(false);
    w.$("#screen-detail").hidden = true;
    w.$("#screen-blocks").hidden = false;
    w.$("#btn-back").hidden = true;
    /* Bug đã gặp: rời Chi tiết Block mà không ẩn 2 cái này thì mũi tên
       ←/→ + "Block X/Y · Batch Z" của Chi tiết còn kẹt lại y nguyên trên
       màn danh sách Block (đứng cạnh chip Batch), gây rối vì trông như 1
       bộ điều hướng Batch nhưng thật ra là điều hướng Block cũ. */
    w.$("#bn-buttons").hidden = true;
    w.$("#bn-pos").hidden = true;
    D.blockId = null;
    clearLastBlock();
    if (w.App && w.App.renderBatches) w.App.renderBatches();   /* chip Batch trở lại hiện tên Batch bình thường */
    if (w.App && w.App.renderCrumb) w.App.renderCrumb();        /* đường dẫn đầu trang bỏ tên Block ra */
    /* Rời Block là lúc hợp lý nhất để làm mới bộ đếm tổng số từ ở góc
       phải trên cùng — không cần gắn vào từng chỗ chấm điểm/lưu tiến
       trình riêng lẻ (nhiều chỗ, dễ sót). */
    if (w.App && w.App.refreshWordCounter) w.App.refreshWordCounter();
  };

  /* ---------- GÕ TRÊN ĐIỆN THOẠI (Quiz + Dictation, 2026-12-27) ----------
     Bàn phím ảo chiếm hơn nửa màn hình; phần còn lại bị các thanh dính che mất đúng dòng đề bài.
     Bàn phím đang mở -> body.kb-open (css: tạm cất các thanh điều hướng, ghim khung bài học đúng vào
     phần màn hình còn nhìn thấy), rồi cuộn cho đề bài lên đầu. Bàn phím đóng -> mọi thứ trở lại.
     Phải ghim theo visualViewport: trình duyệt tự đẩy vùng nhìn xuống vài trăm px, chỉ cuộn khung là chưa đủ. */
  var vv = w.visualViewport;
  function typingBox() {
    var el = document.activeElement;
    return el && (el.id === "q-input" || el.id === "dc-input") && !el.disabled ? el : null;
  }
  /* Chrome iPhone: bàn phím mở thì innerHeight cũng co theo visualViewport (hiệu = 0) -> so với chiều cao LỚN NHẤT từng thấy ở bề rộng này (xoay máy = bề rộng khác, đo lại) */
  var fullH = 0, fullW = 0;
  function fullHeight() {
    if (w.innerWidth !== fullW) { fullW = w.innerWidth; fullH = 0; }
    fullH = Math.max(fullH, w.innerHeight);
    return fullH;
  }
  function pinToView() {
    document.body.style.setProperty("--vv-top", vv.offsetTop + "px");
    document.body.style.setProperty("--vv-h", vv.height + "px");
  }
  D.fitTyping = function () {
    if (!vv) return;
    var el = typingBox(), full = fullHeight();
    var open = !!el && full - vv.height * vv.scale > 120;
    document.body.classList.toggle("kb-open", open);
    if (!open) return;
    pinToView();
    var ask = el.id === "q-input" ? w.$(".quiz-meaning") : w.$("#dc-play");
    var ws = w.$("#workspace");
    if (ask && ws) ws.scrollTop += ask.getBoundingClientRect().top - ws.getBoundingClientRect().top - 8;
  };
  if (vv) {
    fullHeight();
    vv.addEventListener("resize", D.fitTyping);
    vv.addEventListener("scroll", function () { if (document.body.classList.contains("kb-open")) pinToView(); });
    document.addEventListener("focusout", function () { setTimeout(function () { if (!typingBox()) document.body.classList.remove("kb-open"); }, 60); });
  }

  D.showTab = function (name) {
    if (w.ga4) w.ga4("tab_opened", { tab: name });
    w.$$(".dtab").forEach(function (t) { t.classList.toggle("active", t.dataset.tab === name); });
    w.$$(".tab-pane").forEach(function (p) { p.classList.remove("active"); });
    w.$("#pane-" + name).classList.add("active");
    if (name === "quiz") D.startQuiz();
    /* "Phiếu đầy đủ" và "Từng câu" giờ là 2 TAB riêng (trước đây là 2 nút
       chuyển chế độ trong cùng 1 tab), cùng dùng chung 1 đề (D._exam) —
       vào tab nào cũng tự dựng đề nếu chưa có, không cần màn "chuẩn bị"
       trung gian nữa. "Nghĩa" là đề hoàn toàn riêng, không ảnh hưởng SRS. */
    if (name === "sheet") {
      if (!D._exam) D._exam = D.buildExam();
      D.renderSheet();
    }
    if (name === "single") {
      if (!D._exam) D._exam = D.buildExam();
      if (D.si == null) D.si = 0;
      D.renderSingle();
    }
    if (name === "meaning") {
      if (!D._meaningQuiz) D._meaningQuiz = D.buildMeaningQuiz();
      if (D.mi == null) D.mi = 0;
      D.renderMeaning();
    }
    if (name === "dictation") {
      if (!D._dictationQuiz) D._dictationQuiz = D.buildDictationQuiz();
      if (D.di == null) D.di = 0;
      D.renderDictation();
    }
    if (name !== "study") w.Speech.stop();
    /* Pill "🧭 Framework" (nếu có) chỉ có ý nghĩa ở tab "Bài học & Đọc"
       (nơi #fw-panel thật sự hiện) — rời tab đó thì ẩn ngay (panel đứng
       trong #pane-study bị display:none, getBoundingClientRect() trả về
       toàn 0 nên nếu không ẩn tay sẽ hiểu nhầm là "đã cuộn khuất" và hiện
       pill vô nghĩa); quay lại tab "study" thì tính lại theo đúng vị trí
       cuộn hiện tại. */
    if (D._tickStickyFw) { if (name === "study") D._tickStickyFw(); else w.$("#sticky-fw").hidden = true; }
    saveLastBlock(name);
  };

  /* ══════════════ 4 Ô THỐNG KÊ ══════════════ */
  D.renderStats = function () {
    var ws = words(), wp = S().wp;
    var total = ws.length, mastered = 0, attempts = 0, correct = 0;

    ws.forEach(function (x) {
      var p = wp[x.id];
      if (!p) return;
      attempts += p.attempts || 0;
      correct += p.correct || 0;
      if (p.mastered) mastered++;
    });

    var bp = S().bp[D.blockId] || {};
    var st = w.SRS.state(S().bp[D.blockId]);

    w.$("#st-total").textContent = total;
    w.$("#st-mastered").textContent = mastered;
    w.$("#st-recall").textContent = w.pct(correct, attempts) + "%";

    /* Ô thứ 4: "Done" của Block = 1 TRONG 3 thẻ (Phiếu đầy đủ/Từng câu
       dùng chung bp.passed, hoặc Nghĩa riêng bp.meaning_passed) đạt ≥80%
       — ĐÚNG quy ước "✓ Done" đã dùng ở thẻ Block ngoài danh sách
       (xem app.js renderBlocks). Trước đây ô này CHỈ nhìn bp.passed, nên
       làm xong thẻ Nghĩa ≥80% vẫn hiện "Chưa thi" ngay trong màn Chi
       tiết Block — sai lệch với chính badge Done của Block đó. */
    var bestOfAny = Math.max(bp.best_score || 0, bp.meaning_best || 0);
    var box = w.$("#st-cycle");
    if (bp.passed || bp.meaning_passed) {
      box.textContent = "✓ Done" + (bestOfAny ? " · " + bestOfAny + "%" : "");   /* Done từ trước khi có lưu điểm: đừng ghi "Done · 0%" */
      box.className = "stat-num green";
      box.title = bp.passed
        ? "Đã qua Phiếu đầy đủ/Từng câu · " + st.label
        : "Đạt thẻ Nghĩa ≥ " + PASS_MARK + "% — vào chu kỳ ôn Tony Buzan (Lần 1-2...) thì cần làm thêm Phiếu đầy đủ hoặc Từng câu";
    } else if (bestOfAny) {
      box.textContent = bestOfAny + "%";
      box.className = "stat-num amber";
      box.title = "Cần ≥ " + PASS_MARK + "% ở 1 trong 3 bài kiểm tra để Block này Done";
    } else {
      box.textContent = "Chưa thi";
      box.className = "stat-num";
      box.title = "Làm 1 trong 3 bài kiểm tra (Phiếu đầy đủ / Từng câu / Nghĩa) để hoàn thành Block";
    }
    w.$("#st-cycle").parentNode.querySelector(".stat-label").textContent = "Bài tập (1/3 đạt là Done)";
  };

  /* ══════════════ TAB 1 — BẢNG 6 CỘT + ĐOẠN VĂN ══════════════
     Bố cục bảng theo đúng bộ tài liệu gốc của bạn:
       Vocabulary | Level | Word Form | Phonetic | English Definition | Vietnamese Meaning
     Độ nhớ được gắn thành nhãn nhỏ cạnh từ để không phải thêm cột thứ 7. */
  function levelClass(lv) {
    var k = String(lv || "").toUpperCase().replace(/[^A-C0-9]/g, "");
    return /^(A1|A2|B1|B2|C1|C2)$/.test(k) ? "lvl lvl-" + k : "lvl";
  }

  /* Thu gọn bảng từ vựng còn ~3 dòng để nhường chỗ cho bài đọc — nhớ lựa
     chọn qua các lần mở app (mặc định: thu gọn). Riêng Block "full_..."
     (toàn bộ từ của bài dài): mặc định ĐÓNG HẲN bảng để nhìn thẳng vào
     bài đọc ngay, tách riêng khỏi trạng thái của các Block 10 từ. */
  var LS_VOCAB_COLLAPSE = "tjwl_vocab_collapsed_v1";
  var _fullVocabOpenBlockId = null;
  function isFullVocabBlock(b) {
    return !!(b && /^full(?:_|$)/i.test(String(b.name || "").trim()));
  }
  function vocabCollapsed() {
    try { return localStorage.getItem(LS_VOCAB_COLLAPSE) !== "0"; } catch (e) { return true; }
  }
  function applyVocabCollapse() {
    var wrap = w.$("#vocab-wrap"), btn = w.$("#btn-toggle-vocab");
    if (!wrap) return;
    var b = block();
    var card = wrap.closest ? wrap.closest(".card") : null;
    if (isFullVocabBlock(b)) {
      var isOpen = (_fullVocabOpenBlockId === b.id);
      wrap.classList.remove("collapsed");
      wrap.classList.toggle("collapsed-full", !isOpen);
      if (card) card.classList.toggle("vocab-card-compact", !isOpen);
      if (btn) btn.textContent = isOpen ? "▾ Thu gọn" : "▸ Mở rộng";
      return;
    }
    wrap.classList.remove("collapsed-full");
    if (card) card.classList.remove("vocab-card-compact");
    var collapsed = vocabCollapsed();
    wrap.classList.toggle("collapsed", collapsed);
    if (btn) btn.textContent = collapsed ? "▸ Mở rộng" : "▾ Thu gọn";
  }

  /* Thu gọn bài đọc — giống hệt bảng từ vựng ở trên, riêng cho bài đọc
     (Block "full_..." dán cả bài báo thường rất dài, TJ yêu cầu
     2026-09-12). Mặc định KHÔNG thu gọn (khác bảng từ vựng mặc định thu
     gọn) — bài đọc là nội dung chính cần đọc ngay, chỉ thu gọn khi
     người dùng tự bấm. */
  var LS_PASSAGE_COLLAPSE = "tjwl_passage_collapsed_v1";
  function passageCollapsed() {
    try { return localStorage.getItem(LS_PASSAGE_COLLAPSE) === "1"; } catch (e) { return false; }
  }
  function applyPassageCollapse() {
    var box = w.$("#passage"), btn = w.$("#btn-toggle-passage");
    if (!box) return;
    var collapsed = passageCollapsed();
    box.classList.toggle("collapsed", collapsed);
    if (btn) btn.textContent = collapsed ? "▸ Mở rộng" : "▾ Thu gọn";
  }

  D.renderStudy = function () {
    var ws = words();
    var b = block();

    /* Từng thử ẩn cột "Vietnamese Meaning" khi tài khoản ở chế độ tiếng
       Anh, nhưng TJ muốn giữ LUÔN CẢ 2 cột song song bất kể ngôn ngữ giao
       diện — bỏ hẳn việc ẩn (2026-09-10). */

    /* Nguồn/chi phí AI đã tốn để tự điền cột còn thiếu cho bảng từ vựng
       này — giống badge bài đọc, đọc từ blocks.vocab_fill_meta (ghi lúc
       dán từ mới ở app.js doPaste()). Không có (Gemini free/điền tay/chưa
       từng thiếu cột) thì tự ẩn. */
    var vfBadge = w.$("#vocab-fill-badge");
    if (vfBadge) {
      var vf = b && b.vocab_fill_meta;
      if (vf && vf.provider) {
        var vfLabel = vf.provider === "openai" ? "✨ OpenAI" : vf.provider === "gemini" ? "✨ Gemini" : "✨ AI";
        if (typeof vf.cost_usd === "number" && vf.cost_usd > 0) vfLabel += " · ~$" + vf.cost_usd.toFixed(4);
        vfBadge.textContent = vfLabel;
      } else {
        vfBadge.textContent = "";
      }
    }

    /* "➕ Bổ sung từ" — cùng quyền với "🔄 Tạo lại" bài đọc (canEditPassage)
       vì đây cũng là sửa nội dung CHUNG của Block, ảnh hưởng mọi người
       học chung Block đó. */
    var addVocabBtn = w.$("#btn-add-vocab");
    /* Ôn riêng: thêm từ = bấm ⭐ ở chỗ gốc, không bổ sung thẳng vào đây */
    if (addVocabBtn) addVocabBtn.hidden = !canEditPassage() || (w.App && w.App.isOnRieng && w.App.isOnRieng());

    w.$("#vocab-tbody").innerHTML = ws.map(function (x) {
      /* Đã BỎ badge "100%"/"✓ thuộc" cạnh từ (theo yêu cầu — rối mắt ở
         giao diện học). Tiến trình % vẫn còn xem đầy đủ ở tab "📊 Tiến
         trình trí nhớ", chỉ bớt lặp lại ở đúng bảng học này thôi. */
      return "" +
        "<tr>" +
          '<td><div class="term-cell">' +
            '<button class="spk" data-say="' + w.esc(x.term) + '" title="Nghe">🔊</button>' +
            "<b>" + w.esc(x.term) + "</b>" +
            D.bmBtnHtml(x.id) +
          "</div></td>" +
          /* data-label để trên điện thoại mỗi dòng biến thành 1 thẻ có nhãn */
          '<td class="' + levelClass(x.level) + '" data-label="Level">' + w.esc(x.level || "—") + "</td>" +
          '<td data-label="Word Form">' + (x.pos ? '<span class="pos-badge">' + w.esc(x.pos) + "</span>" : "—") + "</td>" +
          '<td class="ipa" data-label="Phonetic">' + w.esc(x.ipa || "—") + "</td>" +
          '<td class="def-en" data-label="Definition">' + w.esc(x.def_en || "—") + "</td>" +
          '<td class="vi-cell" data-label="Nghĩa Việt">' + w.esc(x.meaning_vi || "—") + "</td>" +
        "</tr>";
    }).join("") || '<tr><td colspan="6" style="text-align:center;color:var(--text-3)">Block này chưa có từ nào.</td></tr>';

    applyVocabCollapse();
    D.renderSummary();
    D.renderFrameworkPanel();
    D.renderPassage();
    /* Đổi Block (kể cả bấm ◀/▶ giữa Speaking/Writing) đổi luôn panel này
       có/không + về đầu trang (renderStudy chỉ vẽ lại nội dung, không tự
       cuộn) — tính lại pill "🧭 Framework" ngay để khỏi trễ 1 nhịp cuộn. */
    if (D._tickStickyFw) D._tickStickyFw();
  };

  /* ══════════════ 📈 TỔNG QUAN ĐÃ HỌC BAO NHIÊU LẦN (đầu tab Bài học) ══════════════
     2026-09-24, TJ hỏi "trong block lúc học ko thể hiện tổng quan là đã
     học bao nhiêu lần hả?" — trước đó chỉ tab "📊 Tiến trình" mới có (phải
     tự bấm sang). Không có cột đếm số lần làm bài riêng cho Block, nên
     "Đã làm bài" = attempts LỚN NHẤT trong các từ của Block (mỗi lượt Nghĩa/
     Phiếu/Từng câu cộng 1 attempt cho mỗi từ có trong đề) — đúng với Block
     10 từ; Block "full_" >10 từ đề chỉ bốc 10 nên là con số gần đúng ("~"). */
  D.renderSummary = function () {
    var box = w.$("#study-summary");
    if (!box) return;
    var ws = words(), wp = S().wp, bp = S().bp[D.blockId] || {};
    var maxAtt = 0, att = 0, ok = 0, mastered = 0;
    ws.forEach(function (x) {
      var p = wp[x.id];
      if (!p) return;
      maxAtt = Math.max(maxAtt, p.attempts || 0);
      att += p.attempts || 0; ok += p.correct || 0;
      if (p.mastered) mastered++;
    });
    var cycle = bp.cycle || 0;
    var best = Math.max(bp.best_score || 0, bp.meaning_best || 0);
    var st = w.SRS.state(S().bp[D.blockId]);
    var approx = ws.length > (cfg.WORDS_PER_BLOCK || 10) ? "~" : "";
    var chips = [
      ["📝", "Đã làm bài", maxAtt ? approx + maxAtt + " lần" : "chưa lần nào"],
      ["🔁", "Đã ôn chu kỳ", cycle + "/" + w.SRS.MAX_CYCLE + " lần" +
        (bp.last_reviewed_at ? " · lần cuối " + w.humanTime(bp.last_reviewed_at) : "")],
      ["⏰", "Lịch ôn", st.label],
      ["🏆", "Điểm cao nhất", best ? best + "%" : "—"],
      ["🎯", "Độ nhớ", att ? w.pct(ok, att) + "% (" + ok + "/" + att + " câu đúng)" : "—"],
      ["✓", "Đã thuộc", mastered + "/" + ws.length + " từ"]
    ];
    /* ⭐ Từ đã lưu / ❌ Fix lỗi sai CỦA RIÊNG Block này (gồm cả từ lưu khi
       đọc bài của Block — xem WordSet.localScopeIds) — bấm mở màn Ôn riêng
       lọc sẵn đúng Block. */
    var wsc = (w.WordSet && w.WordSet.localCounts) ? w.WordSet.localCounts("block", D.blockId) : null;
    var wsHtml = wsc
      ? '<button class="ss-chip ss-ws" type="button" data-ws-open="bm" data-ws-kind="block" data-ws-id="' + w.esc(D.blockId) + '" title="Xem từ đã lưu của Block này">⭐ <span class="ss-lbl">Từ đã lưu</span><b class="ss-val">' + wsc.bm + "</b></button>" +
        '<button class="ss-chip ss-ws' + (wsc.wrong ? " bad" : "") + '" type="button" data-ws-open="wrong" data-ws-kind="block" data-ws-id="' + w.esc(D.blockId) + '" title="Sửa các từ đang làm sai của Block này">❌ <span class="ss-lbl">Fix lỗi sai</span><b class="ss-val">' + wsc.wrong + "</b></button>"
      : "";
    box.innerHTML = wsHtml + chips.map(function (c) {
      return '<span class="ss-chip"><span class="ss-ico">' + c[0] + '</span><span class="ss-lbl">' + w.esc(c[1]) +
        '</span><b class="ss-val">' + w.esc(c[2]) + "</b></span>";
    }).join("");
  };

  /* ══════════════ "AI FRAMEWORK" PANEL (2026-09-14) ══════════════
     Chỉ hiện khi block.framework_data tồn tại (block do nút "🧭 AI
     Framework" tạo ra — xem app.js doAiFramework/db.js
     createFrameworkBlocks). 7 hàng cố định theo Context.FRAMEWORK_BANK,
     tô theo fit_tier: top=xanh (mặc định mở), ok=vàng, stretch=xám (mặc
     định thu gọn) — bấm vào hàng để mở/đóng chi tiết. */
  var LS_FW_COLLAPSE = "tjwl_fw_panel_collapsed_v1";
  function fwPanelCollapsed() {
    try { return localStorage.getItem(LS_FW_COLLAPSE) === "1"; } catch (e) { return false; }
  }
  /* Bài đọc RIÊNG của từng framework (f.passage, đã có sẵn [term] đánh
     dấu từ Context._markTerms lúc sinh) — chỉ tô đậm tĩnh (không karaoke/
     TTS như bài đọc chính ở dưới, panel này chỉ để đọc nhanh, không phải
     bài học riêng), giữ nhẹ cho v1. */
  function markUpPassage(text) {
    return w.esc(String(text || "")).replace(/\[([^\]]+)\]/g, '<mark class="fw-mark">$1</mark>');
  }
  function fwTierLabel(tier) {
    return tier === "top" ? "🟢 Fit nhất" : tier === "stretch" ? "⚪ Gượng ép" : "🟡 Vẫn ổn (paraphrase)";
  }
  /* Các mảnh render dùng chung giữa 2 KIỂU XEM panel (danh sách xổ xuống
     fwRowHtml / bảng so sánh fwCompareTableHtml bên dưới — TJ yêu cầu
     2026-09-14 thêm bản "hàng dọc" để so 7 framework cạnh nhau như 1 bảng
     tính, tham khảo 1 Google Sheet chị làm sẵn: framework = cột, các
     mục/giai đoạn = hàng, xem cùng lúc thay vì mở từng hàng 1). Tách
     riêng để KHÔNG lặp code build stages/opens/closes/writing/wordsChips
     ở 2 nơi. */
  function fwStagesHtml(f) {
    return (f.keywords_by_stage || []).map(function (s) {
      return '<div class="fw-stage"><b>' + w.esc(s.stage || "") + ':</b> ' +
        (s.keywords || []).map(function (k) { return '<span class="fw-kw">' + w.esc(k) + '</span>'; }).join(" ") +
        "</div>";
    }).join("");
  }
  function fwOpensHtml(f) {
    return (f.opening_lines || []).map(function (s) { return "<li>" + w.esc(s) + "</li>"; }).join("");
  }
  function fwClosesHtml(f) {
    return (f.closing_lines || []).map(function (s) { return "<li>" + w.esc(s) + "</li>"; }).join("");
  }
  /* Linking words (2026-09-15, TJ yêu cầu — "có mở có kết mà chưa có
     linking words") — 3-4 từ/cụm nối câu TỰ NHIÊN để chuyển ý GIỮA các
     giai đoạn của framework, xem prompt Call 1 trong context.js. */
  function fwLinkingHtml(f) {
    return (f.linking_words || []).map(function (s) { return '<span class="fw-kw">' + w.esc(s) + '</span>'; }).join(" ");
  }
  function fwWritingHtml(f) {
    var wm = f.writing_material || {};
    if (!wm.introduction && !wm.body && !wm.conclusion) return "";
    return (wm.introduction ? '<p><i>Introduction:</i> ' + w.esc(wm.introduction) + '</p>' : "") +
      (wm.body ? '<p><i>Body:</i> ' + w.esc(wm.body) + '</p>' : "") +
      (wm.conclusion ? '<p><i>Conclusion:</i> ' + w.esc(wm.conclusion) + '</p>' : "");
  }
  function fwWordsChipsHtml(f) {
    return (f.words || []).map(function (t) { return '<span class="fw-kw">' + w.esc(t) + '</span>'; }).join(" ");
  }
  function fwRowHtml(f) {
    var stages = fwStagesHtml(f), opens = fwOpensHtml(f), closes = fwClosesHtml(f);
    var writing = fwWritingHtml(f), wordsChips = fwWordsChipsHtml(f), linking = fwLinkingHtml(f);
    return (
      '<div class="fw-row fw-' + f.fit_tier + '" data-key="' + w.esc(f.key) + '">' +
        '<button class="fw-row-head" type="button">' +
          '<span class="fw-dot"></span>' +
          '<span class="fw-name">' + w.esc(f.name) + '</span>' +
          '<span class="fw-tier">' + fwTierLabel(f.fit_tier) + '</span>' +
          '<span class="fw-chain">' + w.esc(f.chain) + '</span>' +
          '<span class="fw-caret">▾</span>' +
        '</button>' +
        '<div class="fw-row-body">' +
          '<p class="fw-why">' + w.esc(f.why || "") + '</p>' +
          '<p class="fw-method"><b>🧩 Communication method:</b> ' + w.esc(f.communication_method || "") + '</p>' +
          (opens ? '<div class="fw-block"><b>🗣️ Mở đầu (nói):</b><ul>' + opens + '</ul></div>' : "") +
          (stages ? '<div class="fw-block"><b>🔑 Từ khoá theo mạch:</b>' + stages + '</div>' : "") +
          (linking ? '<div class="fw-block"><b>🔗 Linking words (chuyển ý):</b> ' + linking + '</div>' : "") +
          (closes ? '<div class="fw-block"><b>🏁 Kết luận (nói):</b><ul>' + closes + '</ul></div>' : "") +
          (writing ? '<div class="fw-block fw-writing"><b>✍️ Bản viết:</b>' + writing + '</div>' : "") +
          (f.paraphrase ? '<p class="fw-paraphrase"><b>🔄 Paraphrase:</b> "' + w.esc(f.paraphrase) + '"</p>' : "") +
          (wordsChips ? '<div class="fw-block"><b>📖 Từ vựng:</b> ' + wordsChips + '</div>' : "") +
          (f.passage ? '<div class="fw-block fw-mini-passage"><b>📗 Bài đọc — cách framework này hoạt động:</b><p>' + markUpPassage(f.passage) + '</p></div>' : "") +
        '</div>' +
      '</div>'
    );
  }
  /* Bảng so sánh "hàng dọc" (2026-09-14) — cột = 7 framework (giữ đúng
     thứ tự AI xếp hạng, cột đầu cố định = tên hàng, cuộn ngang được khi
     tràn màn hình nhỏ, xem .fw-compare-wrap trong app.css). Mỗi framework
     vốn ĐÃ CÙNG 1 SCHEMA (why/method/opening/keywords/closing/writing/
     paraphrase/words/passage — xem Context.generateFrameworkAnalysis) dù
     tên giai đoạn riêng (chain) khác nhau, nên ghép thành hàng chung được
     ngay mà KHÔNG cần đổi gì ở AI/DB — chỉ là 1 cách trình bày khác của
     đúng dữ liệu fd.frameworks đang có. */
  var FW_COMPARE_ROWS = [
    { label: "❓ Tại sao phù hợp", render: function (f) { return w.esc(f.why || "—"); } },
    { label: "🧩 Communication method", render: function (f) { return w.esc(f.communication_method || "—"); } },
    { label: "🗣️ Mở đầu (nói)", render: function (f) { var h = fwOpensHtml(f); return h ? "<ul>" + h + "</ul>" : "—"; } },
    { label: "🔑 Từ khoá theo mạch", render: function (f) { return fwStagesHtml(f) || "—"; } },
    { label: "🔗 Linking words", render: function (f) { return fwLinkingHtml(f) || "—"; } },
    { label: "🏁 Kết luận (nói)", render: function (f) { var h = fwClosesHtml(f); return h ? "<ul>" + h + "</ul>" : "—"; } },
    { label: "✍️ Bản viết", render: function (f) { return fwWritingHtml(f) || "—"; } },
    { label: "🔄 Paraphrase", render: function (f) { return f.paraphrase ? '"' + w.esc(f.paraphrase) + '"' : "—"; } },
    { label: "📖 Từ vựng", render: function (f) { return fwWordsChipsHtml(f) || "—"; } },
    { label: "📗 Bài đọc riêng", render: function (f) { return f.passage ? "<p>" + markUpPassage(f.passage) + "</p>" : "—"; } }
  ];
  function fwCompareTableHtml(frameworks) {
    var headCells = frameworks.map(function (f) {
      return '<th class="fw-compare-col fw-' + f.fit_tier + '">' +
        '<div class="fw-name">' + w.esc(f.name) + '</div>' +
        '<div class="fw-tier">' + fwTierLabel(f.fit_tier) + '</div>' +
        '<div class="fw-chain">' + w.esc(f.chain) + '</div>' +
      '</th>';
    }).join("");
    var bodyRows = FW_COMPARE_ROWS.map(function (row) {
      var cells = frameworks.map(function (f) {
        return '<td>' + row.render(f) + '</td>';
      }).join("");
      return '<tr><th class="fw-compare-rowhead">' + w.esc(row.label) + '</th>' + cells + '</tr>';
    }).join("");
    return (
      '<div class="fw-compare-wrap"><table class="fw-compare">' +
        '<thead><tr><th class="fw-compare-rowhead"></th>' + headCells + '</tr></thead>' +
        '<tbody>' + bodyRows + '</tbody>' +
      '</table></div>'
    );
  }
  /* Nhớ theo máy (không phải theo tài khoản — dùng localStorage như
     LS_FW_COLLAPSE) đang xem panel ở kiểu nào: "list" (mặc định, xổ từng
     hàng) / "table" (bảng so sánh ngang) / "method" (dashboard theo
     phương pháp giao tiếp, 2026-09-15). */
  var LS_FW_VIEW = "tjwl_fw_panel_view_v1";
  var FW_VIEWS = ["list", "table", "method", "tj", "bao"];
  var FW_HISTORY_MAX = 5;   /* số bản cũ tối đa giữ lại khi "🔄 Tạo lại" panel Framework */
  function fwPanelView() {
    try {
      var v = localStorage.getItem(LS_FW_VIEW);
      return FW_VIEWS.indexOf(v) >= 0 ? v : "list";
    } catch (e) { return "list"; }
  }
  function fwMethodByKey(key) {
    return (w.Context.METHOD_BANK || []).filter(function (m) { return m.key === key; })[0] || null;
  }
  /* Dashboard "Theo phương pháp" — chỉ hiện các nút PHƯƠNG PHÁP THẬT SỰ
     có mặt trong 7 framework của câu hỏi này (không phải cố định luôn 7
     nút — tuỳ AI gán method_key cho từng framework), số trong ngoặc =
     bao nhiêu framework đang dùng phương pháp đó. */
  function fwMethodDashHtml(frameworks, selectedKey) {
    var counts = {}, order = [];
    frameworks.forEach(function (f) {
      if (!counts[f.method_key]) order.push(f.method_key);
      counts[f.method_key] = (counts[f.method_key] || 0) + 1;
    });
    return order.map(function (key) {
      var m = fwMethodByKey(key);
      return '<button type="button" class="fw-method-pill' + (key === selectedKey ? " active" : "") + '" data-method="' + w.esc(key) + '">' +
        w.esc(m ? m.name : key) + ' <span class="fw-method-count">(' + counts[key] + ')</span>' +
      '</button>';
    }).join("");
  }
  /* Nội dung chính khi ở view "method": 1 khối giải thích TĨNH (không
     phải AI sinh — lấy từ Context.METHOD_BANK, xem thẩm định lại
     2026-09-15) về phương pháp đang chọn, rồi tới BẢNG SO SÁNH (hàng
     ngang dọc kiểu Excel, TJ yêu cầu 2026-09-15 — tái dùng ĐÚNG
     fwCompareTableHtml() của view "So sánh", chỉ khác input là tập con
     framework ĐANG DÙNG phương pháp này thay vì cả 7). */
  function fwMethodContentHtml(frameworks, selectedKey) {
    var m = fwMethodByKey(selectedKey);
    var matched = frameworks.filter(function (f) { return f.method_key === selectedKey; });
    var info = m ?
      '<div class="fw-method-info">' +
        '<div class="fw-method-info-name">' + w.esc(m.name) + '</div>' +
        '<div class="fw-method-info-chain">' + w.esc(m.chain) + '</div>' +
        '<p class="fw-method-info-desc">' + w.esc(m.desc) + '</p>' +
      '</div>' : "";
    return info + fwCompareTableHtml(matched);
  }

  /* ═══════════ TAB "TJ" — bảng kiểu Excel (2026-09-15) ═══════════
     TJ yêu cầu: giữ NGUYÊN view "Theo phương pháp" ở trên, làm 1 TAB
     RIÊNG tên "TJ" theo đúng format Google Sheet chị tham khảo — hàng =
     giai đoạn RIÊNG của phương pháp đang chọn (vd SCQA: Situation/
     Complication/Question/Answer), cột = CẢ 7 master framework (không
     lọc theo method_key như view "Theo phương pháp"). Cần dữ liệu MỚI
     (Context.generateMethodBreakdown, 1 lệnh AI riêng mỗi phương pháp) —
     KHÔNG tự gọi lúc mở panel (tốn tiền ngoài ý muốn), chỉ gọi khi bấm
     nút "✨ Tạo bảng chi tiết", rồi cache vào fd.method_breakdowns[key]
     (lưu DB qua saveContext) để lần sau xem lại không tốn thêm. */
  function fwTjTableHtml(methodDef, allFrameworks, bdEntry) {
    var stages = bdEntry.stages;
    var headCells = allFrameworks.map(function (f) {
      return '<th class="fw-compare-col fw-' + f.fit_tier + '"><div class="fw-name">' + w.esc(f.name) + '</div></th>';
    }).join("");
    var bodyRows = stages.map(function (stage, i) {
      var cells = allFrameworks.map(function (f) {
        var arr = bdEntry.breakdown[f.key] || [];
        return "<td>" + w.esc(arr[i] || "—") + "</td>";
      }).join("");
      return '<tr><th class="fw-compare-rowhead">' + w.esc(stage) + '</th>' + cells + '</tr>';
    }).join("");
    return (
      '<div class="fw-compare-wrap"><table class="fw-compare">' +
        '<thead><tr><th class="fw-compare-rowhead"></th>' + headCells + '</tr></thead>' +
        '<tbody>' + bodyRows + '</tbody>' +
      '</table></div>'
    );
  }
  function fwTjContentHtml(fd, selectedKey) {
    var m = fwMethodByKey(selectedKey);
    if (!m) return "";
    var info =
      '<div class="fw-method-info">' +
        '<div class="fw-method-info-name">' + w.esc(m.name) + '</div>' +
        '<div class="fw-method-info-chain">' + w.esc(m.chain) + '</div>' +
        '<p class="fw-method-info-desc">' + w.esc(m.desc) + '</p>' +
      '</div>';
    var cached = fd.method_breakdowns && fd.method_breakdowns[selectedKey];
    if (cached) {
      var tjHistory = (fd.method_breakdown_history && fd.method_breakdown_history[selectedKey]) || [];
      return info + fwTjTableHtml(m, fd.frameworks, cached) +
        '<div class="fw-tj-footer">' +
          '<button type="button" class="btn-soft fw-tj-gen-btn fw-tj-gen-btn-sm" data-method="' + w.esc(selectedKey) + '" ' +
            'title="CHỈ sinh lại bảng ' + w.esc(m.name) + ' này — khác nút &quot;Tạo lại&quot; ở đầu panel (sinh lại cả 7 framework)">' +
            '🔄 Tạo lại bảng' +
          '</button>' +
          fwHistoryChipsHtml(cached._meta, tjHistory, "data-tj-history-idx") +
        '</div>';
    }
    return info +
      '<div class="fw-tj-empty">' +
        '<p>Chưa có bảng chi tiết theo ' + w.esc(m.name) + ' cho câu hỏi này.</p>' +
        '<button type="button" class="btn-primary fw-tj-gen-btn" data-method="' + w.esc(selectedKey) + '">' +
          '✨ Tạo bảng chi tiết (1 lượt gọi AI)' +
        '</button>' +
      '</div>';
  }

  /* ═══════════ TAB "Bảo" — deep-dive kiểu anh Bảo (2026-09-15) ═══════════
     TJ gửi 1 PDF mẫu của anh Bảo, yêu cầu thêm 1 view "tự thiết kế" sau
     tab TJ. Khác tab TJ (hàng=giai đoạn CỐ ĐỊNH của 1 phương pháp đang
     chọn, cột=7 framework): ở đây KHÔNG có trục phương pháp để chọn —
     AI tự đặt 1 "chain" 4 bước RIÊNG cho từng framework (xem
     Context.generateBaoAnswers) — nên chỉ có 1 nút sinh/tạo lại DUY
     NHẤT cho cả 7 framework, không có dash pill nào. Phần giới thiệu
     "cách luyện tập" + "câu nối tự nhiên" bên dưới là NỘI DUNG TĨNH lấy
     nguyên văn tinh thần từ PDF của anh Bảo (không phải AI sinh, không
     đổi theo câu hỏi). */
  var BAO_ROUTINE = [
    { step: "1. Đọc lấy âm (Read for sound)", min: "20 phút", desc: "Đọc to tự nhiên, chú ý trọng âm/nối âm/ngắt ý — đừng vội đọc nhanh cho ra vẻ trôi chảy." },
    { step: "2. Đọc lấy cấu trúc (Read for structure)", min: "15 phút", desc: "Đọc lượt 2, để ý chỗ nào là vị trí (position), chỗ nào là ví dụ, câu trả lời kết ra sao." },
    { step: "3. Che bài + dựng lại (Look away + rebuild)", min: "15 phút", desc: "Che hết bài, chỉ nhìn Recall Path rồi tự nói lại — giữ lý lẽ, đổi cách diễn đạt. Đây là bước cấu trúc thật sự trở thành phản xạ." },
    { step: "4. Nén ngắn + biến tấu (Compress + vary)", min: "10 phút", desc: "Nói lại cùng câu trả lời trong 30-45 giây, rồi nói lại 1 lần nữa với ví dụ khác — luyện cấu trúc linh hoạt, không học thuộc lòng." }
  ];
  var BAO_SIGNPOSTS = ["The way I see it is...", "I'd separate that into two parts...", "A good example is...", "What I learned from that is..."];
  function fwBaoInfoHtml() {
    var routineRows = BAO_ROUTINE.map(function (r) {
      return '<tr><th>' + w.esc(r.step) + '<br><span class="fw-bao-min">' + w.esc(r.min) + '</span></th><td>' + w.esc(r.desc) + '</td></tr>';
    }).join("");
    var chips = BAO_SIGNPOSTS.map(function (s) { return '<span class="fw-kw">' + w.esc(s) + '</span>'; }).join("");
    return (
      '<div class="fw-method-info">' +
        '<div class="fw-method-info-name">🎯 Deep-Dive kiểu anh Bảo</div>' +
        '<p class="fw-method-info-desc">Mục tiêu: nghe SÂU SẮC mà KHÔNG NGHE NHƯ HỌC THUỘC LÒNG. Mỗi framework tự có 1 ' +
        '"chain" 4 bước riêng + 1 bài trả lời nói đầy đủ + 1 "Recall Path" (mỏ neo trí nhớ ngắn) để tập nói lại ' +
        'không nhìn bài.</p>' +
      '</div>' +
      '<table class="fw-bao-routine"><tbody>' + routineRows + '</tbody></table>' +
      '<div class="fw-method-info" style="margin-top:.6rem">' +
        '<div class="fw-method-info-name">🔗 Câu nối tự nhiên nên giữ</div>' +
        '<div class="fw-kw-wrap">' + chips + '</div>' +
        '<p class="fw-method-info-desc">Thay filler vô thức (um/à) bằng 1 khoảng lặng ngắn — nói chuyên nghiệp tự nhiên ' +
        'thường ĐƠN GIẢN hơn văn viết trang trọng.</p>' +
      '</div>'
    );
  }
  function fwBaoTableHtml(allFrameworks, bdEntry) {
    var byKey = {};
    (bdEntry.frameworks || []).forEach(function (x) { byKey[x.key] = x; });
    var rows = [
      { label: "⛓️ Chain (tự đặt)", render: function (f) { var e = byKey[f.key]; return e && e.chain ? w.esc(e.chain) : "—"; } },
      { label: "🗣️ Spoken answer", render: function (f) { var e = byKey[f.key]; return e && e.spoken_answer ? "<p>" + w.esc(e.spoken_answer) + "</p>" : "—"; } },
      { label: "🧠 Recall path", render: function (f) { var e = byKey[f.key]; return e && e.recall_path ? w.esc(e.recall_path) : "—"; } }
    ];
    var headCells = allFrameworks.map(function (f) {
      return '<th class="fw-compare-col fw-' + f.fit_tier + '"><div class="fw-name">' + w.esc(f.name) + '</div></th>';
    }).join("");
    var bodyRows = rows.map(function (row) {
      var cells = allFrameworks.map(function (f) { return "<td>" + row.render(f) + "</td>"; }).join("");
      return '<tr><th class="fw-compare-rowhead">' + w.esc(row.label) + '</th>' + cells + '</tr>';
    }).join("");
    return (
      '<div class="fw-compare-wrap"><table class="fw-compare">' +
        '<thead><tr><th class="fw-compare-rowhead"></th>' + headCells + '</tr></thead>' +
        '<tbody>' + bodyRows + '</tbody>' +
      '</table></div>'
    );
  }
  function fwBaoContentHtml(fd) {
    var info = fwBaoInfoHtml();
    var cached = fd.bao_breakdown;
    if (cached) {
      var baoHistory = fd.bao_breakdown_history || [];
      return info + fwBaoTableHtml(fd.frameworks, cached) +
        '<div class="fw-tj-footer">' +
          '<button type="button" class="btn-soft fw-bao-gen-btn fw-tj-gen-btn-sm" ' +
            'title="Sinh lại cả 7 framework kiểu anh Bảo">' +
            '🔄 Tạo lại' +
          '</button>' +
          fwHistoryChipsHtml(cached._meta, baoHistory, "data-bao-history-idx") +
        '</div>';
    }
    return info +
      '<div class="fw-tj-empty">' +
        '<p>Chưa có bài luyện nói kiểu anh Bảo cho câu hỏi này.</p>' +
        '<button type="button" class="btn-primary fw-bao-gen-btn">' +
          '✨ Tạo bài luyện nói (1 lượt gọi AI)' +
        '</button>' +
      '</div>';
  }

  /* Chip "phiên bản trước" (2026-09-15) — TJ yêu cầu rõ NGUỒN AI + CHI
     PHÍ từng bản khi khôi phục (giống cách chọn nguồn bài đọc đã có),
     và giữ NHIỀU bản chứ không chỉ 1. Mỗi chip hiện provider + chi phí +
     "X phút/giờ trước" — bấm 1 chip = khôi phục NGAY bản đó (không có
     bước xem trước riêng — an toàn vì bản đang dùng cũng tự đẩy vào
     lịch sử lúc khôi phục, bấm lại chip khác vẫn lấy lại được). */
  function fwRelTime(ts) {
    if (!ts) return "";
    var mins = Math.round((Date.now() - ts) / 60000);
    if (mins < 1) return "vừa xong";
    if (mins < 60) return mins + " phút trước";
    var hrs = Math.round(mins / 60);
    if (hrs < 24) return hrs + " giờ trước";
    return Math.round(hrs / 24) + " ngày trước";
  }
  function fwVersionLabel(meta) {
    meta = meta || {};
    var provLabel = meta.provider === "openai" ? "✨ OpenAI" : meta.provider === "gemini" ? "✨ Gemini" : "AI";
    var costLabel = typeof meta.cost_usd === "number" && meta.cost_usd > 0 ? " · ~$" + meta.cost_usd.toFixed(4) : "";
    var timeLabel = fwRelTime(meta.generated_at);
    return provLabel + costLabel + (timeLabel ? " · " + timeLabel : "");
  }
  /* Dùng chung cho CẢ panel chính (framework_data_history) LẪN mỗi
     phương pháp ở tab "TJ" (method_breakdowns[key]._history) — TJ yêu
     cầu 2026-09-15: hiện rõ "version hiện tại, version cũ..." cạnh nhau,
     không chỉ lịch sử. Bản HIỆN TẠI là badge tĩnh (không bấm được, đang
     dùng rồi); các bản CŨ là chip bấm khôi phục — `dataAttr` đổi tên
     thuộc tính data-* để 2 nơi dùng chung hàm này không đụng event
     delegation của nhau (xem 2 handler click riêng bên dưới). */
  function fwHistoryChipsHtml(currentMeta, history, dataAttr) {
    if (!history || !history.length) return "";
    return '<div class="fw-history">' +
      '<span class="fw-history-chip fw-history-current" title="Bản đang dùng">' +
        "● " + fwVersionLabel(currentMeta) +
      '</span>' +
      history.map(function (h, i) {
        return '<button type="button" class="fw-history-chip" ' + dataAttr + '="' + i + '" ' +
          'title="Bấm để khôi phục lại bản này">' +
          fwVersionLabel(h._meta) +
        '</button>';
      }).join("") +
    '</div>';
  }

  D.renderFrameworkPanel = function () {
    var panel = w.$("#fw-panel");
    if (!panel) return;
    var b = block();
    var fd = b && b.framework_data;
    if (!fd || !Array.isArray(fd.frameworks) || !fd.frameworks.length) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    var echo = w.$("#fw-question-echo");
    if (echo) echo.textContent = fd.question || "";
    var historySlot = w.$("#fw-history-slot");
    if (historySlot) historySlot.innerHTML = fwHistoryChipsHtml(fd._meta, b.framework_data_history, "data-history-idx");
    var view = fwPanelView();

    w.$$("#fw-view-tabs .fw-view-tab").forEach(function (t) {
      t.classList.toggle("active", t.dataset.view === view);
    });
    var methodDash = w.$("#fw-method-dash");
    var legend = w.$("#fw-legend");
    if (view === "method") {
      /* D._fwMethodSel giữ lựa chọn qua các lần vẽ lại trong CÙNG 1 Block
         (vd bấm Thu gọn/Mở rộng) — nhưng đổi Block khác (method_key đang
         chọn không còn tồn tại trong data mới) thì tự rơi về framework
         đầu tiên, không giữ lựa chọn lạc từ Block cũ sang. */
      var hasCurrentSel = fd.frameworks.some(function (f) { return f.method_key === D._fwMethodSel; });
      if (!hasCurrentSel) D._fwMethodSel = fd.frameworks[0].method_key;
      methodDash.hidden = false;
      methodDash.innerHTML = fwMethodDashHtml(fd.frameworks, D._fwMethodSel);
      legend.hidden = true;
      w.$("#fw-table").innerHTML = fwMethodContentHtml(fd.frameworks, D._fwMethodSel);
    } else if (view === "tj") {
      /* Dash của tab "TJ" liệt kê TOÀN BỘ Context.METHOD_BANK (kể cả
         "take_action" — key này AI không bao giờ tự gán ở panel 7-
         framework, chỉ dùng để khai triển ở đây) — khác dash của view
         "method" (chỉ hiện phương pháp THẬT SỰ có mặt, kèm đếm số
         framework). D._fwTjMethodSel giữ riêng, không dùng chung
         D._fwMethodSel để đổi tab "Theo phương pháp" không ảnh hưởng tab
         "TJ" và ngược lại. */
      var allMethods = w.Context.METHOD_BANK || [];
      if (!allMethods.some(function (m) { return m.key === D._fwTjMethodSel; })) {
        D._fwTjMethodSel = allMethods[0] && allMethods[0].key;
      }
      methodDash.hidden = false;
      methodDash.innerHTML = allMethods.map(function (m) {
        return '<button type="button" class="fw-method-pill' + (m.key === D._fwTjMethodSel ? " active" : "") + '" data-tj-method="' + w.esc(m.key) + '">' +
          w.esc(m.name) +
        '</button>';
      }).join("");
      legend.hidden = true;
      w.$("#fw-table").innerHTML = fwTjContentHtml(fd, D._fwTjMethodSel);
    } else if (view === "bao") {
      methodDash.hidden = true;   /* không có trục phương pháp để chọn — xem ghi chú fwBaoContentHtml */
      legend.hidden = true;
      w.$("#fw-table").innerHTML = fwBaoContentHtml(fd);
    } else {
      methodDash.hidden = true;
      legend.hidden = view !== "list";
      w.$("#fw-table").innerHTML = view === "table"
        ? fwCompareTableHtml(fd.frameworks)
        : fd.frameworks.map(fwRowHtml).join("");
    }

    panel.classList.toggle("collapsed", fwPanelCollapsed());
    panel.classList.toggle("view-table", view === "table");
    panel.classList.toggle("view-method", view === "method");
    panel.classList.toggle("view-tj", view === "tj");
    panel.classList.toggle("view-bao", view === "bao");
    var toggleBtn = w.$("#btn-toggle-fw");
    if (toggleBtn) toggleBtn.textContent = fwPanelCollapsed() ? "▸ Mở rộng" : "▾ Thu gọn";
    var regenBtn = w.$("#btn-fw-regen");
    if (regenBtn) regenBtn.hidden = !canEditPassage();
  };

  /* Mỗi Block có ĐÚNG 1 bài đọc đang dùng (context_passage). Ngoài ra
     Claude có thể chuẩn bị sẵn nhiều bài khác nhau (không giới hạn) trong
     context_passage_candidates (mảng, mỗi phần tử là chuỗi full [đánh
     dấu]+meta như bài thật) — LUÔN hiện để chọn thử, dù bài đọc chính
     đang trống hay đã có sẵn (tự dán/AI/Claude), không tự động dùng,
     phải bấm "Dùng bài này" mới đẩy lên chính thức. */
  /* Đổi bài đọc CHUNG (dán/chọn Claude, hoặc nhờ AI viết lại) ảnh hưởng
     NGAY tới mọi người học Block đó — không phải bản riêng từng người.
     CHỈ Admin (luôn có quyền) hoặc tài khoản được cấp cờ riêng
     canEditPassage mới thấy khu dán/chọn nguồn + nút "🔄 Tạo lại" (AI —
     tách riêng, CHỈ Admin, không theo cờ này, để không ai vô tình tốn
     quota AI chung). Xem #modal-admin trong app.js. */
  function canEditPassage() {
    /* Notebook "⭐ Ôn riêng" là của RIÊNG người học -> ai cũng tự tạo/đổi
       bài đọc cho Block Ôn riêng của mình được (không cần quyền sửa chung). */
    return w.Auth.hasPassageEdit() || !!(w.App && w.App.isOnRieng && w.App.isOnRieng());
  }

  /* Notebook "PDF file" (TJ 2026-12-27: "giữ nguyên file PDF để đọc, khác các notebook khác"):
     Block có meta.officialUrl đuôi .pdf -> vẽ thẳng từng trang PDF gốc bằng pdf.js ngay trong tab Bài học,
     không đổi thành chữ. Trang chỉ vẽ khi sắp cuộn tới và được thả khi đi xa (iPhone ít bộ nhớ). */
  var _pdfTok = 0;

  /* THANH ĐIỀU HƯỚNG FILE PDF (TJ 2026-12-28, xem trên iPhone: "vào file rồi làm sao quay về mục lục?").
     Dính ở đáy màn hình (trên thanh menu đáy của điện thoại) suốt lúc xem PDF:
     ☰ Danh sách (về danh sách topic) · ⏮ Topic trước · ▲ Trang trước · [Trang i/N = mở Mục lục] · ▼ Trang sau · ⏭ Topic sau.
     Bấm ô giữa mở bảng "Mục lục" liệt kê từng trang (tên lấy từ meta.toc, không có thì "Trang i"). */
  var _pn = { pgs: [], toc: [], cur: 0, tok: 0 };
  function pdfNavBar() {
    var bar = w.$("#pdf-nav");
    if (bar) return bar;
    bar = document.createElement("div");
    bar.id = "pdf-nav";
    bar.setAttribute("role", "toolbar");
    bar.setAttribute("aria-label", "Điều hướng file PDF");
    bar.innerHTML =
      '<button type="button" data-pn="list" class="pn-list" aria-label="Về mục lục các topic">☰<span>Mục lục</span></button>' +
      '<button type="button" data-pn="pt" aria-label="Topic trước">⏮<span>Topic trước</span></button>' +
      '<button type="button" data-pn="pp" aria-label="Trang trước">▲<span>Lên</span></button>' +
      '<button type="button" data-pn="toc" class="pn-toc" aria-label="Chọn trang trong file"><b id="pn-pos">1/1</b><span>chọn trang</span></button>' +
      '<button type="button" data-pn="np" aria-label="Trang sau">▼<span>Xuống</span></button>' +
      '<button type="button" data-pn="nt" aria-label="Topic sau">⏭<span>Topic sau</span></button>';
    var sheet = document.createElement("div");
    sheet.id = "pdf-sheet";
    sheet.hidden = true;
    sheet.innerHTML = '<div class="pdf-sheet-box" role="dialog" aria-label="Mục lục file PDF">' +
      '<div class="pdf-sheet-head"><b>📑 Các trang</b><button type="button" data-pn="close" aria-label="Đóng">✕</button></div>' +
      '<div class="pdf-sheet-list" id="pdf-sheet-list"></div>' +
      '<button type="button" class="pdf-sheet-all" data-pn="list">☰ Về mục lục các topic</button></div>';
    var screen = w.$("#screen-detail");
    screen.appendChild(bar);
    document.body.appendChild(sheet);
    var act = function (e) {
      var go = e.target.closest("[data-go]");
      if (go) { pdfSheet(false); pdfGo(Number(go.getAttribute("data-go")) - 1); return; }
      var b = e.target.closest("[data-pn]");
      if (!b) { if (e.target === sheet) pdfSheet(false); return; }
      var k = b.getAttribute("data-pn");
      if (k === "close") pdfSheet(false);
      else if (k === "toc") pdfSheet(true);
      else if (k === "pp") pdfGo(_pn.cur - 1);
      else if (k === "np") pdfGo(_pn.cur + 1);
      else if (k === "pt" || k === "nt") { pdfSheet(false); D.gotoAdjacentBlock(k === "nt" ? 1 : -1); }
      else if (k === "list") { pdfSheet(false); pdfBackToList(); }
    };
    bar.onclick = act;
    sheet.onclick = act;
    var ws = w.$("#workspace"), raf = 0;
    var onScroll = function () {
      if (raf || !document.body.classList.contains("pdf-doc")) return;
      raf = w.requestAnimationFrame(function () { raf = 0; pdfTrack(); });
    };
    if (ws) ws.addEventListener("scroll", onScroll, { passive: true });
    w.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !sheet.hidden) pdfSheet(false);
    });
    return bar;
  }
  function pdfNavSet(pgs, toc, tok) {
    _pn.pgs = pgs; _pn.toc = toc || []; _pn.cur = 0; _pn.tok = tok;
    pdfNavBar();
    pdfPaint();
  }
  function pdfLabel(i) { return _pn.toc[i] || ("Trang " + (i + 1)); }
  function pdfPaint() {
    var pos = w.$("#pn-pos"), n = _pn.pgs.length;
    if (pos) pos.textContent = "Trang " + (n ? _pn.cur + 1 : 0) + "/" + n;
    var bar = w.$("#pdf-nav");
    if (bar) {
      bar.querySelector('[data-pn="pp"]').disabled = _pn.cur <= 0;
      bar.querySelector('[data-pn="np"]').disabled = _pn.cur >= n - 1;
    }
    var list = w.$("#pdf-sheet-list");
    if (list && !w.$("#pdf-sheet").hidden) {
      list.querySelectorAll("[data-go]").forEach(function (b) {
        b.classList.toggle("on", Number(b.getAttribute("data-go")) - 1 === _pn.cur);
      });
    }
  }
  /* trang đang xem = trang cuối cùng có mép trên đã lên quá 40% chiều cao màn hình */
  function pdfTrack() {
    if (!_pn.pgs.length || _pn.tok !== _pdfTok) return;
    var line = w.innerHeight * 0.4, cur = 0;
    for (var i = 0; i < _pn.pgs.length; i++) {
      if (_pn.pgs[i].getBoundingClientRect().top <= line) cur = i; else break;
    }
    if (cur !== _pn.cur) { _pn.cur = cur; pdfPaint(); }
  }
  function pdfGo(i) {
    if (i < 0 || i >= _pn.pgs.length) return;
    _pn.cur = i; pdfPaint();
    _pn.pgs[i].scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function pdfSheet(open) {
    var sheet = w.$("#pdf-sheet");
    if (!sheet) return;
    if (open) {
      var t = w.$("#passage-title"), head = sheet.querySelector(".pdf-sheet-head b");
      head.textContent = "📑 Các trang" + (t && t.textContent ? " · " + t.textContent : "");
      w.$("#pdf-sheet-list").innerHTML = _pn.pgs.map(function (_, i) {
        return '<button type="button" data-go="' + (i + 1) + '"' + (i === _pn.cur ? ' class="on"' : "") + "><b>" + (i + 1) + "</b> " + w.esc(pdfLabel(i)) + "</button>";
      }).join("");
    }
    sheet.hidden = !open;
  }
  /* Về danh sách topic: Page có nhiều file (IELTS: 10 topic/Page) -> danh sách Block của Page;
     Page chỉ 1 file (Morning Speaking) -> mở danh sách Pages (điện thoại: ngăn 📄 Pages), không tự mở lại file. */
  function pdfBackToList() {
    var A = w.App;
    D.close();
    if (A) { A._noPdfAuto = true; try { A.renderBlocks(); } finally { A._noPdfAuto = false; } }
    var single = A && A.isPdfPage && A.isPdfPage();
    var nav = w.$('.mobile-nav [data-m="right"]');
    if (single && nav && w.getComputedStyle(nav.parentNode).display !== "none") nav.click();
    var ws = w.$("#workspace");
    if (ws) ws.scrollTop = 0;
  }

  function renderPdfInline(box, url, toc) {
    if (box.getAttribute("data-pdf") === url && box.querySelector(".pdf-page")) return;
    var tok = ++_pdfTok;
    toc = Array.isArray(toc) ? toc : [];
    box.setAttribute("data-pdf", url);
    box.innerHTML = '<div class="pdf-pages"><p class="muted pdf-status">⏳ Đang mở file PDF…</p></div>';
    var wrap = box.firstChild;
    var fail = function () {
      if (tok !== _pdfTok) return;
      box.removeAttribute("data-pdf");
      wrap.innerHTML = '<p class="muted pdf-status">Chưa mở được file PDF ở đây. Bấm "📄 Mở file PDF gốc ↗" ở trên để xem.</p>';
    };
    if (!w.pdfjsLib) { fail(); return; }
    w.pdfjsLib.getDocument({ url: url }).promise.then(function (pdf) {
      return pdf.getPage(1).then(function (p1) {
        if (tok !== _pdfTok) return;
        var vp1 = p1.getViewport({ scale: 1 }), n = pdf.numPages;
        var cap = function (i) { return "Trang " + i + "/" + n + (toc[i - 1] ? " · " + toc[i - 1] : ""); };
        /* Mục lục gom theo topic: "Topic 35 · Facing…" là 1 dòng, các trang cùng topic ("· Từ vựng", "· Câu trả lời mẫu")
           thành nút nhỏ bên dưới; bỏ trang "· tiếp" và tên lặp lại. Bấm là nhảy tới đúng trang. */
        var groups = [], seen = {};
        for (var k = 1; k <= n; k++) {
          var t = toc[k - 1] || "";
          if (!t || / · tiếp$/.test(t) || seen[t]) continue;
          seen[t] = 1;
          var cut = t.indexOf(" · "), key = cut > 0 ? t.slice(0, cut) : t, last = groups[groups.length - 1];
          if (last && cut > 0 && last.key === key) last.subs.push({ p: k, t: t.slice(cut + 3) });
          else groups.push({ key: key, p: k, t: t, subs: [] });
        }
        var rows = groups.map(function (g) {
          return '<div class="pdf-toc-item"><button type="button" class="pdf-toc-row" data-go="' + g.p + '"><b>' + g.p + "</b> " + w.esc(g.t) + "</button>" +
            (g.subs.length ? '<div class="pdf-toc-subs">' + g.subs.map(function (x) {
              return '<button type="button" class="pdf-toc-sub" data-go="' + x.p + '">' + w.esc(x.t) + " · tr." + x.p + "</button>";
            }).join("") + "</div>" : "") + "</div>";
        });
        wrap.innerHTML = rows.length
          ? '<details class="pdf-toc"><summary>📑 Mục lục · ' + n + " trang · bấm để chọn topic</summary>" + '<div class="pdf-toc-list">' + rows.join("") + "</div></details>"
          : "";
        var pages = [];
        for (var i = 1; i <= n; i++) {
          var pg = document.createElement("div");
          pg.className = "pdf-pg";
          pg.innerHTML = '<div class="pdf-cap"><span>' + w.esc(cap(i)) + "</span>" + (rows.length && i > 1 ? '<button type="button" class="pdf-cap-toc" data-totoc="1">📑 Mục lục</button>' : "") + "</div>";
          var el = document.createElement("div");
          el.className = "pdf-page";
          el.setAttribute("data-p", String(i));
          el.style.aspectRatio = vp1.width + " / " + vp1.height;
          pg.appendChild(el);
          wrap.appendChild(pg);
          pages.push(el);
        }
        wrap.onclick = function (e) {
          var go = e.target.closest && e.target.closest("[data-go]");
          if (go) {
            var target = pages[Number(go.getAttribute("data-go")) - 1];
            if (target) target.parentNode.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
          }
          if (e.target.closest && e.target.closest("[data-totoc]")) pdfSheet(true);
        };
        pdfNavSet(pages.map(function (el) { return el.parentNode; }), toc, tok);
        var draw = function (el) {
          if (el._busy || el.querySelector("canvas")) return;
          el._busy = true;
          pdf.getPage(Number(el.getAttribute("data-p"))).then(function (page) {
            var vp = page.getViewport({ scale: 1 });
            var cssW = el.clientWidth || wrap.clientWidth || 360;
            var dpr = Math.max(1.5, Math.min(w.devicePixelRatio || 1, 2.5));
            var scale = cssW * dpr / vp.width;
            var v = page.getViewport({ scale: scale });
            var c = document.createElement("canvas");
            c.width = Math.floor(v.width);
            c.height = Math.floor(v.height);
            el.style.aspectRatio = vp.width + " / " + vp.height;
            return page.render({ canvasContext: c.getContext("2d"), viewport: v }).promise.then(function () {
              if (tok === _pdfTok && el._want) el.appendChild(c);
              else { c.width = 0; c.height = 0; }
            });
          }).catch(function () {}).then(function () { el._busy = false; });
        };
        var drop = function (el) {
          var c = el.querySelector("canvas");
          if (c) { c.width = 0; c.height = 0; el.removeChild(c); }
        };
        if (!("IntersectionObserver" in w)) { pages.forEach(function (el) { el._want = true; draw(el); }); return; }
        var io = new IntersectionObserver(function (ents) {
          if (tok !== _pdfTok) { io.disconnect(); return; }
          ents.forEach(function (e) {
            e.target._want = e.isIntersecting;
            if (e.isIntersecting) draw(e.target); else drop(e.target);
          });
        }, { rootMargin: "1200px 0px" });
        pages.forEach(function (el) { io.observe(el); });
      });
    }).catch(fail);
  }

  D.renderPassage = async function () {
    var b = block(), ws = words();
    if (!b) return;

    var raw = b.context_passage;
    var contentBox = w.$("#passage-content-block");
    var readModes = w.$("#read-modes");
    var hint = w.$("#passage-empty-hint");
    var editOk = canEditPassage();

    /* "🔄 Tạo lại" (AI) TỪNG tách riêng CHỈ Admin (không theo cờ
       canEditPassage) để tránh tốn quota AI chung — nay GỘP CHUNG cùng
       gate với khu dán/chọn nguồn (canEditPassage) theo yêu cầu, không
       còn coi AI là đặc quyền cao hơn các cách đổi bài đọc khác nữa. */
    var regenBtn = w.$("#btn-regen");
    if (regenBtn) regenBtn.hidden = !editOk;

    var emptyBox = w.$("#passage-empty");
    var noPermHint = w.$("#passage-noperm-hint");
    if (emptyBox) emptyBox.hidden = !editOk;
    if (noPermHint) noPermHint.hidden = editOk || !!raw;

    /* Khu "Dán bài / Nhờ AI viết / Claude đã viết sẵn" LUÔN hiện (với
       tài khoản CÓ quyền), dù đang có bài đọc chính hay chưa — để đổi bài
       bất cứ lúc nào. Chỉ đổi chữ gợi ý cho đúng với trạng thái hiện tại. */
    if (hint) {
      hint.textContent = raw
        ? "Muốn đổi bài đọc? Chọn 1 nguồn bên dưới rồi bấm Dùng bài này."
        : "Bài đọc này còn trống — chọn 1 nguồn bên dưới.";
    }
    if (editOk) D.renderSourcePicker(b);

    document.body.classList.remove("pdf-doc");
    pdfSheet(false);
    if (!raw) {
      /* Chưa có bài đọc — để trống thật sự, không tự sinh gì hết. */
      if (contentBox) contentBox.hidden = true;
      if (contentBox) delete contentBox.dataset.openReading;
      if (readModes) readModes.hidden = true;
      w.$("#passage-glossary").innerHTML = "";
      var wc0 = w.$("#passage-wordcount");
      if (wc0) wc0.textContent = "";
      D._passagePlain = "";
      return;
    }

    if (contentBox) contentBox.hidden = false;
    if (readModes) readModes.hidden = false;

    var meta = w.Context.parseMeta(raw);
    if (contentBox) contentBox.dataset.openReading = String(meta.openReading);
    var pdfUrl = /^https:[/][/][^\s]+[.]pdf$/i.test(meta.officialUrl || "") ? meta.officialUrl : "";
    document.body.classList.toggle("pdf-doc", !!pdfUrl);
    /* Chỉ hiện tiêu đề/nguồn khi bài đọc THẬT SỰ có (AI sinh, Claude viết,
       hoặc bạn tự đặt lúc dán) — không tự bịa ra tiêu đề từ 1 danh sách cố
       định như trước nữa, tránh tình trạng nhiều Block trùng tiêu đề. */
    w.$("#passage-title").textContent = meta.title || "";
    var source = w.$("#passage-src");
    var fullReading = w.$("#full-reading");
    var reading = meta.fullReading;
    fullReading.hidden = !reading;
    w.$("#full-reading-en").textContent = reading ? reading.original : "";
    w.$("#full-reading-vi").textContent = reading ? reading.translation : "";
    /* hotfix-nội-dung: dòng bản quyền Google ADK chỉ đúng cho bài lấy từ tài liệu ADK, không hiện ở bài song ngữ khác (IELTS, Harness AI 2). */
    var fullNote = w.$("#full-reading-note");
    if (fullNote) fullNote.hidden = !(reading && /\bADK\b/.test(reading.original || ""));
    source.textContent = meta.source || "";
    if (/^https:\/\/[^\s]+$/i.test(meta.officialUrl || "")) {
      if (reading) fullReading.before(source);
      else if (/\.pdf$/i.test(meta.officialUrl)) w.$("#passage").before(source);
      else w.$("#passage").after(source);
      var sourceLink = document.createElement("a");
      sourceLink.href = meta.officialUrl;
      sourceLink.target = "_blank";
      sourceLink.rel = "noopener noreferrer";
      /* hotfix-nội-dung: Notebook "PDF file" trỏ thẳng tới file PDF gốc trên kệ Bảng, không phải trang nguồn. */
      sourceLink.textContent = /\.pdf$/i.test(meta.officialUrl) ? "📄 Mở file PDF gốc ↗" : reading ? "Đọc toàn văn trên website chính thức ↗" : "Trích đoạn nguyên văn · Đọc toàn văn tại nguồn ↗";
      if (meta.source === meta.officialUrl) source.textContent = "";
      else if (meta.source) source.appendChild(document.createTextNode(" · "));
      source.appendChild(sourceLink);
    } else {
      contentBox.prepend(source);
    }
    var badge = w.$("#passage-ai-badge");
    if (badge) {
      /* Ghi rõ ĐÚNG nhà cung cấp (OpenAI trả phí / Gemini free) thay vì
         chỉ "✨ AI" chung chung — để TJ nhìn 1 cái biết bài nào tốn tiền
         thật, bài nào chạy free (kiểm soát chi phí OpenAI). Kèm luôn máy
         nào đã gọi API sinh ra bài này (Local = máy nhà, Web = trên link
         thật) — theo yêu cầu "ghi rõ sinh ra ở Local hay Cloud". */
      var originLabel = meta.origin === "web" ? "Web" : meta.origin === "local" ? "Local" : "";
      var aiLabel = meta.provider === "openai" ? "✨ OpenAI"
                  : meta.provider === "gemini" ? "✨ Gemini"
                  : "✨ AI";
      if (originLabel) aiLabel += " · " + originLabel;
      badge.textContent = meta.ai ? aiLabel : (meta.claude ? "✍️ Claude" : (meta.pasted ? "📝 Tự dán" : ""));
      badge.className = "ai-badge" + (meta.ai ? " ai" : ((meta.claude || meta.pasted) ? " tpl" : ""));
    }
    /* Chi phí ước tính OpenAI đã tốn để sinh ĐÚNG bài đang xem (Gemini/Claude/
       Dán = luôn 0đ, không hiện gì) — theo yêu cầu "note ra tốn bao nhiêu đô". */
    var costEl = w.$("#passage-cost");
    if (costEl) {
      costEl.textContent = (typeof meta.cost_usd === "number" && meta.cost_usd > 0)
        ? "· ~$" + meta.cost_usd.toFixed(4) : "";
    }

    var built = w.Context.buildAuto(meta.marked);
    /* Bài đọc đổi nội dung -> điểm "▶ Đọc tiếp" cũ không còn đúng chỗ nữa */
    if (D._passagePlain !== built.plain) { w.Speech.clearResume(); D.paintReadBtn(); }
    D._passagePlain = built.plain;
    if (pdfUrl) {
      var paneStudy = w.$("#pane-study");
      if (paneStudy && !paneStudy.classList.contains("active")) D.showTab("study");   /* Block PDF chỉ có tab Bài học */
      renderPdfInline(w.$("#passage"), pdfUrl, meta.toc);
      return;
    }
    w.$("#passage").removeAttribute("data-pdf");
    w.$("#passage").innerHTML = built.html;

    /* Thống kê số từ bài đọc — để biết bài AI sinh có đủ dài không. */
    var wc = w.$("#passage-wordcount");
    if (wc) {
      var countText = reading ? reading.original : built.plain;
      var nWords = countText.trim() ? countText.trim().split(/\s+/).length : 0;
      wc.textContent = nWords ? nWords + " từ" : "";
    }

    /* Glossary cuối bài đọc — lấy thẳng định nghĩa tiếng Anh thật của từ.
       Có nút Copy kiểu code-block để copy nguyên khối ra dán chỗ khác. */
    var withDef = ws.filter(function (x) { return x.def_en; });
    w.$("#passage-glossary").innerHTML = withDef.length
      ? '<div class="g-title-row"><span class="g-title">Glossary — từ khoá trong bài</span>' +
          '<button class="g-copy" id="glossary-copy" title="Copy glossary">📋 Copy</button></div>' +
        withDef.map(function (x) {
          return '<div class="g-row" tabindex="0" role="button"><b>' + w.esc(x.term) + "</b> — " + w.esc(x.def_en) +
                 (x.meaning_vi ? " <i>(" + w.esc(x.meaning_vi) + ")</i>" : "") + "</div>";
        }).join("")
      : "";

    /* tô màu từ đã lưu + áp dụng chế độ đọc đang chọn */
    w.Reader.decorate();
    w.Reader.applyMode();
    applyPassageCollapse();
  };

  /* Nhờ AI viết bài mới — CHỈ chạy khi đã cấu hình key (js/keys.local.js).
     Không còn rơi về bộ mẫu câu cố định như trước nữa (nội dung lặp đi
     lặp lại, vô nghĩa) — chưa có key hoặc AI lỗi thì báo rõ, để trống chờ
     bạn tự dán bài thật thay vì âm thầm nhét bài mẫu vào. */
  D.generatePassage = async function () {
    var b = block(), ws = words();
    if (!b) return;
    if (!canEditPassage()) { w.toast("Bạn chưa có quyền đổi bài đọc chung của Block", "err"); return; }
    var myBlockId = b.id;

    var cfg2 = w.APP_CONFIG || {};
    /* Gemini giờ gọi qua proxy (chỉ cần Cloud mode), không cần cfg2.GEMINI_API_KEY. */
    if (!cfg2.OPENAI_API_KEY && !(cfg2.SUPABASE_URL && cfg2.SUPABASE_ANON_KEY)) {
      w.toast("Chưa cấu hình API key AI — hãy dán bài đọc của bạn vào ô bên dưới", "err");
      return;
    }
    if (w.App && w.App.hideAiError) w.App.hideAiError();   /* xoá banner lỗi lần trước, khỏi lẫn với lượt thử mới */

    if (D.blockId === myBlockId) {
      w.$("#passage-empty").hidden = true;
      w.$("#passage-content-block").hidden = false;
      w.$("#passage-title").textContent = "Đang nhờ AI viết bài đọc mới…";
      w.$("#passage").innerHTML = '<p style="color:var(--text-3);font-style:italic">⏳ Đang sinh bài đọc bằng AI, chờ vài giây…</p>';
      w.$("#passage-glossary").innerHTML = "";
    }

    /* Ô prompt cạnh nút "🔄 Tạo lại" — không sửa gì thì giá trị trong đó
       vẫn ĐÚNG BẰNG DEFAULT_PROMPT_TEMPLATE (đã prefill lúc mở Block/
       render lại), nên cứ đọc thẳng textarea, không cần so sánh gì thêm. */
    var promptEl = w.$("#regen-prompt");
    var promptOverride = promptEl ? promptEl.value : null;

    var newPassage;
    try {
      var topicHint = (w.App && w.App.currentTopicHint) ? w.App.currentTopicHint() : "";
      /* quotaCtx: gemini-proxy tự chấm quota 3 Block AI/ngày cho user thường
         dựa vào đúng 2 field này (userId/blockId) — xem Context._callGemini.
         Thiếu userId (chưa đăng nhập Cloud, chỉ hồ sơ máy) -> proxy bỏ qua
         hẳn việc chấm quota. */
      var quotaCtx = { userId: (w.Auth.user && w.Auth.user.id) || null, blockId: myBlockId };
      /* Tiêu đề các bài Block đã có (đang dùng + mọi khe đã lưu) — AI được
         dặn tránh lặp kịch bản cũ, mỗi lần "Tạo lại" ra câu chuyện mới. */
      var avoidTitles = [b.context_passage].concat(b.context_passage_candidates || [])
        .map(function (raw) { return raw ? w.Context.parseMeta(raw).title : ""; })
        .filter(function (t, i, arr) { return t && arr.indexOf(t) === i; });
      newPassage = await w.Context.generateAI(ws, cfg2, null, promptOverride, topicHint, quotaCtx, avoidTitles);
    } catch (e) {
      console.warn("Sinh bài đọc bằng AI thất bại:", e);
      if (w.App && w.App.showAiError) w.App.showAiError(e);
      w.toast("AI chưa sẵn sàng — hãy dán bài đọc của bạn vào thay", "err");
      if (D.blockId === myBlockId) await D.renderPassage();   /* vẽ lại đúng trạng thái trống, khỏi kẹt ở màn "đang sinh" */
      return;
    }

    b.context_passage = newPassage;
    /* "🔄 Tạo lại" giờ KHÔNG chỉ áp dụng ngay mà còn lưu thêm (nối vào cuối,
       không giới hạn số lượng, không đè mất bài cũ) vào đúng khe nguồn
       (OpenAI/Gemini) trong context_passage_candidates — để lần sau còn
       xem lại/so sánh, chỉ mất khi bấm 🗑 Xoá tay 1 bài cụ thể. */
    var provKey = w.Context._lastProvider === "openai" ? "openai" : w.Context._lastProvider === "gemini" ? "gemini" : null;
    if (provKey) b.context_passage_candidates = addCandidate(b.context_passage_candidates, provKey, newPassage);
    try { await w.DB.saveContext(b.id, newPassage); } catch (e) { /* offline vẫn hiển thị được */ }
    if (provKey) { try { await w.DB.saveContext(b.id, b.context_passage_candidates, "context_passage_candidates"); } catch (e) {} }

    if (D.blockId !== myBlockId) return;   /* đã chuyển Block trong lúc chờ */
    D._exam = null;
    await D.renderPassage();
  };

  /* Dùng bài người dùng tự dán — tự bôi [ngoặc] đúng các từ của Block,
     không cần AI, không cần mạng. Dán rồi thì lưu lại, lần sau mở Block
     vẫn thấy đúng bài đó (không tự sinh lại). Cũng lưu thêm vào khe
     "Dán" trong context_passage_candidates (tối đa 3 bài, cũ nhất bị đẩy
     ra) để giữ lại vài bài đã dán gần đây, xem lại được qua tab Dán 1/2/3. */
  D.usePastedPassage = async function (text) {
    var b = block(), ws = words();
    if (!b) return;
    if (!canEditPassage()) { w.toast("Bạn không có quyền đổi bài đọc chung", "err"); return; }
    var terms = ws.map(function (x) { return x.term; }).filter(Boolean);
    var marked = w.Context._markTerms(text, terms);
    var meta = { ai: false, pasted: true, vi: {}, title: "", source: "Bài đọc do bạn tự dán vào." };
    var val = marked + w.Context.META_SEP + JSON.stringify(meta);

    b.context_passage = val;
    b.context_passage_candidates = addCandidate(b.context_passage_candidates, "paste", val);
    try { await w.DB.saveContext(b.id, val); } catch (e) { /* offline vẫn hiển thị được */ }
    try { await w.DB.saveContext(b.id, b.context_passage_candidates, "context_passage_candidates"); } catch (e) {}
    D._exam = null;
    await D.renderPassage();
  };

  /* ---------- Nguồn bài đọc: Dán, Claude, OpenAI, Gemini ----------
     1 hàng tab "📝 Dán" (khung soạn/dán trực tiếp, chưa lưu) + các khe ĐÃ
     LƯU nhóm theo ĐÚNG nguồn thật (đọc từ meta của từng candidate, không
     dựa thứ tự mảng): "Dán 1/2/3" (bài đã dán trước đây), "Claude 1/2/3"
     (Claude viết tay sẵn), "OpenAI 1/2/3", "Gemini 1/2/3" — mỗi nguồn tối
     đa 3 bài, cũ nhất bị đẩy ra khi có bài mới (xem addCandidate). Bấm tab
     nào xem thử tab đó, rồi bấm CHUNG 1 nút "Dùng bài này" mới đẩy lên
     chính thức. Không có nút "Nhờ AI viết" riêng ở đây nữa — dùng nút
     "🔄 Tạo lại" phía trên (nhờ AI) là đủ, khỏi lặp chức năng. */
  D._srcTab = "paste";     /* "paste" (khung soạn) | "<nhóm>:<idx>" vd "openai:0" */
  D._pasteDraft = "";      /* giữ nội dung đang gõ dở khi chuyển qua lại giữa các tab */

  var SRC_GROUPS = ["paste", "claude", "openai", "gemini", "other"];
  var SRC_LABELS = { paste: "Dán", claude: "Claude", openai: "OpenAI", gemini: "Gemini", other: "Other" };

  /* Nhóm context_passage_candidates theo NGUỒN THẬT (đọc meta từng phần
     tử) chứ không theo vị trí trong mảng — mảng chỉ là 1 kho chung chứa
     tất cả bài của cả 5 nguồn, thứ tự lưu không có ý nghĩa gì cả (chỉ
     groupCandidates() mới quyết định thứ tự hiện — theo thứ tự lưu trong
     TỪNG nhóm, cũ trước mới sau, đánh số 1/2/3/4... KHÔNG giới hạn số
     lượng, theo yêu cầu "không giới hạn bao nhiêu đoạn".
     "other" = LƯỚI AN TOÀN cho bài không khớp 4 nguồn quen (vd provider lạ
     do sau này thêm nhà cung cấp AI mới mà quên cập nhật SRC_GROUPS, hoặc
     dữ liệu cũ/sửa tay thiếu cờ) — TRƯỚC ĐÂY bị bỏ rơi âm thầm (không hiện
     ở tab nào, không xoá được), giờ luôn hiện ra ở tab "Other N" để không
     mất bài, xem lại + xoá được như mọi nguồn khác. */
  function groupCandidates(list) {
    var g = { paste: [], claude: [], openai: [], gemini: [], other: [] };
    (Array.isArray(list) ? list : []).forEach(function (raw) {
      var meta = w.Context.parseMeta(raw);
      var key = meta.pasted ? "paste" : meta.claude ? "claude" : meta.provider === "openai" ? "openai" : meta.provider === "gemini" ? "gemini" : "other";
      g[key].push(raw);
    });
    return g;
  }

  /* Thêm 1 bài mới vào CUỐI đúng nhóm nguồn — KHÔNG giới hạn số lượng,
     bài cũ không bao giờ bị mất/đẩy ra, chỉ có Xoá tay (D.deleteCandidateTab)
     mới bớt đi. Trả về mảng phẳng mới để ghi thẳng vào context_passage_candidates. */
  function addCandidate(list, groupKey, raw) {
    var g = groupCandidates(list);
    g[groupKey] = g[groupKey].concat([raw]);
    return g.paste.concat(g.claude, g.openai, g.gemini, g.other);
  }

  D.renderSourcePicker = function (b) {
    var tabsEl = w.$("#src-tabs");
    var bodyEl = w.$("#src-body");
    if (!tabsEl || !bodyEl) return;
    updateDeleteBtnVisibility();
    var groups = groupCandidates(b.context_passage_candidates);

    var tabsHtml = '<button data-src="paste" class="' + (D._srcTab === "paste" ? "active" : "") + '">📝 Dán</button>';
    SRC_GROUPS.forEach(function (gKey) {
      groups[gKey].forEach(function (_, i) {
        var key = gKey + ":" + i;
        tabsHtml += '<button data-src="' + key + '" class="' + (D._srcTab === key ? "active" : "") + '">' + SRC_LABELS[gKey] + " " + (i + 1) + "</button>";
      });
    });
    tabsEl.innerHTML = tabsHtml;

    if (D._srcTab === "paste") {
      bodyEl.innerHTML = '<textarea id="passage-paste" placeholder="Dán đoạn văn tiếng Anh vào đây…"></textarea>';
      var ta = w.$("#passage-paste");
      ta.value = D._pasteDraft;
      ta.oninput = function (e) { D._pasteDraft = e.target.value; };
      return;
    }

    var m = /^(paste|claude|openai|gemini|other):(\d+)$/.exec(D._srcTab);
    var raw = m ? groups[m[1]][Number(m[2])] : null;
    if (!raw) { bodyEl.innerHTML = ""; D._srcTab = "paste"; return D.renderSourcePicker(b); }
    var meta = w.Context.parseMeta(raw);
    var built = w.Context.buildAuto(meta.marked);
    var costTag = (typeof meta.cost_usd === "number" && meta.cost_usd > 0) ? " · ~$" + meta.cost_usd.toFixed(4) : "";
    bodyEl.innerHTML = '<div class="claude-preview">' +
      (meta.title ? "<b>" + w.esc(meta.title) + "</b>" + w.esc(costTag) + "<br>" : "") +
      w.esc(built.plain).replace(/\n/g, "<br>") +
      "</div>";
  };

  /* Nút "🗑 Xoá bài này" chỉ hiện khi đang xem 1 khe ĐÃ LƯU (không hiện ở
     tab "📝 Dán" — đó là khung soạn, chưa có gì để xoá). */
  function updateDeleteBtnVisibility() {
    var delBtn = w.$("#btn-delete-source");
    if (delBtn) delBtn.hidden = (D._srcTab === "paste");
  }

  /* tabKey dạng "<nhóm>:<idx>" (vd "openai:1") — thay cho chỉ số phẳng cũ
     vì candidates giờ nhóm theo nguồn, không còn 1 danh sách phẳng nữa. */
  D.useCandidateTab = async function (tabKey) {
    var b = block();
    if (!b) return;
    if (!canEditPassage()) { w.toast("Bạn không có quyền đổi bài đọc chung", "err"); return; }
    var m = /^(paste|claude|openai|gemini|other):(\d+)$/.exec(tabKey);
    if (!m) return;
    var groups = groupCandidates(b.context_passage_candidates);
    var val = groups[m[1]][Number(m[2])];
    if (!val) return;

    b.context_passage = val;
    try { await w.DB.saveContext(b.id, val); } catch (e) { /* offline vẫn hiển thị được */ }
    D._exam = null;
    await D.renderPassage();
  };

  /* Xoá 1 bài đã lưu (dở/sai) khỏi đúng khe nguồn — KHÔNG đụng tới
     context_passage đang active dù bài đó trùng nội dung (2 bản độc lập,
     xem thiết kế ở đầu file). Xoá xong tự lùi về tab "📝 Dán". */
  D.deleteCandidateTab = async function (tabKey) {
    var b = block();
    if (!b) return;
    if (!canEditPassage()) { w.toast("Bạn không có quyền đổi bài đọc chung", "err"); return; }
    var m = /^(paste|claude|openai|gemini|other):(\d+)$/.exec(tabKey);
    if (!m) return;
    var groups = groupCandidates(b.context_passage_candidates);
    if (!groups[m[1]][Number(m[2])]) return;
    groups[m[1]].splice(Number(m[2]), 1);
    b.context_passage_candidates = groups.paste.concat(groups.claude, groups.openai, groups.gemini, groups.other);
    try { await w.DB.saveContext(b.id, b.context_passage_candidates, "context_passage_candidates"); } catch (e) {}
    D._srcTab = "paste";
    await D.renderPassage();
    w.toast("Đã xoá bài này");
  };

  /* ══════════════ TAB 2 — ACTIVE RECALL QUIZ (ĐIỀN TỪ) ══════════════ */
  D.startQuiz = function () {
    var ws = words().slice();
    if (!ws.length) {
      w.$("#quiz-card").innerHTML = '<div class="quiz-done">Block này chưa có từ để kiểm tra.</div>';
      return;
    }
    /* xáo trộn để chống học vẹt theo thứ tự */
    for (var i = ws.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = ws[i]; ws[i] = ws[j]; ws[j] = t;
    }
    D._quiz = { list: ws, i: 0, correct: 0, answered: false, hintLevel: 0 };
    D.renderQuestion();
  };

  function recallMeaning(item) {
    var f = MEANING_FIELD[D.meaningLang()] || "meaning_vi";
    return String(item[f] || item.meaning_vi || item.def_en || "").trim();
  }
  function slotsHtml(term, hintLevel) {
    return term.split("").map(function (ch, i) {
      if (ch === " ") return '<span style="width:.5rem"></span>';
      if (i < hintLevel) return "<span>" + w.esc(ch) + "</span>";
      return "<span>_</span>";
    }).join("");
  }

  D.renderQuestion = function () {
    var q = D._quiz;
    if (!q) return;

    if (q.i >= q.list.length) return D.finishQuiz();

    var item = q.list[q.i];
    q.answered = false;
    q.hintLevel = 0;

    var progress = Math.round((q.i / q.list.length) * 100);
    w.$("#quiz-card").innerHTML =
      '<div class="quiz-top">' +
        "<span>Câu " + (q.i + 1) + "/" + q.list.length + "</span>" +
        '<span class="quiz-bar"><i style="width:' + progress + '%"></i></span>' +
        "<span>Đúng " + q.correct + "</span>" +
      "</div>" +
      /* Nghĩa theo TIẾNG MẸ ĐẺ người học chọn (TJ 2026-09-30) — dùng chung lựa chọn với tab Nghĩa
         (D.meaningLang, nhớ theo máy). Tiếng đó thiếu nghĩa thì lùi về nghĩa Việt/định nghĩa Anh. */
      '<div class="meaning-lang-tabs" id="recall-lang-tabs">' +
        ["vi", "en", "zh", "es"].map(function (l) {
          return '<button class="mn-lang-tab' + (l === D.meaningLang() ? " active" : "") + '" data-rclang="' + l + '">' + { vi: "VN", en: "EN", zh: "CN", es: "ES" }[l] + "</button>";
        }).join("") +
      "</div>" +
      '<div class="quiz-prompt">Nhớ lại từ tiếng Anh của nghĩa sau:</div>' +
      '<div class="quiz-meaning">' + w.esc(recallMeaning(item) || "(chưa có nghĩa)") + "</div>" +
      (D.meaningLang() !== "en" && item.def_en && recallMeaning(item) !== item.def_en ? '<div class="quiz-extra">' + w.esc(item.def_en) + "</div>" : "") +
      '<div class="quiz-slots" id="q-slots">' + slotsHtml(item.term, 0) + "</div>" +
      '<input class="answer-input" id="q-input" autocomplete="off" autocapitalize="off" ' +
        'autocorrect="off" spellcheck="false" placeholder="Gõ từ tiếng Anh rồi bấm Enter">' +
      '<div class="quiz-actions">' +
        '<button class="btn-primary" id="q-check">Kiểm tra</button>' +
        '<button class="btn-soft" id="q-hint">💡 Gợi ý</button>' +
        '<button class="btn-ghost" id="q-skip">Bỏ qua →</button>' +
      "</div>" +
      '<div id="q-feedback"></div>';

    w.$$("#recall-lang-tabs [data-rclang]").forEach(function (bt) {
      bt.onclick = function () {
        if (bt.dataset.rclang === D.meaningLang()) return;
        D.setMeaningLang(bt.dataset.rclang);
        D.renderQuestion();   /* giữ nguyên câu đang làm, chỉ đổi tiếng của nghĩa */
      };
    });
    var input = w.$("#q-input");
    input.focus();
    D.fitTyping();
    input.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      /* checkAnswer chuyển focus sang nút "Câu tiếp" — không chặn thì CHÍNH cú Enter này bấm luôn nút đó,
         nhảy câu mà không kịp thấy đáp án (2026-12-27). */
      e.preventDefault();
      if (D._quiz.answered) D.nextQuestion(); else D.checkAnswer();
    });
    w.$("#q-check").onclick = function () { D.checkAnswer(); };
    w.$("#q-skip").onclick = function () { D.checkAnswer(true); };
    w.$("#q-hint").onclick = function () {
      D._quiz.hintLevel = Math.min(D._quiz.hintLevel + 1, item.term.length - 1);
      w.$("#q-slots").innerHTML = slotsHtml(item.term, D._quiz.hintLevel);
    };
  };

  D.checkAnswer = async function (skipped) {
    var q = D._quiz;
    if (!q || q.answered) return;
    var item = q.list[q.i];
    var input = w.$("#q-input");
    var given = input.value;
    var ok = !skipped && w.normalizeAnswer(given) === w.normalizeAnswer(item.term);

    q.answered = true;
    if (ok) q.correct++;
    /* dùng gợi ý thì vẫn tính là đúng, nhưng nhẹ điểm hơn: không tính "mastered" thêm */
    var usedHint = q.hintLevel > 0;

    input.classList.add(ok ? "right" : "wrong");
    input.disabled = true;

    w.$("#q-feedback").innerHTML =
      '<div class="quiz-feedback ' + (ok ? "ok" : "no") + '">' +
        (ok ? "✅ Chính xác!" : "❌ Đáp án đúng: <b>" + w.esc(item.term) + "</b>") +
        (item.ipa ? " · " + w.esc(item.ipa) : "") +
        (item.def_en ? "<br><span style=\"opacity:.85\">" + w.esc(item.def_en) + "</span>" : "") +
      "</div>";

    w.$("#q-check").textContent = "Câu tiếp →"; w.$("#q-check").focus();   /* Enter sang câu tiếp (ô gõ đã khoá) — QA */
    w.$("#q-check").onclick = function () { D.nextQuestion(); };
    w.$("#q-hint").disabled = true;
    /* bàn phím điện thoại vừa đóng, màn hình giãn lại — đưa phần đúng/sai vào tầm nhìn */
    if (w.innerWidth <= 860) setTimeout(function () { var fb = w.$("#q-feedback"); if (fb) fb.scrollIntoView({ block: "nearest" }); }, 350);
    w.Speech.speakWord(item.term);

    if (w.ga4) w.ga4("quiz_answered", { correct: ok && !usedHint ? 1 : 0 });
    /* ghi nhận tiến trình của TỪ này */
    var prev = S().wp[item.id] || { attempts: 0, correct: 0 };
    var attempts = (prev.attempts || 0) + 1;
    var correct = (prev.correct || 0) + (ok && !usedHint ? 1 : 0);
    var mastered = attempts >= (cfg.MASTER_MIN_ATTEMPTS || 3) &&
                   (correct / attempts) >= (cfg.MASTER_THRESHOLD || 0.8);

    var patch = { attempts: attempts, correct: correct, mastered: mastered, last_reviewed_at: Date.now() };
    S().wp[item.id] = Object.assign({}, prev, patch, { user_id: w.Auth.user.id, word_id: item.id });
    /* Không toast mỗi câu (dễ spam nếu mất mạng cả bài) — chỉ log để còn
       debug được, xem chú thích đầy đủ ở submitFinal/submitMeaning. */
    try { await w.DB.saveWordProgress(w.Auth.user.id, item.id, patch); }
    catch (e) { console.warn("[Detail] saveWordProgress lỗi:", e); }
  };

  D.nextQuestion = function () {
    D._quiz.i++;
    D.renderQuestion();
  };

  /* Quiz chỉ là LUYỆN TẬP: ghi nhận độ nhớ từng từ, không tự cho qua Block.
     Muốn Block được tính "Done" thì phải qua Bài thi cuối bài với >= 80%. */
  D.finishQuiz = function () {
    var q = D._quiz;
    var rate = w.pct(q.correct, q.list.length);
    var ready = rate >= 80;

    w.$("#quiz-card").innerHTML =
      '<div class="quiz-done">' +
        '<div class="big">' + rate + "%</div>" +
        "<p style=\"margin:.4rem 0 1rem;color:var(--text-2)\">Đúng " + q.correct + "/" + q.list.length + " từ. " +
        (ready ? "Nhớ tốt rồi — sang <b>Bài thi cuối bài</b> để hoàn thành Block."
               : "Nên luyện thêm một lượt nữa trước khi vào bài thi.") + "</p>" +
        '<div class="quiz-actions" style="justify-content:center;margin-top:1rem">' +
          '<button class="btn-soft" id="q-again">🔁 Làm lại</button>' +
          '<button class="btn-primary" id="q-final">🎯 Vào bài thi cuối bài →</button>' +
        "</div>" +
      "</div>";

    w.$("#q-again").onclick = function () { D.startQuiz(); };
    /* Bug đã gặp: "final" không khớp id tab nào (#pane-final không tồn
       tại) -> D.showTab ném lỗi im lặng, tab Quiz mất class "active" mà
       không tab nào bật lên thay, màn hình đơ sau khi làm xong Active
       Recall Quiz. "Bài thi cuối bài" = tab Phiếu đầy đủ (Sheet). */
    w.$("#q-final").onclick = function () { D.showTab("sheet"); };

    D.renderStats();
    D.renderProgress();
  };

  /* ══════════════ 3 TAB BÀI THI: PHIẾU ĐẦY ĐỦ · TỪNG CÂU · NGHĨA ══════════════
     Trước đây "Phiếu đầy đủ"/"Từng câu" là 2 nút chuyển chế độ trong CÙNG
     1 tab "Bài thi cuối bài", còn "chọn nghĩa" là Phần B nằm chung. Giờ
     tách hẳn thành 3 tab riêng ở thanh trên:
       · Phiếu đầy đủ / Từng câu — CÙNG 1 đề điền từ (D._exam.gaps, tối đa
         10 câu), chỉ khác cách hiển thị/thao tác. Đúng ≥ 80% mới tính
         hoàn thành Block và đẩy chu kỳ SRS (giữ nguyên như trước).
       · Nghĩa — đề RIÊNG (D._meaningQuiz, 10 từ, trắc nghiệm 4 đáp án),
         chỉ để luyện thêm, KHÔNG ảnh hưởng SRS/trạng thái hoàn thành
         Block (giống tinh thần tab Active Recall Quiz — luyện tập thôi). */
  var PASS_MARK = 80;
  var EXAM_CAP = 10;      /* Phiếu đầy đủ / Từng câu: tối đa 10 câu */
  var MEANING_CAP = 10;   /* Nghĩa: đúng 10 từ (hoặc ít hơn nếu Block không đủ) */
  D.PASS_MARK = PASS_MARK;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Block dưới 4 từ không đủ đáp án nhiễu (Block 1 từ chỉ có đúng 1 ô, bấm là 100% và lên chu kỳ ôn) ->
     mượn thêm từ NGẮN của các Block khác đang nạp (nguyên một câu thì nhìn là loại được ngay). Block đủ từ thì vẫn chỉ dùng từ trong Block như cũ. */
  function otherWords() { return shuffle(S().words.filter(function (x) { return x.block_id !== D.blockId && x.term.split(" ").length <= 4; })); }
  function fillUp(list, pool, seen, need) {
    for (var i = 0; i < pool.length && list.length < need; i++) {
      var k = w.normalizeAnswer(pool[i]);
      if (!k || seen[k]) continue;
      seen[k] = 1; list.push(pool[i]);
    }
    return list;
  }

  /* ---------- Đề điền từ (Phiếu đầy đủ + Từng câu dùng chung) ---------- */
  D.buildExam = function () {
    var b = block(), ws = words();
    if (!b || !ws.length) return null;

    var byTerm = {};
    ws.forEach(function (x) { byTerm[x.term.toLowerCase()] = x; });
    var allTerms = ws.map(function (x) { return x.term; });
    var extraTerms = ws.length < 4 ? otherWords().map(function (x) { return x.term; }) : [];

    /* mỗi gap có sẵn `options` (đúng 1 từ + 3 từ nhiễu trong chính Block)
       cho "Từng câu"; "Phiếu đầy đủ" thì dùng `bank` (word bank cố định,
       bấm điền vào chỗ trống) — 2 cách hiển thị, cùng chung 1 `gaps`. */
    var passageText = w.Context.parseMeta(b.context_passage).marked;
    var gaps = w.Context.gapSentences(passageText)
      .filter(function (g) { return byTerm[g.term.toLowerCase()]; })
      .map(function (g) {
        var seenT = {}; seenT[w.normalizeAnswer(g.term)] = 1;   /* Block có từ lặp -> không để 2 ô cùng chữ */
        var wrong = shuffle(allTerms.filter(function (t) {
          var k = w.normalizeAnswer(t); if (seenT[k]) return false; seenT[k] = 1; return true;
        })).slice(0, 3);
        fillUp(wrong, extraTerms, seenT, 3);
        return { term: g.term, text: g.text, given: null, options: shuffle([g.term].concat(wrong)) };
      });
    if (!gaps.length) return null;

    gaps = shuffle(gaps).slice(0, EXAM_CAP);   /* tối đa 10 câu */

    return {
      gaps: gaps,
      bank: shuffle(fillUp(allTerms.slice(), extraTerms, allTerms.reduce(function (m, t) { m[w.normalizeAnswer(t)] = 1; return m; }, {}), 4)),
      total: gaps.length,
      graded: false
    };
  };

  /* ---------- Đề chọn nghĩa (tab Nghĩa, riêng, không ảnh hưởng SRS) ----------
     2 kiểu kiểm tra CHỌN ĐƯỢC bằng nút "🇻🇳 Nghĩa VN" / "🇺🇸 Meaning EN" ngay
     trong tab (KHÔNG tự động theo Auth.effectiveLang() — đây là lựa chọn
     RIÊNG của người đang làm bài, có thể khác giao diện đang dùng). Mặc
     định khi CHƯA từng chọn gì là "vi" (2026-09-10, TJ chốt lại — dù app
     đã đổi giao diện sang tiếng Anh, tab Nghĩa vẫn vào thẳng Nghĩa VN
     trước, ai cần "en" thì tự bấm đổi), nhớ lựa chọn qua localStorage.
     "vi" dùng meaning_vi — "en" dùng def_en (định nghĩa Anh có sẵn, không
     dịch AI gì thêm). */
  var LS_MEANING_LANG = "tjwl_meaning_lang_v1";
  var MEANING_LANGS = { vi: 1, en: 1, zh: 1, es: 1 };
  D.meaningLang = function () {
    try {
      var v = localStorage.getItem(LS_MEANING_LANG);
      return MEANING_LANGS[v] ? v : "vi";
    } catch (e) { return "vi"; }
  };
  D.setMeaningLang = function (lang) {
    try { localStorage.setItem(LS_MEANING_LANG, MEANING_LANGS[lang] ? lang : "vi"); } catch (e) {}
  };
  var MEANING_FIELD = { vi: "meaning_vi", en: "def_en", zh: "meaning_zh", es: "meaning_es" };
  D.buildMeaningQuiz = function () {
    var ws = words();
    var field = MEANING_FIELD[D.meaningLang()] || "meaning_vi";
    var withVi = ws.filter(function (x) { return x[field]; });
    if (!withVi.length) return null;

    var extraMeanings = withVi.length < 4 ? otherWords().map(function (x) { return x[field]; }).filter(function (m) { return m && m.length <= (field === "def_en" ? 120 : 40); }) : [];
    var mcWords = shuffle(withVi).slice(0, Math.min(MEANING_CAP, withVi.length));
    var mc = mcWords.map(function (x) {
      /* không có 2 ô cùng nghĩa (so sau khi chuẩn hoá hoa/thường/dấu câu, kể cả giữa các ô sai với nhau) — TJ 2026-10-21 */
      var seenM = {}; seenM[w.normalizeAnswer(x[field])] = 1;
      var others = shuffle(withVi.filter(function (y) {
        if (y.id === x.id) return false;
        var k = w.normalizeAnswer(y[field]); if (seenM[k]) return false; seenM[k] = 1; return true;
      })).slice(0, 3).map(function (y) { return y[field]; });
      fillUp(others, extraMeanings, seenM, 3);
      return { term: x.term, wordId: x.id, answer: x[field], options: shuffle([x[field]].concat(others)), given: null };
    });

    return { mc: mc, total: mc.length, graded: false };
  };

  /* ---------- Đề Dictation (nghe câu chứa từ vựng, gõ lại — riêng,
     KHÔNG ảnh hưởng SRS/"✓ Done", chỉ luyện nghe/chính tả thêm) ----------
     100% FREE — không gọi AI: đọc bằng TTS có sẵn (Speech.speakWord, nhận
     text bất kỳ chứ không chỉ 1 từ), tự so sánh text đã chuẩn hoá
     (w.normalizeAnswer — bỏ dấu câu, hạ thường, gộp khoảng trắng) để chấm
     đúng/sai, không cần mạng/không tốn quota AI nào cả. Câu lấy từ chính
     bài đọc ngữ cảnh của Block (Context.gapSentences), thay {{GAP}} bằng
     đúng từ gốc để có câu ĐẦY ĐỦ (không che từ, khác đề "Từng câu"). */
  D.buildDictationQuiz = function () {
    var b = block();
    if (!b || !b.context_passage) return null;
    var passageText = w.Context.parseMeta(b.context_passage).marked;
    var raw = w.Context.gapSentences(passageText);
    if (!raw.length) return null;

    var items = shuffle(raw).slice(0, EXAM_CAP).map(function (g) {
      var sentence = g.text.replace("{{GAP}}", g.term).trim();
      return { term: g.term, sentence: sentence, given: "", checked: false, ok: false };
    });

    return { items: items, total: items.length, graded: false };
  };

  /* Khối "đáp án" hiện sau khi chấm: nghĩa của từ + bản dịch cả câu.
     Bản dịch lấy từ mẫu câu tiếng Việt trong context.js — không cần mạng. */
  D.answerNote = function (term, textWithGap) {
    var x = words().filter(function (y) {
      return w.normalizeAnswer(y.term) === w.normalizeAnswer(term);
    })[0];
    var vi = x && x.meaning_vi ? x.meaning_vi : "";
    var b = block();
    var viMap = w.Context.parseMeta((b && b.context_passage) || "").vi;
    var trans = w.Context.translate(textWithGap, term, vi, viMap);

    return '<div class="ans-note">' +
      '<div class="an-word"><b>' + w.esc(term) + "</b>" +
        (x && x.ipa ? ' <span class="ipa">' + w.esc(x.ipa) + "</span>" : "") +
        (vi ? ' — <span class="an-vi">' + w.esc(vi) + "</span>" : "") + "</div>" +
      (x && x.def_en ? '<div class="an-def">' + w.esc(x.def_en) + "</div>" : "") +
      (trans ? '<div class="an-trans">🇻🇳 ' + w.esc(trans) + "</div>" : "") +
    "</div>";
  };

  /* ---------- TAB: PHIẾU ĐẦY ĐỦ (word bank) ---------- */
  D.renderSheet = function () {
    var ex = D._exam;
    if (!ex) { w.$("#sheet-card").innerHTML = '<div class="quiz-done">Block này chưa có bài đọc ngữ cảnh nên chưa dựng được đề — vào tab "Bài học &amp; Đọc" dán/tạo bài đọc trước đã.</div>'; return; }

    var b = block() || {};
    var html = "";

    if (ex.graded) {
      html += D.examResultHtml(ex);
    } else {
      html += '<div class="exam-head">' +
                '<span class="exam-tag">PHIẾU ĐẦY ĐỦ</span>' +
                '<span class="exam-meta">' + w.esc(b.name || "") + " · " + ex.total + " câu</span>" +
              "</div>";
      html += '<div class="wordbank" id="wordbank">' +
        '<div class="wb-head">' +
          '<span class="wb-title">Word bank</span>' +
          '<span class="wb-left" id="wb-left"></span>' +
          '<button class="wb-clear" id="wb-clear">Xoá hết</button>' +
        "</div>" +
        '<div class="wb-items">' +
          ex.bank.map(function (t) {
            return '<button class="wb-chip" data-bank="' + w.esc(t) + '">' + w.esc(t) + "</button>";
          }).join("") +
        "</div></div>";
    }

    html += ex.gaps.map(function (g, i) {
      var parts = g.text.split("{{GAP}}");
      var slot;
      if (!ex.graded) {
        slot = '<span class="slot' + (g.given ? " filled" : "") + '" data-gap="' + i + '">' +
                 '<span class="slot-text">' + (g.given ? w.esc(g.given) : "&nbsp;") + "</span>" +
                 (g.given ? '<button class="slot-x" data-clear="' + i + '" title="Bỏ chọn">✕</button>' : "") +
               "</span>";
      } else {
        slot = '<span class="slot ' + (g.ok ? "right" : "wrong") + '">' +
                 '<span class="slot-text">' + w.esc(g.given || "(bỏ trống)") + "</span></span>" +
               (g.ok ? "" : '<span class="gap-fix">→ ' + w.esc(g.term) + "</span>");
      }
      var note = ex.graded ? D.answerNote(g.term, g.text) : "";
      return '<div class="ex-q"><b class="qn">' + (i + 1) + '.</b><span class="qtext">' +
             w.esc(parts[0] || "") + slot + w.esc(parts[1] || "") + note + "</span></div>";
    }).join("");

    html += '<div class="exam-actions">';
    if (!ex.graded) {
      html += '<button class="btn-primary" id="sheet-submit">Nộp bài</button>';
    } else {
      html += '<button class="btn-soft" id="sheet-again">🔁 Kiểm tra lại</button>' +
              '<button class="btn-primary" id="sheet-back">← Về danh sách Block</button>';
    }
    html += "</div>";

    w.$("#sheet-card").innerHTML = html;
    D.bindSheet();
  };

  D.bindSheet = function () {
    var ex = D._exam;
    var card = w.$("#sheet-card");

    if (ex.graded) {
      w.$("#sheet-again").onclick = function () { D._exam = D.buildExam(); D.si = 0; D.renderSheet(); D.renderSingle(); };
      w.$("#sheet-back").onclick = function () { D.close(); w.App.renderBlocks(); };
      return;
    }
    /* Còn chỗ trống -> nhắc 1 lần, bấm lần nữa mới nộp (lỡ chạm là mất cả bài, 0%). */
    var warnedBlank = false;
    w.$("#sheet-submit").onclick = function () {
      var blank = firstEmpty();
      if (blank && !warnedBlank) {
        warnedBlank = true;
        var n = ex.gaps.filter(function (g) { return !g.given; }).length;
        w.toast("Còn " + n + " chỗ trống — bấm Nộp bài lần nữa nếu vẫn muốn nộp", "err");
        setActive(blank); blank.scrollIntoView({ block: "center" });
        return;
      }
      D.submitFinal();
    };

    function activeSlot() { return card.querySelector(".slot.active"); }
    function setActive(el) { w.$$(".slot", card).forEach(function (s) { s.classList.toggle("active", s === el); }); }
    function firstEmpty() { return w.$$(".slot", card).filter(function (s) { return !ex.gaps[+s.dataset.gap].given; })[0]; }
    function refresh() {
      var used = {};
      ex.gaps.forEach(function (g) { if (g.given) used[w.normalizeAnswer(g.given)] = 1; });
      w.$$("[data-bank]", card).forEach(function (c) {
        c.classList.toggle("used", !!used[w.normalizeAnswer(c.dataset.bank)]);
      });
      var left = ex.gaps.filter(function (g) { return !g.given; }).length;
      var el = w.$("#wb-left");
      if (el) el.textContent = left ? "còn " + left + " chỗ trống" : "đã điền đủ ✓";
    }
    function fill(term) {
      var slot = activeSlot() || firstEmpty();
      if (!slot) return;
      var g = ex.gaps[+slot.dataset.gap];
      g.given = term;
      /* Reset trạng thái "đã chấm" của tab Từng câu — dùng chung ex.gaps,
         sửa ở đây mà không reset thì Từng câu vẫn hiện đúng/sai CŨ. */
      g.shown = false; g.ok = undefined;
      redrawSlots();
      var next = firstEmpty();
      if (next) setActive(next); else setActive(null);
    }
    function clearGap(i) {
      ex.gaps[i].given = null;
      ex.gaps[i].shown = false; ex.gaps[i].ok = undefined;
      redrawSlots();
    }
    function redrawSlots() {
      w.$$(".slot", card).forEach(function (s) {
        var i = +s.dataset.gap, g = ex.gaps[i];
        s.classList.toggle("filled", !!g.given);
        s.querySelector(".slot-text").innerHTML = g.given ? w.esc(g.given) : "&nbsp;";
        var x = s.querySelector(".slot-x");
        if (g.given && !x) {
          var btn = document.createElement("button");
          btn.className = "slot-x"; btn.dataset.clear = i; btn.title = "Bỏ chọn"; btn.textContent = "✕";
          s.appendChild(btn);
        } else if (!g.given && x) { x.remove(); }
      });
      refresh();
    }

    /* onclick (không phải addEventListener): renderSheet chạy lại sau MỖI
       lần vẽ, dùng addEventListener thì handler chồng lên nhau. */
    card.onclick = function (e) {
      var x = e.target.closest("[data-clear]");
      if (x) { e.stopPropagation(); clearGap(+x.dataset.clear); return; }

      var slot = e.target.closest(".slot[data-gap]");
      if (slot) {
        if (ex.gaps[+slot.dataset.gap].given) clearGap(+slot.dataset.gap);
        setActive(slot);
        return;
      }

      var chip = e.target.closest("[data-bank]");
      if (chip) {
        var term = chip.dataset.bank;
        var hit = -1;
        ex.gaps.forEach(function (g, i) {
          if (hit < 0 && g.given && w.normalizeAnswer(g.given) === w.normalizeAnswer(term)) hit = i;
        });
        if (hit >= 0) clearGap(hit); else fill(term);
      }
    };

    w.$("#wb-clear").onclick = function () {
      ex.gaps.forEach(function (g) { g.given = null; g.shown = false; g.ok = undefined; });
      redrawSlots();
    };

    var f = firstEmpty();
    if (f) setActive(f);
    refresh();
  };

  /* ---------- TAB: TỪNG CÂU (trắc nghiệm 4 đáp án, đi từng câu) ---------- */
  D.renderSingle = function () {
    var ex = D._exam;
    if (!ex) { w.$("#single-card").innerHTML = '<div class="quiz-done">Block này chưa có bài đọc ngữ cảnh nên chưa dựng được đề — vào tab "Bài học &amp; Đọc" dán/tạo bài đọc trước đã.</div>'; return; }

    if (ex.graded) { w.$("#single-card").innerHTML = D.examResultHtml(ex) + D.singleResultActionsHtml(); D.bindSingleResult(); return; }

    var list = ex.gaps;
    if (D.si == null || D.si < 0) D.si = 0;
    if (D.si >= list.length) D.si = list.length - 1;
    var g = list[D.si];

    var answered = ex.gaps.filter(function (x) { return x.given; }).length;
    var pct = Math.round((answered / ex.total) * 100);

    var shown = !!g.shown;
    function optClass(val) {
      var c = "opt";
      if (!shown) { if (g.given === val) c += " sel"; return c; }
      if (val === g.term) return c + " right";
      if (g.given === val) return c + " wrong";
      return c + " dim";
    }

    var parts = g.text.split("{{GAP}}");
    var promptHtml =
      '<div class="gap-card">' +
        '<div class="gap-label">Chọn từ đúng điền vào chỗ trống</div>' +
        '<div class="gap-sentence">' + w.esc(parts[0] || "") +
          '<span class="blank' + (g.given ? " has" : "") +
            (shown ? (g.ok ? " ok" : " no") : "") + '">' +
            (g.given ? w.esc(g.given) : "_ _ _") + "</span>" +
          w.esc(parts[1] || "") +
        "</div>" +
      "</div>";
    var optsHtml = g.options.map(function (t, j) {
      return '<button class="' + optClass(t) + '" data-pick="' + w.esc(t) + '"' +
             (shown ? " disabled" : "") + '><span class="mk">' + "ABCD".charAt(j) +
             ".</span>" + w.esc(t) + "</button>";
    }).join("");

    var explainHtml = shown
      ? '<div class="quiz-feedback ' + (g.ok ? "ok" : "no") + '">' +
          (g.ok ? "✅ Chính xác!" : "❌ Đáp án đúng: <b>" + w.esc(g.term) + "</b>") +
        "</div>" + D.answerNote(g.term, g.text)
      : "";

    var body = promptHtml +
      '<div class="single-grid">' +
        '<div class="opt-list">' + optsHtml + "</div>" +
        '<div class="single-explain">' + explainHtml + "</div>" +
      "</div>";

    /* Câu cuối: KHÔNG cần bấm "Nộp bài" — trả lời xong (đúng hay sai) là
       tự động chấm và hiện kết quả luôn, xem bindSingle(). */
    var last = D.si >= list.length - 1;
    var lastActionHtml = last
      ? (shown ? '<span class="exam-grading">⏳ Đang chấm điểm…</span>' : "")
      : '<button class="btn-primary" id="sg-next">Câu tiếp →</button>';
    w.$("#single-card").innerHTML =
      '<div class="exam-bar-row">' +
        '<span class="exam-score">Đã làm ' + answered + "/" + ex.total +
          ' · <span class="exam-done' + (pct >= 80 ? " hi" : "") + '">Done ' + pct + "%</span></span>" +
        '<span class="exam-idx">CÂU ' + (D.si + 1) + " / " + list.length + "</span>" +
        '<button class="mn-mute" data-quiz-mute type="button"></button>' +
      "</div>" +
      '<div class="quiz-bar"><i style="width:' + pct + '%"></i></div>' +
      body +
      '<div class="exam-actions">' +
        '<button class="btn-soft" id="sg-prev"' + (D.si === 0 ? " disabled" : "") + ">← Trước</button>" +
        lastActionHtml +
      "</div>";

    /* Đã trả lời câu cuối (dù vừa chọn xong hay quay lại xem lại) ->
       luôn có đúng 1 hẹn giờ đang chờ tự chấm điểm — đặt ở đây (mỗi lần
       render) thay vì chỉ trong lúc bấm chọn, để bấm "← Trước" rồi quay
       lại câu cuối vẫn tự chấm được, không bị kẹt ở "Đang chấm điểm". */
    clearTimeout(D._autoNext);
    if (last && shown) {
      D._autoNext = setTimeout(function () { D.submitFinal(); }, g.ok ? 1100 : 1700);
    }

    D.bindSingle();
  };

  D.bindSingle = function () {
    var ex = D._exam;
    var g = ex.gaps[D.si];

    w.$$("#single-card [data-pick]").forEach(function (b) {
      b.onclick = function () {
        if (g.shown) return;
        var v = b.dataset.pick;
        g.given = v;
        g.ok = w.normalizeAnswer(v) === w.normalizeAnswer(g.term);
        g.shown = true;
        D.instantFix(g.term, !!g.ok, { t: "gap", text: g.text, opts: g.options || [], given: v });
        D.renderSingle();
        if (g.ok) w.Speech.speakQuiz(g.term);

        if (D.si < ex.gaps.length - 1 && g.ok) {
          clearTimeout(D._autoNext);
          D._autoNext = setTimeout(function () {
            if (D.si < ex.gaps.length - 1) { D.si++; D.renderSingle(); }
          }, 1100);
        }
      };
    });
    D.bindQuizAudio(w.$("#single-card"));
    var p = w.$("#sg-prev"), n = w.$("#sg-next");
    if (p) p.onclick = function () { clearTimeout(D._autoNext); D.si--; D.renderSingle(); };
    if (n) n.onclick = function () { clearTimeout(D._autoNext); D.si++; D.renderSingle(); };
  };

  D.singleResultActionsHtml = function () {
    return '<div class="exam-actions">' +
      '<button class="btn-soft" id="single-again">🔁 Kiểm tra lại</button>' +
      '<button class="btn-primary" id="single-back">← Về danh sách Block</button>' +
    "</div>";
  };
  D.bindSingleResult = function () {
    w.$("#single-again").onclick = function () { D._exam = D.buildExam(); D.si = 0; D.renderSingle(); D.renderSheet(); };
    w.$("#single-back").onclick = function () { D.close(); w.App.renderBlocks(); };
  };

  /* Chỉ THẬT SỰ đẩy chu kỳ ôn khi ĐÚNG HẠN — chưa từng đạt lần nào (mới
     học lần đầu), hoặc đã tới/quá next_review_at. Học sớm (ôn trước hạn)
     vẫn được và vẫn ghi điểm, nhưng KHÔNG được đẩy lịch ôn tiếp theo lên
     sớm — tránh "cày" nhiều lần trong ngày để nhảy cóc cả chu kỳ Tony
     Buzan. ex.early=true để màn kết quả báo đúng cho người học biết. */
  var SRS_GRACE_MS = 60 * 60 * 1000;   /* nới 1 tiếng — ôn "sớm" 1 tiếng vẫn coi như đúng hạn */
  function srsAdvanceIfDue(bp, ex) {
    var due = !bp.passed || !bp.next_review_at || bp.next_review_at - SRS_GRACE_MS <= Date.now();
    if (!due) {
      ex.early = true;
      ex.nextLabel = w.humanTime(bp.next_review_at, { future: true });
      return { passed: true };
    }
    var next = w.SRS.advance(bp.cycle || 0);
    ex.nextLabel = w.SRS.stepFor(next.cycle).short + " nữa";
    /* Nhật ký từng lần ôn — để tab Tiến trình khoe được đúng ngày giờ đã
       ôn lần 1, lần 2... chứ không chỉ 1 dấu ✓ chung chung. */
    var hist = Array.isArray(bp.review_history) ? bp.review_history.slice() : [];
    hist.push({ step: next.cycle, at: Date.now() });
    if (hist.length > w.SRS.MAX_CYCLE) hist = hist.slice(hist.length - w.SRS.MAX_CYCLE);
    return {
      passed: true, cycle: next.cycle, next_review_at: next.next_review_at,
      last_reviewed_at: Date.now(), review_history: hist
    };
  }

  /* ❌ Fix lỗi sai — gom kết quả 1 từ để DB.markResults ghi sau khi chấm.
     Làm ĐÚNG chỉ gỡ từ khỏi danh sách nếu đúng CÙNG LOẠI câu đã sai (điền
     từ ↔ điền từ; nghĩa ↔ nghĩa cùng ngôn ngữ) — biết nghĩa chưa chắc điền
     được từ vào câu (TJ 2026-09-25: "lôi đúng câu sai ra kiểm lại"). Làm
     SAI thì luôn ghi đè bằng câu mới nhất. Cập nhật S.wp ngay để chip ❌ đếm
     đúng, khỏi tải lại. */
  function sameKind(a, b) { return a && b && a.t === b.t && (a.t !== "meaning" || a.lang === b.lang); }
  D.sameKind = sameKind;

  /* Ghi NGAY kết quả 1 câu vừa chọn (Nghĩa/Từng câu) — số "❌ Fix lỗi sai"
     trên thanh trên cùng nhảy liền, và thoát giữa bài cũng không mất (lúc
     chấm cả bài vẫn ghi lại lần nữa, vô hại). */
  D.instantFix = function (term, ok, ctx) {
    var u = w.Auth.user;
    if (!u) return;
    var x = words().find(function (y) { return w.normalizeAnswer(y.term) === w.normalizeAnswer(term); });
    if (!x) return;
    var list = [];
    D.pushFixResult(list, x.id, ok, ctx);
    if (!list.length) return;   /* đúng ở loại câu khác -> giữ nguyên trong Fix */
    if (w.App && w.App.wsMark) w.App.wsMark("wrong", x.term, !ok);
    w.DB.markResults(u.id, list).catch(function (e) { console.warn("[Detail] markResults lỗi:", e); });
  };
  D.pushFixResult = function (list, wordId, ok, ctx) {
    var u = w.Auth.user, row = S().wp[wordId];
    if (ok && u && w.DB.isWrongOpen(u.id, row)) {
      var old = w.DB.wrongCtx(u.id, wordId, row);
      if (old && !sameKind(old, ctx)) return;   /* đúng ở loại câu KHÁC -> vẫn giữ trong Fix */
    }
    list.push({ wordId: wordId, ok: ok, ctx: ctx });
    /* Từ chưa từng học chưa có dòng trong S.wp -> tạo luôn, không thì lần
       chấm sau không biết từ này đang sai (bug bắt được khi test). */
    if (!row) row = S().wp[wordId] = { user_id: u && u.id, word_id: wordId, attempts: 0, correct: 0 };
    row.wrong_open = !ok; row.wrong_ctx = ok ? null : ctx;
  };

  /* ---------- Khối kết quả dùng chung cho Phiếu đầy đủ & Từng câu ---------- */
  D.examResultHtml = function (ex) {
    var passed = ex.score >= PASS_MARK;
    var detail;
    if (!passed) detail = "Đọc lại bài rồi kiểm tra lại nhé";
    else if (ex.early) detail = "Đã ghi điểm, nhưng ôn sớm nên lịch ôn giữ nguyên — còn " + ex.nextLabel + " nữa mới đúng hạn";
    else detail = "Block đã lên chu kỳ tiếp theo, lịch ôn: " + ex.nextLabel;
    return '<div class="exam-result ' + (passed ? "pass" : "failed") + '">' +
        '<div class="score">' + ex.score + "%</div>" +
        '<div class="verdict">' + (passed ? (ex.early ? "✅ ĐẠT — chưa tới hạn ôn" : "✅ ĐẠT — Block đã hoàn thành") : "❌ CHƯA ĐẠT — cần ≥ " + PASS_MARK + "%") + "</div>" +
        '<div class="detail">Đúng ' + ex.correct + "/" + ex.total + " câu · " + detail + "</div>" +
      "</div>";
  };

  /* ---------- Chấm điểm đề điền từ (Phiếu đầy đủ / Từng câu) ---------- */
  D.submitFinal = async function () {
    var ex = D._exam;
    var correct = 0;

    ex.gaps.forEach(function (g) {
      g.ok = !!g.given && w.normalizeAnswer(g.given) === w.normalizeAnswer(g.term);
      if (g.ok) correct++;
    });

    ex.correct = correct;
    ex.score = w.pct(correct, ex.total);
    ex.graded = true;

    var passed = ex.score >= PASS_MARK;
    var bp = S().bp[D.blockId] || { cycle: 0 };
    var patch = {
      best_score: Math.max(bp.best_score || 0, ex.score),
      last_exam_at: Date.now()
    };

    if (passed) {
      Object.assign(patch, srsAdvanceIfDue(bp, ex));
      /* Mốc thời gian ĐẦU TIÊN đạt Phiếu đầy đủ/Từng câu — ghi ĐÚNG 1 lần
         (không đè lại ở lần đạt sau), dùng cho Bảng xếp hạng lọc theo
         Tuần/Tháng (xem App.openLeaderboard trong app.js) — biết CHÍNH
         XÁC ngày kiếm điểm, không chỉ trạng thái hiện tại. */
      if (!bp.hard_passed_at) patch.hard_passed_at = Date.now();
    } else {
      patch.passed = !!bp.passed;   /* đã từng đạt thì không bị mất */
    }

    /* Cập nhật S() (state hiển thị) NGAY, nhưng nếu ghi DB lỗi (mất mạng,
       server quá tải...) thì phải BÁO cho người học biết — trước đây lỗi
       bị nuốt im lặng hoàn toàn, UI vẫn hiện "Đã Done ✔" nhưng DB không
       hề có gì, mở lại app sau sẽ thấy tiến trình/điểm biến mất mà không
       hiểu vì sao (bug thật phát hiện qua subagent review). Không toast
       từng từ 1 (dễ spam nếu mất mạng cả loạt) — gom lại báo 1 lần cuối. */
    var saveFailed = false;
    S().bp[D.blockId] = Object.assign({}, bp, patch, { user_id: w.Auth.user.id, block_id: D.blockId });
    try { await w.DB.saveBlockProgress(w.Auth.user.id, D.blockId, patch); }
    catch (e) { saveFailed = true; console.warn("[Detail] saveBlockProgress lỗi:", e); }

    /* kết quả cũng tính vào độ nhớ từng từ */
    var byTerm = {}, fixResults = [];
    words().forEach(function (x) { byTerm[x.term.toLowerCase()] = x; });
    for (var i = 0; i < ex.gaps.length; i++) {
      var g = ex.gaps[i];
      var x = byTerm[g.term.toLowerCase()];
      if (!x) continue;
      var prev = S().wp[x.id] || { attempts: 0, correct: 0 };
      var attempts = (prev.attempts || 0) + 1;
      var okCount = (prev.correct || 0) + (g.ok ? 1 : 0);
      var wpatch = {
        attempts: attempts, correct: okCount,
        mastered: attempts >= (cfg.MASTER_MIN_ATTEMPTS || 3) &&
                  (okCount / attempts) >= (cfg.MASTER_THRESHOLD || 0.8),
        last_reviewed_at: Date.now()
      };
      S().wp[x.id] = Object.assign({}, prev, wpatch, { user_id: w.Auth.user.id, word_id: x.id });
      /* câu BỎ TRỐNG (chưa chọn gì) không tính là "sai" cho Fix lỗi sai */
      if (g.given) D.pushFixResult(fixResults, x.id, !!g.ok, { t: "gap", text: g.text, opts: g.options || [], given: g.given || "" });
      try { await w.DB.saveWordProgress(w.Auth.user.id, x.id, wpatch); }
      catch (e) { saveFailed = true; console.warn("[Detail] saveWordProgress lỗi:", e); }
    }
    /* ❌ Fix lỗi sai: sai -> vào danh sách, đúng lại -> ra khỏi (DB.markResults). */
    try { await w.DB.markResults(w.Auth.user.id, fixResults); } catch (e) { console.warn("[Detail] markResults lỗi:", e); }
    if (w.App && w.App.refreshWordSetBadges) w.App.refreshWordSetBadges();

    /* Đạt ≥ 80% -> tính vào "số từ học hôm nay" cho màn Journey. */
    if (passed) { try { await w.DB.bumpLearnedToday(w.Auth.user.id, ex.total); } catch (e) {} }
    if (saveFailed) {
      w.toast("⚠️ Có phần điểm chưa lưu được lên máy chủ (mất mạng?) — kiểm tra lại mạng rồi làm lại bài này", "err");
    }

    D.renderSheet();
    D.renderSingle();
    D.renderStats();
    D.renderStudy();
    D.renderProgress();
    /* BUG đã sửa: trước đây pill "📕 Block N" trên thanh Batch (và Lần ôn/
       Done hiện trong đó, xem renderBatches trong app.js) KHÔNG tự cập
       nhật sau khi thi xong — phải bấm "← Quay lại danh sách Block" rồi
       vào lại mới thấy đúng, vì chỉ App.renderBlocks() (chạy khi bấm nút
       đó) mới vẽ lại, còn renderBatches() (vẽ pill) thì không ai gọi lại
       trong lúc vẫn đang ở màn Chi tiết. */
    if (w.App && w.App.renderBatches) w.App.renderBatches();
    w.$("#workspace").scrollTop = 0;
    w.toast(passed ? "🎉 Đạt " + ex.score + "% — Block hoàn thành!" : "Được " + ex.score + "% — cần ≥ " + PASS_MARK + "%",
            passed ? "ok" : "err");
  };

  /* ---------- Khối câu hỏi trắc nghiệm NGHĨA dùng chung (tab Nghĩa + màn
     "⭐ Ôn riêng" trong wordset.js) — q: {term, options, answer, given,
     shown, ok}; optClass(val) do nơi gọi truyền (giữ đúng cách tô màu
     riêng của từng nơi). Có nút 🔊 nghe từ TRƯỚC khi chọn nghĩa (TJ yêu
     cầu 2026-09-24) — tắt tiếng bài kiểm tra (Speech.quizMuted) thì nút
     mờ đi, bấm không kêu. ---------- */
  D.mcQuestionHtml = function (q, optClass) {
    var shown = !!q.shown, muted = w.Speech.quizMuted();
    var promptHtml =
      '<div class="gap-card">' +
        '<div class="gap-sentence mc-term-big">' + w.esc(q.term) +
          ' <button class="spk mc-say" data-quiz-say="' + w.esc(q.term) + '"' +
            (muted ? ' disabled title="Đang tắt tiếng bài kiểm tra"' : ' title="Nghe từ này"') +
            ' aria-label="Nghe từ này">' + (muted ? "🔇" : "🔊") + "</button>" +
          (q.wordId ? D.bmBtnHtml(q.wordId) : "") +
        "</div>" +
      "</div>";
    var optsHtml = q.options.map(function (o, j) {
      return '<button class="' + optClass(o) + '" data-pick="' + w.esc(o) + '"' +
             (shown ? " disabled" : "") + '><span class="mk">' + "ABCD".charAt(j) +
             ".</span>" + w.esc(o) + "</button>";
    }).join("");
    var explainHtml = shown
      ? '<div class="quiz-feedback ' + (q.ok ? "ok" : "no") + '">' +
          (q.ok ? "✅ Chính xác!" : "❌ Đáp án đúng: <b>" + w.esc(q.answer) + "</b>") +
        "</div>"
      : "";
    return promptHtml +
      '<div class="single-grid">' +
        '<div class="opt-list">' + optsHtml + "</div>" +
        '<div class="single-explain">' + explainHtml + "</div>" +
      "</div>";
  };

  /* ---------- ⭐ BOOKMARK từng từ (2026-09-24) ----------
     Hiện ở bảng từ vựng (tab Bài học) + cạnh từ đang hỏi trong bài Nghĩa +
     màn "⭐ Ôn riêng". Lưu qua DB.setBookmark (word_progress.bookmarked,
     thiếu cột thì DB tự lưu tạm trên máy). Mọi nút ⭐ của CÙNG 1 từ trên
     màn hình đổi theo ngay (data-bm = word id). Bấm được nhờ 1 listener
     chung trên document (xem cuối D.bind) — khỏi gắn lại mỗi lần vẽ. */
  /* Từ nằm trong batch "⭐ Từ đã lưu" (lưu từ bài đọc) — chưa bấm ☆/★ lần
     nào thì mặc định LÀ ⭐ (xem bmState trong db.js). Từ ở Notebook khác
     (màn Ôn riêng) không có trong S -> nơi gọi báo qua D._savedHint. */
  D._savedHint = {};
  D.isSavedWord = function (wordId) {
    if (D._savedHint[wordId] != null) return D._savedHint[wordId];
    var x = (S().words || []).find(function (y) { return y.id === wordId; });
    if (x && x._ref) return !!x._saved;   /* bản sao trong Block Ôn riêng */
    var b = x && S().blocks.find(function (y) { return y.id === x.block_id; });
    var bt = b && S().batches.find(function (y) { return y.id === b.batch_id; });
    return !!(bt && bt.name === w.DB.SAVED_BATCH_NAME);
  };
  D.isBookmarked = function (wordId) {
    var u = w.Auth.user;
    var row = S().wp[wordId] || (w.WordSet && w.WordSet.rowOf && w.WordSet.rowOf(wordId));
    return !!(u && w.DB.isBookmarked(u.id, wordId, row, D.isSavedWord(wordId)));
  };
  D.bmBtnHtml = function (wordId, isSaved) {
    if (isSaved != null) D._savedHint[wordId] = !!isSaved;
    var on = D.isBookmarked(wordId);
    return '<button class="bm-btn' + (on ? " on" : "") + '" data-bm="' + w.esc(wordId) + '" type="button"' +
      ' title="' + (on ? "Bỏ khỏi ⭐ Yêu thích" : "Thêm vào ⭐ Yêu thích để học riêng") + '"' +
      ' aria-pressed="' + (on ? "true" : "false") + '">' + (on ? "★" : "☆") + "</button>";
  };
  D.toggleBookmark = async function (wordId) {
    var u = w.Auth.user;
    if (!u) { w.toast("Chọn người học trước đã", "err"); return; }
    var on = !D.isBookmarked(wordId);
    function paint(state) {
      w.$$('[data-bm="' + (w.CSS && w.CSS.escape ? w.CSS.escape(wordId) : wordId) + '"]').forEach(function (b) {
        b.classList.toggle("on", state);
        b.textContent = state ? "★" : "☆";
        b.title = state ? "Bỏ khỏi ⭐ Yêu thích" : "Thêm vào ⭐ Yêu thích để học riêng";
        b.setAttribute("aria-pressed", state ? "true" : "false");
      });
    }
    paint(on);
    /* số trên nút "⭐ Ôn riêng" đổi NGAY, DB ghi sau */
    var tx = (S().words || []).find(function (y) { return y.id === wordId; }) ||
             (w.WordSet && w.WordSet.data && w.WordSet.data.bookmarks.find(function (y) { return y.id === wordId; }));
    if (tx && w.App && w.App.wsMark) w.App.wsMark("bm", tx.term, on);
    try {
      /* bản trùng cùng chữ (màn Ôn riêng gộp lại 1 dòng) -> bỏ/thêm ⭐ cho TẤT CẢ */
      var dups = (w.WordSet && w.WordSet.dupIdsOf) ? w.WordSet.dupIdsOf(wordId) : [wordId];
      for (var di = 0; di < dups.length; di++) {
        if (dups[di] !== wordId) await w.DB.setBookmark(u.id, dups[di], on);
      }
      var res = await w.DB.setBookmark(u.id, wordId, on);
      if (!res.fallback) {
        var prev = S().wp[wordId];
        S().wp[wordId] = Object.assign({}, prev || { user_id: u.id, word_id: wordId }, { bookmarked: on });
      }
      w.toast(on ? "⭐ Đã thêm vào Yêu thích" : "Đã bỏ khỏi Yêu thích", "ok");
      if (w.WordSet && w.WordSet.onBookmarkChanged) w.WordSet.onBookmarkChanged(wordId, on);
      if (w.App && w.App.refreshWordSetBadges && !(w.WordSet && w.WordSet.isOpen())) w.App.refreshWordSetBadges();
      if (D.blockId) D.renderSummary();   /* chip "⭐ Từ đã lưu N" của Block đổi theo */
      if (w.App && w.App.reloadOnRieng) w.App.reloadOnRieng();   /* đang ở Ôn riêng -> gỡ/thêm từ vào Block ngay */
    } catch (e) {
      paint(!on);
      console.warn("[Detail] setBookmark lỗi:", e);
      w.toast("Không lưu được bookmark: " + (e.message || e), "err");
    }
  };

  /* Nút 🔊 trong câu hỏi + nút "Tắt tiếng" (data-quiz-mute) trong 1 vùng.
     Bật/tắt chỉ SƠN LẠI nút (không vẽ lại cả câu) — vẽ lại sẽ huỷ luôn
     hẹn giờ tự qua câu tiếp đang chờ. */
  D.bindQuizAudio = function (root) {
    w.$$("[data-quiz-say]", root).forEach(function (b) {
      b.onclick = function () { w.Speech.speakQuiz(b.dataset.quizSay); };
    });
    w.$$("[data-quiz-mute]", root).forEach(function (b) {
      D.paintQuizMuteBtn(b);
      b.onclick = function () {
        w.Speech.setQuizMuted(!w.Speech.quizMuted());
        w.$$("[data-quiz-mute]").forEach(D.paintQuizMuteBtn);
        var muted = w.Speech.quizMuted();
        w.$$("[data-quiz-say]").forEach(function (s) {
          s.disabled = muted;
          s.textContent = muted ? "🔇" : "🔊";
          s.title = muted ? "Đang tắt tiếng bài kiểm tra" : "Nghe từ này";
        });
      };
    });
  };
  D.paintQuizMuteBtn = function (b) {
    var muted = w.Speech.quizMuted();
    b.textContent = muted ? "🔇 Đã tắt tiếng" : "🔊 Có tiếng";
    b.title = muted ? "Bấm để bật lại âm thanh khi làm bài" : "Bấm để tắt HẾT âm thanh khi làm bài — chỉ tập trung làm bài";
    b.classList.toggle("active", muted);
    b.setAttribute("aria-pressed", muted ? "true" : "false");
  };

  /* ---------- TAB: NGHĨA (10 từ đảo nghĩa, 4 đáp án — luyện riêng) ---------- */
  /* Trình bày y hệt tab "Từng câu": mỗi lần 1 câu, chọn đáp án là chấm
     luôn — đúng thì tự động qua câu sau, sai thì hiện đáp án đúng và chờ
     bấm "Câu tiếp →" mới đi tiếp. */
  D.renderMeaning = function () {
    D.bindMeaningLangTabs();
    var ex = D._meaningQuiz;
    if (!ex) {
      var emptyMsg = D.meaningLang() === "en"
        ? "Block này chưa có từ nào có English Definition để tạo bài này."
        : D.meaningLang() === "zh"
        ? "Block này chưa có từ nào có nghĩa tiếng Trung để tạo bài này."
        : D.meaningLang() === "es"
        ? "Block này chưa có từ nào có nghĩa tiếng Tây Ban Nha để tạo bài này."
        : "Block này chưa có từ nào có nghĩa tiếng Việt để tạo bài này.";
      w.$("#meaning-card").innerHTML = '<div class="quiz-done">' + emptyMsg + "</div>";
      return;
    }

    if (ex.graded) { w.$("#meaning-card").innerHTML = D.meaningResultHtml(ex) + D.meaningResultActionsHtml(); D.bindMeaningResult(); return; }

    if (D.mi == null || D.mi < 0) D.mi = 0;
    if (D.mi >= ex.mc.length) D.mi = ex.mc.length - 1;
    var q = ex.mc[D.mi];

    var answered = ex.mc.filter(function (x) { return x.given; }).length;
    var pct = Math.round((answered / ex.total) * 100);

    var shown = !!q.shown;
    function optClass(val) {
      var c = "opt";
      if (!shown) { if (q.given === val) c += " sel"; return c; }
      if (val === q.answer) return c + " right";
      if (q.given === val) return c + " wrong";
      return c + " dim";
    }

    /* Bỏ hẳn nhãn "Chọn đúng nghĩa tiếng Việt của từ" — thừa, tab đã tên
       "Nghĩa" + 4 đáp án rõ ràng là nghĩa tiếng Việt rồi, không cần nhắc
       lại (khác chế độ Từng câu vẫn giữ nhãn vì đó là hướng dẫn cần
       thiết cho câu điền-từ, không thừa). */
    var body = D.mcQuestionHtml(q, optClass);

    /* Câu cuối: KHÔNG cần bấm "Nộp bài" — trả lời xong (đúng hay sai) là
       tự động chấm và hiện kết quả luôn, xem bindMeaning(). */
    var last = D.mi >= ex.mc.length - 1;
    var lastActionHtml = last
      ? (shown ? '<span class="exam-grading">⏳ Đang chấm điểm…</span>' : "")
      : '<button class="btn-primary" id="mn-next">Câu tiếp →</button>';
    w.$("#meaning-card").innerHTML =
      '<div class="exam-bar-row">' +
        '<span class="exam-idx">CÂU ' + (D.mi + 1) + " / " + ex.mc.length + "</span>" +
        '<span class="exam-score">đã làm ' + answered + "/" + ex.total + "</span>" +
      "</div>" +
      '<div class="quiz-bar"><i style="width:' + pct + '%"></i></div>' +
      body +
      '<div class="exam-actions">' +
        '<button class="btn-soft" id="mn-prev"' + (D.mi === 0 ? " disabled" : "") + ">← Trước</button>" +
        lastActionHtml +
      "</div>";

    /* Giống Từng câu: đặt hẹn giờ tự chấm mỗi lần render nếu câu cuối đã
       trả lời — để bấm "← Trước" rồi quay lại câu cuối vẫn tự chấm được. */
    clearTimeout(D._autoNextMeaning);
    if (last && shown) {
      D._autoNextMeaning = setTimeout(function () { D.submitMeaning(); }, q.ok ? 1100 : 1700);
    }

    D.bindMeaning();
  };

  D.bindMeaning = function () {
    var ex = D._meaningQuiz;
    var q = ex.mc[D.mi];

    w.$$("#meaning-card [data-pick]").forEach(function (b) {
      b.onclick = function () {
        if (q.shown) return;
        var v = b.dataset.pick;
        q.given = v;
        q.ok = v === q.answer;
        q.shown = true;
        D.instantFix(q.term, !!q.ok, { t: "meaning", lang: D.meaningLang(), answer: q.answer, opts: q.options || [], given: v });
        D.renderMeaning();
        if (q.ok) w.Speech.speakQuiz(q.term);

        if (D.mi < ex.mc.length - 1 && q.ok) {
          clearTimeout(D._autoNextMeaning);
          D._autoNextMeaning = setTimeout(function () {
            if (D.mi < ex.mc.length - 1) { D.mi++; D.renderMeaning(); }
          }, 1100);
        }
      };
    });
    D.bindQuizAudio(w.$("#pane-meaning"));
    var p = w.$("#mn-prev"), n = w.$("#mn-next");
    if (p) p.onclick = function () { clearTimeout(D._autoNextMeaning); D.mi--; D.renderMeaning(); };
    if (n) n.onclick = function () { clearTimeout(D._autoNextMeaning); D.mi++; D.renderMeaning(); };
  };

  D.meaningResultHtml = function (ex) {
    var passed = ex.score >= PASS_MARK;
    var detail;
    if (!passed) detail = "cần ≥ " + PASS_MARK + "% để vào chu kỳ ôn";
    else if (ex.early) detail = "đã ghi điểm, nhưng ôn sớm nên lịch ôn giữ nguyên — còn " + ex.nextLabel + " nữa mới đúng hạn";
    else detail = "lịch ôn: " + ex.nextLabel;
    return '<div class="exam-result ' + (passed ? "pass" : "failed") + '">' +
        '<div class="score">' + ex.score + "%</div>" +
        '<div class="verdict">' + (passed ? (ex.early ? "✅ Đạt — chưa tới hạn ôn" : "✅ Đạt — Block hoàn thành!") : "🙂 Luyện thêm cho quen") + "</div>" +
        '<div class="detail">Đúng ' + ex.correct + "/" + ex.total + " câu · " + detail + "</div>" +
      "</div>";
  };
  D.meaningResultActionsHtml = function () {
    return '<div class="exam-actions">' +
      '<button class="btn-soft" id="meaning-again">🔁 Làm lại</button>' +
      '<button class="btn-primary" id="meaning-back">← Về danh sách Block</button>' +
    "</div>";
  };
  D.bindMeaningResult = function () {
    w.$("#meaning-again").onclick = function () { D._meaningQuiz = D.buildMeaningQuiz(); D.mi = 0; D.renderMeaning(); };
    w.$("#meaning-back").onclick = function () { D.close(); w.App.renderBlocks(); };
  };

  /* Nút "🇻🇳 Nghĩa VN" / "🇺🇸 Meaning EN" — đổi NGAY (tạo lại đề, về câu 1)
     khi bấm khác lựa chọn hiện tại; bấm lại đúng cái đang chọn thì bỏ qua. */
  D.bindMeaningLangTabs = function () {
    var box = w.$("#meaning-lang-tabs");
    if (!box) return;
    var cur = D.meaningLang();
    w.$$(".mn-lang-tab", box).forEach(function (b) {
      b.classList.toggle("active", b.dataset.mnlang === cur);
      b.onclick = function () {
        if (b.dataset.mnlang === D.meaningLang()) return;
        D.setMeaningLang(b.dataset.mnlang);
        D._meaningQuiz = D.buildMeaningQuiz();
        D.mi = 0;
        D.renderMeaning();
      };
    });
    D.bindQuizAudio(box);   /* nút "🔊 Có tiếng / 🔇 Đã tắt tiếng" cùng hàng */
  };

  D.submitMeaning = async function () {
    var ex = D._meaningQuiz;
    var correct = 0;
    ex.mc.forEach(function (q) { q.ok = q.given === q.answer; if (q.ok) correct++; });
    ex.correct = correct;
    ex.score = w.pct(correct, ex.total);
    ex.graded = true;

    /* Luyện riêng, không đụng SRS/passed — nhưng vẫn ghi vào độ nhớ từng
       từ cho nhất quán với Active Recall Quiz. saveFailed: xem chú thích
       ở submitFinal phía trên — gom lỗi lưu lại báo 1 lần, không im lặng
       nuốt hết như trước (bug thật phát hiện qua subagent review). */
    var saveFailed = false;
    var byTerm = {}, fixResults = [];
    words().forEach(function (x) { byTerm[x.term.toLowerCase()] = x; });
    for (var i = 0; i < ex.mc.length; i++) {
      var q = ex.mc[i];
      var x = byTerm[q.term.toLowerCase()];
      if (!x) continue;
      var prev = S().wp[x.id] || { attempts: 0, correct: 0 };
      var attempts = (prev.attempts || 0) + 1;
      var okCount = (prev.correct || 0) + (q.ok ? 1 : 0);
      var wpatch = {
        attempts: attempts, correct: okCount,
        mastered: attempts >= (cfg.MASTER_MIN_ATTEMPTS || 3) &&
                  (okCount / attempts) >= (cfg.MASTER_THRESHOLD || 0.8),
        last_reviewed_at: Date.now()
      };
      S().wp[x.id] = Object.assign({}, prev, wpatch, { user_id: w.Auth.user.id, word_id: x.id });
      if (q.given) D.pushFixResult(fixResults, x.id, !!q.ok, { t: "meaning", lang: D.meaningLang(), answer: q.answer, opts: q.options || [], given: q.given || "" });
      try { await w.DB.saveWordProgress(w.Auth.user.id, x.id, wpatch); }
      catch (e) { saveFailed = true; console.warn("[Detail] saveWordProgress lỗi:", e); }
    }
    /* ❌ Fix lỗi sai: sai -> vào danh sách, đúng lại -> ra khỏi (DB.markResults). */
    try { await w.DB.markResults(w.Auth.user.id, fixResults); } catch (e) { console.warn("[Detail] markResults lỗi:", e); }
    if (w.App && w.App.refreshWordSetBadges) w.App.refreshWordSetBadges();

    /* Đạt ≥ 80% -> tính vào "số từ học hôm nay" cho màn Journey, VÀ giờ
       cũng đẩy chu kỳ ôn Tony Buzan y hệt Phiếu đầy đủ/Từng câu — theo
       yêu cầu mới: bất kỳ 1 trong 3 thẻ đạt 80% đều kích hoạt chu kỳ ôn,
       không riêng gì Phiếu đầy đủ/Từng câu nữa. */
    if (ex.score >= PASS_MARK) {
      try { await w.DB.bumpLearnedToday(w.Auth.user.id, ex.total); } catch (e) {}
      var bp0 = S().bp[D.blockId] || { cycle: 0 };
      var bpatch = Object.assign(
        { meaning_passed: true, meaning_best: Math.max(bp0.meaning_best || 0, ex.score),
          best_score: Math.max(bp0.best_score || 0, ex.score), last_exam_at: Date.now() },
        srsAdvanceIfDue(bp0, ex)
      );
      /* Mốc thời gian ĐẦU TIÊN đạt Nghĩa — xem chú thích tương ứng ở
         submitFinal phía trên (cùng lý do, cùng cơ chế "ghi 1 lần"). */
      if (!bp0.easy_passed_at) bpatch.easy_passed_at = Date.now();
      S().bp[D.blockId] = Object.assign({}, bp0, bpatch, { user_id: w.Auth.user.id, block_id: D.blockId });
      try { await w.DB.saveBlockProgress(w.Auth.user.id, D.blockId, bpatch); }
      catch (e) { saveFailed = true; console.warn("[Detail] saveBlockProgress lỗi:", e); }
    }
    if (saveFailed) {
      w.toast("⚠️ Có phần điểm chưa lưu được lên máy chủ (mất mạng?) — kiểm tra lại mạng rồi làm lại bài này", "err");
    }

    D.renderMeaning();
    D.renderStats();
    D.renderStudy();
    D.renderProgress();
    if (w.App && w.App.renderBatches) w.App.renderBatches();   /* xem chú thích ở submitFinal phía trên — cùng bug */
    w.toast("Đúng " + correct + "/" + ex.total + " (" + ex.score + "%)", ex.score >= PASS_MARK ? "ok" : "err");
  };

  /* ---------- TAB: DICTATION (nghe câu, gõ lại — luyện riêng, KHÔNG
     ghi vào block_progress/word_progress, chỉ luyện trong phiên hiện tại
     — khác Nghĩa/Active Recall Quiz vốn có ghi điểm; đây cố tình để đơn
     giản, nhẹ, không có gì mất nếu thoát giữa chừng). ---------- */
  D.renderDictation = function () {
    var ex = D._dictationQuiz;
    var box = w.$("#dictation-card");
    if (!ex) { box.innerHTML = '<div class="quiz-done">Block này chưa có bài đọc ngữ cảnh nên chưa tạo được câu Dictation — vào tab "Bài học &amp; Đọc" dán/tạo bài đọc trước đã.</div>'; return; }

    if (ex.graded) { box.innerHTML = D.dictationResultHtml(ex) + D.dictationResultActionsHtml(); D.bindDictationResult(); return; }

    if (D.di == null || D.di < 0) D.di = 0;
    if (D.di >= ex.items.length) D.di = ex.items.length - 1;
    var q = ex.items[D.di];
    var answered = ex.items.filter(function (x) { return x.checked; }).length;
    var pct = Math.round((answered / ex.total) * 100);

    var feedbackHtml = q.checked
      ? '<div class="quiz-feedback ' + (q.ok ? "ok" : "no") + '">' +
          (q.ok ? "✅ Chính xác!" : "❌ Câu đúng: <b>" + w.esc(q.sentence) + "</b>") +
        "</div>"
      : "";

    var last = D.di >= ex.items.length - 1;
    var lastActionHtml = last
      ? (q.checked ? '<button class="btn-primary" id="dc-finish">🏁 Xem kết quả</button>' : "")
      : '<button class="btn-primary" id="dc-next"' + (q.checked ? "" : " disabled") + ">Câu tiếp →</button>";

    box.innerHTML =
      '<div class="exam-bar-row">' +
        '<span class="exam-idx">CÂU ' + (D.di + 1) + " / " + ex.items.length + "</span>" +
        '<span class="exam-score">đã làm ' + answered + "/" + ex.total + "</span>" +
      "</div>" +
      '<div class="quiz-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="gap-card">' +
        '<button class="btn-primary" id="dc-play" title="Nghe lại câu">🎧 Nghe câu' + (q.checked ? " lại" : "") + "</button>" +
      "</div>" +
      '<textarea id="dc-input" class="dictation-input" placeholder="Gõ lại đúng câu vừa nghe…" ' +
        (q.checked ? "disabled" : "") + ">" + w.esc(q.given || "") + "</textarea>" +
      feedbackHtml +
      '<div class="exam-actions">' +
        '<button class="btn-soft" id="dc-prev"' + (D.di === 0 ? " disabled" : "") + ">← Trước</button>" +
        (q.checked ? "" : '<button class="btn-primary" id="dc-check">Kiểm tra</button>') +
        lastActionHtml +
      "</div>";

    D.bindDictation();
    if (!q.checked) w.Speech.speakWord(q.sentence);   /* tự đọc luôn khi vào câu mới, khỏi phải bấm tay lần đầu */
  };

  D.bindDictation = function () {
    var ex = D._dictationQuiz;
    var q = ex.items[D.di];

    var playBtn = w.$("#dc-play");
    if (playBtn) playBtn.onclick = function () { w.Speech.speakWord(q.sentence); };

    var input = w.$("#dc-input");
    if (input) input.oninput = function (e) { q.given = e.target.value; };

    var checkBtn = w.$("#dc-check");
    if (checkBtn) checkBtn.onclick = function () {
      q.given = input ? input.value : q.given;
      q.checked = true;
      q.ok = w.normalizeAnswer(q.given) === w.normalizeAnswer(q.sentence);
      D.renderDictation();
      if (q.ok) w.Speech.speakWord(q.sentence);
    };

    var p = w.$("#dc-prev"), n = w.$("#dc-next"), f = w.$("#dc-finish");
    if (p) p.onclick = function () { D.di--; D.renderDictation(); };
    if (n) n.onclick = function () { D.di++; D.renderDictation(); };
    if (f) f.onclick = function () {
      var correct = ex.items.filter(function (x) { return x.ok; }).length;
      ex.correct = correct;
      ex.score = w.pct(correct, ex.total);
      ex.graded = true;
      D.renderDictation();
    };

    if (input && !q.checked) { input.focus(); D.fitTyping(); }
  };

  D.dictationResultHtml = function (ex) {
    return '<div class="exam-result ' + (ex.score >= PASS_MARK ? "pass" : "failed") + '">' +
        '<div class="score">' + ex.score + "%</div>" +
        '<div class="verdict">' + (ex.score >= PASS_MARK ? "✅ Nghe/chính tả tốt!" : "🙂 Luyện thêm cho quen") + "</div>" +
        '<div class="detail">Đúng ' + ex.correct + "/" + ex.total + ' câu · chỉ để luyện tập, không tính vào tiến trình/chu kỳ ôn</div>' +
      "</div>";
  };
  D.dictationResultActionsHtml = function () {
    return '<div class="exam-actions">' +
      '<button class="btn-soft" id="dictation-again">🔁 Làm lại</button>' +
      '<button class="btn-primary" id="dictation-back">← Về danh sách Block</button>' +
    "</div>";
  };
  D.bindDictationResult = function () {
    w.$("#dictation-again").onclick = function () { D._dictationQuiz = D.buildDictationQuiz(); D.di = 0; D.renderDictation(); };
    w.$("#dictation-back").onclick = function () { D.close(); w.App.renderBlocks(); };
  };

  /* ══════════════ TAB 3 — TIẾN TRÌNH ══════════════ */
  D.renderProgress = function () {
    var bp = S().bp[D.blockId] || { cycle: 0 };
    var cur = bp.cycle || 0;
    var hist = Array.isArray(bp.review_history) ? bp.review_history : [];
    function histAt(stepNo) {
      for (var i = hist.length - 1; i >= 0; i--) { if (hist[i].step === stepNo) return hist[i].at; }
      return null;
    }

    w.$("#srs-timeline").innerHTML = w.SRS.STEPS.map(function (s, i) {
      var stepNo = i + 1;
      var cls = i < cur ? "done" : (i === cur ? "now" : "");
      var badge, when;
      if (i < cur) {
        badge = "✓"; var at = histAt(stepNo);
        when = at ? "Đã ôn lúc " + w.fmtDateTime(at) : "Đã ôn";
      } else if (i === cur) {
        badge = "L" + stepNo;
        when = bp.next_review_at
          ? "Lần kế tiếp: " + w.fmtDateTime(bp.next_review_at) + " (" + w.humanTime(bp.next_review_at, { future: true }) + ")"
          : "Sẵn sàng ôn ngay";
      } else {
        badge = "L" + stepNo;
        when = "Chưa tới lượt";
      }
      return '<div class="srs-step ' + cls + '">' +
               '<span class="idx">' + badge + "</span>" +
               '<div class="srs-step-body">' +
                 '<span class="srs-step-name">' + w.esc(s.label) + "</span>" +
                 '<span class="when">' + w.esc(when) + "</span>" +
               "</div>" +
             "</div>";
    }).join("");

    var wp = S().wp;
    w.$("#progress-tbody").innerHTML = words().map(function (x) {
      var p = wp[x.id] || { attempts: 0, correct: 0 };
      var rate = w.pct(p.correct, p.attempts);
      return "<tr>" +
        "<td><b style=\"color:var(--blue-l)\">" + w.esc(x.term) + "</b></td>" +
        '<td data-label="Nghĩa">' + w.esc(x.meaning_vi || "—") + "</td>" +
        '<td data-label="Lần ôn">' + (p.attempts || 0) + "</td>" +
        '<td data-label="Đúng">' + (p.correct || 0) + "</td>" +
        '<td data-label="Tỷ lệ">' + (p.attempts ? rate + "%" : "—") + "</td>" +
        '<td data-label="Trạng thái">' + (p.mastered ? '<span class="tag-time">Đã thuộc</span>'
                             : '<span class="tag">' + (p.attempts ? "Đang học" : "Chưa ôn") + "</span>") + "</td>" +
      "</tr>";
    }).join("") || '<tr><td colspan="6" style="text-align:center;color:var(--text-3)">—</td></tr>';
  };

  /* ══════════════ SỰ KIỆN CỦA MÀN HÌNH CHI TIẾT ══════════════ */
  D.bind = function () {
    w.Reader.bind();
    w.$("#btn-back").onclick = function () { D.close(); w.App.renderBlocks(); };
    var ss = w.$("#study-summary");
    if (ss) {
      ss.onclick = function () { D.showTab("progress"); };
      ss.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); D.showTab("progress"); } };
    }

    w.$("#bn-prev").onclick = function () { D.gotoAdjacentBlock(-1); };
    w.$("#bn-next").onclick = function () { D.gotoAdjacentBlock(1); };
    w.$("#btn-scroll-top").onclick = function () {
      w.$("#workspace").scrollTo({ top: 0, behavior: "smooth" });
    };

    w.$$(".dtab").forEach(function (t) {
      t.onclick = function () { D.showTab(t.dataset.tab); };
    });

    /* Nghe: chỉ đọc ĐÚNG phần đang hiện. Ở chế độ từng câu / từng đoạn thì
       đọc xong sẽ TỰ LẬT sang phần kế tiếp rồi đọc tiếp, tới hết bài mới dừng. */
    function readCurrent() {
      var sc = w.Reader.readScope();
      w.Speech.readPassage({
        container: w.$("#passage"),
        plain: sc.plain,
        offset: sc.offset,
        onEnd: function (info) {
          /* info.stopped: bị dừng giữa chừng (⏹, đổi tab...) -> giữ điểm
             đọc tiếp, KHÔNG tự lật sang câu/đoạn sau. */
          if (!(info && info.stopped) && D._autoRead && w.Reader.mode !== "full" && w.Reader.hasNext()) {
            w.Reader.step(1);
            setTimeout(readCurrent, 400);
          } else {
            if (!(info && info.stopped)) D._autoRead = false;
            D.paintReadBtn();
          }
        }
      });
      D.paintReadBtn();
    }
    D._readCurrent = readCurrent;

    /* ══════════ THANH ĐIỀU KHIỂN NGHE NỔI (sticky player) ══════════
       TJ yêu cầu 2026-09-12 — giống mini-player "Listen to Page" của
       Safari: tự hiện ngay khi cuộn khỏi TẦM NHÌN CỦA NÚT DỪNG (không
       phải khỏi cả khối nội dung — bài dài cuộn tới GIỮA CHỪNG thì khối
       nội dung vẫn còn hiện 1 phần trên màn hình, nhưng nút Dừng ở đầu
       khối đã khuất từ lâu rồi, TJ báo lúc đó vẫn phải hiện thanh nổi
       mới bấm dừng được). Dùng chung cho CẢ bài đọc (audio-toolbar quanh
       #btn-read) LẪN bảng từ vựng (audio-toolbar quanh #btn-read-all) —
       D._stickyAnchor giữ đúng hàng nút đang cần theo dõi.
       Không dùng IntersectionObserver riêng — 1 setInterval vừa kiểm
       tra "còn đang đọc không" (tự tắt khi hết bài/bị dừng nơi khác,
       vd chuyển tab Quiz) vừa kiểm tra vị trí cuộn, đỡ phải wiring
       nhiều nơi mỗi chỗ có thể dừng tiếng đọc. */
    function fmtTime(ms) {
      var s = Math.max(0, Math.round(ms / 1000));
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }
    /* true nếu KHÔNG CÒN nhìn thấy tí nào của `el` trong vùng cuộn
       `#workspace` — chỉ cần 1 phần còn hiện (vd đang lơ lửng ngay mép)
       thì coi là "còn nhìn thấy", chưa cần thanh nổi. */
    function controlsOutOfView(el) {
      var scroller = w.$("#workspace");
      if (!el || !scroller) return false;
      var br = el.getBoundingClientRect();
      var sr = scroller.getBoundingClientRect();
      return br.bottom < sr.top || br.top > sr.bottom;
    }
    function tickStickyPlayer() {
      if (!w.Speech.isSpeaking() && !w.Speech.isPaused()) { hideStickyPlayer(); return; }
      var bar = w.$("#sticky-player");
      if (controlsOutOfView(D._stickyAnchor)) {
        bar.hidden = false;
        var p = w.Speech.getProgress();
        w.$("#sp-elapsed").textContent = fmtTime(p.elapsedMs);
        w.$("#sp-total").textContent = fmtTime(p.totalMs);
        w.$("#sp-bar-fill").style.width = (p.frac * 100) + "%";
        w.$("#sp-toggle").textContent = w.Speech.isPaused() ? "▶" : "⏸";
      } else {
        bar.hidden = true;
      }
    }
    /* anchorEl: hàng nút (.audio-toolbar) cần theo dõi vị trí cuộn —
       truyền vào lúc bắt đầu nghe vì có 2 chỗ dùng chung 1 thanh nổi
       (bài đọc / bảng từ vựng), không đoán được đang nghe cái nào nếu
       không được báo trước. */
    function startStickyPlayer(anchorEl, title) {
      D._stickyAnchor = anchorEl;
      w.$("#sp-title").textContent = title || "";
      if (D._stickyTimer) clearInterval(D._stickyTimer);
      D._stickyTimer = setInterval(tickStickyPlayer, 300);
    }
    function hideStickyPlayer() {
      if (D._stickyTimer) { clearInterval(D._stickyTimer); D._stickyTimer = null; }
      D._stickyAnchor = null;
      var bar = w.$("#sticky-player");
      if (bar) bar.hidden = true;
    }
    w.$("#sp-toggle").onclick = function () {
      if (w.Speech.isPaused()) { w.Speech.resume(); } else { w.Speech.pause(); }
    };
    /* "🎤" — cuộn thẳng tới ĐÚNG chữ/dòng đang đọc (karaoke), dù đang
       cuộn xa tới đâu (TJ yêu cầu 2026-09-12). Bài đọc tô sáng bằng
       .kw.on (xem lightAt trong speech.js), bảng từ vựng tô sáng bằng
       tr.reading — thử bài đọc trước, không có mới thử bảng từ vựng. */
    w.$("#sp-jump").onclick = function () {
      var cur = w.$(".kw.on") || w.$("#vocab-tbody tr.reading");
      if (!cur) { w.toast("Chưa có chữ nào đang sáng để nhảy tới", "err"); return; }
      cur.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    /* Dừng hẳn từ thanh nổi — không biết đang dừng bài đọc hay bảng từ
       vựng nên reset chữ + trạng thái của CẢ 2 nơi cho chắc, vô hại nếu
       nơi kia vốn không đang chạy. */
    w.$("#sp-close").onclick = function () {
      D._autoRead = false;
      w.Speech.stop();
      D.paintReadBtn();
      w.$("#btn-read-all").textContent = "🔊 Đọc tất cả từ";
      w.$("#btn-read-all-full").textContent = "🔊 Đọc + định nghĩa";
      w.$$("#vocab-tbody tr").forEach(function (tr) { tr.classList.remove("reading"); });
      hideStickyPlayer();
    };

    /* ══════ "Quay lại Framework" nổi (2026-09-14) ══════
       TJ báo: cuộn xa khỏi panel 🧭 Framework phù hợp (bảng từ vựng/bài
       đọc dài bên dưới) thì mất dấu đang xem câu hỏi/framework nào, không
       có cách nhanh quay lại panel. Chỉ hiện khi Block hiện tại CÓ panel
       này (framework_data tồn tại, #fw-panel không hidden) VÀ panel đã
       cuộn khỏi tầm nhìn — dùng lại đúng controlsOutOfView() ở trên (đo
       theo #workspace, không phải viewport, vì #workspace mới là khung
       cuộn thật). Không cần setInterval như sticky player (không có gì
       animate ngoài việc cuộn) — chỉ cần lắng nghe "scroll", throttle bằng
       requestAnimationFrame cho mượt. */
    var fwTickQueued = false;
    function tickStickyFw() {
      fwTickQueued = false;
      var panel = w.$("#fw-panel");
      var pill = w.$("#sticky-fw");
      if (!panel || panel.hidden || !controlsOutOfView(panel)) { pill.hidden = true; return; }
      pill.hidden = false;
      /* Đang mở chi tiết đúng 1 framework nào đó (bấm vào hàng) thì hiện
         TÊN framework đó (D.gotoAdjacentBlock/mở hàng set .fw-row.open),
         không có hàng nào mở thì hiện tên chung của panel. */
      var openRow = panel.querySelector(".fw-row.open .fw-name");
      w.$("#sticky-fw-label").textContent = openRow ? openRow.textContent : "Framework phù hợp";
    }
    w.$("#workspace").addEventListener("scroll", function () {
      if (!fwTickQueued) { fwTickQueued = true; requestAnimationFrame(tickStickyFw); }
    }, { passive: true });
    w.$("#sticky-fw").onclick = function () {
      var panel = w.$("#fw-panel");
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    D._tickStickyFw = tickStickyFw;   /* gọi lại lúc đổi tab/đổi Block, xem showTab() */

    /* Nút chính: có điểm đọc dở -> "▶ Đọc tiếp" từ đúng câu đang dừng;
       "⏮ Từ đầu" mới đọc lại cả bài (TJ 2026-09-25: "lúc nào muốn đọc lại
       từ đầu thì mình sẽ bấm"). */
    w.$("#btn-read").onclick = function () {
      D._autoRead = true;
      if (w.Speech.passageActive() && !w.Speech.pausedForWord()) return;   /* đang đọc rồi */
      if (!w.Speech.resumePassage()) readCurrent();
      D.paintReadBtn();
      startStickyPlayer(w.$("#btn-read").closest(".audio-toolbar"), w.$("#passage-title").textContent);
    };
    w.$("#btn-read-restart").onclick = function () {
      w.Speech.stop();
      w.Speech.clearResume();
      if (w.Reader.mode !== "full") { w.Reader.idx = 0; w.Reader.applyMode(); }
      D._autoRead = true;
      readCurrent();
      startStickyPlayer(w.$("#btn-read").closest(".audio-toolbar"), w.$("#passage-title").textContent);
    };
    w.$("#btn-stop").onclick = function () {
      D._autoRead = false;
      w.Speech.stop();
      D.paintReadBtn();
      hideStickyPlayer();
    };

    /* nút cuối Glossary -> vào THẲNG bài kiểm tra (tab Nghĩa — theo yêu
       cầu mới nhất, mặc định vào đây), không dừng lại ở màn chuẩn bị nào. */
    w.$("#btn-go-exam").onclick = function () {
      D._autoRead = false;
      w.Speech.stop();
      D.showTab("meaning");
      w.$("#workspace").scrollTop = 0;
    };
    w.$("#btn-regen").onclick = async function () {
      /* Trước đây gọi renderPassage(true) không "await" nên toast "Đã tạo
         đoạn văn mới" hiện ra NGAY LẬP TỨC dù AI (mất vài giây) còn đang
         chạy phía sau — nhìn như app không làm gì rồi mới đổi. Giờ chờ
         xong hẳn mới báo, và khoá nút lại tránh bấm chồng nhiều lần. */
      var btn = this;
      w.Speech.stop();
      btn.disabled = true;
      var oldText = btn.textContent;
      btn.textContent = "⏳ Đang tạo...";
      try {
        await D.generatePassage();
        w.toast("Đã tạo đoạn văn mới");
      } finally {
        btn.disabled = false;
        btn.textContent = oldText;
      }
    };
    w.$("#src-tabs").addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-src]");
      if (!btn) return;
      /* data-src giờ luôn là chuỗi: "paste" hoặc "<nhóm>:<idx>" (vd "openai:0") */
      D._srcTab = btn.dataset.src;
      D.renderSourcePicker(block());
    });
    w.$("#btn-use-source").onclick = async function () {
      if (D._srcTab === "paste") {
        var text = D._pasteDraft.trim();
        if (!text) { w.toast("Dán bài vào ô trước đã nhé", "err"); return; }
        await D.usePastedPassage(text);
        D._pasteDraft = "";
      } else {
        await D.useCandidateTab(D._srcTab);
      }
      w.toast("Đã lưu bài đọc");
    };
    w.$("#btn-delete-source").onclick = async function () {
      if (D._srcTab === "paste") return;   /* nút bị ẩn ở tab này rồi, phòng hờ */
      await D.deleteCandidateTab(D._srcTab);
    };
    w.$("#btn-regen-prompt-reset").onclick = function () {
      w.$("#regen-prompt").value = w.Context.DEFAULT_PROMPT_TEMPLATE;
    };
    w.$("#btn-toggle-vocab").onclick = function () {
      var b = block();
      if (isFullVocabBlock(b)) {
        _fullVocabOpenBlockId = (_fullVocabOpenBlockId === b.id) ? null : b.id;
        applyVocabCollapse();
        return;
      }
      try { localStorage.setItem(LS_VOCAB_COLLAPSE, vocabCollapsed() ? "0" : "1"); } catch (e) {}
      applyVocabCollapse();
    };
    w.$("#btn-toggle-passage").onclick = function () {
      try { localStorage.setItem(LS_PASSAGE_COLLAPSE, passageCollapsed() ? "0" : "1"); } catch (e) {}
      applyPassageCollapse();
    };
    var btnToggleFw = w.$("#btn-toggle-fw");
    if (btnToggleFw) {
      btnToggleFw.onclick = function () {
        try { localStorage.setItem(LS_FW_COLLAPSE, fwPanelCollapsed() ? "0" : "1"); } catch (e) {}
        D.renderFrameworkPanel();
      };
    }
    /* Hàng tab đổi cách xem panel Framework (2026-09-15) — thay nút toggle
       1-cái cũ, mỗi tab "sáng" (.active) khi đang chọn, xem CSS
       .fw-view-tab.active. Gắn 1 lần trên #fw-view-tabs (event delegation,
       các nút không bị vẽ lại như #fw-table nên gắn trực tiếp cũng được,
       nhưng dùng delegation cho nhất quán với các nơi khác trong file). */
    var fwViewTabs = w.$("#fw-view-tabs");
    if (fwViewTabs) {
      fwViewTabs.addEventListener("click", function (e) {
        var t = e.target.closest && e.target.closest(".fw-view-tab");
        if (!t) return;
        try { localStorage.setItem(LS_FW_VIEW, t.dataset.view); } catch (e2) {}
        D.renderFrameworkPanel();
        if (D._tickStickyFw) D._tickStickyFw();   /* đổi kiểu xem đổi cả chiều cao panel */
      });
    }
    /* Dashboard "Theo phương pháp" — bấm 1 pill = đổi D._fwMethodSel rồi
       vẽ lại panel (renderFrameworkPanel tự đọc lại D._fwMethodSel). Vẽ
       lại MỖI LẦN đổi view/Block nên cũng dùng delegation trên vùng cha
       cố định #fw-method-dash. */
    var fwMethodDash = w.$("#fw-method-dash");
    if (fwMethodDash) {
      fwMethodDash.addEventListener("click", function (e) {
        var p = e.target.closest && e.target.closest(".fw-method-pill");
        if (!p) return;
        /* [data-method] = dash view "method" (lọc theo framework thật sự
           dùng), [data-tj-method] = dash tab "TJ" (đủ cả METHOD_BANK) —
           2 state riêng, xem renderFrameworkPanel. */
        if (p.dataset.method != null) D._fwMethodSel = p.dataset.method;
        else if (p.dataset.tjMethod != null) D._fwTjMethodSel = p.dataset.tjMethod;
        D.renderFrameworkPanel();
      });
    }
    /* "✨ Tạo bảng chi tiết" / "🔄 Tạo lại bảng này" (tab "TJ", 2026-09-15)
       — 1 lệnh AI RIÊNG cho ĐÚNG phương pháp đang chọn (Context.
       generateMethodBreakdown), cache vào framework_data.method_breakdowns
       [key] rồi lưu DB — bấm lại phương pháp ĐÃ có cache không tốn thêm
       tiền, chỉ nút "Tạo lại" mới gọi AI lần nữa. Gắn trên #fw-table
       (vùng vẽ lại mỗi lần renderFrameworkPanel, giống các nơi khác)
       thay vì #fw-method-dash vì nút này nằm trong nội dung, không phải
       dash. */
    var fwTableForTj = w.$("#fw-table");
    if (fwTableForTj) {
      fwTableForTj.addEventListener("click", async function (e) {
        /* Chip "version cũ" của tab TJ — khôi phục NGAY bản đó cho ĐÚNG
           phương pháp đang chọn (D._fwTjMethodSel), giống hệt cơ chế
           chip panel chính nhưng lồng trong method_breakdowns[key]. */
        var tjChip = e.target.closest && e.target.closest("[data-tj-history-idx]");
        if (tjChip) {
          if (!canEditPassage()) { w.toast("Bạn không có quyền khôi phục", "err"); return; }
          var key2 = D._fwTjMethodSel;
          var b2 = block();
          var fd2 = b2 && b2.framework_data;
          if (!fd2 || !key2) return;
          var hist2 = ((fd2.method_breakdown_history && fd2.method_breakdown_history[key2]) || []).slice();
          var idx2 = parseInt(tjChip.dataset.tjHistoryIdx, 10);
          if (!hist2[idx2]) return;
          var chosen2 = hist2[idx2];
          var current2 = fd2.method_breakdowns[key2];
          hist2.splice(idx2, 1, current2);
          if (hist2.length > FW_HISTORY_MAX) hist2.length = FW_HISTORY_MAX;
          tjChip.disabled = true;
          try {
            fd2.method_breakdowns[key2] = chosen2;
            fd2.method_breakdown_history = fd2.method_breakdown_history || {};
            fd2.method_breakdown_history[key2] = hist2;
            await w.DB.saveContext(b2.id, fd2, "framework_data");
            D.renderFrameworkPanel();
            w.toast("Đã khôi phục bảng " + (fwMethodByKey(key2) || {}).name + " ✔", "ok");
          } catch (err) {
            w.toast("Lỗi: " + (err.message || err), "err");
            tjChip.disabled = false;
          }
          return;
        }
        var g = e.target.closest && e.target.closest(".fw-tj-gen-btn");
        if (!g) return;
        var key = g.dataset.method;
        var m = (w.Context.METHOD_BANK || []).filter(function (x) { return x.key === key; })[0];
        if (!m) return;
        var b = block();
        var fd = b && b.framework_data;
        if (!fd || !fd.question) return;
        var cfg = w.APP_CONFIG || {};
        g.disabled = true;
        var oldText = g.textContent;
        g.textContent = "⏳ Đang tạo (" + m.stages.length + " giai đoạn × 7 framework)...";
        try {
          var quotaCtx = { userId: (w.Auth.user && w.Auth.user.id) || null, blockId: w.uid("aiframe") };
          var out = await w.Context.generateMethodBreakdown(fd.question, fd.frameworks, m, cfg, quotaCtx);
          fd.method_breakdowns = fd.method_breakdowns || {};
          /* Đẩy bản cũ (nếu có) vào lịch sử RIÊNG của phương pháp này
             trước khi đè — TJ yêu cầu 2026-09-15: "version hiện tại,
             version cũ... cứ có là lưu lại". */
          var oldEntry = fd.method_breakdowns[key];
          if (oldEntry) {
            fd.method_breakdown_history = fd.method_breakdown_history || {};
            var tjHist = (fd.method_breakdown_history[key] || []).slice();
            tjHist.unshift(oldEntry);
            if (tjHist.length > FW_HISTORY_MAX) tjHist.length = FW_HISTORY_MAX;
            fd.method_breakdown_history[key] = tjHist;
          }
          fd.method_breakdowns[key] = { stages: out.stages, breakdown: out.breakdown, _meta: out._meta };
          await w.DB.saveContext(b.id, fd, "framework_data");
          D.renderFrameworkPanel();
          w.toast("Đã tạo bảng " + m.name + " ✔", "ok");
        } catch (err) {
          if (err && err.kind && w.App && w.App.showAiError) w.App.showAiError(err);
          w.toast("Lỗi: " + (err.message || err), "err");
          g.disabled = false;
          g.textContent = oldText;
        }
      });
    }
    /* "✨ Tạo bài luyện nói" / "🔄 Tạo lại" (tab "Bảo", 2026-09-15) — 1
       lệnh AI DUY NHẤT cho cả 7 framework (Context.generateBaoAnswers,
       không lồng theo method_key vì tab này không có trục phương pháp),
       cache vào framework_data.bao_breakdown + lịch sử bao_breakdown_
       history (mảng phẳng, giống framework_data_history của panel chính,
       khác cơ chế "theo key" của tab TJ). Gắn trên #fw-table (đã có 1
       listener async ở trên cho tab TJ — thêm nhánh riêng vào CÙNG hàm
       đó thay vì gắn thêm 1 listener nữa, tránh 2 listener cùng bắt click
       trên cùng vùng). */
    if (fwTableForTj) {
      fwTableForTj.addEventListener("click", async function (e) {
        var baoChip = e.target.closest && e.target.closest("[data-bao-history-idx]");
        if (baoChip) {
          if (!canEditPassage()) { w.toast("Bạn không có quyền khôi phục", "err"); return; }
          var b3 = block();
          var fd3 = b3 && b3.framework_data;
          if (!fd3 || !fd3.bao_breakdown) return;
          var hist3 = (fd3.bao_breakdown_history || []).slice();
          var idx3 = parseInt(baoChip.dataset.baoHistoryIdx, 10);
          if (!hist3[idx3]) return;
          var chosen3 = hist3[idx3];
          var current3 = fd3.bao_breakdown;
          hist3.splice(idx3, 1, current3);
          if (hist3.length > FW_HISTORY_MAX) hist3.length = FW_HISTORY_MAX;
          baoChip.disabled = true;
          try {
            fd3.bao_breakdown = chosen3;
            fd3.bao_breakdown_history = hist3;
            await w.DB.saveContext(b3.id, fd3, "framework_data");
            D.renderFrameworkPanel();
            w.toast("Đã khôi phục bài luyện nói kiểu anh Bảo ✔", "ok");
          } catch (err) {
            w.toast("Lỗi: " + (err.message || err), "err");
            baoChip.disabled = false;
          }
          return;
        }
        var gb = e.target.closest && e.target.closest(".fw-bao-gen-btn");
        if (!gb) return;
        var b4 = block();
        var fd4 = b4 && b4.framework_data;
        if (!fd4 || !fd4.question) return;
        var cfg4 = w.APP_CONFIG || {};
        gb.disabled = true;
        var oldText4 = gb.textContent;
        gb.textContent = "⏳ Đang tạo (7 framework)...";
        try {
          var quotaCtx4 = { userId: (w.Auth.user && w.Auth.user.id) || null, blockId: w.uid("aiframe") };
          var out4 = await w.Context.generateBaoAnswers(fd4.question, fd4.frameworks, cfg4, quotaCtx4);
          var oldEntry4 = fd4.bao_breakdown;
          if (oldEntry4) {
            var baoHist4 = (fd4.bao_breakdown_history || []).slice();
            baoHist4.unshift(oldEntry4);
            if (baoHist4.length > FW_HISTORY_MAX) baoHist4.length = FW_HISTORY_MAX;
            fd4.bao_breakdown_history = baoHist4;
          }
          fd4.bao_breakdown = { frameworks: out4.frameworks, _meta: out4._meta };
          await w.DB.saveContext(b4.id, fd4, "framework_data");
          D.renderFrameworkPanel();
          w.toast("Đã tạo bài luyện nói kiểu anh Bảo ✔", "ok");
        } catch (err) {
          if (err && err.kind && w.App && w.App.showAiError) w.App.showAiError(err);
          w.toast("Lỗi: " + (err.message || err), "err");
          gb.disabled = false;
          gb.textContent = oldText4;
        }
      });
    }
    /* "🔄 Tạo lại" — sinh lại TOÀN BỘ 7 framework bằng AI, giữ nguyên câu
       hỏi gốc (fd.question), đè vào framework_data của ĐÚNG Block đang
       xem rồi lưu DB (DB.saveContext tái dùng, field thứ 3 tuỳ chỉnh
       được). LƯU Ý phạm vi: chỉ cập nhật framework_data của Block này —
       KHÔNG tự động đồng bộ sang Block cặp còn lại (Speaking<->Writing
       vốn được tạo với CÙNG framework_data lúc đầu, nhưng không có liên
       kết ngược nào giữa 2 block để tìm lại nhau) — nếu TJ muốn đồng bộ
       cả cặp, cần thêm bước lưu speakingBlockId/writingBlockId khi tạo
       (xem DB.addFrameworkBlockPair) rồi mở lại phạm vi ở đây sau.

       TJ chốt thêm 2026-09-15 (3 việc gộp vào cùng 1 lần bấm):
       1. GIỮ BẢN CŨ: đè framework_data mới lên nhưng đẩy bản cũ vào
          framework_data_history TRƯỚC (mảng, mới nhất ở đầu, tối đa
          FW_HISTORY_MAX bản — TJ yêu cầu rõ nguồn AI/chi phí từng bản,
          giống các nguồn bài đọc — xem _meta đóng dấu trong
          generateFrameworkAnalysis, và fwHistoryChipsHtml bên dưới để
          hiện + bấm khôi phục lại 1 bản cũ bất kỳ).
       2. LIÊN TỤC TỪ VỰNG: truyền tập term ĐANG CÓ trong Block vào
          generateFrameworkAnalysis (previousWords) để AI ưu tiên giữ
          nguyên/chỉ đổi dạng ngữ pháp hoặc từ đồng nghĩa, không nhảy sang
          chủ đề từ vựng khác hẳn — xem context.js continuityNote.
       3. TỪ MỚI CHẠY XUỐNG BẢNG TỪ: full_words của lần sinh mới có thể
          có vài từ CHƯA từng có trong Block (do đổi đồng nghĩa) — so khớp
          không phân biệt hoa/thường với words() hiện tại, từ nào thật sự
          mới mới thêm (DB.addWordsToBlock), từ đã có giữ nguyên (không
          xoá/không sửa đè) để không mất tiến trình học (SRS) đã có. */
    var btnFwRegen = w.$("#btn-fw-regen");
    if (btnFwRegen) {
      btnFwRegen.onclick = async function () {
        if (!canEditPassage()) { w.toast("Bạn không có quyền tạo lại Framework", "err"); return; }
        var b = block();
        var fd = b && b.framework_data;
        if (!fd || !fd.question) return;
        var cfg = w.APP_CONFIG || {};
        var btn = btnFwRegen;
        btn.disabled = true;
        var oldText = btn.textContent;
        btn.textContent = "⏳ Đang phân tích lại...";
        try {
          var quotaCtx = { userId: (w.Auth.user && w.Auth.user.id) || null, blockId: w.uid("aiframe") };
          var existingWords = words();   /* words() = hàm đọc sẵn ở đầu file, đúng từ của Block đang xem */
          var previousTerms = existingWords.map(function (x) { return x.term; });
          var out = await w.Context.generateFrameworkAnalysis(fd.question, cfg, quotaCtx, previousTerms);

          /* 1. Đẩy bản cũ vào đầu lịch sử trước khi đè (best-effort — lỗi
             lưu lịch sử không chặn việc lưu bản mới, chỉ mất lưới an
             toàn lần này). Cắt bớt nếu vượt FW_HISTORY_MAX. */
          var history = (b.framework_data_history || []).slice();
          history.unshift(fd);
          if (history.length > FW_HISTORY_MAX) history.length = FW_HISTORY_MAX;
          try { await w.DB.saveContext(b.id, history, "framework_data_history"); } catch (e) {}
          b.framework_data_history = history;

          await w.DB.saveContext(b.id, out.frameworkData, "framework_data");
          b.framework_data = out.frameworkData;

          /* 3. Thêm từ THẬT SỰ MỚI (chưa có, so không phân biệt hoa/thường)
             vào bảng từ vựng của Block — giữ nguyên từ cũ + tiến trình học. */
          var existingLower = {};
          existingWords.forEach(function (x) { existingLower[String(x.term || "").toLowerCase()] = true; });
          var newTerms = (out.fullWords || []).filter(function (x) {
            return x.term && !existingLower[String(x.term).toLowerCase()];
          });
          if (newTerms.length) {
            var added = await w.DB.addWordsToBlock(b.id, existingWords, newTerms);
            S().words = S().words.concat(added);
          }

          D._fwMethodSel = null;   /* data mới, để renderFrameworkPanel tự chọn lại mặc định */
          D.renderStudy();         /* vẽ lại CẢ bảng từ vựng (có từ mới) lẫn panel Framework */
          w.toast("Đã tạo lại 7 framework" + (newTerms.length ? " + " + newTerms.length + " từ mới" : "") + " ✔", "ok");
        } catch (e) {
          if (e && e.kind && w.App && w.App.showAiError) w.App.showAiError(e);
          w.toast("Lỗi: " + (e.message || e), "err");
        } finally {
          btn.disabled = false;
          btn.textContent = oldText;
        }
      };
    }
    /* Bấm 1 chip "phiên bản trước" (2026-09-15) — khôi phục NGAY bản đó
       (không qua bước xem trước riêng). AN TOÀN 2 CHIỀU: bản ĐANG DÙNG
       trước khi khôi phục cũng tự đẩy vào đúng vị trí trong lịch sử (thế
       chỗ bản vừa lấy ra) — bấm nhầm vẫn bấm chip khác để quay lại được,
       không mất dữ liệu, chỉ đổi thứ tự trong danh sách. Không cần AI,
       không tốn quota. */
    var fwHistorySlot = w.$("#fw-history-slot");
    if (fwHistorySlot) {
      fwHistorySlot.addEventListener("click", async function (e) {
        var chip = e.target.closest && e.target.closest("[data-history-idx]");
        if (!chip) return;
        if (!canEditPassage()) { w.toast("Bạn không có quyền khôi phục Framework", "err"); return; }
        var idx = parseInt(chip.dataset.historyIdx, 10);
        var b = block();
        var history = (b.framework_data_history || []).slice();
        if (!history[idx]) return;
        var chosen = history[idx];
        var current = b.framework_data;
        history.splice(idx, 1, current);   /* current thế đúng chỗ bản vừa lấy ra */
        if (history.length > FW_HISTORY_MAX) history.length = FW_HISTORY_MAX;
        chip.disabled = true;
        try {
          await w.DB.saveContext(b.id, chosen, "framework_data");
          await w.DB.saveContext(b.id, history, "framework_data_history");
          b.framework_data = chosen;
          b.framework_data_history = history;
          D._fwMethodSel = null;
          D.renderFrameworkPanel();
          if (D._tickStickyFw) D._tickStickyFw();
          w.toast("Đã khôi phục phiên bản trước ✔", "ok");
        } catch (err) {
          w.toast("Lỗi: " + (err.message || err), "err");
          chip.disabled = false;
        }
      });
    }
    /* Mỗi hàng framework tự mở/đóng riêng (không phụ thuộc panel thu gọn
       chung ở trên) — bấm vào phần đầu hàng (.fw-row-head) toggle class
       "open" trên .fw-row cha. Gắn 1 lần trên #fw-table (event delegation)
       vì nội dung bên trong được vẽ lại mỗi lần renderFrameworkPanel(). */
    var fwTable = w.$("#fw-table");
    if (fwTable) {
      fwTable.addEventListener("click", function (e) {
        var head = e.target.closest && e.target.closest(".fw-row-head");
        if (!head) return;
        var row = head.closest(".fw-row");
        if (row) row.classList.toggle("open");
        /* Cập nhật NGAY nhãn pill "🧭 Framework" nếu đang hiện (đã cuộn
           khuất panel từ trước rồi mới mở/đóng 1 hàng) — không đợi user
           cuộn thêm mới thấy đúng tên framework đang xem. */
        if (D._tickStickyFw) D._tickStickyFw();
      });
    }
    w.$("#btn-copy-passage").onclick = function () { copyText(this, D._passagePlain || ""); };
    w.$("#btn-copy-vocab").onclick = function () {
      var text = words().map(function (x) {
        return [x.term, x.level, x.pos, x.ipa, x.def_en, x.meaning_vi].filter(Boolean).join(" | ");
      }).join("\n");
      copyText(this, text);
    };
    /* "➕ Bổ sung từ vựng" (2026-09-16) — khác "✨ Dán bài, tự trích từ"
       (app.js doPasteExtract, tạo Batch/Block MỚI ở cấp Page): cái này
       CHỈ thêm từ vào bảng từ của ĐÚNG Block đang xem, không tạo gì mới.
       TỰ NHẬN DIỆN 2 kiểu dán (TJ hỏi 2026-09-16 "dán đúng 2 cột term|
       nghĩa thì có tự gen cột thiếu không") — ĐA SỐ dòng có dấu phân
       cách kiểu "term | nghĩa" (giống parseVocabText ở util.js dùng cho
       "+ Paste từ mới") thì coi là DANH SÁCH TỪ có sẵn: parse rồi
       enrichWords() CHỈ điền cột đang trống, GIỮ NGUYÊN nghĩa/level/pos...
       đã có sẵn trong lúc dán — không đè lên dữ liệu tự gõ. Ngược lại
       (dán cả đoạn văn/bài báo liền mạch, không có dấu phân cách theo
       dòng) thì dùng extractVocab (đã tự cắt nhỏ để trích đầy đủ hơn,
       xem context.js) để AI tự tìm từ B1+ trong bài. Cả 2 nhánh đều lọc
       trùng so với từ ĐANG CÓ trong Block rồi addWordsToBlock giống hệt
       cơ chế "từ mới chạy xuống bảng từ" của nút "🔄 Tạo lại" AI Framework. */
    function looksLikeVocabList(text) {
      var lines = String(text || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      if (!lines.length) return false;
      var hits = lines.filter(function (l) {
        return l.indexOf("|") >= 0 || l.indexOf("\t") >= 0 || /\s+[-–—=:]\s+/.test(l);
      }).length;
      return hits / lines.length > 0.6;
    }
    var addVocabBtnEl = w.$("#btn-add-vocab");
    if (addVocabBtnEl) {
      addVocabBtnEl.onclick = function () {
        if (!canEditPassage()) { w.toast("Bạn không có quyền bổ sung từ vựng cho Block này", "err"); return; }
        w.$("#add-vocab-input").value = "";
        w.$("#modal-add-vocab").hidden = false;
        setTimeout(function () { w.$("#add-vocab-input").focus(); }, 50);
      };
    }
    var btnDoAddVocab = w.$("#btn-do-add-vocab");
    if (btnDoAddVocab) {
      btnDoAddVocab.onclick = async function () {
        var b = block();
        if (!b) return;
        var cfg2 = w.APP_CONFIG || {};
        if (!cfg2.OPENAI_API_KEY && !(cfg2.SUPABASE_URL && cfg2.SUPABASE_ANON_KEY)) {
          w.toast("Cần key OpenAI (js/keys.local.js) hoặc chạy Cloud mode để dùng tính năng này", "err");
          return;
        }
        var rawInput = w.$("#add-vocab-input").value;
        if (!rawInput.trim()) { w.toast("Chưa dán đoạn văn nào", "err"); return; }
        if (w.App && w.App.hideAiError) w.App.hideAiError();

        var btn = btnDoAddVocab;
        var oldText = btn.textContent;
        btn.disabled = true; btn.textContent = "⏳ Đang phân tích...";
        try {
          var existingWords = words();
          var existingLower = {};
          existingWords.forEach(function (x) { existingLower[String(x.term || "").toLowerCase()] = true; });
          var newTerms, fillCost = null;

          if (looksLikeVocabList(rawInput)) {
            var parsed = w.parseVocabText(rawInput).filter(function (x) {
              return x.term && !existingLower[String(x.term).toLowerCase()];
            });
            if (!parsed.length) {
              w.toast("Không có từ nào mới — tất cả từ trong danh sách vừa dán đều đã có trong bảng", "ok");
              return;
            }
            var quotaCtx1 = { userId: (w.Auth.user && w.Auth.user.id) || null, blockId: w.uid("addvocab") };
            var r1 = await w.Context.enrichWords(parsed, cfg2, quotaCtx1);
            if (r1.filled) w.toast("AI đã tự điền " + r1.filled + " ô còn thiếu", "ok");
            newTerms = parsed;
            if (r1.cost_usd || Object.keys(r1.providers || {}).length) {
              var domP = null, domC = -1;
              Object.keys(r1.providers || {}).forEach(function (p) { if (r1.providers[p] > domC) { domC = r1.providers[p]; domP = p; } });
              fillCost = { provider: domP, cost_usd: r1.cost_usd || 0, at: Date.now() };
            }
          } else {
            var quotaCtx2 = { userId: (w.Auth.user && w.Auth.user.id) || null, blockId: w.uid("addvocab") };
            var extractRes = await w.Context.extractVocab(rawInput, cfg2, quotaCtx2);
            newTerms = extractRes.words.filter(function (x) {
              return x.term && !existingLower[String(x.term).toLowerCase()];
            });
            if (!newTerms.length) {
              w.toast("Không có từ nào mới — tất cả từ B1+ trong đoạn vừa dán đều đã có trong bảng", "ok");
              return;
            }
          }

          var added = await w.DB.addWordsToBlock(b.id, existingWords, newTerms);
          S().words = S().words.concat(added);
          if (fillCost) {
            b.vocab_fill_meta = fillCost;
            try { await w.DB.saveContext(b.id, fillCost, "vocab_fill_meta"); } catch (e) {}
          }

          w.$("#modal-add-vocab").hidden = true;
          w.$("#add-vocab-input").value = "";
          D.renderStudy();
          w.toast("Đã thêm " + added.length + " từ mới vào Block ✔", "ok");
        } catch (e) {
          if (e && e.kind && w.App && w.App.showAiError) w.App.showAiError(e);
          w.toast("Lỗi: " + (e.message || e), "err");
        } finally {
          btn.disabled = false; btn.textContent = oldText;
        }
      };
    }
    /* 2 tốc độ ĐỘC LẬP — bài đọc và bảng từ vựng chỉnh riêng, không ảnh
       hưởng lẫn nhau. */
    w.$("#speed-select").onchange = function (e) { w.Speech.setRate(e.target.value); };
    w.$("#vocab-speed-select").onchange = function (e) { w.Speech.setVocabRate(e.target.value); };

    /* --- chọn giọng đọc có sẵn trên máy --- */
    function fillVoices() {
      var sel = w.$("#voice-select");
      if (!sel) return;
      var list = w.Speech.listVoices();
      if (!list.length) {
        sel.innerHTML = '<option value="">Giọng mặc định</option>';
        sel.title = "Máy này chưa cài thêm giọng tiếng Anh nào";
        return;
      }
      var cur = w.Speech.currentVoiceName();
      sel.innerHTML = list.map(function (v) {
        var label = v.name.replace(/^Microsoft\s+/, "").replace(/\s*-\s*English.*$/i, "");
        return '<option value="' + w.esc(v.name) + '"' + (v.name === cur ? " selected" : "") + ">" +
               w.esc(label) + " · " + w.esc(v.lang) + "</option>";
      }).join("");
      sel.title = "Giọng đang dùng: " + cur;
    }
    fillVoices();
    w.Speech.onVoicesReady = fillVoices;   /* giọng nạp chậm thì điền lại */

    w.$("#voice-select").onchange = function (e) {
      w.Speech.setVoice(e.target.value);
      w.Speech.speakWord("This is the voice you selected.");
    };

    /* bấm vào 1 từ bất kỳ trong đoạn văn -> mở bảng tra từ (kiểu LingQ) */
    w.$("#passage").addEventListener("click", function (e) {
      var el = e.target.closest(".kw");
      if (!el) return;
      var sel = window.getSelection();
      if (sel && !sel.isCollapsed) return;   /* đang bôi cụm thì để mouseup lo */
      /* vừa bôi xong -> đừng ghi đè cụm bằng từ đơn dưới con trỏ */
      if (Date.now() - (w.Reader._justSelected || 0) < 400) return;
      var term = el.dataset.term || el.dataset.w;
      var sent = el.closest(".sent");
      w.Speech.speakWord(term);
      w.Reader.open(term, sent ? sent.textContent.replace(/\s+/g, " ").trim() : "");
    });

    /* Bảng từ vựng và Glossary: bấm BẤT KỲ CHỖ NÀO trong dòng là mở bảng tra
       (trước đây phải trúng đúng chữ đậm mới ăn, rất khó bấm). */
    w.$("#vocab-tbody").addEventListener("click", function (e) {
      if (e.target.closest(".spk")) return;
      var tr = e.target.closest("tr");
      if (!tr) return;
      var b = tr.querySelector("td:first-child b");
      if (b) w.Reader.open(b.textContent.trim(), "");
    });
    w.$("#passage-glossary").addEventListener("click", function (e) {
      var copyBtn = e.target.closest("#glossary-copy");
      if (copyBtn) {
        var text = w.$$("#passage-glossary .g-row").map(function (r) {
          return r.textContent.replace(/\s+/g, " ").trim();
        }).join("\n");
        copyText(copyBtn, text);
        return;
      }
      var row = e.target.closest(".g-row");
      if (!row) return;
      var b = row.querySelector("b");
      if (b) w.Reader.open(b.textContent.trim(), "");
    });
    /* .g-row là <div role="button" tabindex="0"> (xem renderPassage ở
       trên) — cần tự bắt Enter/Space vì không phải <button> thật. */
    w.$("#passage-glossary").addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.target.closest("#glossary-copy")) return;
      var row = e.target.closest(".g-row");
      if (!row) return;
      e.preventDefault();
      var b = row.querySelector("b");
      if (b) w.Reader.open(b.textContent.trim(), "");
    });

    /* nút loa trong bảng từ vựng */
    w.$("#vocab-tbody").addEventListener("click", function (e) {
      var btn = e.target.closest(".spk");
      if (btn) w.Speech.speakWord(btn.dataset.say);
    });

    /* đọc lần lượt TẤT CẢ từ trong bài, dòng nào đang đọc thì sáng lên */
    w.$("#btn-read-all").onclick = function () {
      var ws = words();
      if (!ws.length) return;
      var btn = this;
      btn.textContent = "🔊 Đang đọc…";
      startStickyPlayer(btn.closest(".audio-toolbar"), "📘 Danh sách từ vựng");
      w.Speech.speakList(
        ws.map(function (x) { return { text: x.term }; }),
        function (i) {
          /* Chỉ tô sáng dòng đang đọc — KHÔNG tự cuộn màn hình theo nữa
             (đã thử nhiều cách, càng sửa càng rối, user báo dùng bản đầu
             tiên [chỉ có nút Mở rộng, không tự cuộn] là thấy ổn rồi, nên
             bỏ hẳn phần tự cuộn ở đây, giữ nguyên cho bài đọc). */
          w.$$("#vocab-tbody tr").forEach(function (tr, k) {
            tr.classList.toggle("reading", k === i);
          });
        },
        function () { btn.textContent = "🔊 Đọc tất cả từ"; }
      );
    };
    /* Đọc từng từ KÈM định nghĩa tiếng Anh (yêu cầu TJ, khác "🔊 Đọc tất cả
       từ" ở trên chỉ đọc mỗi term) — TOÀN BỘ vẫn đọc bằng giọng Anh
       (en-US), KHÔNG đọc nghĩa tiếng Việt nữa (giọng Việt máy TJ đọc "kỳ
       quá" — bỏ hẳn, xem lịch sử sửa). Thay vào đó chêm 1 câu ngắn
       "it means" giữa term và định nghĩa, để nghe biết đang chuyển sang
       phần giải nghĩa mà không cần đọc tiếng Việt. Mỗi từ tách thành tối
       đa 2 câu liên tiếp (term -> "it means" + def_en, nếu Block đó đã có
       def_en), gộp lại 1 nhóm để dòng vẫn chỉ sáng 1 lần (groupIndex, xem
       Speech.speakList). Bỏ qua nếu Block chưa có def_en. */
    w.$("#btn-read-all-full").onclick = function () {
      var ws = words();
      if (!ws.length) return;
      var btn = this;
      btn.textContent = "🔊 Đang đọc…";
      startStickyPlayer(btn.closest(".audio-toolbar"), "📘 Danh sách từ vựng");
      var items = [];
      ws.forEach(function (x, idx) {
        items.push({ text: x.term, lang: "en-US", groupIndex: idx });
        if (x.def_en) items.push({ text: "it means " + x.def_en, lang: "en-US", groupIndex: idx });
      });
      w.Speech.speakList(
        items,
        function (i) {
          w.$$("#vocab-tbody tr").forEach(function (tr, k) {
            tr.classList.toggle("reading", k === i);
          });
        },
        function () { btn.textContent = "🔊 Đọc + định nghĩa"; }
      );
    };
    w.$("#btn-stop-all").onclick = function () {
      w.Speech.stop();
      w.$$("#vocab-tbody tr").forEach(function (tr) { tr.classList.remove("reading"); });
      w.$("#btn-read-all").textContent = "🔊 Đọc tất cả từ";
      w.$("#btn-read-all-full").textContent = "🔊 Đọc + định nghĩa";
      hideStickyPlayer();
    };

    /* ⭐ Bookmark — 1 listener chung cho MỌI nút [data-bm] (bảng từ vựng,
       bài Nghĩa, màn Ôn riêng) vì các nút này được vẽ lại liên tục.
       stopPropagation: bảng từ vựng có listener bấm dòng mở Reader. */
    document.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("[data-bm]");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      D.toggleBookmark(btn.dataset.bm);
    }, true);
  };

  w.Detail = D;
})(window);
