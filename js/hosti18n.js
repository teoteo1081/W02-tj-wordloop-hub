/* 🌐 Dịch khu HOST của game (TJ 2026-12-07: "qua English mà còn tiếng Việt").
   Nguyên nhân: ô Language chỉ đổi phần tử có data-t (applyUI trong game.js); khung cài đặt host, ô chọn Block,
   quản lý người chơi… viết cứng tiếng Việt vì trước giờ host chỉ là TJ. Giờ có chủ phòng riêng (vd KimQuat, English)
   nên lớp này dịch CHỮ HIỂN THỊ (text node, title, placeholder, optgroup label) trong các vùng host, cả chữ JS dựng ra
   (MutationObserver). Không đụng value / data-* / logic. Đổi lại Tiếng Việt thì trả nguyên văn gốc.
   es / zh: dùng bản English (chưa dịch riêng) — vẫn hơn lẫn tiếng Việt.
   Thêm chữ mới vào khu host: thêm 1 dòng vào EX (khớp NGUYÊN câu) hoặc FR (mảnh câu, chỉ trong vùng FR_ZONES). */
(function (w) {
  "use strict";
  var EX = {
    "Bảng": "Board", "Ván thử": "Practice", "💬 Nghĩa của tôi (chỉ máy này)": "💬 My meaning language (this device only)", "🎮 Từ vựng": "🎮 Vocabulary",
    "🛠 Quản lý phòng": "🛠 Manage rooms", "🛠 Quản lý sảnh": "🛠 Manage plazas", "👥 Quản lý người chơi": "👥 Manage players", "🔗 Copy link mời": "🔗 Copy invite link", "📘 Hướng dẫn": "📘 Guide", "🏠 Về sảnh": "🏠 Back to plaza", "🐞 Báo lỗi": "🐞 Report a problem", "✕ Đóng phòng": "✕ Close room", "📺 Tiếng chung": "📺 Shared language", "📺 Tiếng nghĩa mặc định": "📺 Default meaning language", "(màn hình chung + người chưa tự chọn tiếng; đổi cả chữ giao diện của họ)": "(shared screen + players who haven't picked one; also changes their interface text)", "👥 Cả phòng": "👥 Whole room", "(host chọn, áp cho mọi người)": "(set by the host, applies to everyone)", "👤 Riêng máy tôi": "👤 This device only", "(không ảnh hưởng người khác)": "(doesn't affect anyone else)", "🎯 Cả phòng đang học": "🎯 The room is learning", "🎯 Tiếng học chung": "🎯 Shared learning language", "💬 Tiếng nghĩa chung": "💬 Shared meaning language", "(cho 🔒 bên dưới + 📺 màn hình chung)": "(for 🔒 below + 📺 shared screen)", "Mọi tiếng": "All languages", "Tiếng Anh": "English only", "🔒 Ép cả phòng xem nghĩa bằng tiếng này": "🔒 Make the whole room see meanings in this language", "(chỉ khi cả phòng học tiếng Anh — học tiếng khác thì nghĩa luôn theo tiếng mẹ đẻ từng người)": "(only when the room learns English — for other languages meanings always follow each player's native language)", "(bỏ chọn: ở 🎧 Dictation mỗi người tự chọn tiếng mình học)": "(unticked: in 🎧 Dictation everyone picks their own language)", "🔒 Dạng câu này: cả phòng luôn học chung tiếng này (chỉ 🎧 Dictation mới cho mỗi người tự chọn)": "🔒 This question type: the whole room always learns this language (only 🎧 Dictation lets each player choose)", "Tick = MỌI chỗ hiện nghĩa (câu Nghĩa, gợi ý Gõ từ, Dictation, lời giải TOEIC) dùng tiếng nghĩa chung cho cả phòng, đè tiếng mẹ đẻ từng người. Bỏ tick = mỗi người xem nghĩa bằng tiếng mẹ đẻ của mình.": "Ticked = EVERY place meanings appear (Meaning questions, Type-the-word hints, Dictation, TOEIC explanations) uses the shared meaning language for the whole room, overriding each player's native language. Unticked = everyone sees meanings in their own native language.", "🔒 Câu 🔤 Nghĩa: cả phòng dùng tiếng mặc định": "🔒 🔤 Meaning questions: whole room uses the default language", "(chỉ khi học tiếng Anh; Gõ từ, Điền chỗ trống, Dictation không bị ảnh hưởng)": "(English only; Type-the-word, Fill-the-gap and Dictation are not affected)", "Tick = câu 🔤 Nghĩa → chọn từ và 🔤 Từ → chọn nghĩa (cả trong 🔀 Trộn) hiện nghĩa bằng tiếng mặc định cho MỌI người, đè lựa chọn riêng. Gõ từ, Điền chỗ trống, Dictation, lời giải TOEIC vẫn theo tiếng riêng từng người. Chỉ có khi cả phòng học tiếng Anh.": "Ticked = 🔤 Meaning→word and 🔤 Word→meaning questions (also inside 🔀 Mix) show meanings in the default language for EVERYONE, overriding their own choice. Type-the-word, Fill-the-gap, Dictation and TOEIC explanations still follow each player's language. Only when the room learns English.", "(màn hình chung · người chưa chọn)": "(shared screen · players who haven't chosen)", "🔒 Ép cả phòng xem nghĩa bằng Tiếng chung": "🔒 Force the whole room to see meanings in the shared language", "☑ Chọn hết": "☑ Select all", "✖ Bỏ chọn hết": "✖ Clear all", "📦 Bài học": "📦 Lessons", "⚙ Cài đặt": "⚙ Settings", "Nhập tin nhắn…": "Type a message…", "(cả phòng)": "(whole room)", "(host chọn cho cả phòng)": "(chosen by the host for the whole room)",
    "🎮 Game từ vựng": "🎮 Vocabulary game", "▶ Bắt đầu": "▶ Start", "📚 Chủ đề ván này": "📚 Topic for this game", "📚 Chọn chủ đề…": "📚 Choose topic…",
    "Chưa chọn chủ đề — bấm Notebook hoặc Pages để chọn bài.": "No topic yet — tap Notebook or Pages to choose a lesson.",
    "Cấp độ từ:": "Word level:", "Chưa gắn": "Untagged",
    "⏱ Nhịp chơi": "⏱ Pace", "Kiểu chơi": "Play style", "Cùng 1 câu": "Same question", "Tự do": "Free", "⚡ Đua": "⚡ Race", "🐢 Thong thả": "🐢 Relaxed",
    "Cùng 1 câu (kiểu Kahoot) — còn giờ được đổi đáp án": "Same question (Kahoot style) — answers can change while time remains",
    "Tự do — mỗi người tự làm": "Free — everyone at their own pace",
    "⚡ Đua tốc độ — nhiều câu đúng nhất trong X phút (chọn là chốt)": "⚡ Speed race — most correct in X minutes (first pick is final)",
    "🐢 Thong thả — không tính giờ, mỗi người tự làm, làm hết từ là xong": "🐢 Relaxed — no timer, own pace, done when all words are answered",
    "Cả phòng làm cùng 1 câu một lúc, hết giờ câu thì cùng xem đáp án": "Everyone answers the same question; when time is up, the answer is shown to all",
    "Mỗi người tự làm theo tốc độ của mình": "Everyone plays at their own pace",
    "Ai đúng nhiều nhất trong thời gian ván thì thắng · chọn là chốt, không sửa": "Most correct answers within the time wins · first pick is final",
    "Không tính giờ · mỗi người tự làm, làm hết từ là xong · làm sai thì chờ bấm Tiếp": "No timer · own pace, done when all words are answered · after a mistake, press Next",
    "Dạng câu hỏi": "Question type",
    "🔤 Nghĩa (tiếng mẹ đẻ) → chọn từ tiếng Anh": "🔤 Meaning (native language) → pick the English word",
    "🔤 Từ tiếng Anh → chọn nghĩa (tiếng mẹ đẻ)": "🔤 English word → pick the meaning (native language)",
    "🔤 Nghĩa → chọn từ tiếng Anh": "🔤 Meaning → pick the English word", "🔤 Từ tiếng Anh → chọn nghĩa": "🔤 English word → pick the meaning",
    "📝 Điền chỗ trống (1 câu)": "📝 Fill in the blank (1 sentence)", "⌨️ Gõ từ tiếng Anh (Active Recall)": "⌨️ Type the English word (Active Recall)",
    "⌨️ Gõ từ (Active Recall)": "⌨️ Type the word (Active Recall)", "🔀 Trộn 4 dạng trên": "🔀 Mix the 4 types above",
    "📄 Phiếu đầy đủ theo Block": "📄 Full worksheet per Block", "✍️ Đặt câu (AI chấm)": "✍️ Write a sentence (AI-graded)",
    "🎧 DICTATION — nghe rồi gõ lại": "🎧 DICTATION — listen and type",
    "🎧 1 · Nghe từ, gợi ý định nghĩa (tiếng Anh)": "🎧 1 · Hear the word, English definition as hint",
    "🎧 2 · Nghe từ, gợi ý nghĩa (mọi tiếng)": "🎧 2 · Hear the word, meaning as hint (any language)",
    "🎧 3 · Chỉ nghe (mọi tiếng)": "🎧 3 · Listen only (any language)",
    "🎧 4 · Nghe nghĩa → gõ từ (mọi tiếng)": "🎧 4 · Hear the meaning → type the word (any language)",
    "🎧 5 · Nghe định nghĩa → gõ từ (tiếng Anh)": "🎧 5 · Hear the definition → type the word (English)",
    "🎧 Nghe chép định nghĩa (tiếng Anh)": "🎧 Dictate the definition (English)",
    "🎧 Nghe chép câu (tiếng Anh · cần tai nghe)": "🎧 Dictate the sentence (English · headphones needed)",
    "🔀 Ghép các mảnh thành câu (chunk)": "🔀 Build the sentence from chunks", "🧩 Điền chunk còn thiếu": "🧩 Fill in the missing chunk",
    "🎧 Nghe câu → chọn nghĩa": "🎧 Hear a sentence → pick the meaning", "🎭 Chọn câu đúng mức lịch sự": "🎭 Pick the right politeness level",
    "🕵️ Trộn 4 dạng chunk": "🕵️ Mix the 4 chunk types",
    "Nguồn câu điền chỗ trống": "Fill-in-the-blank source", "📚 Thư viện câu (ngắn, AI đã kiểm)": "📚 Sentence library (short, AI-checked)",
    "📖 Câu trong bài đọc (mọi bài)": "📖 Sentences from readings (all)", "🔀 Cả hai": "🔀 Both",
    "Giây mỗi câu": "Seconds per question", "⏱ Giây mỗi câu — riêng từng loại (🔀 Trộn):": "⏱ Seconds per question — per type (🔀 Mix):",
    "🔤 Nghĩa": "🔤 Meaning", "🔤 Từ→Nghĩa": "🔤 Word→Meaning", "📝 Điền chỗ trống": "📝 Fill in the blank", "⌨️ Gõ từ": "⌨️ Type the word",
    "👀 Xem lại đáp án": "👀 Review answer", "MỚI": "NEW", "Ngay": "Instant", "Chờ bấm": "Wait for click", "khoảng 1 giây": "about 1 second",
    "giây để xem mình sai ở đâu rồi mới sang câu kế · \"Chờ bấm\" = chỉ sang khi bấm Câu tiếp ▶ (hết giờ ván thì tự kết thúc)": "seconds to see what went wrong before the next question · \"Wait for click\" = moves on only when Next ▶ is pressed (the game still ends when time runs out)",
    "Tổng thời gian (phút)": "Total time (minutes)", "⏱ Tự tính = số câu hỏi × giây mỗi câu": "⏱ Auto = questions × seconds per question",
    "🏆 Tính điểm": "🏆 Scoring", "Cách tính điểm": "Scoring method", "Theo câu (+100)": "Per question (+100)", "Theo tốc độ": "By speed",
    "Theo câu — đúng +100": "Per question — correct +100", "Theo tốc độ — đúng 100 → 50 (chậm bị trừ)": "By speed — correct 100 → 50 (slower scores less)",
    "đúng +100": "correct +100", "đúng 100 → 50 (chậm bị trừ)": "correct 100 → 50 (slower scores less)",
    "Hình thức thi đấu": "Format", "Chơi lẻ": "Solo", "2 đội": "2 teams", "3 đội": "3 teams", "4 đội": "4 teams", "Host cũng chơi": "Host plays too",
    "🌐 Ngôn ngữ cả phòng": "🌐 Room language", "🎯 Ngôn ngữ đang học": "🎯 Language being learned",
    "🇺🇸 English (mặc định)": "🇺🇸 English (default)", "🇨🇳 中文 — tiếng Trung": "🇨🇳 中文 — Chinese", "🇪🇸 Español — tiếng Tây Ban Nha": "🇪🇸 Español — Spanish",
    "🇺🇸 English (định nghĩa)": "🇺🇸 English (definitions)", "Tiếng chung": "Shared language",
    "🔒 Ép cả phòng học tiếng này": "🔒 Make the whole room learn this language",
    "(bỏ chọn: ở 🎧 Dictation mọi tiếng, mỗi người tự chọn tiếng mình học)": "(unticked: in 🎧 any-language Dictation, everyone picks their own language)",
    "Nâng cao": "Advanced", "(âm thanh mặc định của phòng)": "(room default sound)", "🔊 Tự đọc từ tiếng Anh": "🔊 Read English words aloud",
    "🔀 Chia đều tự động": "🔀 Auto-balance teams", "hoặc bấm vào tên từng người để đổi đội": "or click a player's name to switch team",
    "Chưa chọn chủ đề.": "No topic selected.", "Đang tải từ vựng…": "Loading vocabulary…", "✍️ Đang soạn câu điền chỗ trống ngắn…": "✍️ Preparing short fill-in sentences…",
    "→ chọn chủ đề trước": "→ choose a topic first", "Chưa có từ": "No words yet", "Đang tải từ…": "Loading words…",
    "chọn hết": "select all", "bỏ hết": "clear", "✓ Đã chọn": "✓ Selected", "🖤 Mở bảng": "🖤 Open board", "🎮 Chơi game →": "🎮 Play game →",
    "📦 Chọn Batch / Block": "📦 Choose Batch / Block",
    "(🎮 Chơi game → = game Từ vựng · 🎧 Dictation → = nghe rồi gõ lại — vào chơi ngay, mỗi loại dùng cài đặt đã nhớ của nó)": "(🎮 Play game → = vocabulary game · 🎧 Dictation → = listen and type — starts right away, each uses its own saved settings)",
    "🔊 Có tiếng": "🔊 Sound on", "🔇 Đã tắt tiếng": "🔇 Muted", "Đóng": "Close",
    /* 👥 Quản lý người chơi */
    "← Về phòng chờ": "← Back to lobby", "🔄 Tải lại": "🔄 Reload",
    "Gộp = chuyển hết lịch sử ván + câu trả lời sang tài khoản kia rồi xoá tài khoản này (ván nào cả hai cùng chơi thì giữ kết quả của tài khoản được gộp vào). Không hoàn tác được.": "Merge = move all game history + answers to the other account, then delete this one (for games both played, the target account's result is kept). Cannot be undone.",
    "🔒 = người này còn chơi ở phòng khác (hoặc là bạn / có hồ sơ WordLoop) nên chỉ copy link được, không đổi tên / gộp / xoá.": "🔒 = this player also plays in other rooms (or is you / has a WordLoop profile), so only the link can be copied — no rename / merge / delete.",
    "Người chơi": "Player", "Hồ sơ WordLoop": "WordLoop profile", "Ván": "Games", "Tạo lúc": "Created",
    "🔗 Copy link": "🔗 Copy link", "✏️ Đổi tên": "✏️ Rename", "🔀 Gộp vào…": "🔀 Merge into…", "Đang tải…": "Loading…",
    /* title (rê chuột) */
    "Đổi thoải mái — mã phòng/link giữ nguyên": "Change freely — room code / link stay the same",
    "Không chọn cấp nào = lấy tất cả các từ": "No level selected = all words",
    "Tiếng dùng cho 📺 màn hình chung và cho người chưa tự chọn ngôn ngữ": "Language for the 📺 shared screen and for players who have not picked one",
    "Tick = cả phòng dùng tiếng này cho câu dạng 🔤 Nghĩa (đè lên lựa chọn riêng của từng người). Không tick = mỗi người dùng tiếng mình chọn; tiếng này chỉ dành cho 📺 màn hình chung và người chưa chọn.": "Ticked = the whole room uses this language for 🔤 Meaning questions (overrides each player's choice). Unticked = everyone uses their own; this one is only for the 📺 shared screen and players who have not chosen.",
    "Mặc định của phòng — mỗi người tự bấm 🔊 Có tiếng / 🔇 Đã tắt tiếng lúc chơi; chơi kèm HelloTalk thì tự tắt": "Room default — each player can switch 🔊 Sound on / 🔇 Muted while playing; turn it off when using HelloTalk",
    "Bấm để tắt tiếng trên máy này (chơi kèm HelloTalk)": "Click to mute on this device (when using HelloTalk)", "Bấm để bật lại tiếng": "Click to unmute",
    "Nghe rồi gõ lại — mỗi người chọn tiếng mình học": "Listen and type — everyone picks the language they learn",
    "Barron 600 TOEIC: từ vựng hoặc Words in Context": "Barron 600 TOEIC: vocabulary or Words in Context",
    "TOEIC Speaking: đề + đồng hồ, nói trên HelloTalk": "TOEIC Speaking: prompts + timer, speak on HelloTalk",
    "TOEIC Writing: luyện viết, AI chấm điểm ước tính": "TOEIC Writing: writing practice, AI-estimated score",
    "IELTS Speaking: 50 chủ đề + đồng hồ, nói trên HelloTalk": "IELTS Speaking: 50 topics + timer, speak on HelloTalk",
    "IELTS Writing: 13 đề (Task 1 + Task 2), AI chấm band ước tính": "IELTS Writing: 13 prompts (Task 1 + Task 2), AI-estimated band",
    "Ghim thanh trên (luôn hiện)": "Pin the top bar (always visible)",
    "Vào Bảng (bài đọc, vẽ, chia sẻ màn hình) — ở ngoài này vẫn chat / nói chuyện được": "Open the Board (reading, drawing, screen sharing) — chat / voice still work out here",
    "Bấm để chơi thử: câu đúng/sai không ghi vào tiến trình học của TJ": "Practice round: answers are not saved to TJ's learning progress",
    "Link riêng: mở là vào game đúng tài khoản này, không cần gõ tên": "Personal link: opens the game as this account, no name needed",
    "Còn chơi ở phòng khác / là bạn / có hồ sơ WordLoop": "Also plays in other rooms / is you / has a WordLoop profile",
    "Đang phát chung với YouTube/app khác (gạt im lặng thì game câm). Bấm để luôn phát kể cả khi gạt im lặng.": "Mixing with YouTube / other apps (the silent switch mutes the game). Click to always play, even when the silent switch is on."
  };
  /* mảnh câu do JS ghép (chỉ áp trong FR_ZONES — không đụng tên Notebook/Block/người chơi). Dài trước, ngắn sau. */
  var FR = [
    [/💾 nhớ riêng cho game Từ vựng/g, "💾 saved for the vocabulary game"], [/💾 nhớ riêng cho /g, "💾 saved for "],
    [/ từ khác nhau · có nghĩa: /g, " distinct words · with meaning: "], [/ câu điền chỗ trống \(📚 thư viện /g, " fill-in sentences (📚 library "],
    [/ · 📖 bài đọc /g, " · 📖 readings "], [/ phiếu Block · 🎧 /g, " Block worksheets · 🎧 "], [/ câu dictation · 🎧 chép từ /g, " dictation sentences · 🎧 word dictation "],
    [/ · chép định nghĩa /g, " · definition dictation "], [/ câu \(4 ngôn ngữ\) · 🔀 ghép mảnh /g, " sentences (4 languages) · 🔀 chunk building "],
    [/ · 🎧 nghe /g, " · 🎧 listening "], [/ · 🎭 lịch sự /g, " · 🎭 politeness "],
    [/ chỗ trống/g, " blanks"], [/ xem đáp án\)/g, " to see the answer)"], [/chờ bấm/g, "wait for click"], [/ giây/g, " s"], [/ câu\b/g, " questions"], [/ từ\b/g, " words"],
    [/Âm lượng/g, "Volume"],
    [/ người đã vào phòng /g, " players who joined room "], [/ người · cập nhật /g, " players · updated "], [/ · cập nhật /g, " · updated "],
    [/^Chưa có ai vào chơi phòng (\S+)\. Gửi 🔗 Copy link mời cho người chơi nhé\.$/, "Nobody has played in room $1 yet. Send players the 🔗 invite link."]
  ];
  var FR_ZONES = ".js-volval,#l-pool,#l-autohint,#l-savednote,.g-segdesc,#us-time,#us-body>.g-sub";
  var ROOTS = "#s-lobby,#s-users,#s-guide,.g-top,#g-top,header,#cb-bar";
  var SKIP = "#gd-body,.g-chip-path,.g-bw,.g-bhead b,.g-bpbatch,#l-code,.g-mename,.g-pname,.g-player,.g-utable td:first-child,.g-utable td:nth-child(2),textarea,input";
  var lang = "vi", busy = false;
  function tr(s, inZone) {
    var t = s.trim(); if (!t) return null;
    if (EX[t] != null) return s.replace(t, EX[t]);
    if (!inZone) return null;
    var o = s; FR.forEach(function (f) { o = o.replace(f[0], f[1]); });
    return o !== s ? o : null;
  }
  function doNode(n, zone) {
    if (n.__en != null && n.data === n.__en) { if (lang === "vi") n.data = n.__vi; return; }   /* đang là bản mình dịch */
    if (n.__vi != null && n.data === n.__vi && lang === "vi") return;
    n.__vi = n.data; n.__en = null;
    if (lang === "vi") return;
    var o = tr(n.data, zone); if (o != null) { n.__en = o; n.data = o; }
  }
  function doAttr(el, a) {
    var k = "__a_" + a, v = el.getAttribute(a); if (v == null) return;
    var st = el[k] || (el[k] = {});
    if (st.en != null && v === st.en) { if (lang === "vi") el.setAttribute(a, st.vi); return; }
    st.vi = v; st.en = null; if (lang === "vi") return;
    var t = v.trim(), o = EX[t] != null ? EX[t] : /^Âm lượng/.test(t) ? t.replace(/^Âm lượng( đọc từ)?/, "Volume") : null; if (o != null) { st.en = o; el.setAttribute(a, o); }
  }
  function run() {
    if (busy) return; busy = true;
    try {
      Array.prototype.forEach.call(document.querySelectorAll(ROOTS), function (r) {
        var wk = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), n;
        while ((n = wk.nextNode())) { var p = n.parentElement; if (!p || p.closest(SKIP) || p.closest("script,style")) continue; doNode(n, !!p.closest(FR_ZONES)); }
        Array.prototype.forEach.call(r.querySelectorAll("[title],[placeholder],optgroup[label],[aria-label]"), function (el) { ["title", "placeholder", "label", "aria-label"].forEach(function (a) { if (el.hasAttribute(a)) doAttr(el, a); }); });
      });
    } finally { busy = false; }
  }
  var sched = 0;
  function later() { if (sched) return; sched = requestAnimationFrame(function () { sched = 0; run(); }); }
  var mo = new MutationObserver(function () { if (!busy) later(); });
  function start() { mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["title", "placeholder", "label"] }); }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  w.HostI18n = { set: function (l) { var nl = l === "vi" ? "vi" : "en"; if (nl !== lang) { lang = nl; } later(); } };
})(window);
