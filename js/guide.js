/* 📘 Hướng dẫn chủ phòng riêng — hiện NGAY TRONG game (màn #s-guide), không dẫn ra ngoài (TJ 2026-12-07).
   Theo ngôn ngữ giao diện: en / vi / es / zh (tiếng khác dùng bản English). Sửa nội dung: chỉ sửa chữ trong GUIDE, giữ cấu trúc {h, p | ol | ul}. */
(function (w) {
  "use strict";
  var GUIDE = {
    en: {
      title: "📘 Room owner guide",
      intro: "Your room has a fixed code and link. Players join from your link; you run the games.",
      parts: [
        { h: "1. Open your room", ol: [
          "Open your personal owner link (🔑). It goes straight into the Game screen as the host 👑.",
          "If it says the host is not in the room yet, wait a few seconds or tap “👑 Take host on this device”."] },
        { h: "2. Invite players", ul: [
          "In tab ⚙ Settings, tap “🔗 Copy invite link” and send it to your players (Zalo, Messenger, email…).",
          "Players type a name once; next time the link remembers them."] },
        { h: "3. Pick the lesson", ol: [
          "Left columns: choose a Notebook, then tick one or more Pages on the right.",
          "Tab “📦 Lessons”: tick the Blocks you want, or press “🎮 Play game →” / “🎧 Dictation →” on a Block to start at once.",
          "No Block ticked = the whole topic is played."] },
        { h: "4. Settings (tab ⚙ Settings)", ul: [
          "Play style: Same question (everyone together), Free, Race, Relaxed.",
          "Question type, seconds per question, total time, scoring, teams.",
          "Your settings are remembered for next time."] },
        { h: "5. Languages", ul: [
          "🌐 Language (top): only changes the screen text.",
          "“Show meanings in”: each person picks their native language for meanings.",
          "Dictation: each person can choose the language they learn, unless you tick 🔒 for the whole room."] },
        { h: "6. During and after the game", ul: [
          "Press ▶ Start. Players answer on their own phones.",
          "📜 History & Rankings: results of your room only.",
          "👥 Manage players: copy a player's personal link, rename or merge accounts that only play in your room."] },
        { p: "Need help? Message TJ." }
      ]
    },
    vi: {
      title: "📘 Hướng dẫn chủ phòng",
      intro: "Phòng của bạn có mã và link cố định. Người chơi vào bằng link của bạn; bạn điều khiển ván chơi.",
      parts: [
        { h: "1. Mở phòng", ol: [
          "Mở link riêng của chủ phòng (🔑). Link vào thẳng màn Game, bạn là host 👑.",
          "Nếu báo host chưa vào phòng, chờ vài giây hoặc bấm “👑 Lấy quyền host về máy này”."] },
        { h: "2. Mời người chơi", ul: [
          "Ở tab ⚙ Cài đặt, bấm “🔗 Copy link mời” rồi gửi cho người chơi (Zalo, Messenger, email…).",
          "Người chơi gõ tên 1 lần; lần sau link tự nhớ."] },
        { h: "3. Chọn bài", ol: [
          "Cột bên trái: chọn Notebook, rồi tick 1 hay nhiều Page ở cột phải.",
          "Tab “📦 Bài học”: tick các Block muốn chơi, hoặc bấm “🎮 Chơi game →” / “🎧 Dictation →” trên 1 Block để vào chơi ngay.",
          "Không tick Block nào = chơi cả chủ đề."] },
        { h: "4. Cài đặt (tab ⚙ Cài đặt)", ul: [
          "Kiểu chơi: Cùng 1 câu (cả phòng cùng lúc), Tự do, Đua, Thong thả.",
          "Dạng câu hỏi, số giây mỗi câu, tổng thời gian, cách tính điểm, chia đội.",
          "Cài đặt được nhớ cho lần sau."] },
        { h: "5. Ngôn ngữ", ul: [
          "🌐 Language (trên cùng): chỉ đổi chữ trên màn hình.",
          "“Nghĩa hiển thị bằng”: mỗi người tự chọn tiếng mẹ đẻ để xem nghĩa.",
          "Dictation: mỗi người tự chọn tiếng mình học, trừ khi bạn tick 🔒 ép cả phòng."] },
        { h: "6. Trong và sau ván", ul: [
          "Bấm ▶ Bắt đầu. Người chơi trả lời trên điện thoại của mình.",
          "📜 Lịch sử & Xếp hạng: chỉ tính phòng của bạn.",
          "👥 Quản lý người chơi: copy link riêng của từng người, đổi tên / gộp tài khoản chỉ chơi ở phòng bạn."] },
        { p: "Cần giúp? Nhắn TJ." }
      ]
    },
    es: {
      title: "📘 Guía para el anfitrión de la sala",
      intro: "Tu sala tiene un código y un enlace fijos. Los jugadores entran con tu enlace; tú diriges las partidas.",
      parts: [
        { h: "1. Abre tu sala", ol: [
          "Abre tu enlace personal de anfitrión (🔑). Entra directamente en la pantalla de Juego como anfitrión 👑.",
          "Si dice que el anfitrión aún no está en la sala, espera unos segundos o pulsa “👑 Tomar el control en este dispositivo”."] },
        { h: "2. Invita a los jugadores", ul: [
          "En la pestaña ⚙ Ajustes, pulsa “🔗 Copiar enlace de invitación” y envíalo a tus jugadores (WhatsApp, Messenger, correo…).",
          "Los jugadores escriben su nombre una vez; la próxima vez el enlace los recuerda."] },
        { h: "3. Elige la lección", ol: [
          "Columnas de la izquierda: elige un Notebook y marca una o varias Pages a la derecha.",
          "Pestaña “📦 Lecciones”: marca los Blocks que quieras, o pulsa “🎮 Jugar →” / “🎧 Dictado →” en un Block para empezar enseguida.",
          "Si no marcas ningún Block, se juega todo el tema."] },
        { h: "4. Ajustes (pestaña ⚙ Ajustes)", ul: [
          "Modo de juego: Misma pregunta (todos a la vez), Libre, Carrera, Tranquilo.",
          "Tipo de pregunta, segundos por pregunta, tiempo total, puntuación, equipos.",
          "Tus ajustes se guardan para la próxima vez."] },
        { h: "5. Idiomas", ul: [
          "🌐 Language (arriba): solo cambia el texto de la pantalla.",
          "“Mostrar significados en”: cada persona elige su lengua materna para los significados.",
          "Dictado: cada persona puede elegir el idioma que aprende, salvo que marques 🔒 para toda la sala."] },
        { h: "6. Durante y después de la partida", ul: [
          "Pulsa ▶ Empezar. Los jugadores responden en su propio móvil.",
          "📜 Historial y clasificación: solo resultados de tu sala.",
          "👥 Gestionar jugadores: copia el enlace personal de un jugador, cambia el nombre o une cuentas que solo juegan en tu sala."] },
        { p: "¿Necesitas ayuda? Escribe a TJ." }
      ]
    },
    zh: {
      title: "📘 房主使用指南",
      intro: "你的房间有固定的房间码和链接。玩家通过你的链接进入，由你主持游戏。",
      parts: [
        { h: "1. 打开你的房间", ol: [
          "打开你的房主专属链接（🔑），会直接进入游戏界面，你就是主持人 👑。",
          "如果提示主持人还没进房间，请等几秒，或点“👑 在此设备上接管主持”。"] },
        { h: "2. 邀请玩家", ul: [
          "在“⚙ 设置”标签中点“🔗 复制邀请链接”，发给你的玩家（微信、Messenger、邮件等）。",
          "玩家只需输入一次名字，下次打开链接会自动记住。"] },
        { h: "3. 选择课程", ol: [
          "左侧栏：选择一个 Notebook，再在右侧勾选一个或多个 Page。",
          "“📦 课程”标签：勾选想玩的 Block，或在某个 Block 上点“🎮 开始游戏 →” / “🎧 听写 →”立即开始。",
          "不勾选任何 Block = 玩整个主题。"] },
        { h: "4. 设置（“⚙ 设置”标签）", ul: [
          "玩法：同一题（全房间一起）、自由、竞速、轻松。",
          "题型、每题秒数、总时间、计分方式、分组。",
          "你的设置会被记住，下次继续使用。"] },
        { h: "5. 语言", ul: [
          "🌐 Language（顶部）：只改变界面文字。",
          "“释义显示语言”：每个人选择自己的母语来看释义。",
          "听写：每个人可以选择自己学习的语言，除非你勾选 🔒 统一全房间。"] },
        { h: "6. 游戏中与游戏后", ul: [
          "点 ▶ 开始。玩家在自己的手机上作答。",
          "📜 历史与排名：只统计你的房间。",
          "👥 管理玩家：复制玩家的专属链接，重命名或合并只在你房间玩的账号。"] },
        { p: "需要帮助？请联系 TJ。" }
      ]
    }
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function html(lang) {
    var g = GUIDE[lang] || GUIDE.en, h = "<h1>" + esc(g.title) + '</h1><p class="g-sub">' + esc(g.intro) + "</p>";
    g.parts.forEach(function (p) {
      if (p.h) h += "<h3>" + esc(p.h) + "</h3>";
      if (p.ol) h += "<ol>" + p.ol.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>";
      if (p.ul) h += "<ul>" + p.ul.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
      if (p.p) h += "<p>" + esc(p.p) + "</p>";
    });
    return h;
  }
  w.RoomGuide = { html: html };
})(window);
