/* qclass.js — LỚP KAHOOT cho EA Quest / Marketing Quest (TJ 2026-10-15): host chọn module + số câu + giây/câu, cả phòng trả lời CÙNG LÚC trên máy mình,
   hết giờ (hoặc cả phòng đã trả lời) thì lộ đáp án + lời giải + bảng điểm; host bấm "Câu tiếp".
   Chạy bên trong khung iframe của thẻ (learn/dm hoặc learn/ea); trang cha (js/swclass.js) chỉ chuyển tin qua kênh phòng:
     khung -> cha: {type:"sw-class-send", p:{t:"qz"|"qa", game, ...}} · cha -> khung: {type:"sw-qz", p} · ngữ cảnh phòng: "sw-ctx" (hỏi bằng "sw-hello")
   Tin "qz" (host phát, nhắc lại mỗi 2s để khung nạp trễ vẫn kịp): {run, ph:"q"|"rev"|"end"|"close", i, n, q:{t,o}, rem(giây còn lại), tot, ans, exp, cnt, board, got}
   Tin "qa" (người chơi gửi host): {run, i, pid, name, avatar, c(chỉ số đáp án), ms}. Điểm: đúng = 1000 − 500 × (thời gian dùng / thời gian cho). */
(function () {
  "use strict";
  var GID = window.QUEST_CLASS_ID || "dm", DATA = window.QUEST_LESSONS || window.EA_LESSONS || { lessons: [], questions: [] };
  if (!DATA.questions || !DATA.questions.length || window.top === window) return;   /* mở thẳng (không trong game) thì không có phòng */
  /* chữ giao diện theo ngôn ngữ trang game: tx("câu tiếng Việt", …) -> en / es / zh. Nội dung bài (câu hỏi, nghĩa, tên bài) không dịch. */
  var DICT = {};
  [
    ["👥 Chơi cả phòng", "👥 Play as a room", "👥 Jugar en sala", "👥 全房间一起玩"],
    ["Chơi cả phòng", "Play as a room", "Jugar en sala", "全房间一起玩"],
    ["(bạn)", "(you)", "(tú)", "（你）"],
    ["Đóng lớp", "Close class", "Cerrar clase", "关闭课堂"],
    ["Thoát", "Leave", "Salir", "退出"],
    ["Kết quả", "Results", "Resultados", "结果"],
    ["Bảng xếp hạng cuối", "Final ranking", "Clasificación final", "最终排名"],
    ["Host sẽ đóng lớp, bạn sẽ về phòng game.", "The host will close the class and you will return to the game room.", "El anfitrión cerrará la clase y volverás a la sala.", "主持人关闭课堂后，你将回到游戏房间。"],
    ["Cùng 1 câu", "Same question", "Misma pregunta", "全员同题"],
    ["Nghe lại", "Play again", "Escuchar otra vez", "再听一次"],
    ["🔇 Đã tắt tiếng", "🔇 Muted", "🔇 Silenciado", "🔇 已静音"],
    ["🔊 Có tiếng", "🔊 Sound on", "🔊 Con sonido", "🔊 有声音"],
    ["Âm lượng đọc từ", "Word audio volume", "Volumen de la voz", "朗读音量"],
    ["⏹ Kết thúc", "⏹ End", "⏹ Terminar", "⏹ 结束"],
    ["Đúng", "Correct", "Aciertos", "答对"],
    ["Sai", "Wrong", "Fallos", "答错"],
    ["Đã làm", "Done", "Hechas", "已做"],
    ["Còn lại", "Left", "Quedan", "剩余"],
    ["Chính xác", "Accuracy", "Precisión", "正确率"],
    ["TB/câu", "Avg/q", "Media", "均时"],
    ["Đã chọn — còn giờ thì bấm đáp án khác để đổi", "Answer picked — tap another one to change while there is time", "Respuesta elegida — toca otra para cambiar mientras haya tiempo", "已选择 — 时间未到可点其他选项更改"],
    ["⏰ Hết giờ — đáp án: ", "⏰ Time is up — answer: ", "⏰ Se acabó el tiempo — respuesta: ", "⏰ 时间到 — 答案："],
    ["✗ Sai — đáp án: ", "✗ Wrong — answer: ", "✗ Incorrecto — respuesta: ", "✗ 错误 — 答案："],
    ["🏆 Xem kết quả", "🏆 See results", "🏆 Ver resultados", "🏆 查看结果"],
    ["Câu tiếp ▶", "Next ▶", "Siguiente ▶", "下一题 ▶"],
    ["Mã phòng", "Room code", "Código de sala", "房间码"],
    ["👥 Quản lý người chơi", "👥 Manage players", "👥 Gestionar jugadores", "👥 管理玩家"],
    ["🔗 Copy link mời", "🔗 Copy invite link", "🔗 Copiar enlace", "🔗 复制邀请链接"],
    ["Nghe", "Play", "Escuchar", "听"],
    ["← Quay lại", "← Back", "← Volver", "← 返回"],
    ["📘 Đọc bài học", "📘 Read the lesson", "📘 Leer la lección", "📘 阅读课文"],
    ["🎮 Chơi bài này", "🎮 Play this lesson", "🎮 Jugar esta lección", "🎮 玩这一课"],
    ["🎓 Chuyên ngành: thuật ngữ + câu hỏi tình huống", "🎓 Professional: terms + scenario questions", "🎓 Profesional: términos + casos", "🎓 专业：术语 + 情景题"],
    ["📚 Chỉ thuật ngữ (2 chiều: từ → nghĩa, nghĩa → từ)", "📚 Terms only (term → meaning, meaning → term)", "📚 Solo términos (término → significado y al revés)", "📚 仅术语（术语→释义，释义→术语）"],
    ["📝 Chỉ trắc nghiệm bài học", "📝 Lesson quiz only", "📝 Solo preguntas de la lección", "📝 仅课程选择题"],
    ["🔤 Chỉ thuật ngữ → nghĩa", "🔤 Term → meaning only", "🔤 Solo término → significado", "🔤 仅术语→释义"],
    ["🈯 Chỉ nghĩa → thuật ngữ", "🈯 Meaning → term only", "🈯 Solo significado → término", "🈯 仅释义→术语"],
    ["📚 Chủ đề ván này", "📚 Topics in this game", "📚 Temas de esta partida", "📚 本局主题"],
    ["(chưa chọn bài nào — chọn ở các thẻ bên dưới)", "(no lesson selected — pick from the cards below)", "(ninguna lección — elige en las tarjetas de abajo)", "（尚未选课 — 请在下方卡片中选择）"],
    ["Kiểu chơi", "Mode", "Modo", "模式"],
    ["Cùng 1 câu (kiểu Kahoot)", "Same question (Kahoot style)", "Misma pregunta (estilo Kahoot)", "全员同题（Kahoot 式）"],
    ["Dạng câu hỏi", "Question type", "Tipo de pregunta", "题型"],
    ["Số câu", "Questions", "Preguntas", "题数"],
    ["Giây / câu trắc nghiệm", "Seconds / quiz question", "Segundos / pregunta test", "每道选择题秒数"],
    ["Giây / câu từ vựng", "Seconds / vocabulary question", "Segundos / pregunta de vocabulario", "每道词汇题秒数"],
    ["Cách tính điểm", "Scoring", "Puntuación", "计分方式"],
    ["Theo tốc độ: đúng +500…1000", "By speed: correct +500…1000", "Por velocidad: acierto +500…1000", "按速度：答对 +500…1000"],
    ["Host cũng chơi", "Host plays too", "El anfitrión también juega", "主持人也参加"],
    ["⏭ Tự chuyển câu (kiểu Kahoot)", "⏭ Auto next question (Kahoot style)", "⏭ Pasar sola (estilo Kahoot)", "⏭ 自动下一题（Kahoot 式）"],
    ["🔊 Tự đọc thuật ngữ tiếng Anh", "🔊 Read English terms aloud", "🔊 Leer en voz alta los términos en inglés", "🔊 自动朗读英文术语"],
    ["{0} bài · {1} câu trắc nghiệm · {2} thuật ngữ · ván ≈ {3} phút", "{0} lessons · {1} quiz questions · {2} terms · game ≈ {3} min", "{0} lecciones · {1} preguntas · {2} términos · partida ≈ {3} min", "{0} 课 · {1} 道选择题 · {2} 个术语 · 约 {3} 分钟"],
    ["▶ Bắt đầu", "▶ Start", "▶ Empezar", "▶ 开始"],
    ["📚 Các bài học", "📚 Lessons", "📚 Lecciones", "📚 课程"],
    ["Chọn hết", "Select all", "Elegir todo", "全选"],
    ["Bỏ hết", "Clear all", "Quitar todo", "全不选"],
    ["{0} từ · {1} câu trắc nghiệm", "{0} terms · {1} quiz questions", "{0} términos · {1} preguntas", "{0} 个词 · {1} 道选择题"],
    ["☑ Đã chọn", "☑ Selected", "☑ Elegida", "☑ 已选"],
    ["☐ Chọn", "☐ Select", "☐ Elegir", "☐ 选择"],
    ["📖 Mở bảng", "📖 Word list", "📖 Ver lista", "📖 词表"],
    ["🎮 Chơi game →", "🎮 Play →", "🎮 Jugar →", "🎮 开始玩 →"],
    ["Đóng lớp cho cả phòng?", "Close the class for the whole room?", "¿Cerrar la clase para toda la sala?", "要为全房间关闭课堂吗？"],
    ["Kết thúc lớp cho cả phòng?", "End the class for the whole room?", "¿Terminar la clase para toda la sala?", "要为全房间结束课堂吗？"],
    ["Thuật ngữ nào có nghĩa: ", "Which term means: ", "¿Qué término significa: ", "哪个术语的意思是："],
    ["Nghe thuật ngữ rồi chọn nghĩa đúng", "Listen to the term and pick its meaning", "Escucha el término y elige el significado", "听术语，选出正确释义"]
  ].forEach(function (r) { DICT[r[0]] = r; });
  function uiL() { var l = ""; try { l = window.parent.document.documentElement.lang; } catch (e) {} return /^(en|es|zh)/.test(l) ? l.slice(0, 2) : "vi"; }
  function tx(s) { var a = arguments, l = uiL(), r = DICT[s], out = l !== "vi" && r ? r[l === "en" ? 1 : l === "es" ? 2 : 3] : s; return String(out).replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1] === undefined ? m : a[+i + 1]; }); }
  function qText(q) { var P = "Thuật ngữ nào có nghĩa: "; if (q.k === "m2en" && String(q.t).indexOf(P) === 0) return tx(P) + q.t.slice(P.length); if (q.k === "listen") return tx(q.t); return q.t; }   /* phần chữ cố định của câu hỏi dịch theo máy người xem */
  var shownLang = uiL(), lastRoom = "";
  var CTX = { inRoom: false, isHost: false, me: null, players: [], room: "" }, Z = null, H = null, tmr = 0, hbT = 0, setup = null;
  var $ = function (s, r) { return (r || document).querySelector(s); }, esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function toParent(m) { try { window.parent.postMessage(m, location.origin); } catch (e) {} }
  function send(p) { p.t = p.t || "qz"; p.game = GID; toParent({ type: "sw-class-send", p: p }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ava(a) { return a && /^https?:/.test(a) ? '<img src="' + esc(a) + '" alt="" style="width:1.2em;height:1.2em;border-radius:50%;vertical-align:-.2em">' : esc(a || "🙂"); }

  /* ---------- giao diện ---------- */
  var css = document.createElement("style");
  css.textContent = "#qc{position:fixed;inset:0;z-index:9000;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;overflow:auto;font:16px/1.5 system-ui,sans-serif}" +
    "#qc .qw{max-width:720px;width:100%;margin:0 auto;padding:12px 14px 90px;box-sizing:border-box}#qc h2{margin:6px 0 10px;font-size:22px}" +
    "#qc .qtop{display:flex;align-items:center;gap:10px;margin-bottom:8px}#qc .qx{width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:18px;cursor:pointer}" +
    "#qc .qn{font-weight:700}#qc .qc2{margin-left:auto;font-size:30px;font-weight:800;font-variant-numeric:tabular-nums;color:#d97757}" +
    "#qc .qbar{height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin:4px 0 14px}#qc .qbar i{display:block;height:100%;background:#d97757;transition:width .25s linear}" +
    "#qc .qq{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;font-size:20px;font-weight:600;margin-bottom:12px}" +
    "#qc .qo{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;margin:8px 0;padding:14px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:17px;cursor:pointer}" +
    "#qc .qo b{flex:none;width:30px;height:30px;border-radius:8px;background:var(--line);display:flex;align-items:center;justify-content:center}" +
    "#qc .qo.on{border-color:#d97757;background:rgba(217,119,87,.16)}#qc .qo.ok{border-color:#4fb985;background:rgba(79,185,133,.2)}#qc .qo.bad{border-color:#e0607a;background:rgba(224,96,122,.18)}#qc .qo[disabled]{cursor:default}" +
    "#qc .qcnt{margin-left:auto;font-size:14px;color:var(--muted);white-space:nowrap}" +
    "#qc .qex{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:10px 0;font-size:16px}" +
    "#qc .qbd{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px 12px;margin:10px 0}#qc .qbd div{display:flex;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line)}#qc .qbd div:last-child{border:0}#qc .qbd .pts{margin-left:auto;font-weight:800}#qc .qbd .d{color:#4fb985;font-size:13px}" +
    "#qc .qb{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:11px 20px;border-radius:10px;border:1px solid transparent;background:#d97757;color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer}#qc .qb.soft{background:var(--card);color:var(--ink);border-color:var(--line)}" +
    "#qc .rcard{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:6px 0 10px}#qc .rtop{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}#qc .rcode{font-size:34px;font-weight:800;letter-spacing:3px;color:#d97757;line-height:1.1}#qc .rcard .sub{font-size:13px;color:var(--muted)}#qc .rbtn{display:flex;gap:8px;flex-wrap:wrap}#qc .rps{display:flex;gap:12px;flex-wrap:wrap;margin-top:10px}#qc .rp{display:flex;flex-direction:column;align-items:center;font-size:12px;gap:3px}#qc .rp .av{width:44px;height:44px;font-size:26px}" +
    "#qc .panel{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:6px 0 14px}#qc .panel .ph{font-weight:800;font-size:18px;margin-bottom:6px}#qc .pchips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}#qc .pchips span{padding:3px 12px;border-radius:99px;border:1px solid var(--line);background:var(--bg);font-size:13px}" +
    "#qc .panel .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px 14px;margin-top:8px}#qc .panel label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted)}#qc .panel select,#qc .panel input[type=number]{padding:10px 8px;border-radius:10px;background:var(--bg);color:var(--ink);border:1px solid var(--line);font:inherit;font-size:14px;width:100%;box-sizing:border-box}" +
    "#qc .panel .rowchk{display:flex;gap:18px;flex-wrap:wrap;margin:12px 0 2px}#qc .panel label.chk{flex-direction:row;align-items:center;gap:8px;color:var(--ink);font-size:14px}#qc .panel .chk input{width:20px;height:20px;accent-color:#d97757}#qc .pinfo{margin:10px 0;font-size:13px;color:var(--muted)}#qc .qb.big{padding:12px 26px;font-size:16px;border-radius:10px}" +
    "#qc .lhead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0}#qc .lhead h2{margin:0;font-size:19px}" +
    "#qc .bk{background:var(--card);border:1px solid var(--line);border-left:4px solid #5aa9d6;border-radius:12px;padding:12px 14px;margin:10px 0}#qc .bkh{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#qc .bkh b{font-size:17px;margin-right:4px}#qc .bkh .c{font-size:12px;padding:2px 9px;border-radius:99px;border:1px solid var(--line);background:var(--bg)}#qc .bkh .part{color:var(--muted)}#qc .bkt{margin:4px 0 8px;color:var(--muted);font-size:14px}" +
    "#qc .bkw{display:flex;flex-wrap:wrap;gap:6px}#qc .bkw span{padding:4px 11px;border-radius:99px;border:1px solid var(--line);background:var(--bg);font-size:14px}#qc .bkf{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px}#qc .bkf button{font:inherit;font-size:14px;font-weight:700;border-radius:10px;padding:8px 16px;cursor:pointer;border:1px solid var(--line);background:var(--bg);color:var(--ink)}#qc .bkf .tg.on{border-color:#4fb985;color:#4fb985}#qc .bkf .pl{background:#8b5cf6;border-color:#8b5cf6;color:#fff}" +
    "#qc .qb.sm{padding:10px 14px}#qc .mg{margin-top:18px}#qc .qfoot{position:fixed;left:0;right:0;bottom:0;padding:10px 14px;background:var(--bg);border-top:1px solid var(--line);display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}#qc .qfoot .sm:first-child{margin-right:auto}" +
    "#qc .qs label{display:block;margin:12px 0 4px;color:var(--muted);font-size:14px}#qc .qch{display:flex;flex-wrap:wrap;gap:6px}#qc .qch button{padding:8px 12px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:14px;cursor:pointer}#qc .qch button.on{background:#d97757;border-color:#d97757;color:#fff}" +
    "#qc .av{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:var(--card);border:3px solid var(--line);font-size:20px;overflow:hidden;flex:none}#qc .av img{width:100%;height:100%;object-fit:cover}" +
    "#qc .av.dim{opacity:.35;filter:grayscale(1)}#qc .av.lit{border-color:#d97757}#qc .av.ok{border-color:#4fb985;box-shadow:0 0 0 2px rgba(79,185,133,.35)}#qc .av.bad{border-color:#e0607a;box-shadow:0 0 0 2px rgba(224,96,122,.3)}" +
    "#qc .strip{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 12px}#qc .strip .l{font-size:13px;color:var(--muted);margin-right:4px}#qc .qo .who{display:flex;gap:4px;flex-wrap:wrap;margin-left:auto}#qc .qo .who .av{width:28px;height:28px;font-size:16px;border-width:2px}" +
    "#qc .pod{display:flex;align-items:flex-end;justify-content:center;gap:10px;margin:14px 0}#qc .pod>div{text-align:center;flex:1;max-width:150px}#qc .pod .av{width:64px;height:64px;font-size:34px;margin:0 auto 6px}#qc .pod .blk{border-radius:10px 10px 0 0;background:#d97757;color:#fff;font-weight:800;padding:8px 0}" +
    "#qc .gq .gclock{display:flex;align-items:center;gap:10px;flex-wrap:wrap;row-gap:6px;margin-bottom:10px}#qc .gq .gt{font-size:34px;font-weight:800;color:#d97757;font-variant-numeric:tabular-nums;min-width:44px}#qc .gq .gsub{color:var(--muted);font-size:14px}#qc .gq .gtools{margin-left:auto;display:flex;gap:8px;align-items:center}#qc .qx.sm{width:36px;height:36px;font-size:16px}" +
    "#qc .gcard{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px}#qc .gbar{height:5px;border-radius:3px;background:var(--line);overflow:hidden;margin-bottom:12px}#qc .gbar i{display:block;height:100%;background:#d97757;transition:width .25s linear}#qc .ghint{text-align:center;font-size:13px;color:var(--muted)}" +
    "#qc .gvi{font-size:22px;font-weight:700;color:var(--blue-dark,#8fb8e8);text-align:center;min-height:2.4em;display:flex;align-items:center;justify-content:center;line-height:1.45;padding:4px 2px}#qc .gsay{text-align:center;margin:4px 0}" +
    "#qc .gopts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}#qc .gopt{min-height:56px;padding:10px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;font-size:16px;font-weight:600;cursor:pointer;word-break:break-word;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center}" +
    "#qc .gopt:disabled{cursor:default}#qc .gopt.picked{border-color:#f0a66e;background:rgba(240,166,110,.14)}#qc .gopt.ok{border-color:#4fb985;background:rgba(79,185,133,.2)}#qc .gopt.bad{border-color:#e0607a;background:rgba(224,96,122,.18)}#qc .gopt .pk{display:flex;flex-wrap:wrap;gap:4px;justify-content:center}#qc .gopt .pk .av{width:26px;height:26px;font-size:15px;border-width:2px}" +
    "#qc .gq .gt.nx{font-size:24px;color:var(--muted)}#qc .nxl{text-align:center;margin-top:10px}#qc .gres{margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);font-size:15px}#qc .gres.ok{border-color:#4fb985}#qc .gres.bad{border-color:#e0607a}#qc .grow{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px}#qc .grow.gm{margin-top:18px}" +
    "#qc .gq .qbd div.me{outline:2px solid #d97757;border-radius:8px}" +
    "#qc .gtopbar{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin:2px 0 8px}#qc .gtopbar .tp{display:flex;flex-direction:column;align-items:center;font-size:12px;gap:2px;padding:4px 8px;border-radius:12px;border:1px solid var(--line);background:var(--card)}#qc .gtopbar .tp.me{border-color:#d97757}#qc .gtopbar .tp.got{border-color:#4fb985;background:rgba(79,185,133,.14)}#qc .gtopbar .tp.got .av{border-color:#4fb985}#qc .gtopbar .tp .av{width:30px;height:30px;font-size:18px;border-width:2px}" +
    "#qc .gstat{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:0 0 10px}#qc .gstat span{display:flex;flex-direction:column;align-items:center;min-width:64px;padding:6px 10px;border-radius:12px;border:1px solid var(--line);background:var(--card);font-size:11px;color:var(--muted)}#qc .gstat b{font-size:17px;color:var(--ink)}#qc i.g,#qc b.g{color:#4fb985;font-style:normal}#qc i.r,#qc b.r{color:#e0607a;font-style:normal}#qc .cw{margin-left:auto;font-size:13px;white-space:nowrap}#qc .qbd .pts{margin-left:10px}#qc #qvol{width:80px;accent-color:#d97757}" +
    "@media (max-width:420px){#qc .gopts{grid-template-columns:1fr}}" +
        "#qc .phead{margin:16px 2px 6px;font-weight:700;font-size:16px;display:flex;align-items:center;gap:8px}#qc .pb{font-size:12px;font-weight:700;padding:2px 10px;border-radius:99px;border:1px solid}#qc .pb1{background:rgba(90,169,214,.15);color:#8cc8ec;border-color:#5aa9d6}#qc .pb2{background:rgba(168,146,217,.15);color:#c6b6f0;border-color:#a892d9}#qc .pb3{background:rgba(224,123,155,.15);color:#f0a3be;border-color:#e07b9b}#qc .bkt1{font-weight:700;font-size:17px}#qc .bk .bkt{margin:2px 0 10px}"+
    "#qc .bkr{display:flex;gap:8px}#qc .bkf .tb{background:var(--bg)}#qc .bkw span[data-tip]{position:relative;cursor:help}#qc .bkw span[data-tip]:hover::after,#qc .bkw span[data-tip]:focus::after{content:attr(data-tip);position:absolute;left:0;bottom:calc(100% + 6px);z-index:6;width:max-content;max-width:260px;white-space:normal;background:#111;color:#fff;padding:6px 10px;border-radius:8px;font-size:13px;font-weight:400;line-height:1.4;box-shadow:0 6px 16px rgba(0,0,0,.4)}" +
    "#qc .tbl{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:4px 12px;margin:8px 0}#qc .tr{display:grid;grid-template-columns:26px minmax(110px,170px) 40px 1fr;gap:8px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line)}#qc .tr:last-child{border:0}#qc .tr .n{color:var(--muted);font-size:13px}#qc .tr .te{font-size:16px}#qc .tr .tv{font-size:15px;color:var(--ink)}" +
    "@media (max-width:520px){#qc .tr{grid-template-columns:22px 1fr 40px}#qc .tr .tv{grid-column:2/-1}}" +
    "#qfab{position:fixed;right:14px;bottom:78px;z-index:8000;padding:11px 18px;border-radius:99px;border:0;background:#d97757;color:#fff;font:700 16px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer}";
  /* điện thoại: nút gọn 2 dòng để không đè lên chữ của thẻ bài */
  css.textContent += "@media(max-width:600px){#qfab{right:8px;bottom:12px;width:62px;padding:6px 4px;border-radius:16px;font-size:11px;line-height:1.2}#qfab span{display:block;font-size:19px}}";
  css.textContent += "#qc[hidden],#qfab[hidden]{display:none!important}body:has(#qfab:not([hidden])){padding-bottom:140px}";
  document.head.appendChild(css);
  var ov = document.createElement("div"); ov.id = "qc"; ov.hidden = true; document.body.appendChild(ov);
  var fab = document.createElement("button"); fab.id = "qfab"; fab.type = "button"; fab.hidden = true; function paintFab() { fab.innerHTML = "<span>👥</span> " + tx("Chơi cả phòng"); }
  paintFab(); document.body.appendChild(fab);

  function av(id, cls) { var n = (Z && Z.pl && Z.pl[id]) || {}; return '<span class="av ' + (cls || "") + '" title="' + esc(n.name || "") + '">' + ava(n.avatar) + "</span>"; }
  var lastSay = "";
  var SND = (function () { try { return JSON.parse(localStorage.getItem("qz-snd") || "null") || { mute: false, vol: 100 }; } catch (e) { return { mute: false, vol: 100 }; } })();
  function saveSnd() { try { localStorage.setItem("qz-snd", JSON.stringify(SND)); } catch (e) {} }
  function speak(t) { if (SND.mute) return; try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = 0.9; u.volume = Math.max(0, Math.min(1, SND.vol / 100)); speechSynthesis.speak(u); } catch (e) {} }
  function autoSay() { if (Z && Z.ph === "q" && Z.q && Z.q.say && Z.q.auto !== 0 && Z.q.k !== "m2en") { var key = Z.run + ":" + Z.i; if (key !== lastSay) { lastSay = key; speak(Z.q.say); } } }
  function rem() { return Z && Z.tEnd ? Math.max(0, (Z.tEnd - Date.now()) / 1000) : 0; }
  function paintBoard(b, meId) { var pk = Z && Z.ph === "rev" ? Z.picks || null : null; return '<div class="qbd">' + (b || []).slice(0, 8).map(function (r, k) { var c = pk ? pk[r.id] : null, mk = pk ? (c == null ? "⏰" : c === Z.ans ? "✅" : "❌") : ""; return "<div" + (r.id === meId ? ' class="me"' : "") + "><b>" + (k + 1) + "</b>" + '<span class="av ' + (pk ? (c == null ? "dim" : c === Z.ans ? "ok" : "bad") : "") + '">' + ava(r.avatar) + "</span><span>" + esc(r.name) + (r.id === meId ? " " + tx("(bạn)") : "") + '</span><span class="cw"><i class="g">✓' + (r.c || 0) + '</i> <i class="r">✗' + (r.w || 0) + '</i></span><span class="pts">' + mk + " " + r.pts + "</span>" + (r.last ? '<span class="d">+' + r.last + "</span>" : "") + "</div>"; }).join("") + "</div>"; }
  function podium(b) {
    b = (b || []).slice(0, 3); if (!b.length) return ""; var order = b.length === 3 ? [1, 0, 2] : b.length === 2 ? [1, 0] : [0], hh = [90, 64, 48];
    return '<div class="pod">' + order.map(function (i) { var r = b[i]; return '<div><span class="av ok">' + ava(r.avatar) + "</span><div>" + esc(r.name) + '</div><div class="blk" style="height:' + hh[i] + 'px">' + ["🥇", "🥈", "🥉"][i] + " " + r.pts + "</div></div>"; }).join("") + "</div>";
  }
  var HINT = { quiz: "📝 Trắc nghiệm bài học", en2m: "Chọn nghĩa đúng của thuật ngữ", m2en: "Chọn thuật ngữ đúng với nghĩa", listen: "🎧 Nghe và chọn nghĩa đúng" };
  /* TJ 2026-10-15 "làm y chang màn Từ vựng": dùng ĐÚNG lớp + id của màn chơi game (game.html #s-play, css/game.css) — đồng hồ #p-left, dải thống kê .g-statbar,
     top 3 .g-top3, thanh tiến độ #p-qbar, đáp án .g-opt, bảng điểm .g-board-below. Chỉ phần vẽ đổi; mọi nút data-q giữ nguyên. */
  function fmtS(sec) { sec = Math.max(0, Math.ceil(sec || 0)); var m = Math.floor(sec / 60), s = sec % 60; return m + ":" + (s < 10 ? "0" : "") + s; }
  function gav(a, cls) { return a && /^https?:/.test(a) ? '<img class="g-av ' + (cls || "") + '" src="' + esc(a) + '" alt="">' : '<span class="g-av ' + (cls || "") + '">' + esc(a || "🐣") + "</span>"; }
  function gstat(v, l, cls) { return '<div class="g-stat' + (cls ? " " + cls : "") + '"><b>' + esc(String(v)) + "</b><span>" + esc(l) + "</span></div>"; }
  function render() {   /* bố cục giống màn chơi Kahoot của game Từ vựng: đồng hồ · thanh thống kê · top 3 · câu hỏi · 4 đáp án lưới 2×2 (avatar người chọn dưới chữ) · bảng điểm bên dưới */
    if (!Z || Z.ph === "close") { ov.hidden = true; fab.hidden = !(CTX.isHost && CTX.inRoom); return; }
    ov.hidden = false; fab.hidden = true;
    if (window.scrollY > 0) window.scrollTo(0, 0);   /* TJ 2026-10-15: trang lớp bị cuộn (chạm nút/đáp án) làm khuất đầu màn (đồng hồ, số câu) — luôn về đầu */
    var host = !!H, me = CTX.me || {}, mine = Z.my, q = Z.q || { t: "", o: [] }, rev = Z.ph === "rev";
    if (Z.ph === "end") {
      ov.innerHTML = '<div class="qw gq"><div class="gclock"><button class="qx sm" data-q="quit" title="' + tx(host ? "Đóng lớp" : "Thoát") + '">✕</button><span class="gt">🏆</span><span class="gsub">' + tx("Kết quả") + '</span></div>' +
        "<h2>" + tx("Bảng xếp hạng cuối") + "</h2>" + podium(Z.board) + paintBoard(Z.board, me.id) + (host ? "" : '<p class="gsub">' + tx("Host sẽ đóng lớp, bạn sẽ về phòng game.") + '</p>') + "</div>";
      return;
    }
    var rows = (Z.board && Z.board.length ? Z.board : Object.keys(Z.pl || {}).map(function (id) { return { id: id, name: (Z.pl[id] || {}).name, avatar: (Z.pl[id] || {}).avatar, c: 0, w: 0 }; }));
    var meR = rows.filter(function (r) { return r.id === me.id; })[0] || { c: 0, w: 0 };
    var done = Z.ph === "q" ? Z.i : Z.i + 1, left = Math.max(0, Z.n - done), tot = (meR.c || 0) + (meR.w || 0), acc = tot ? Math.round(100 * (meR.c || 0) / tot) + "%" : "—";
    var h = '<div class="qw gq g-play" style="display:block">';   /* display:block: không để cột flex co các dải (dải thống kê bị cắt) */
    /* 1) đồng hồ: số giây to + nhãn + nút tiếng + ✕ */
    h += '<div class="g-clock" style="position:relative;padding-right:36px"><span id="p-left">' + (Z.ph === "q" ? fmtS(rem()) : Z.nxEnd ? "⏭ " + fmtS((Z.nxEnd - Date.now()) / 1000) : "✓") + '</span><span class="g-sub" id="p-mode" style="min-width:0;max-width:58px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + tx("Cùng 1 câu") + '</span>' +
      '<span class="g-qtools"><button class="g-replay" data-q="say" type="button" title="' + tx("Nghe lại") + '"' + (q.say ? "" : " disabled") + '>🔊</button><button class="g-mute' + (SND.mute ? " off" : "") + '" data-q="mute" type="button">' + tx(SND.mute ? "🔇 Đã tắt tiếng" : "🔊 Có tiếng") + '</button>' +
      '<input type="range" class="g-vol" id="qvol" min="0" max="100" step="5" value="' + SND.vol + '" aria-label="' + tx("Âm lượng đọc từ") + '" style="width:40px">' +
      "</span>" +
      (host ? '<button class="g-btn g-btn-soft g-btn-sm" data-q="close" type="button">' + tx("⏹ Kết thúc") + '</button>' : '<button class="qx sm" data-q="quit" title="' + tx("Thoát") + '" style="position:absolute;right:4px;top:4px;z-index:2;width:30px;height:30px;padding:0">✕</button>') + "</div>";
    /* 2) dải thống kê của mình */
    h += '<div class="g-statbar">' + gstat(meR.c || 0, tx("Đúng"), "ok") + gstat(meR.w || 0, tx("Sai"), "bad") + gstat(done + "/" + Z.n, tx("Đã làm")) + gstat(left, tx("Còn lại")) + gstat(acc, tx("Chính xác")) + gstat("—", tx("TB/câu")) + "</div>";
    /* 3) top 3 (huy chương + avatar) */
    h += '<div class="g-top3">' + rows.slice(0, 3).map(function (r, i) {
      return '<span class="g-t3 g-t3-' + (i + 1) + (r.id === me.id ? " me" : "") + '" title="' + esc(r.name || "") + '"><i class="g-t3m">' + ["🥇", "🥈", "🥉"][i] + "</i>" + gav(r.avatar, "g-av-md") + '<em class="g-t3n">' + esc(r.name || "") + "</em><b>✓" + (r.c || 0) + "</b></span>";
    }).join("") + "</div>";
    /* 4) câu hỏi */
    h += '<div class="g-q"><div class="g-qbar"><div id="p-qbar" style="width:' + (Z.ph === "q" && Z.tot ? Math.min(100, 100 * rem() / Z.tot) : 0) + '%"></div></div>';
    h += '<div class="g-qvi">' + (q.hide ? '<span style="font-size:44px">🎧</span>' : esc(qText(q))) + "</div>";
    var longOpt = q.o.some(function (o) { return String(o).length > 26; });   /* giống màn Từ vựng: đáp án dài -> 1 cột, còn lại 2 cột (game.css ép 1 cột dưới 420px nên ghi đè inline) */
    h += '<div class="g-opts' + (longOpt ? ' g-opts-1"' : '" style="grid-template-columns:1fr 1fr"') + '>';
    q.o.forEach(function (o, k) {
      var cls = "g-opt", dis = "";
      if (rev) { dis = " disabled"; if (k === Z.ans) cls += " ok"; else if (k === mine) cls += " bad"; }
      else if (mine === k) cls += " g-picked"; else if (host && !H.hp) dis = " disabled";   /* còn giờ thì được ĐỔI đáp án (như màn Từ vựng) */
      var pk = rev && Z.picks ? Object.keys(Z.picks).filter(function (id) { return Z.picks[id] === k; }).map(function (id) { var p = (Z.pl || {})[id] || {}; return gav(p.avatar); }).join("") : "";
      h += '<button class="' + cls + '" data-q="pick" data-k="' + k + '"' + dis + '><span class="g-otext">' + esc(o) + '</span><span class="g-pickers">' + pk + "</span></button>";
    });
    h += "</div>";
    /* 5) dòng thông báo: chỉ khi SAI / hết giờ mới có đáp án + lời giải (đúng thì ô xanh là đủ — TJ 2026-10-15) */
    var msg = "";
    if (!rev && mine != null) msg = tx("Đã chọn — còn giờ thì bấm đáp án khác để đổi");
    if (rev && mine !== Z.ans) msg = tx(mine == null ? "⏰ Hết giờ — đáp án: " : "✗ Sai — đáp án: ") + esc(q.o[Z.ans] || "") + (Z.exp ? "<br>" + esc(Z.exp) : "");
    h += '<div class="g-sub g-qmsg">' + msg + "</div>";
    if (host && rev && !Z.nxEnd) h += '<div class="g-row g-center"><button class="g-btn" data-q="next" type="button">' + tx(Z.i + 1 >= Z.n ? "🏆 Xem kết quả" : "Câu tiếp ▶") + "</button></div>";
    h += "</div>";
    /* 6) bảng điểm bên dưới */
    h += '<ol class="g-board g-board-below">' + rows.map(function (r, i) {
      return '<li class="' + (r.id === me.id ? "me" : "") + '"><span class="g-rank">' + (i + 1) + "</span>" + gav(r.avatar) + '<span class="g-pname">' + esc(r.name || "?") + '</span><span class="g-tally"><b class="g-ok">✓' + (r.c || 0) + '</b> <span class="g-bad">✗' + (r.w || 0) + "</span></span></li>";
    }).join("") + "</ol></div>";
    ov.innerHTML = h; autoSay();
  }
  function tick() {
    if (Z && Z.ph === "rev" && Z.nxEnd) { var cd = $("#p-left"); if (cd) cd.textContent = "⏭ " + fmtS((Z.nxEnd - Date.now()) / 1000); }
    if (!Z || Z.ph !== "q") return;
    var d = $("#p-left"), pg = $("#p-qbar"), r = rem(); if (d) d.textContent = fmtS(r); if (pg && Z.tot) pg.style.width = Math.min(100, 100 * r / Z.tot) + "%";
    if (H && r <= 0) reveal();
  }
  setInterval(tick, 250);

  /* ---------- HOST ---------- */
  function lessonsList() { return DATA.lessons || []; }
  function roomCard() {   /* thẻ phòng giống phòng chờ game: mã phòng + avatar người trong phòng + Quản lý người chơi / Copy link mời */
    return '<div class="rcard"><div class="rtop"><div><div class="sub">' + tx("Mã phòng") + '</div><div class="rcode">' + esc(CTX.room || "") + '</div></div><div class="rbtn"><button class="qb soft sm" data-q="users">' + tx("👥 Quản lý người chơi") + '</button><button class="qb soft sm" data-q="copy">' + tx("🔗 Copy link mời") + '</button></div></div><div class="rps">' +
      (CTX.players || []).map(function (p) { return '<span class="rp" title="' + esc(p.name || "") + '"><span class="av lit">' + ava(p.avatar) + "</span><b>" + esc(p.name || "?") + "</b></span>"; }).join("") + "</div></div>";
  }
  function showTable(id) {   /* bảng từ vựng của 1 module: thuật ngữ · nghe · nghĩa tiếng Việt · link đọc bài học */
    var l = lessonsList().filter(function (x) { return x.id === id; })[0] || { id: id, title: id }, vs = (DATA.vocab || []).filter(function (v) { return v.lesson === id; });
    var base = (window.QUEST_CONFIG && QUEST_CONFIG.lessonBase) || "", link = l.file && base ? base + l.file : "";
    var h = '<div class="qw"><div class="qtop"><button class="qx" data-q="back">←</button><span class="qn">📖 ' + esc(String(l.title || id)) + '</span></div><div class="tbl">' +
      vs.map(function (v, k) { return '<div class="tr"><span class="n">' + (k + 1) + '</span><span class="te"><b>' + esc(v.en) + '</b></span><button class="qx sm" data-q="sayw" data-w="' + esc(v.en) + '" title="' + tx("Nghe") + '">🔊</button><span class="tv">' + esc(v.vi) + "</span></div>"; }).join("") + "</div>" +
      '<div class="grow"><button class="qb soft" data-q="back">' + tx("← Quay lại") + '</button>' + (link ? '<button class="qb soft" data-q="lesson" data-u="' + esc(link) + '">' + tx("📘 Đọc bài học") + '</button>' : "") + '<button class="qb" data-q="one" data-id="' + esc(id) + '">' + tx("🎮 Chơi bài này") + '</button></div></div>';
    ov.hidden = false; fab.hidden = true; ov.innerHTML = h; ov.scrollTop = 0;
  }
  var TYPES = [["pro", "🎓 Chuyên ngành: thuật ngữ + câu hỏi tình huống"], ["vocab", "📚 Chỉ thuật ngữ (2 chiều: từ → nghĩa, nghĩa → từ)"], ["quiz", "📝 Chỉ trắc nghiệm bài học"], ["en2m", "🔤 Chỉ thuật ngữ → nghĩa"], ["m2en", "🈯 Chỉ nghĩa → thuật ngữ"]];
  function typesOf(t) { return t === "pro" || t === "mix" ? { quiz: true, en2m: true, m2en: true } : t === "vocab" ? { en2m: true, m2en: true } : (function (o) { o[t] = true; return o; })({}); }
  function showSetup() {   /* giống hub Từ vựng của game: thẻ phòng · bảng "Chủ đề ván này" · các thẻ Block bên dưới (bài học Marketing) */
    if (!setup) setup = { mods: lessonsList().map(function (l) { return l.id; }), n: 10, sec: 25, secV: 15, hp: true, say: true, auto: true, type: "pro" };
    var T = typesOf(setup.type), V = DATA.vocab || [], Qs = DATA.questions || [], inSel = function (id) { return setup.mods.indexOf(id) >= 0; };
    var nQ = Qs.filter(function (q) { return inSel(q.lesson); }).length, nV = V.filter(function (v) { return inSel(v.lesson); }).length, cnt = (T.quiz ? nQ : 0) + (T.en2m || T.m2en || T.listen ? nV : 0);
    var mins = Math.max(1, Math.round(setup.n * ((T.quiz && (T.en2m || T.m2en || T.listen) ? (setup.sec + setup.secV) / 2 : T.quiz ? setup.sec : setup.secV) + 6) / 60));
    var sel = function (id, opts, cur) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cur ? " selected" : "") + ">" + esc(tx(o[1])) + "</option>"; }).join("") + "</select>"; };
    var h = '<div class="qw"><div class="qtop"><button class="qx" data-q="setupx">✕</button><span class="qn">' + tx("👥 Chơi cả phòng") + '</span></div>' + roomCard() +
      '<div class="panel"><div class="ph">' + tx("📚 Chủ đề ván này") + '</div><div class="pchips">' + (setup.mods.length ? lessonsList().filter(function (l) { return inSel(l.id); }).map(function (l) { return "<span>" + esc(String(l.title || l.id).replace(/^\d+ · /, "")) + "</span>"; }).join("") : "<span>" + tx("(chưa chọn bài nào — chọn ở các thẻ bên dưới)") + "</span>") + "</div>" +
      '<div class="grid"><label>' + tx("Kiểu chơi") + '<select disabled><option>' + tx("Cùng 1 câu (kiểu Kahoot)") + '</option></select></label>' +
      '<label>' + tx("Dạng câu hỏi") + sel("qtype", TYPES, setup.type) + "</label>" +
      '<label>' + tx("Số câu") + '<input type="number" id="qn" min="1" max="60" value="' + setup.n + '"></label>' +
      '<label>' + tx("Giây / câu trắc nghiệm") + '<input type="number" id="qsec" min="5" max="120" value="' + setup.sec + '"></label>' +
      '<label>' + tx("Giây / câu từ vựng") + '<input type="number" id="qsecv" min="3" max="60" value="' + setup.secV + '"></label>' +
      '<label>' + tx("Cách tính điểm") + '<select disabled><option>' + tx("Theo tốc độ: đúng +500…1000") + '</option></select></label></div>' +
      '<div class="rowchk"><label class="chk"><input type="checkbox" id="qhp"' + (setup.hp ? " checked" : "") + '> ' + tx("Host cũng chơi") + '</label><label class="chk"><input type="checkbox" id="qauto"' + (setup.auto !== false ? " checked" : "") + '> ' + tx("⏭ Tự chuyển câu (kiểu Kahoot)") + '</label><label class="chk"><input type="checkbox" id="qsay"' + (setup.say ? " checked" : "") + '> ' + tx("🔊 Tự đọc thuật ngữ tiếng Anh") + '</label></div>' +
      '<div class="pinfo">' + tx("{0} bài · {1} câu trắc nghiệm · {2} thuật ngữ · ván ≈ {3} phút", setup.mods.length, nQ, nV, mins) + "</div>" +
      '<button class="qb big" data-q="go"' + (cnt ? "" : " disabled") + '>' + tx("▶ Bắt đầu") + '</button></div>' +
      '<div class="lhead"><h2>' + tx("📚 Các bài học") + '</h2><span><button class="qb soft sm" data-q="all">' + tx("Chọn hết") + '</button> <button class="qb soft sm" data-q="none">' + tx("Bỏ hết") + '</button></span></div>';
    var PARTS = (window.QUEST_CONFIG && QUEST_CONFIG.parts) || {}, lastPart = null;
    lessonsList().forEach(function (l) {
      var vs = V.filter(function (v) { return v.lesson === l.id; }), lq = Qs.filter(function (q) { return q.lesson === l.id; }).length, pt = PARTS[l.part] || null;
      if (l.part !== lastPart) { lastPart = l.part; if (pt) h += '<div class="phead">' + (pt ? '<span class="pb pb' + esc(l.part) + '">' + esc(pt.label) + "</span> " + esc(pt.name) : "") + "</div>"; }
      h += '<div class="bk"><div class="bkt1">' + esc(String(l.title || l.id)) + '</div><div class="bkt">' + tx("{0} từ · {1} câu trắc nghiệm", vs.length, lq) + '</div><div class="bkw">' +
        vs.map(function (v) { return '<span tabindex="0" title="' + esc(v.vi) + '" data-tip="' + esc(v.vi) + '">' + esc(v.en) + "</span>"; }).join("") + '</div><div class="bkf"><button class="tg' + (inSel(l.id) ? " on" : "") + '" data-q="mod" data-id="' + esc(l.id) + '">' + tx(inSel(l.id) ? "☑ Đã chọn" : "☐ Chọn") + '</button><span class="bkr"><button class="tb" data-q="table" data-id="' + esc(l.id) + '">' + tx("📖 Mở bảng") + '</button><button class="pl" data-q="one" data-id="' + esc(l.id) + '">' + tx("🎮 Chơi game →") + '</button></span></div></div>';
    });
    h += "</div>";
    ov.hidden = false; fab.hidden = true; var st = ov.scrollTop; ov.innerHTML = h; ov.scrollTop = st; saveH();
  }
  function expectIds() { return (CTX.players || []).filter(function (p) { return setup.hp !== false || !(CTX.me && p.id === CTX.me.id); }).map(function (p) { return p.id; }); }
  function startRun() {
    var T = typesOf(setup.type), kinds = ["quiz", "en2m", "m2en", "listen"].filter(function (k) { return T[k]; }), V = shuffle((DATA.vocab || []).filter(function (v) { return setup.mods.indexOf(v.lesson) >= 0; })), Q = shuffle(DATA.questions.filter(function (q) { return setup.mods.indexOf(q.lesson) >= 0; })), qs = [], vi = 0, qi = 0, guard = 0;
    function pick4(v, key) {   /* 3 đáp án nhiễu: ưu tiên cùng module, không trùng nghĩa */
      var same = V.filter(function (x) { return x !== v && x.lesson === v.lesson && x[key] !== v[key]; }), rest = V.filter(function (x) { return x !== v && x.lesson !== v.lesson && x[key] !== v[key]; }), o = [v[key]];
      shuffle(same).concat(shuffle(rest)).forEach(function (x) { if (o.length < 4 && o.indexOf(x[key]) < 0) o.push(x[key]); });
      return shuffle(o);
    }
    while (qs.length < setup.n && guard++ < 400 && kinds.length) {
      var k = kinds[Math.floor(Math.random() * kinds.length)];
      if (k === "quiz") {
        var q = Q[qi++]; if (!q) { kinds.splice(kinds.indexOf("quiz"), 1); continue; }
        var idx = shuffle(q.opts.map(function (_, i) { return i; }));
        qs.push({ t: q.q, o: idx.map(function (i) { return q.opts[i]; }), a: idx.indexOf(q.a), exp: q.exp || "", sec: setup.sec, k: "quiz" }); continue;
      }
      var v = V[vi++]; if (!v || V.length < 4) { ["en2m", "m2en", "listen"].forEach(function (x) { var i = kinds.indexOf(x); if (i >= 0) kinds.splice(i, 1); }); continue; }
      var exp = v.en + " = " + v.vi;
      if (k === "m2en") { var o1 = pick4(v, "en"); qs.push({ t: "Thuật ngữ nào có nghĩa: " + v.vi, o: o1, a: o1.indexOf(v.en), exp: exp, sec: setup.secV, k: k, say: v.en }); }
      else { var o2 = pick4(v, "vi"); qs.push({ t: k === "listen" ? "Nghe thuật ngữ rồi chọn nghĩa đúng" : v.en, o: o2, a: o2.indexOf(v.vi), exp: exp, sec: setup.secV, k: k, say: v.en, hide: k === "listen" }); }
    }
    if (!qs.length) return;
    H = { cor: {}, wr: {}, auto: setup.auto !== false, say: setup.say !== false, hp: setup.hp !== false, run: Date.now() + "-" + Math.random().toString(36).slice(2, 6), qs: qs, i: -1, sec: setup.sec, ans: {}, score: {}, last: {}, need: [], names: {} };
    (CTX.players || []).forEach(function (p) { H.names[p.id] = { name: p.name, avatar: p.avatar }; H.score[p.id] = 0; });
    nextQ();
  }
  function playersMap() { var m = {}; (CTX.players || []).forEach(function (p) { if (H.hp !== false || !(CTX.me && p.id === CTX.me.id)) m[p.id] = { name: p.name, avatar: p.avatar }; }); Object.keys(H.ans).forEach(function (id) { if (!m[id]) m[id] = H.names[id] || {}; }); return m; }
  function snap() {
    var q = H.qs[H.i] || { t: "", o: [], a: 0, exp: "" }, base = { run: H.run, ph: H.ph, i: H.i, n: H.qs.length, q: { t: q.t, o: q.o, say: q.say || "", hide: q.hide ? 1 : 0, k: q.k || "quiz", auto: H.say === false ? 0 : 1 }, tot: H.sec, rem: H.ph === "q" ? Math.max(0, (H.tEnd - Date.now()) / 1000) : 0, got: Object.keys(H.ans).length, ids: Object.keys(H.ans), pl: playersMap() };
    if (H.ph === "q") base.board = Object.keys(base.pl).map(function (id) { var n = base.pl[id] || {}; return { id: id, name: n.name || "?", avatar: n.avatar || "", pts: H.score[id] || 0, last: 0, c: H.cor[id] || 0, w: H.wr[id] || 0 }; }).sort(function (a, b) { return b.pts - a.pts; });
    if (H.ph === "rev") base.nx = H.revEnd ? Math.max(0, (H.revEnd - Date.now()) / 1000) : 0;
    if (H.ph === "rev" || H.ph === "end") { base.ans = q.a; base.exp = q.exp; base.cnt = H.cnt; base.board = H.board; base.picks = {}; Object.keys(base.pl).forEach(function (id) { base.picks[id] = H.ans[id] ? H.ans[id].c : null; }); }
    return base;
  }
  var PKEY = "qz-pick-v1-" + GID;
  function loadPick(run, i) { try { var o = JSON.parse(sessionStorage.getItem(PKEY) || "null"); return o && o.run === run && o.i === i ? o.c : null; } catch (e) { return null; } }
  function skey() { return "qz-host-v1-" + GID + ":" + (CTX.room || ""); }   /* ván đã lưu khoá theo phòng */
  function saveH() { try { if (H) sessionStorage.setItem(skey(), JSON.stringify({ at: Date.now(), H: H, ui: "run" })); else if (setup && !ov.hidden) sessionStorage.setItem(skey(), JSON.stringify({ at: Date.now(), ui: "setup", setup: setup })); } catch (e) {} }
  function clearSaved() { try { sessionStorage.removeItem(skey()); } catch (e) {} }
  var restored = false;
  function tryRestore() {
    if (restored || H || !CTX.isHost || !CTX.inRoom || !CTX.room) return; restored = true;
    var o; try { o = JSON.parse(sessionStorage.getItem(skey()) || "null"); } catch (e) { o = null; } if (!o || Date.now() - o.at > 3 * 3600 * 1000) return;
    if (o.ui === "setup") { setup = o.setup; showSetup(); return; }
    if (o.ui === "run" && o.H) {
      H = o.H; setup = setup || { mods: [], n: 10, sec: 20, secV: 10, hp: H.hp !== false, say: H.say !== false, type: "mix" };
      if (H.ph === "q") { if (Date.now() >= H.tEnd) { reveal(); } else { pushState(); clearInterval(hbT); hbT = setInterval(pushState, 2000); } } else if (H.ph === "rev" && H.auto && H.revEnd) { var left = H.revEnd - Date.now(); if (left <= 0) nextQ(); else { H.autoT = setTimeout(function () { if (H && H.ph === "rev") nextQ(); }, left); pushState(); } } else pushState();
    }
  }
  function adminSync() {
    if (!CTX.isHost) return;
    if (!H) { toParent({ type: "sw-admin", p: { on: false, kind: GID } }); return; }
    toParent({ type: "sw-admin", p: { on: true, kind: GID, i: Math.max(0, H.i), n: H.qs.length, phase: H.ph, auto: !!H.auto, players: (H.ph === "rev" || H.ph === "end" ? H.board : board()) || [] } });
  }
  function pushState() { if (!H) return; var s = snap(); send(s); adminSync(); Z = Object.assign({}, s, { tEnd: H.tEnd, nxEnd: H.revEnd || 0, my: H.my }); saveH(); render(); }
  function nextQ() {
    if (H) { clearTimeout(H.autoT); H.revEnd = 0; }
    H.i++; if (H.i >= H.qs.length) return finish();
    H.sec = H.qs[H.i].sec || H.sec; H.ph = "q"; H.ans = {}; H.my = null; H.tEnd = Date.now() + H.sec * 1000; H.t0 = Date.now(); H.need = expectIds(); H.last = {};
    pushState(); clearInterval(hbT); hbT = setInterval(pushState, 2000);
  }
  function board() {
    return Object.keys(H.score).map(function (id) { var n = H.names[id] || {}; return { id: id, name: n.name || "?", avatar: n.avatar || "", pts: H.score[id], last: H.last[id] || 0, c: H.cor[id] || 0, w: H.wr[id] || 0 }; }).sort(function (a, b) { return b.pts - a.pts; });
  }
  function reveal() {
    if (!H || H.ph !== "q") return;
    var q = H.qs[H.i]; H.ph = "rev"; H.cnt = [0, 0, 0, 0];
    Object.keys(H.score).forEach(function (id) { var a0 = H.ans[id]; if (a0 && a0.c === q.a) H.cor[id] = (H.cor[id] || 0) + 1; else H.wr[id] = (H.wr[id] || 0) + 1; });
    Object.keys(H.ans).forEach(function (id) { var a = H.ans[id]; H.cnt[a.c] = (H.cnt[a.c] || 0) + 1; if (a.c === q.a) { var pts = Math.round(1000 - 500 * Math.min(1, a.ms / (H.sec * 1000))); H.score[id] = (H.score[id] || 0) + pts; H.last[id] = pts; } });
    H.board = board(); clearTimeout(H.autoT); H.revEnd = 0;
    if (H.auto) { var ms = (q.k === "quiz" ? 7000 : 4000) + (H.hp === false ? 0 : 0); H.revEnd = Date.now() + ms; H.autoT = setTimeout(function () { if (H && H.ph === "rev") nextQ(); }, ms); }
    pushState();
  }
  function finish() { H.ph = "end"; H.board = board(); H.last = {}; H.board.forEach(function (r) { r.last = 0; }); pushState(); }
  function closeRun() { clearInterval(hbT); clearSaved(); if (H) clearTimeout(H.autoT); if (H) send({ run: H.run, ph: "close" }); H = null; Z = null; adminSync(); if (CTX.isHost && CTX.inRoom) { showSetup(); return; }   /* host tắt ván -> về màn thiết lập "Chơi cả phòng" (giữ cài đặt), không rơi ra trang chủ thẻ */
    ov.hidden = true; fab.hidden = !(CTX.isHost && CTX.inRoom); }
  function hostGot(a) {   /* người chơi gửi đáp án */
    if (!H || H.ph !== "q" || a.run !== H.run || a.i !== H.i) return;   /* người chơi có thể đổi đáp án khi còn giờ: ghi đè lần chọn trước */
    H.names[a.pid] = { name: a.name, avatar: a.avatar }; if (H.score[a.pid] == null) H.score[a.pid] = 0;
    H.ans[a.pid] = { c: a.c, ms: Math.max(0, +a.ms || 0) };
    var need = (H.need || []).concat(expectIds());   /* người có mặt lúc mở câu + người đang trong phòng (vào trễ cũng được chờ, không chiếm chỗ người khác) */
    if (Object.keys(H.ans).length && need.every(function (id) { return H.ans[id]; })) reveal(); else pushState();
  }

  /* ---------- sự kiện ---------- */
  ov.addEventListener("click", function (e) {
    var b = e.target.closest("[data-q]"); if (!b || b.disabled) return; var a = b.dataset.q, me = CTX.me || {};
    if (a === "quit") { if (H) { if (confirm(tx("Đóng lớp cho cả phòng?"))) closeRun(); } else { ov.hidden = true; toParent({ type: "sw-leave" }); } }
    else if (a === "setupx") { ov.hidden = true; fab.hidden = false; clearSaved(); }
    else if (a === "table") showTable(b.dataset.id);
    else if (a === "back") showSetup();
    else if (a === "sayw") speak(b.dataset.w);
    else if (a === "mute") { SND.mute = !SND.mute; saveSnd(); if (SND.mute) { try { speechSynthesis.cancel(); } catch (x) {} } render(); }
    else if (a === "lesson") { try { window.open(b.dataset.u, "_blank", "noopener"); } catch (x) {} }
    else if (a === "all") { setup.mods = lessonsList().map(function (l) { return l.id; }); showSetup(); }
    else if (a === "none") { setup.mods = []; showSetup(); }
    else if (a === "one") { e.stopPropagation(); setup.mods = [b.dataset.id]; var hp0 = $("#qhp"); setup.hp = hp0 ? hp0.checked : setup.hp; startRun(); }
    else if (a === "mod") { var i = setup.mods.indexOf(b.dataset.id); if (i >= 0) setup.mods.splice(i, 1); else setup.mods.push(b.dataset.id); showSetup(); }
    else if (a === "n") { setup.n = +b.dataset.v; showSetup(); } else if (a === "sec") { setup.sec = +b.dataset.v; showSetup(); } else if (a === "secv") { setup.secV = +b.dataset.v; showSetup(); }
    else if (a === "type") { setup.types[b.dataset.v] = !setup.types[b.dataset.v]; showSetup(); }
    else if (a === "say") { if (Z && Z.q && Z.q.say) speak(Z.q.say); }
    else if (a === "go") { var hp = $("#qhp"); setup.hp = hp ? hp.checked : true; startRun(); }
    else if (a === "users" || a === "copy") toParent({ type: "sw-do", a: a });
    else if (a === "lock") reveal(); else if (a === "next") nextQ(); else if (a === "close") { if (confirm(tx("Kết thúc lớp cho cả phòng?"))) closeRun(); }
    else if (a === "pick" && Z && Z.ph === "q") {   /* còn giờ thì đổi được đáp án: máy host/chủ phòng ghi đè lần chọn trước */
      var k = +b.dataset.k, used = Math.max(0, (Z.tot || 0) * 1000 - rem() * 1000); Z.my = k;
      if (!H) { try { sessionStorage.setItem(PKEY, JSON.stringify({ run: Z.run, i: Z.i, c: k })); } catch (x) {} }
      if (H) { H.my = k; hostGot({ run: H.run, i: H.i, pid: me.id, name: me.name, avatar: me.avatar, c: k, ms: used }); } else send({ t: "qa", run: Z.run, i: Z.i, pid: me.id, name: me.name || "", avatar: me.avatar || "", c: k, ms: used });
      render();
    }
  });
  ov.addEventListener("change", function (e) {
    var t = e.target, v = +t.value;
    if (t.id === "qvol") { SND.vol = v; saveSnd(); return; }
    if (t.id === "qhp") setup.hp = t.checked; else if (t.id === "qsay") setup.say = t.checked; else if (t.id === "qauto") setup.auto = t.checked;
    else if (t.id === "qn") { setup.n = Math.max(1, Math.min(60, v || 10)); setTimeout(showSetup, 0); } else if (t.id === "qsec") { setup.sec = Math.max(5, Math.min(120, v || 20)); setTimeout(showSetup, 0); } else if (t.id === "qsecv") { setup.secV = Math.max(3, Math.min(60, v || 10)); setTimeout(showSetup, 0); }
    else if (t.id === "qtype") { setup.type = t.value; setTimeout(showSetup, 0); }
  });
  fab.addEventListener("click", showSetup);
  window.addEventListener("message", function (e) {
    var d = e.data; if (e.origin !== location.origin || !d || typeof d.type !== "string") return;
    if (d.type === "sw-ctx") { if (d.room) { if (lastRoom && d.room !== lastRoom) { location.reload(); return; } lastRoom = d.room; }   /* đổi phòng mà khung còn sống -> nạp lại, không mang ván phòng cũ sang */ CTX = { inRoom: !!d.inRoom, isHost: !!d.isHost, me: d.me || null, players: d.players || [], room: d.room || "" }; if (!Z && !H) fab.hidden = !(CTX.isHost && CTX.inRoom) || !ov.hidden; tryRestore(); if (shownLang !== uiL()) { shownLang = uiL(); paintFab(); if (Z) render(); else if (!ov.hidden) showSetup(); } }
    else if (d.type === "sw-stop" && CTX.isHost && H) closeRun();   /* host chuyển sang thẻ khác */
    else if (d.type === "sw-cmd" && H) {   /* lệnh từ thẻ ⚙ Quản trị của game */
      if (d.cmd === "end") closeRun(); else if (d.cmd === "next") { if (H.ph === "q") reveal(); else if (H.ph === "rev") nextQ(); } else if (d.cmd === "auto") { H.auto = !!d.v; if (!H.auto) { clearTimeout(H.autoT); H.revEnd = 0; } pushState(); }
    }
    else if (d.type === "sw-qz" && d.p) {
      var p = d.p; if (p.game !== GID) return;
      if (p.t === "qa") { if (H) hostGot(p); return; }
      if (H) return;   /* host tự giữ trạng thái của mình */
      if (p.ph === "close") { var was = !!Z; Z = null; ov.hidden = true; if (was) toParent({ type: "sw-leave" }); return; }
      var keepMy = Z && Z.run === p.run && Z.i === p.i ? Z.my : null;
      if (keepMy == null) keepMy = p.picks && CTX.me && p.picks[CTX.me.id] != null ? p.picks[CTX.me.id] : loadPick(p.run, p.i);
      Z = Object.assign({}, p, { tEnd: Date.now() + (p.rem || 0) * 1000, nxEnd: p.nx ? Date.now() + p.nx * 1000 : 0, my: keepMy });
      render();
    }
  });
  /* màu sáng/tối theo TRANG GAME bên ngoài (không theo hệ điều hành) -> màn người chơi giống hệt màn host */
  function syncTheme() {
    try {
      var bg = getComputedStyle(window.parent.document.body).backgroundColor, m = String(bg).match(/[\d.]+/g); if (!m || m.length < 3) return;
      if (m.length > 3 && +m[3] === 0) return;
      var lum = (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255;
      document.documentElement.setAttribute("data-theme", lum < 0.5 ? "dark" : "light");
    } catch (e) {}
  }
  syncTheme(); setInterval(syncTheme, 3000);
  setInterval(function () { toParent({ type: "sw-hello", kind: "dm" }); }, 2500); toParent({ type: "sw-hello", kind: "dm" });
  var focusOn = false;   /* đang làm bài lớp (host đang chạy ván hoặc người chơi đang ở câu hỏi) -> báo trang game thu gọn thanh trên/dưới (TJ 2026-10-15) */
  setInterval(function () { var on = !!((H && H.ph !== "end") || (Z && Z.ph !== "end" && Z.ph !== "close")); if (on !== focusOn) { focusOn = on; toParent({ type: "sw-focus", on: on }); } }, 300);
})();
