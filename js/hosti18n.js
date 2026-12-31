/* 🌐 Dịch khu HOST của game (TJ 2026-12-07: "qua English mà còn tiếng Việt").
   Nguyên nhân: ô Language chỉ đổi phần tử có data-t (applyUI trong game.js); khung cài đặt host, ô chọn Block,
   quản lý người chơi… viết cứng tiếng Việt vì trước giờ host chỉ là TJ. Giờ có chủ phòng riêng (vd KimQuat, English)
   nên lớp này dịch CHỮ HIỂN THỊ (text node, title, placeholder, optgroup label) trong các vùng host, cả chữ JS dựng ra
   (MutationObserver). Không đụng value / data-* / logic. Đổi lại Tiếng Việt thì trả nguyên văn gốc.
   es / zh: dùng XL trước (WL-QA-10, 2026-12-23), chữ nào chưa có trong XL thì dùng bản English.
   Thêm chữ mới vào khu host: thêm 1 dòng vào EX (khớp NGUYÊN câu) hoặc FR (mảnh câu, chỉ trong vùng FR_ZONES). */
(function (w) {
  "use strict";
  var EX = {
    "⏹ Kết thúc": "⏹ End game", "■ Kết thúc": "■ End", "⏭ Sang câu kế (kiểm nhanh)": "⏭ Next question (quick check)", "⏭ Sang câu kế": "⏭ Next question", "🔁 Ván mới (cả phòng về phòng chờ)": "🔁 New game (everyone back to lobby)",
    "Không có Block nào đến hạn 🎉": "No Block due 🎉", "Không có": "None", "Chọn hết": "Select all",
    "📚 Chủ đề": "📚 Topics", "Ghim / bỏ ghim cột": "Pin / unpin column", "Thu nhỏ cột (bấm 📚 ở mép trái để mở lại)": "Collapse column (press 📚 at the left edge to reopen)", "Chọn tất cả": "Select all", "Bỏ tất cả": "Clear all", "Mở rộng hết": "Expand all", "Thu gọn hết": "Collapse all", "Tải lại cây từ WordLoop": "Reload the tree from WordLoop", "⚙ Quản trị": "⚙ Host controls", "Quản trị": "Host controls", "⚙ Quản trị (hoặc hất chuột qua mép phải)": "⚙ Host controls (or move the mouse past the right edge)", "Ván": "Game", "Phòng": "Room", "Hiển thị": "Display", "📺 Màn hình chung": "📺 Shared screen",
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
    "Người chơi": "Player", "Hồ sơ WordLoop": "WordLoop profile", "Tạo lúc": "Created",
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
    "IELTS Speaking: 70 chủ đề + đồng hồ, nói trên HelloTalk": "IELTS Speaking: 70 topics + timer, speak on HelloTalk",
    "IELTS Reading: cả phòng cùng làm, nộp bài mới chấm": "IELTS Reading: the whole room works together, marked on submit", "IELTS Listening: cả phòng cùng làm, máy đọc kịch bản nghe": "IELTS Listening: the whole room works together, voices read the script",
    "IELTS Writing: 23 đề (Task 1 + Task 2), AI chấm band ước tính": "IELTS Writing: 23 prompts (Task 1 + Task 2), AI-estimated band",
    "Ghim thanh trên (luôn hiện)": "Pin the top bar (always visible)",
    "Vào Bảng (bài đọc, vẽ, chia sẻ màn hình) — ở ngoài này vẫn chat / nói chuyện được": "Open the Board (reading, drawing, screen sharing) — chat / voice still work out here",
    "Bấm để chơi thử: câu đúng/sai không ghi vào tiến trình học của TJ": "Practice round: answers are not saved to TJ's learning progress",
    "Link riêng: mở là vào game đúng tài khoản này, không cần gõ tên": "Personal link: opens the game as this account, no name needed",
    "Còn chơi ở phòng khác / là bạn / có hồ sơ WordLoop": "Also plays in other rooms / is you / has a WordLoop profile",
    "Đang phát chung với YouTube/app khác (gạt im lặng thì game câm). Bấm để luôn phát kể cả khi gạt im lặng.": "Mixing with YouTube / other apps (the silent switch mutes the game). Click to always play, even when the silent switch is on."
  };
  /* chữ khu host / phòng chờ bằng [Español, 中文] */
  var XL = {
    "⏹ Kết thúc": ["⏹ Terminar partida","⏹ 结束本局"], "■ Kết thúc": ["■ Terminar","■ 结束"], "⏭ Sang câu kế (kiểm nhanh)": ["⏭ Siguiente pregunta (revisión rápida)","⏭ 下一题（快速检查）"], "⏭ Sang câu kế": ["⏭ Siguiente pregunta","⏭ 下一题"], "🔁 Ván mới (cả phòng về phòng chờ)": ["🔁 Nueva partida (todos a la sala de espera)","🔁 新一局（全房间回到等候室）"],
    "Không có Block nào đến hạn 🎉": ["Ningún Block pendiente 🎉","没有到期的 Block 🎉"], "Không có": ["Ninguno","无"], "Chọn hết": ["Seleccionar todo","全选"],
    "Bảng": ["Pizarra","白板"],
    "Ván thử": ["Prueba","试玩"],
    "🎮 Từ vựng": ["🎮 Vocabulario","🎮 词汇"],
    "📚 Chủ đề": ["📚 Temas","📚 主题"],
    "⚙ Quản trị": ["⚙ Controles","⚙ 管理"],
    "Quản trị": ["Controles","管理"],
    "Ván": ["Partida","对局"],
    "Phòng": ["Sala","房间"],
    "Hiển thị": ["Pantalla","显示"],
    "📺 Màn hình chung": ["📺 Pantalla compartida","📺 共享屏幕"],
    "Chọn tất cả": ["Seleccionar todo","全选"],
    "Bỏ tất cả": ["Quitar todo","全部取消"],
    "Mở rộng hết": ["Expandir todo","全部展开"],
    "Thu gọn hết": ["Contraer todo","全部收起"],
    "💬 Nghĩa của tôi (chỉ máy này)": ["💬 Mi idioma de significado (solo este dispositivo)","💬 我的释义语言（仅本设备）"],
    "🛠 Quản lý phòng": ["🛠 Gestionar salas","🛠 管理房间"],
    "🛠 Quản lý sảnh": ["🛠 Gestionar plazas","🛠 管理大厅"],
    "👥 Quản lý người chơi": ["👥 Gestionar jugadores","👥 管理玩家"],
    "🔗 Copy link mời": ["🔗 Copiar enlace","🔗 复制邀请链接"],
    "📘 Hướng dẫn": ["📘 Guía","📘 指南"],
    "🏠 Về sảnh": ["🏠 Volver a la plaza","🏠 返回大厅"],
    "🐞 Báo lỗi": ["🐞 Avisar de un problema","🐞 报告问题"],
    "✕ Đóng phòng": ["✕ Cerrar sala","✕ 关闭房间"],
    "📺 Tiếng chung": ["📺 Idioma común","📺 通用语言"],
    "📺 Tiếng nghĩa mặc định": ["📺 Idioma de significado por defecto","📺 默认释义语言"],
    "👥 Cả phòng": ["👥 Toda la sala","👥 全房间"],
    "(host chọn, áp cho mọi người)": ["(lo elige el anfitrión, vale para todos)","（主持人选择，适用于所有人）"],
    "👤 Riêng máy tôi": ["👤 Solo este dispositivo","👤 仅本设备"],
    "(không ảnh hưởng người khác)": ["(no afecta a los demás)","（不影响他人）"],
    "🎯 Cả phòng đang học": ["🎯 La sala aprende","🎯 全房间正在学"],
    "🎯 Tiếng học chung": ["🎯 Idioma que se aprende","🎯 共同学习语言"],
    "💬 Tiếng nghĩa chung": ["💬 Idioma común de significado","💬 通用释义语言"],
    "Mọi tiếng": ["Todos los idiomas","所有语言"],
    "Tiếng Anh": ["Solo inglés","仅英语"],
    "🔒 Ép cả phòng xem nghĩa bằng tiếng này": ["🔒 Toda la sala ve los significados en este idioma","🔒 全房间用此语言看释义"],
    "🔒 Ép cả phòng xem nghĩa bằng Tiếng chung": ["🔒 Toda la sala ve los significados en el idioma común","🔒 全房间用通用语言看释义"],
    "🔒 Ép cả phòng học tiếng này": ["🔒 Toda la sala aprende este idioma","🔒 全房间学习此语言"],
    "☑ Chọn hết": ["☑ Seleccionar todo","☑ 全选"],
    "✖ Bỏ chọn hết": ["✖ Quitar todo","✖ 全部取消"],
    "📦 Bài học": ["📦 Lecciones","📦 课程"],
    "⚙ Cài đặt": ["⚙ Ajustes","⚙ 设置"],
    "Nhập tin nhắn…": ["Escribe un mensaje…","输入消息…"],
    "(cả phòng)": ["(toda la sala)","（全房间）"],
    "(host chọn cho cả phòng)": ["(lo elige el anfitrión para toda la sala)","（主持人为全房间选择）"],
    "🎮 Game từ vựng": ["🎮 Juego de vocabulario","🎮 词汇游戏"],
    "▶ Bắt đầu": ["▶ Empezar","▶ 开始"],
    "📚 Chủ đề ván này": ["📚 Tema de esta partida","📚 本局主题"],
    "📚 Chọn chủ đề…": ["📚 Elegir tema…","📚 选择主题…"],
    "Chưa chọn chủ đề — bấm Notebook hoặc Pages để chọn bài.": ["Sin tema todavía: pulsa Notebook o Pages para elegir una lección.","尚未选择主题，请点 Notebook 或 Pages 选课。"],
    "Cấp độ từ:": ["Nivel:","单词级别："],
    "Chưa gắn": ["Sin nivel","未标级"],
    "⏱ Nhịp chơi": ["⏱ Ritmo","⏱ 节奏"],
    "Kiểu chơi": ["Modo de juego","玩法"],
    "Cùng 1 câu": ["Misma pregunta","同一题"],
    "Tự do": ["Libre","自由"],
    "⚡ Đua": ["⚡ Carrera","⚡ 竞速"],
    "🐢 Thong thả": ["🐢 Sin prisa","🐢 慢慢来"],
    "Cả phòng làm cùng 1 câu một lúc, hết giờ câu thì cùng xem đáp án": ["Todos responden la misma pregunta; al acabar el tiempo se ve la respuesta","全房间同时答同一题，时间到一起看答案"],
    "Mỗi người tự làm theo tốc độ của mình": ["Cada uno a su ritmo","每人按自己的速度作答"],
    "Ai đúng nhiều nhất trong thời gian ván thì thắng · chọn là chốt, không sửa": ["Gana quien acierte más en el tiempo · la primera respuesta es definitiva","规定时间内答对最多者胜 · 选定后不能修改"],
    "Không tính giờ · mỗi người tự làm, làm hết từ là xong · làm sai thì chờ bấm Tiếp": ["Sin tiempo · cada uno a su ritmo hasta acabar las palabras · tras un fallo, pulsa Siguiente","不计时 · 每人自己做，做完所有单词即结束 · 答错后点“下一题”"],
    "Dạng câu hỏi": ["Tipo de pregunta","题型"],
    "🔤 Nghĩa (tiếng mẹ đẻ) → chọn từ tiếng Anh": ["🔤 Significado (tu idioma) → elige la palabra en inglés","🔤 释义（母语）→ 选英文单词"],
    "🔤 Từ tiếng Anh → chọn nghĩa (tiếng mẹ đẻ)": ["🔤 Palabra en inglés → elige el significado (tu idioma)","🔤 英文单词 → 选释义（母语）"],
    "🔤 Nghĩa → chọn từ tiếng Anh": ["🔤 Significado → elige la palabra en inglés","🔤 释义 → 选英文单词"],
    "🔤 Từ tiếng Anh → chọn nghĩa": ["🔤 Palabra en inglés → elige el significado","🔤 英文单词 → 选释义"],
    "📝 Điền chỗ trống (1 câu)": ["📝 Completar el hueco (1 frase)","📝 填空（1 句）"],
    "⌨️ Gõ từ tiếng Anh (Active Recall)": ["⌨️ Escribe la palabra en inglés (Active Recall)","⌨️ 输入英文单词（主动回忆）"],
    "⌨️ Gõ từ (Active Recall)": ["⌨️ Escribe la palabra (Active Recall)","⌨️ 输入单词（主动回忆）"],
    "🔀 Trộn 4 dạng trên": ["🔀 Mezclar los 4 tipos","🔀 混合以上 4 种"],
    "📄 Phiếu đầy đủ theo Block": ["📄 Ficha completa por Block","📄 按 Block 的完整练习"],
    "✍️ Đặt câu (AI chấm)": ["✍️ Escribe una frase (corrige la IA)","✍️ 造句（AI 评分）"],
    "🎧 DICTATION — nghe rồi gõ lại": ["🎧 DICTADO: escucha y escribe","🎧 听写：听后输入"],
    "🎧 1 · Nghe từ, gợi ý định nghĩa (tiếng Anh)": ["🎧 1 · Oye la palabra, pista: definición en inglés","🎧 1 · 听单词，提示英文释义"],
    "🎧 2 · Nghe từ, gợi ý nghĩa (mọi tiếng)": ["🎧 2 · Oye la palabra, pista: significado","🎧 2 · 听单词，提示释义"],
    "🎧 3 · Chỉ nghe (mọi tiếng)": ["🎧 3 · Solo escuchar","🎧 3 · 只听"],
    "🎧 4 · Nghe nghĩa → gõ từ (mọi tiếng)": ["🎧 4 · Oye el significado → escribe la palabra","🎧 4 · 听释义 → 输入单词"],
    "🎧 5 · Nghe định nghĩa → gõ từ (tiếng Anh)": ["🎧 5 · Oye la definición → escribe la palabra","🎧 5 · 听定义 → 输入单词"],
    "🎧 Nghe chép định nghĩa (tiếng Anh)": ["🎧 Dictado de la definición (inglés)","🎧 听写定义（英语）"],
    "🎧 Nghe chép câu (tiếng Anh · cần tai nghe)": ["🎧 Dictado de la frase (inglés · usa auriculares)","🎧 听写句子（英语 · 需耳机）"],
    "🔀 Ghép các mảnh thành câu (chunk)": ["🔀 Une los trozos y forma la frase","🔀 把语块拼成句子"],
    "🧩 Điền chunk còn thiếu": ["🧩 Completa el trozo que falta","🧩 补全缺少的语块"],
    "🎧 Nghe câu → chọn nghĩa": ["🎧 Oye la frase → elige el significado","🎧 听句子 → 选释义"],
    "🎭 Chọn câu đúng mức lịch sự": ["🎭 Elige el nivel de cortesía adecuado","🎭 选择合适的礼貌程度"],
    "🕵️ Trộn 4 dạng chunk": ["🕵️ Mezclar los 4 tipos de trozos","🕵️ 混合 4 种语块题"],
    "Nguồn câu điền chỗ trống": ["Origen de las frases con hueco","填空句来源"],
    "📚 Thư viện câu (ngắn, AI đã kiểm)": ["📚 Biblioteca de frases (cortas, revisadas por IA)","📚 句库（短句，AI 已检查）"],
    "📖 Câu trong bài đọc (mọi bài)": ["📖 Frases de las lecturas","📖 阅读中的句子"],
    "🔀 Cả hai": ["🔀 Ambas","🔀 两者"],
    "Giây mỗi câu": ["Segundos por pregunta","每题秒数"],
    "🔤 Nghĩa": ["🔤 Significado","🔤 释义"],
    "🔤 Từ→Nghĩa": ["🔤 Palabra→Significado","🔤 单词→释义"],
    "📝 Điền chỗ trống": ["📝 Completar el hueco","📝 填空"],
    "⌨️ Gõ từ": ["⌨️ Escribir la palabra","⌨️ 输入单词"],
    "👀 Xem lại đáp án": ["👀 Ver la respuesta","👀 查看答案"],
    "MỚI": ["NUEVO","新"],
    "Ngay": ["Al instante","立即"],
    "Chờ bấm": ["Esperar al clic","等待点击"],
    "khoảng 1 giây": ["cerca de 1 segundo","约 1 秒"],
    "Tổng thời gian (phút)": ["Tiempo total (minutos)","总时间（分钟）"],
    "⏱ Tự tính = số câu hỏi × giây mỗi câu": ["⏱ Automático = preguntas × segundos por pregunta","⏱ 自动 = 题数 × 每题秒数"],
    "🏆 Tính điểm": ["🏆 Puntuación","🏆 计分"],
    "Cách tính điểm": ["Cómo se puntúa","计分方式"],
    "Theo câu (+100)": ["Por pregunta (+100)","按题 (+100)"],
    "Theo tốc độ": ["Por velocidad","按速度"],
    "Theo câu — đúng +100": ["Por pregunta: acierto +100","按题：答对 +100"],
    "Theo tốc độ — đúng 100 → 50 (chậm bị trừ)": ["Por velocidad: acierto 100 → 50 (más lento, menos puntos)","按速度：答对 100 → 50（越慢越少）"],
    "đúng +100": ["acierto +100","答对 +100"],
    "đúng 100 → 50 (chậm bị trừ)": ["acierto 100 → 50 (más lento, menos puntos)","答对 100 → 50（越慢越少）"],
    "Hình thức thi đấu": ["Formato","比赛形式"],
    "Chơi lẻ": ["Individual","个人"],
    "2 đội": ["2 equipos","2 队"],
    "3 đội": ["3 equipos","3 队"],
    "4 đội": ["4 equipos","4 队"],
    "Host cũng chơi": ["El anfitrión también juega","主持人也参加"],
    "🌐 Ngôn ngữ cả phòng": ["🌐 Idioma de la sala","🌐 房间语言"],
    "🎯 Ngôn ngữ đang học": ["🎯 Idioma que se aprende","🎯 正在学习的语言"],
    "Tiếng chung": ["Idioma común","通用语言"],
    "Nâng cao": ["Avanzado","高级"],
    "(âm thanh mặc định của phòng)": ["(sonido por defecto de la sala)","（房间默认声音）"],
    "🔊 Tự đọc từ tiếng Anh": ["🔊 Leer en voz alta las palabras en inglés","🔊 自动朗读英文单词"],
    "🔀 Chia đều tự động": ["🔀 Repartir equipos","🔀 自动平均分队"],
    "Chưa chọn chủ đề.": ["Sin tema elegido.","未选择主题。"],
    "Đang tải từ vựng…": ["Cargando vocabulario…","正在加载词汇…"],
    "→ chọn chủ đề trước": ["→ elige primero un tema","→ 请先选择主题"],
    "Chưa có từ": ["Aún no hay palabras","还没有单词"],
    "Đang tải từ…": ["Cargando palabras…","正在加载单词…"],
    "chọn hết": ["todo","全选"],
    "bỏ hết": ["quitar","清除"],
    "✓ Đã chọn": ["✓ Elegido","✓ 已选"],
    "🖤 Mở bảng": ["🖤 Abrir pizarra","🖤 打开白板"],
    "🎮 Chơi game →": ["🎮 Jugar →","🎮 开始游戏 →"],
    "📦 Chọn Batch / Block": ["📦 Elegir Batch / Block","📦 选择 Batch / Block"],
    "🔊 Có tiếng": ["🔊 Con sonido","🔊 有声"],
    "🔇 Đã tắt tiếng": ["🔇 Silenciado","🔇 已静音"],
    "Đóng": ["Cerrar","关闭"],
    "← Về phòng chờ": ["← Volver a la sala","← 返回等候室"],
    "🔄 Tải lại": ["🔄 Recargar","🔄 刷新"],
    "Người chơi": ["Jugadores","玩家"],
    "Đang tải…": ["Cargando…","加载中…"],
    "Bấm để bật lại tiếng": ["Pulsa para activar el sonido","点击恢复声音"]
  };
  /* mảnh câu do JS ghép (chỉ áp trong FR_ZONES — không đụng tên Notebook/Block/người chơi). Dài trước, ngắn sau. */
  var FR = [
    [/host cũng chơi/, "host plays too"], [/host chỉ xem/, "host only watches"],
    [/💾 nhớ riêng cho game Từ vựng/g, "💾 saved for the vocabulary game"], [/💾 nhớ riêng cho /g, "💾 saved for "],
    [/ từ khác nhau · có nghĩa: /g, " distinct words · with meaning: "], [/ câu điền chỗ trống \(📚 thư viện /g, " fill-in sentences (📚 library "],
    [/ · 📖 bài đọc /g, " · 📖 readings "], [/ phiếu Block · 🎧 /g, " Block worksheets · 🎧 "], [/ câu dictation · 🎧 chép từ /g, " dictation sentences · 🎧 word dictation "],
    [/ · chép định nghĩa /g, " · definition dictation "], [/ câu \(4 ngôn ngữ\) · 🔀 ghép mảnh /g, " sentences (4 languages) · 🔀 chunk building "],
    [/ · 🎧 nghe /g, " · 🎧 listening "], [/ · 🎭 lịch sự /g, " · 🎭 politeness "],
    [/ chỗ trống/g, " blanks"], [/ xem đáp án\)/g, " to see the answer)"], [/chờ bấm/g, "wait for click"], [/ phút/g, " min"], [/ giây/g, " s"], [/ câu(?=\s|$)/g, " questions"], [/ từ(?=\s|$)/g, " words"], [/Sắp đến hạn \(7 ngày\)/g, "Due soon (7 days)"], [/Đến hạn ôn/g, "Due for review"],
    [/Âm lượng/g, "Volume"],
    [/ người đã vào phòng /g, " players who joined room "], [/ người · cập nhật /g, " players · updated "], [/ · cập nhật /g, " · updated "],
    [/^Chưa có ai vào chơi phòng (\S+)\. Gửi 🔗 Copy link mời cho người chơi nhé\.$/, "Nobody has played in room $1 yet. Send players the 🔗 invite link."]
  ];
  var FR_ZONES = "#ga-room,.g-duehead,.js-volval,#l-pool,#l-autohint,#l-savednote,.g-segdesc,#us-time,#us-body>.g-sub";
  var ROOTS = "#h-due,.g-side-head,.g-side-tools,#g-admin,#s-lobby,#s-users,#s-guide,.g-top,#g-top,header,#cb-bar,.g-row:has(>#e-again)";
  var SKIP = "#ga-players,#ga-room b,#gd-body,.g-chip-path,.g-bw,.g-bhead b,.g-bpbatch,#l-code,.g-mename,.g-pname,.g-player,.g-utable td:first-child,.g-utable td:nth-child(2),textarea,input";
  /* ô "Dạng câu hỏi" (game.js ghép chữ theo tiếng đang học): [en, es, zh] */
  var TGT = { "tiếng Anh": ["English", "inglés", "英语"], "tiếng Trung": ["Chinese", "chino", "中文"], "tiếng Tây Ban Nha": ["Spanish", "español", "西班牙语"], "tiếng Việt": ["Vietnamese", "vietnamita", "越南语"] };
  var QT = {
    "📝 Điền chỗ trống (1 câu)": ["📝 Fill in the blank (1 sentence)", "📝 Completar el hueco (1 frase)", "📝 填空（1句）"],
    "⌨️ Gõ từ (Active Recall)": ["⌨️ Type the word (Active Recall)", "⌨️ Escribir la palabra (Active Recall)", "⌨️ 输入单词（主动回忆）"],
    "🔀 Trộn 4 dạng trên": ["🔀 Mix the 4 types above", "🔀 Mezclar los 4 tipos anteriores", "🔀 混合以上4种"],
    "🔀 Trộn 3 dạng trên": ["🔀 Mix the 3 types above", "🔀 Mezclar los 3 tipos anteriores", "🔀 混合以上3种"],
    "📄 Phiếu đầy đủ theo Block": ["📄 Full worksheet per Block", "📄 Hoja completa por Block", "📄 按 Block 的完整练习卷"],
    "✍️ Đặt câu (AI chấm)": ["✍️ Write a sentence (AI graded)", "✍️ Escribir una frase (corrige la IA)", "✍️ 造句（AI评分）"],
    "🎧 1 · Nghe từ, gợi ý định nghĩa (tiếng Anh)": ["🎧 1 · Hear the word, definition hint (English)", "🎧 1 · Oír la palabra, pista: definición (inglés)", "🎧 1 · 听单词，提示英文释义（英语）"],
    "🎧 2 · Nghe từ, gợi ý nghĩa (mọi tiếng)": ["🎧 2 · Hear the word, meaning hint (any language)", "🎧 2 · Oír la palabra, pista: significado (todos los idiomas)", "🎧 2 · 听单词，提示词义（所有语言）"],
    "🎧 3 · Chỉ nghe (mọi tiếng)": ["🎧 3 · Listening only (any language)", "🎧 3 · Solo escuchar (todos los idiomas)", "🎧 3 · 只听（所有语言）"],
    "🎧 4 · Nghe nghĩa → gõ từ (mọi tiếng)": ["🎧 4 · Hear the meaning → type the word (any language)", "🎧 4 · Oír el significado → escribir la palabra (todos los idiomas)", "🎧 4 · 听词义 → 输入单词（所有语言）"],
    "🎧 5 · Nghe định nghĩa → gõ từ (tiếng Anh)": ["🎧 5 · Hear the definition → type the word (English)", "🎧 5 · Oír la definición → escribir la palabra (inglés)", "🎧 5 · 听释义 → 输入单词（英语）"],
    "🎧 Nghe chép định nghĩa (tiếng Anh)": ["🎧 Definition dictation (English)", "🎧 Dictado de definiciones (inglés)", "🎧 释义听写（英语）"],
    "🎧 Nghe chép câu (tiếng Anh · cần tai nghe)": ["🎧 Sentence dictation (English · headphones needed)", "🎧 Dictado de frases (inglés · con auriculares)", "🎧 句子听写（英语 · 需要耳机）"],
    "🔀 Ghép các mảnh thành câu (chunk)": ["🔀 Put the chunks in order", "🔀 Ordenar los bloques en una frase", "🔀 将词块组成句子"],
    "🧩 Điền chunk còn thiếu": ["🧩 Fill in the missing chunk", "🧩 Completar el bloque que falta", "🧩 填入缺少的词块"],
    "🎧 Nghe câu → chọn nghĩa": ["🎧 Hear the sentence → pick the meaning", "🎧 Oír la frase → elegir el significado", "🎧 听句子 → 选词义"],
    "🎭 Chọn câu đúng mức lịch sự": ["🎭 Pick the sentence with the right politeness", "🎭 Elegir la frase con la cortesía adecuada", "🎭 选礼貌程度合适的句子"],
    "🕵️ Trộn 4 dạng chunk": ["🕵️ Mix the 4 chunk types", "🕵️ Mezclar los 4 tipos de bloques", "🕵️ 混合4种词块题型"]
  };
  function qt(s) {
    var i = lang === "es" ? 1 : lang === "zh" ? 2 : 0, suf = "", m;
    var t = s.replace(/ — chỉ khi học English$/, function () { suf = [" — only when learning English", " — solo al aprender inglés", " — 仅限学英语时"][i]; return ""; });
    if (QT[t]) return QT[t][i] + suf;
    var meaning = /^🔤 Nghĩa (?:\(tiếng mẹ đẻ\) )?→ chọn từ (.+)$/.exec(t), word = /^🔤 Từ (.+?) → chọn nghĩa(?: \(tiếng mẹ đẻ\))?$/.exec(t), L;
    if ((m = meaning) && (L = TGT[m[1]])) return ["🔤 Meaning (native language) → pick the " + L[0] + " word", "🔤 Significado (lengua materna) → elegir la palabra en " + L[1], "🔤 词义（母语）→ 选" + L[2] + "单词"][i] + suf;
    if ((m = word) && (L = TGT[m[1]])) return ["🔤 " + L[0] + " word → pick the meaning (native language)", "🔤 Palabra en " + L[1] + " → elegir el significado (lengua materna)", "🔤 " + L[2] + "单词 → 选词义（母语）"][i] + suf;
    return null;
  }
  /* thẻ chọn dạng Dictation (#l-dcards): [en, es, zh] */
  var DC = {
    "1 · Nghe từ, gợi ý định nghĩa": ["1 · Hear the word, definition hint", "1 · Oír la palabra, pista: definición", "1 · 听单词，提示释义"],
    "2 · Nghe từ, gợi ý nghĩa": ["2 · Hear the word, meaning hint", "2 · Oír la palabra, pista: significado", "2 · 听单词，提示词义"],
    "3 · Chỉ nghe": ["3 · Listening only", "3 · Solo escuchar", "3 · 只听"],
    "4 · Nghe nghĩa → gõ từ": ["4 · Hear the meaning → type the word", "4 · Oír el significado → escribir", "4 · 听词义 → 输入单词"],
    "5 · Nghe định nghĩa → gõ từ": ["5 · Hear the definition → type the word", "5 · Oír la definición → escribir", "5 · 听释义 → 输入单词"],
    "Câu · Nghe chép định nghĩa": ["Sentence · Definition dictation", "Frase · Dictado de definición", "句子 · 释义听写"],
    "Câu · Nghe chép câu": ["Sentence · Sentence dictation", "Frase · Dictado de frases", "句子 · 句子听写"],
    "Chính tả + đọc hiểu định nghĩa": ["Spelling + reading the definition", "Ortografía + comprender la definición", "拼写 + 理解释义"],
    "Luyện chính tả khi nghe": ["Spelling from listening", "Ortografía al escuchar", "听写拼写练习"],
    "Chính tả thuần, khó nhất": ["Pure spelling, the hardest", "Solo ortografía, el más difícil", "纯拼写，最难"],
    "Nhớ từ: tiếng mẹ đẻ → tiếng đang học": ["Recall: native language → language you learn", "Recordar: lengua materna → idioma que aprendes", "回忆：母语 → 所学语言"],
    "Nghe hiểu định nghĩa tiếng Anh": ["Understand an English definition by ear", "Comprender al oído una definición en inglés", "听懂英文释义"],
    "Gõ lại cả câu định nghĩa": ["Type the whole definition", "Escribir la definición completa", "输入完整释义"],
    "Gõ lại cả câu trong bài đọc (cần tai nghe)": ["Type a full sentence from the reading (headphones)", "Escribir una frase completa de la lectura (con auriculares)", "输入阅读中的整句（需耳机）"],
    "Mặc định": ["Default", "Por defecto", "默认"], "Mọi tiếng": ["Any language", "Todos los idiomas", "所有语言"], "Tiếng Anh": ["English", "Inglés", "英语"],
    "NGHE": ["HEAR", "OYE", "听"], "THẤY": ["SEE", "VE", "看"], "GÕ": ["TYPE", "ESCRIBE", "输入"], "không": ["none", "nada", "无"],
    "💡 Gợi ý chữ": ["💡 Letter hints", "💡 Pistas de letras", "💡 字母提示"], "Tắt": ["Off", "No", "关"], "Tối đa 50%": ["Up to 50%", "Hasta 50%", "最多 50%"], "Đến cả từ": ["Up to the whole word", "Hasta la palabra entera", "可至整词"],
    "🔒 Chỉ khi ngôn ngữ đang học là English": ["🔒 Only when the language being learned is English", "🔒 Solo al aprender inglés", "🔒 仅限学英语时"],
    "Chọn chủ đề có bài đọc để xem câu ví dụ": ["Choose a topic with a reading to see an example", "Elige un tema con lectura para ver un ejemplo", "选择带阅读的主题可查看例句"]
  };
  function dc(s) { var t = s.trim(), r = DC[t]; return r ? s.replace(t, function () { return r[lang === "es" ? 1 : lang === "zh" ? 2 : 0]; }) : null; }
  var lang = "vi", busy = false;
  function ex(t) { var x = lang === "es" || lang === "zh" ? XL[t] : null; return x ? x[lang === "es" ? 0 : 1] : EX[t]; }
  function tr(s, inZone) {
    var t = s.trim(); if (!t) return null;
    if (ex(t) != null) return s.replace(t, function () { return ex(t); });
    if (!inZone) return null;
    var o = s; FR.forEach(function (f) { o = o.replace(f[0], f[1]); });
    return o !== s ? o : null;
  }
  function doNode(n, zone) {
    if (n.__en != null && n.data === n.__en) { if (n.__lg === lang) return; n.data = n.__vi; n.__en = null; }   /* đang là bản mình dịch */
    if (n.__vi != null && n.data === n.__vi && lang === "vi") return;
    n.__vi = n.data; n.__en = null;
    if (lang === "vi") return;
    var pe = n.parentElement, o = pe && pe.tagName === "OPTION" && pe.closest("#l-qtype") ? qt(n.data) : pe && pe.closest("#l-dcards") ? dc(n.data) : null; if (o == null) o = tr(n.data, zone); if (o != null) { n.__en = o; n.__lg = lang; n.data = o; }
  }
  function doAttr(el, a) {
    var k = "__a_" + a, v = el.getAttribute(a); if (v == null) return;
    var st = el[k] || (el[k] = {});
    if (st.en != null && v === st.en) { if (st.lg === lang) return; v = st.vi; el.setAttribute(a, v); }
    st.vi = v; st.en = null; if (lang === "vi") return;
    var t = v.trim(), o = el.closest("#l-dcards") && DC[t] ? dc(v) : ex(t) != null ? ex(t) : /^Âm lượng/.test(t) ? t.replace(/^Âm lượng( đọc từ)?/, "Volume") : null; if (o != null) { st.en = o; st.lg = lang; el.setAttribute(a, o); }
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
  w.HostI18n = { set: function (l) { var nl = l === "vi" || l === "es" || l === "zh" ? l : "en"; if (nl !== lang) { lang = nl; } later(); } };
})(window);
