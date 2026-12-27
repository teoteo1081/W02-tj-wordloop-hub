/* context.js — Tự sinh đoạn văn ngữ cảnh chứa toàn bộ từ trong Block.
   Từ vựng được bọc trong [dấu ngoặc vuông] để lát nữa tô màu + karaoke. */
(function (w) {
  "use strict";

  var OPENERS = [
    "At the quarterly planning meeting, the department head reminded everyone that the team must {0} before the end of the month.",
    "The project report opened with a clear warning: without a solid plan, no one can {0} on time.",
    "During the onboarding session, the new staff were told that their first task was to {0}."
  ];

  var MIDDLES = [
    "The manager explained that {0} is the part most teams underestimate.",
    "Several colleagues asked how to {0} without slowing the whole process down.",
    "According to the supervisor, any delay in {0} would affect the following quarter.",
    "In practice, the fastest teams treat {0} as a daily habit rather than an emergency.",
    "The training material gives a simple example of {0} in a real office situation.",
    "One senior member noted that {0} appears in almost every client conversation.",
    "The checklist reminds staff to double-check {0} before sending anything out.",
    "A short case study shows what happens when a company ignores {0} for too long.",
    "Most of the questions in the feedback survey were about {0}.",
    "The final section of the handbook covers {0} in more detail.",
    "New staff are told on day one that {0} is never optional.",
    "The report from head office singled out {0} as the biggest win of the year.",
    "Nobody on the floor argues about {0} any more; it is simply how the work is done.",
    "During the audit, the inspector asked twice about {0}."
  ];

  var CLOSERS = [
    "By reviewing these terms at the right moments — ten minutes, twenty-four hours, one week, one month — the whole set moves from short-term memory into long-term memory.",
    "Read the passage aloud once more, then cover the Vietnamese column and try to recall each term from memory.",
    "Say each term out loud in a full sentence of your own; that single step doubles what you remember tomorrow."
  ];

  var TITLES = [
    "A Week at Halloran & Pike",
    "Notes from the Monday Planning Meeting",
    "What the New Handbook Actually Says",
    "Inside the Operations Department",
    "The Quarterly Review, Explained",
    "How the Best Teams Stay on Schedule"
  ];

  var SOURCES = [
    "Bài đọc tự sinh từ đúng 10 từ trong Block này — mỗi từ nằm trong một câu riêng để tiện luyện đọc và làm bài thi cuối bài.",
    "Đoạn văn ngữ cảnh do hệ thống dựng từ danh sách từ của Block — dùng để đọc, nghe và kiểm tra lại.",
    "Ngữ cảnh mẫu sinh tự động: toàn bộ từ vựng của Block đều xuất hiện ít nhất một lần."
  ];

  /* BẢN TIẾNG VIỆT của từng mẫu câu, xếp đúng thứ tự với mẫu tiếng Anh.
     Nhờ vậy app dịch được câu trong bài kiểm tra mà KHÔNG cần mạng, không
     cần API dịch — vì câu nào cũng do chính app sinh ra từ mẫu này. */
  var OPENERS_VI = [
    "Trong buổi họp kế hoạch quý, trưởng bộ phận nhắc mọi người rằng cả nhóm phải {0} trước cuối tháng.",
    "Bản báo cáo dự án mở đầu bằng một lời cảnh báo rõ ràng: không có kế hoạch chắc chắn thì không ai {0} đúng hạn.",
    "Trong buổi định hướng nhân viên mới, các bạn được cho biết việc đầu tiên phải làm là {0}."
  ];

  var MIDDLES_VI = [
    "Quản lý giải thích rằng {0} mới là phần mà hầu hết các nhóm đánh giá thấp.",
    "Vài đồng nghiệp hỏi làm sao để {0} mà không làm chậm cả quy trình.",
    "Theo lời người giám sát, bất kỳ chậm trễ nào ở khâu {0} cũng sẽ ảnh hưởng tới quý sau.",
    "Trên thực tế, những nhóm nhanh nhất coi {0} là thói quen hằng ngày chứ không phải chuyện khẩn cấp.",
    "Tài liệu đào tạo đưa ra một ví dụ đơn giản về {0} trong tình huống văn phòng có thật.",
    "Một thành viên kỳ cựu nhận xét rằng {0} xuất hiện trong gần như mọi cuộc trao đổi với khách hàng.",
    "Bản kiểm tra nhắc nhân viên rà lại {0} một lần nữa trước khi gửi bất cứ thứ gì ra ngoài.",
    "Một tình huống thực tế ngắn cho thấy điều gì xảy ra khi công ty bỏ mặc {0} quá lâu.",
    "Phần lớn câu hỏi trong bản khảo sát phản hồi đều xoay quanh {0}.",
    "Phần cuối của cuốn cẩm nang trình bày kỹ hơn về {0}.",
    "Nhân viên mới được dặn ngay ngày đầu rằng {0} là việc không bao giờ được bỏ qua.",
    "Báo cáo từ trụ sở chính nêu bật {0} là thành quả lớn nhất trong năm.",
    "Ở dưới xưởng không ai tranh cãi về {0} nữa; đơn giản đó là cách công việc vẫn chạy.",
    "Trong đợt kiểm toán, thanh tra viên hỏi tới hai lần về {0}."
  ];

  function pick(arr, i) { return arr[i % arr.length]; }
  function fill(tpl, term) { return tpl.replace("{0}", term); }

  /* Đưa mẫu câu về dạng có {{GAP}} để so khớp với câu trong đề thi */
  function gapForm(tpl) { return tpl.replace("{0}", "{{GAP}}").trim(); }

  w.Context = {
    /* Tiêu đề + dòng nguồn của bài đọc (không lưu, tính lại theo seed) */
    titleFor: function (seed) { return pick(TITLES, (seed | 0)); },
    sourceFor: function (seed) { return pick(SOURCES, (seed | 0)); },

    /* words: [{term, meaning_vi, ...}] -> chuỗi có [đánh dấu] */
    generate: function (words, seed) {
      var terms = (words || []).map(function (x) { return x.term; }).filter(Boolean);
      if (!terms.length) return "Block này chưa có từ vựng nào.";

      var s = (seed == null ? Math.floor(Math.random() * 997) : seed);

      /* MỖI TỪ MỘT MẪU CÂU KHÁC NHAU.
         Trước đây dùng offset (s + idx) rồi (s + idx + 5) nên hai từ khác nhau
         có thể rơi vào cùng một mẫu -> đề thi hiện ra hai câu y hệt nhau.
         Giờ chạy tuần tự (s + i) nên với <= MIDDLES.length từ là không trùng. */
      var sentences = [fill(pick(OPENERS, s), "[" + terms[0] + "]")];
      for (var i = 1; i < terms.length; i++) {
        sentences.push(fill(pick(MIDDLES, s + i), "[" + terms[i] + "]"));
      }

      /* Chia đoạn: đoạn đầu 4 câu, các đoạn sau 3 câu */
      var paras = [], idx = 0, take = 4;
      while (idx < sentences.length) {
        paras.push(sentences.slice(idx, idx + take).join(" "));
        idx += take;
        take = 3;
      }

      /* Kết bài */
      paras.push(pick(CLOSERS, s));
      return paras.join("\n\n");
    },

    /* DỊCH CÂU TRONG ĐỀ THI SANG TIẾNG VIỆT.
       Câu nào cũng sinh ra từ một mẫu cố định, nên chỉ cần dò xem nó khớp
       mẫu số mấy rồi lấy bản tiếng Việt tương ứng, thay chỗ trống bằng
       nghĩa của từ. Không cần mạng, không cần API dịch.
         textWithGap : câu có {{GAP}}
         term        : từ đúng
         meaningVi   : nghĩa tiếng Việt của từ (không có thì dùng chính từ) */
    translate: function (textWithGap, term, meaningVi, viMap) {
      /* Bài đọc do AI sinh: đã có sẵn bản dịch từng câu theo từ (viMap),
         dùng thẳng, không cần dò khớp mẫu câu. */
      if (viMap) {
        var hit = viMap[String(term || "").toLowerCase()];
        if (hit) return hit;
      }

      var t = String(textWithGap || "").trim();
      var slot = meaningVi ? ("« " + meaningVi + " »") : ("« " + term + " »");

      var i;
      for (i = 0; i < OPENERS.length; i++) {
        if (gapForm(OPENERS[i]) === t) return fill(OPENERS_VI[i], slot);
      }
      for (i = 0; i < MIDDLES.length; i++) {
        if (gapForm(MIDDLES[i]) === t) return fill(MIDDLES_VI[i] || "", slot);
      }
      return "";     /* câu lạ (đoạn văn cũ / tự sửa) -> không dịch bừa */
    },

    /* ═══════════ SINH BÀI ĐỌC BẰNG AI (OpenAI ưu tiên, Gemini dự phòng) ═══
       OpenAI: cần window.APP_CONFIG.OPENAI_API_KEY (đặt trong
       js/keys.local.js, KHÔNG commit lên git — chỉ tồn tại trên máy local
       của TJ, "tiền thật" nên không đưa lên web live). Gọi thẳng từ
       trình duyệt tới api.openai.com — không có backend riêng.
       Gemini: KHÔNG còn gọi thẳng Google với key trong config.js nữa (key
       kiểu đó bị Google tự thu hồi liên tục vì repo Public) — giờ gọi qua
       Supabase Edge Function gemini-proxy (supabase/functions/gemini-proxy),
       key thật nằm server-side dưới dạng Supabase secret. Client chỉ cần
       cfg.SUPABASE_URL/SUPABASE_ANON_KEY (luôn có ở Cloud mode) để gọi
       proxy — dùng được ở CẢ web live lẫn máy local, không cần key riêng
       cho từng máy nữa. Xem Context._callProvider/_callGemini/_callOpenAI.
       Trả về CHUỖI để lưu y hệt chỗ dùng Context.generate(): văn bản có
       [đánh dấu] + một khối JSON ẩn phía sau (ngăn bởi META_SEP) chứa
       bản dịch từng câu + tiêu đề + nguồn, để đọc lại đúng như lúc sinh. */
    META_SEP: "\n<<<TJWL_META>>>\n",

    parseMeta: function (raw) {
      var s = String(raw || "");
      var i = s.indexOf(w.Context.META_SEP);
      if (i < 0) return { marked: s, vi: null, title: null, source: null, ai: false, pasted: false, claude: false, provider: null, origin: null, cost_usd: null };
      var meta = {};
      try { meta = JSON.parse(s.slice(i + w.Context.META_SEP.length)) || {}; } catch (e) { meta = {}; }
      return {
        marked: s.slice(0, i),
        vi: meta.vi || null,
        title: meta.title || null,
        source: meta.source || null,
        officialUrl: meta.officialUrl || null,
        toc: Array.isArray(meta.toc) ? meta.toc : null,   /* Notebook "PDF file": tên từng trang PDF (renderPdfInline ở detail.js) */
        fullReading: meta.fullReading || null,
        openReading: meta.openReading === true,
        ai: !!meta.ai,
        pasted: !!meta.pasted,
        claude: !!meta.claude,
        provider: meta.provider || null,  /* "openai" | "gemini" | null — chỉ có ý nghĩa khi ai===true */
        origin: meta.origin || null,      /* "local" | "web" | null — máy nào gọi AI lúc sinh bài này */
        cost_usd: (typeof meta.cost_usd === "number") ? meta.cost_usd : null   /* ước tính USD OpenAI đã tốn — null nếu Gemini/không phải AI */
      };
    },

    /* ═══════════ HẠ TẦNG GỌI AI: PHÂN LOẠI LỖI RÕ RÀNG ═══════════
       Mọi lỗi ném ra từ đây đều có thêm 3 field để nơi gọi (detail.js/
       app.js) hiển thị đúng nguyên nhân cho người dùng THẤY NGAY trên
       giao diện (không chỉ console.warn):
         err.kind     : "network" (mất mạng/không kết nối được) |
                        "timeout" (máy chủ nhận request nhưng không trả
                        lời kịp trong 25s) | "api" (máy chủ AI trả lỗi rõ
                        ràng — sai key, hết hạn mức, hết tiền...) |
                        "empty" (200 OK nhưng nội dung rỗng/bị lọc) |
                        "no_key" (chưa cấu hình key nào cả)
         err.provider : "openai" | "gemini" | null
         err.status   : mã HTTP nếu có (vd 401, 429, 500) */
    _fetchAI: async function (url, opts, provider) {
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, 25000);
      try {
        return await fetch(url, Object.assign({ signal: ctrl.signal }, opts));
      } catch (e) {
        var err = new Error(
          e.name === "AbortError"
            ? (provider + ": máy chủ nhận yêu cầu nhưng không phản hồi kịp trong 25 giây (timeout)")
            : (provider + ": không kết nối được internet/máy chủ AI")
        );
        err.kind = e.name === "AbortError" ? "timeout" : "network";
        err.provider = provider;
        throw err;
      } finally {
        clearTimeout(timer);
      }
    },
    _apiError: function (provider, status, bodyText) {
      var err = new Error(provider + ": lỗi API (mã " + status + ") — " + String(bodyText || "").slice(0, 180));
      err.kind = "api"; err.provider = provider; err.status = status;
      return err;
    },

    /* Đơn giá OpenAI ước tính (USD / 1 triệu token) — gõ tay, KHÔNG có API
       nào tự tra giá real-time, nên nếu OpenAI đổi bảng giá thì số này cũ
       đi cho tới khi ai đó sửa lại tay. Chỉ áp dụng khi provider là OpenAI
       (Gemini free tier = luôn 0đ). Model không có trong bảng -> coi như
       giá gpt-4o-mini (rẻ nhất, ước tính an toàn ở mức thấp). */
    OPENAI_PRICING: {
      "gpt-4o-mini": { in: 0.15, out: 0.60 },
      "gpt-4o": { in: 2.50, out: 10.00 },
      "gpt-4.1-mini": { in: 0.40, out: 1.60 },
      "gpt-4.1": { in: 2.00, out: 8.00 }
    },

    /* Riêng tài khoản TJ (profile id thật, KHÔNG đổi được qua UI) luôn ưu
       tiên OpenAI trước Gemini — TJ yêu cầu 2026-09-13, áp dụng CẢ web lẫn
       local (khác các user khác vẫn Gemini-trước như thường). Xem
       _callProvider bên dưới. */
    TJ_USER_ID: "f3fd95c9-06e8-4d39-b6f2-efc113d436cf",
    /* Chi phí ước tính (USD) của LẦN GỌI OPENAI THÀNH CÔNG GẦN NHẤT — null
       nếu lần thành công gần nhất là Gemini (free) hoặc chưa gọi lần nào.
       generateAI() đọc biến này ngay sau _callProvider() để ghi vào
       meta.cost_usd, hiện lên UI cho TJ biết bài nào tốn bao nhiêu tiền
       thật (theo yêu cầu "note ra được tốn bao nhiêu đô cho mỗi bài"). */
    _lastCostUsd: null,

    /* Gọi Gemini QUA PROXY (supabase/functions/gemini-proxy) — KHÔNG còn
       gọi thẳng Google với key nằm trong config.js nữa. Lý do: key trần
       trong config.js (repo Public) đã bị Google TỰ ĐỘNG THU HỒI 3 LẦN
       LIÊN TIẾP trong ~24 tiếng (kể cả sau khi giới hạn domain trong Cloud
       Console) — restriction chỉ giới hạn ai DÙNG ĐƯỢC key, không ngăn
       được GitHub/Google secret-scanning coi lộ key là sự cố cần thu hồi
       ngay. Giờ GEMINI_API_KEY chỉ tồn tại dưới dạng Supabase secret
       (server-side), không client nào (web live lẫn máy local) cần biết
       giá trị thật nữa — xem chi tiết trong file proxy.
       TỰ THỬ LẠI tối đa 3 lần khi Google báo 503/429 (quá tải tạm thời —
       hay gặp với model "flash" free tier giờ cao điểm, KHÔNG phải lỗi
       key/code) — đợi 1.5s/3s/6s giữa các lần, chỉ thật sự báo lỗi cho
       người dùng nếu thử hết cả 3 lần vẫn không được. */
    /* quotaCtx: { userId, blockId } — CHỈ để proxy chấm "giới hạn 3 Block
       AI/ngày cho user thường" (xem gemini-proxy/index.ts) — Admin (kiểm
       tra lại THẬT trên server qua bảng profiles, không tin cờ admin gửi
       từ client) không bị giới hạn. Thiếu userId (chưa đăng nhập Cloud,
       chỉ hồ sơ máy) -> proxy bỏ qua hẳn việc chấm quota, coi như free
       (không định danh được để giới hạn). */
    _callGemini: async function (cfg, sys, user, quotaCtx) {
      if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) {
        var noProxy = new Error("gemini: cần chạy Cloud mode (có SUPABASE_URL/SUPABASE_ANON_KEY) để gọi qua proxy");
        noProxy.kind = "api"; noProxy.provider = "gemini";
        throw noProxy;
      }
      /* "gemini-3.6-flash" (model mới nhất) có free-tier CỰC THẤP — chỉ
         20 request/ngày/dự án (đã hit 429 thật, quotaId
         "GenerateRequestsPerDayPerProjectPerModel-FreeTier", limit 20) —
         không đủ dùng thật. "gemini-3.5-flash-lite" có quota RIÊNG (tính
         theo từng model) và cao hơn nhiều, vẫn hoàn toàn free — đổi mặc
         định sang model này (đã verify qua proxy thật, không bị 429). */
      var model = cfg.GEMINI_MODEL || "gemini-3.5-flash-lite";
      var url = cfg.SUPABASE_URL.replace(/\/$/, "") + "/functions/v1/gemini-proxy";
      var body = JSON.stringify({
        model: model, sys: sys, user: user,
        user_id: (quotaCtx && quotaCtx.userId) || null,
        block_id: (quotaCtx && quotaCtx.blockId) || null
      });
      var headers = {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + cfg.SUPABASE_ANON_KEY,
        "apikey": cfg.SUPABASE_ANON_KEY
      };

      var lastErr = null;
      for (var attempt = 0; attempt < 3; attempt++) {
        if (attempt > 0) await new Promise(function (r) { setTimeout(r, 1500 * Math.pow(2, attempt - 1)); });
        var res;
        try {
          res = await w.Context._fetchAI(url, { method: "POST", headers: headers, body: body }, "gemini");
        } catch (e) { lastErr = e; if (e.kind !== "network") break; continue; }   /* mất mạng thoáng qua -> thử lại; timeout thì dừng luôn */
        if (res.ok) {
          var data = await res.json();
          var cand = data.candidates && data.candidates[0];
          var raw = cand && cand.content && cand.content.parts && cand.content.parts[0] && cand.content.parts[0].text;
          if (raw) { w.Context._lastCostUsd = 0; return raw; }   /* Gemini free tier -> luôn 0đ */
          lastErr = new Error("gemini: trả về rỗng (có thể bị chặn bởi bộ lọc an toàn nội dung)");
          lastErr.kind = "empty"; lastErr.provider = "gemini";
          break;   /* rỗng không phải lỗi quá tải -> thử lại vô ích, dừng ngay */
        }
        var errText = await res.text().catch(function () { return ""; });
        /* Proxy tự chặn ở 403 kèm {kind:"quota_user"} khi user thường đã
           dùng đủ 3 Block AI hôm nay (xem gemini-proxy/index.ts) — dừng
           ngay, KHÔNG thử lại, và KHÔNG rơi về OpenAI (xem _callProvider)
           để giới hạn có ý nghĩa thật, không bị lách qua nhà cung cấp khác. */
        try {
          var errJson = JSON.parse(errText);
          if (errJson && errJson.kind === "quota_user") {
            lastErr = new Error(errJson.error || "Đã dùng hết lượt AI hôm nay");
            lastErr.kind = "quota_user"; lastErr.provider = "gemini";
            break;
          }
        } catch (e) { /* không phải JSON -> lỗi thường, xử lý như cũ bên dưới */ }
        lastErr = w.Context._apiError("gemini", res.status, errText);
        if (res.status !== 503 && res.status !== 429) break;   /* lỗi khác (key sai, quota hết...) -> dừng ngay, thử lại vô ích */
      }
      throw lastErr;
    },

    /* Gọi OpenAI — cần có credit trong tài khoản (không miễn phí như
       Gemini). Không tự thử lại nhiều lần như Gemini (OpenAI hiếm khi
       503 tạm thời kiểu free-tier), chỉ thử lại đúng 1 lần nếu lỗi 500+
       (server OpenAI trục trặc thoáng qua), lỗi 4xx (401/429 hết tiền,
       sai key...) thì báo ngay, thử lại vô ích.
       2026-09-13 (TJ yêu cầu "cất OpenAI trong Supabase luôn, cho user
       dùng chung"): CHUYỂN QUA PROXY (supabase/functions/openai-proxy),
       y hệt Gemini — OPENAI_API_KEY giờ CHỈ tồn tại dưới dạng Supabase
       secret, không client nào cần biết giá trị thật nữa. `cfg.OPENAI_API_KEY`
       (js/keys.local.js) vẫn được GIỮ làm đường gọi TRỰC TIẾP dự phòng
       (chỉ dùng khi máy KHÔNG chạy Cloud mode — vd test Node thuần không
       có SUPABASE_URL) — máy có cả 2 thì proxy luôn được ưu tiên vì đó là
       đường DÙNG CHUNG được cho mọi user, không riêng máy này. */
    _callOpenAI: async function (cfg, sys, user, quotaCtx) {
      var model = cfg.OPENAI_MODEL || "gpt-4o-mini";
      var viaProxy = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
      var url, headers, body;
      if (viaProxy) {
        url = cfg.SUPABASE_URL.replace(/\/$/, "") + "/functions/v1/openai-proxy";
        headers = {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + cfg.SUPABASE_ANON_KEY,
          "apikey": cfg.SUPABASE_ANON_KEY
        };
        body = JSON.stringify({
          model: model, sys: sys, user: user,
          user_id: (quotaCtx && quotaCtx.userId) || null,
          block_id: (quotaCtx && quotaCtx.blockId) || null
        });
      } else {
        url = "https://api.openai.com/v1/chat/completions";
        headers = { "Authorization": "Bearer " + cfg.OPENAI_API_KEY, "Content-Type": "application/json" };
        body = JSON.stringify({
          model: model, temperature: 0.9, response_format: { type: "json_object" },
          messages: [{ role: "system", content: sys }, { role: "user", content: user }]
        });
      }

      var lastErr = null;
      for (var attempt = 0; attempt < 2; attempt++) {
        if (attempt > 0) await new Promise(function (r) { setTimeout(r, 2000); });
        var res;
        try {
          res = await w.Context._fetchAI(url, { method: "POST", headers: headers, body: body }, "openai");
        } catch (e) { lastErr = e; break; }   /* network/timeout -> không cần thử lại, báo luôn cho rõ */
        if (res.ok) {
          var data = await res.json();
          var raw = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
          if (raw) {
            /* Tính chi phí ước tính từ usage token thật OpenAI trả về —
               chỉ ước tính (bảng giá gõ tay ở OPENAI_PRICING), không phải
               số tiền chính xác OpenAI trừ (còn tuỳ giảm giá/khuyến mãi
               tài khoản), nhưng đủ để TJ ước lượng đại khái. */
            var usage = data.usage || {};
            var price = w.Context.OPENAI_PRICING[model] || w.Context.OPENAI_PRICING["gpt-4o-mini"];
            w.Context._lastCostUsd = (usage.prompt_tokens || 0) / 1e6 * price.in + (usage.completion_tokens || 0) / 1e6 * price.out;
            return raw;
          }
          lastErr = new Error("openai: trả về rỗng"); lastErr.kind = "empty"; lastErr.provider = "openai";
          break;
        }
        var errText = await res.text().catch(function () { return ""; });
        /* Proxy chặn ở 403 kèm {kind:"quota_user"} giống gemini-proxy (xem
           _callGemini) — dừng ngay, không thử lại. */
        try {
          var errJson = JSON.parse(errText);
          if (errJson && errJson.kind === "quota_user") {
            lastErr = new Error(errJson.error || "Đã dùng hết lượt AI hôm nay");
            lastErr.kind = "quota_user"; lastErr.provider = "openai";
            break;
          }
        } catch (eParse) { /* không phải JSON quota -> lỗi thường, xử lý như cũ bên dưới */ }
        /* 401 = sai/hết hạn key, 429 = hết hạn mức hoặc hết tiền — cả 2 đều
           KHÔNG thử lại vô ích. Chỉ thử lại khi 500+ (lỗi tạm thời phía OpenAI). */
        lastErr = w.Context._apiError("openai", res.status, errText);
        if (res.status < 500) break;
      }
      throw lastErr;
    },

    /* "web" (hostname thật, vd GitHub Pages) hay "local" (file:// hoặc
       localhost/127.0.0.1 — kể cả không có "location" như chạy qua Node
       script) — dùng để CHỌN THỨ TỰ nhà cung cấp bên dưới VÀ để ghi
       meta.origin trong generateAI(). */
    _isWebOrigin: function () {
      try {
        return !!(typeof location !== "undefined" && location.hostname &&
          location.hostname !== "localhost" && location.hostname !== "127.0.0.1");
      } catch (e) { return false; }
    },

    /* Chọn nhà cung cấp — ĐỔI 2026-09-13 (TJ chốt lại rõ ràng: "ưu tiên
       gemini nha", sau khi đã cho OpenAI chạy qua proxy dùng CHUNG được
       cho mọi user, không còn lý do gì để máy TJ tự ưu tiên OpenAI riêng
       nữa như quyết định 2026-09-11 cũ — đã BỎ hẳn phân biệt theo máy
       local/web ở dưới). GEMINI (free, qua proxy) LUÔN được thử TRƯỚC
       nếu có Cloud mode (cfg.SUPABASE_URL/SUPABASE_ANON_KEY, không cần
       GEMINI_API_KEY client-side) — OpenAI CHỈ còn là DỰ PHÒNG khi Gemini
       lỗi (hoặc dùng thẳng nếu máy không có Cloud mode nhưng có
       OPENAI_API_KEY riêng, xem _callOpenAI).
       NGOẠI LỆ THÊM 2026-09-13 (cùng ngày, TJ yêu cầu thêm sau đó): riêng
       đúng account TJ (so quotaCtx.userId với Context.TJ_USER_ID — id
       thật, không đổi được qua UI) thì lật ngược lại, OpenAI thử TRƯỚC,
       Gemini là dự phòng — áp dụng CẢ web lẫn local (miễn có OPENAI_API_KEY
       khả dụng, local qua js/keys.local.js hoặc web qua openai-proxy nếu
       đã set secret). Mọi account khác vẫn Gemini-trước như trên, không
       đổi gì.
       Trừ đúng 1 trường hợp (áp dụng cho nhánh Gemini-trước, KHÔNG áp dụng
       cho nhánh TJ ở trên): Gemini từ chối vì "quota_user" (user thường đã
       dùng đủ 3 Block AI hôm nay — quota CHUNG cho cả 2 nhà cung cấp, xem
       checkQuota() trong cả 2 proxy) thì KHÔNG rơi qua OpenAI — nếu không,
       giới hạn đó vô nghĩa với máy có sẵn OPENAI_API_KEY.
       Không có cả 2 thì báo rõ "chưa cấu hình" (kind: "no_key").
       Ghi lại _lastProvider ("gemini"/"openai") NGAY KHI THÀNH CÔNG — để
       generateAI() lưu vào meta.provider, giúp TJ biết bài nào tốn tiền
       OpenAI thật, bài nào chỉ chạy Gemini free (kiểm soát chi phí). */
    _lastProvider: null,
    _callProvider: async function (cfg, sys, user, quotaCtx) {
      var hasOpenAI = !!(cfg && (cfg.OPENAI_API_KEY || (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY)));
      var hasGeminiProxy = !!(cfg && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
      if (!hasOpenAI && !hasGeminiProxy) {
        var noKey = new Error("Chưa cấu hình OpenAI key (js/keys.local.js) và cũng chưa chạy Cloud mode để gọi Gemini qua proxy");
        noKey.kind = "no_key";
        throw noKey;
      }

      var isTJ = !!(quotaCtx && quotaCtx.userId === w.Context.TJ_USER_ID);
      if (isTJ && hasOpenAI) {
        try {
          var rTJ = await w.Context._callOpenAI(cfg, sys, user, quotaCtx);
          w.Context._lastProvider = "openai";
          return rTJ;
        } catch (eOpenAI0) {
          if (!hasGeminiProxy) throw eOpenAI0;
          try {
            var rTJ2 = await w.Context._callGemini(cfg, sys, user, quotaCtx);
            w.Context._lastProvider = "gemini";
            return rTJ2;
          } catch (eGemini0) {
            /* Cả 2 đều lỗi -> báo lỗi của OpenAI (nhà cung cấp CHÍNH của TJ),
               kèm ghi chú để không mất thông tin Gemini. */
            eOpenAI0.message += " (Gemini dự phòng cũng lỗi: " + eGemini0.message + ")";
            throw eOpenAI0;
          }
        }
      }

      if (hasGeminiProxy) {
        try {
          var r1 = await w.Context._callGemini(cfg, sys, user, quotaCtx);
          w.Context._lastProvider = "gemini";
          return r1;
        } catch (eGemini) {
          if (eGemini.kind === "quota_user") throw eGemini;   /* hết lượt hôm nay -> báo thẳng, không lách qua OpenAI */
          if (!hasOpenAI) throw eGemini;
          try {
            var r2 = await w.Context._callOpenAI(cfg, sys, user, quotaCtx);
            w.Context._lastProvider = "openai";
            return r2;
          } catch (eOpenAI) {
            /* Cả 2 đều lỗi -> báo lỗi của Gemini (nhà cung cấp CHÍNH), kèm
               ghi chú để không mất thông tin OpenAI. */
            eGemini.message += " (OpenAI dự phòng cũng lỗi: " + eOpenAI.message + ")";
            throw eGemini;
          }
        }
      }
      var r3 = await w.Context._callOpenAI(cfg, sys, user, quotaCtx);
      w.Context._lastProvider = "openai";
      return r3;
    },

    /* Gọi AI + JSON.parse, TỰ ĐỘNG GỌI LẠI 1 LẦN nếu model trả JSON hỏng
       (2026-09-15 — bug thật TJ gặp: dán câu hỏi "What does discipline
       mean to you?" cho generateFrameworkAnalysis, gpt-4o-mini thỉnh
       thoảng trả JSON lỗi cú pháp giữa chừng — response CÀNG dài/CÀNG
       nhiều field (7 framework × ~9 field từ khi thêm linking_words) thì
       càng dễ gặp, không tái hiện được ổn định (thử lại y hệt input có
       lúc ra JSON hợp lệ, có lúc không — bản chất xác suất của LLM, không
       phải lỗi cú pháp cố định trong prompt). GỌI LẠI (không phải parse
       lại chuỗi cũ — chuỗi hỏng thì hỏng luôn) là cách chuẩn xử lý kiểu
       lỗi này thay vì bắt user tự bấm lại (mỗi lần bấm lại tạo 1 Batch
       rỗng mới nếu lỗi, xem doAiFramework rollback trong app.js). */
    _callProviderJSON: async function (cfg, sys, user, quotaCtx, retries) {
      retries = retries == null ? 1 : retries;
      var lastErr;
      for (var attempt = 0; attempt <= retries; attempt++) {
        var raw = await w.Context._callProvider(cfg, sys, user, quotaCtx);
        try {
          return JSON.parse(raw);
        } catch (e) {
          lastErr = e;
        }
      }
      throw new Error("AI trả JSON không hợp lệ (đã tự thử lại " + (retries + 1) + " lần) — " + lastErr.message + ". Thử lại sau hoặc rút ngắn câu hỏi.");
    },

    /* Như _callProviderJSON, nhưng validateFn(parsed) được gọi thêm sau khi
       JSON.parse OK — validateFn throw Error thì coi như lượt gọi này hỏng,
       GỌI LẠI TOÀN BỘ (không chỉ parse lại) y như lỗi JSON hỏng cú pháp.
       (2026-09-15 — bug thật thứ 2 TJ gặp SAU KHI đã có _callProviderJSON:
       lượt gọi trả JSON HỢP LỆ nhưng chỉ có 4/7 framework — cùng bản chất
       xác suất LLM như JSON hỏng cú pháp, chỉ khác chỗ hỏng, nên xử lý
       giống nhau: gọi lại toàn bộ, không bắt user tự bấm lại.) */
    _callProviderJSONValidated: async function (cfg, sys, user, quotaCtx, validateFn, retries) {
      retries = retries == null ? 1 : retries;
      var lastErr;
      for (var attempt = 0; attempt <= retries; attempt++) {
        try {
          var parsed = await w.Context._callProviderJSON(cfg, sys, user, quotaCtx, 0);
          validateFn(parsed);
          return parsed;
        } catch (e) {
          lastErr = e;
        }
      }
      throw lastErr;
    },

    /* Vietnamese-hoá 1 lỗi AI để in thẳng lên giao diện cho người dùng
       thấy (không chỉ console) — dùng ở mọi nơi gọi generateAI/extractVocab/
       enrichWords. Trả về {title, detail} — title ngắn để làm tiêu đề
       banner, detail là câu giải thích đầy đủ hơn. */
    describeError: function (e) {
      var provider = (e && e.provider) ? e.provider.toUpperCase() : "AI";
      switch (e && e.kind) {
        case "no_key": return { title: "Chưa cấu hình API key", detail: e.message };
        case "quota_user": return { title: "Đã hết lượt AI hôm nay", detail: e.message || "Tài khoản thường chỉ được nhờ AI viết bài cho tối đa 3 Block khác nhau mỗi ngày — thử lại vào ngày mai, hoặc nhờ Admin." };
        case "network": return { title: provider + ": không kết nối được", detail: "Kiểm tra lại mạng internet của máy này rồi thử lại." };
        case "timeout": return { title: provider + ": quá thời gian chờ", detail: "Máy chủ đã nhận yêu cầu nhưng không trả lời kịp trong 25 giây — thường do mạng chậm hoặc máy chủ AI đang quá tải, thử lại sau." };
        case "empty": return { title: provider + ": trả về rỗng", detail: "Có thể bị bộ lọc nội dung chặn — thử lại hoặc đổi bối cảnh." };
        case "api":
          var hint = "";
          if (e.status === 401) hint = " — key sai hoặc đã hết hạn/bị thu hồi.";
          else if (e.status === 429) hint = " — hết hạn mức (quota) hoặc hết tiền trong tài khoản.";
          else if (e.status >= 500) hint = " — máy chủ AI đang gặp sự cố, thử lại sau.";
          return { title: provider + ": lỗi API (mã " + e.status + ")", detail: (e.message || "") + hint };
        default: return { title: "Lỗi không xác định", detail: (e && e.message) || String(e) };
      }
    },

    /* Escape ký tự đặc biệt của regex trong 1 chuỗi thường */
    _reEsc: function (s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); },

    /* Tìm & bọc [..] quanh từng term trong 1 đoạn văn xuôi liền mạch (không
       phải kiểu "mỗi từ 1 câu" nữa). Khớp theo ranh giới từ (\b), không
       chồng lên vùng đã đánh dấu trước đó (đề phòng 1 từ là từ con của
       từ khác, ví dụ "cost" nằm trong "irreversible cost"). Từ nào AI lỡ
       quên / đổi dạng không tìm thấy -> chèn thêm câu ngắn ở cuối bài,
       để không vỡ cơ chế điền từ & bài thi cuối bài. */
    _markTerms: function (passageText, terms) {
      var text = String(passageText || "");
      var claimed = [], matches = [];

      /* Duyệt từ DÀI XUỐNG NGẮN — không phải theo thứ tự trong mảng gốc.
         Nếu 1 từ đơn (vd "cost") match trước 1 cụm dài chứa nó (vd
         "irreversible cost") theo đúng thứ tự trong danh sách vocab, nó
         sẽ chiếm mất đúng đoạn ký tự đó, khiến cụm dài bị coi là overlap
         rồi bị đẩy ra câu phụ ở cuối bài thay vì nằm tự nhiên trong câu. */
      var byLenDesc = terms.slice().sort(function (a, b) { return String(b).length - String(a).length; });

      byLenDesc.forEach(function (term) {
        var re;
        try { re = new RegExp("\\b" + w.Context._reEsc(term) + "\\b", "i"); }
        catch (e) { return; }
        var m = re.exec(text);
        if (!m) return;
        var start = m.index, end = start + m[0].length;
        var overlap = claimed.some(function (r) { return start < r[1] && end > r[0]; });
        if (overlap) return;
        matches.push({ start: start, end: end, term: term, matched: m[0] });
        claimed.push([start, end]);
      });
      matches.sort(function (a, b) { return a.start - b.start; });

      var out = "", last = 0;
      matches.forEach(function (m) {
        out += text.slice(last, m.start) + "[" + m.matched + "]";
        last = m.end;
      });
      out += text.slice(last);

      var found = {};
      matches.forEach(function (m) { found[m.term.toLowerCase()] = 1; });
      var missing = terms.filter(function (t) { return !found[t.toLowerCase()]; });
      if (missing.length) {
        out += "\n\n" + missing.map(function (t) {
          return "One more word to remember here: [" + t + "].";
        }).join(" ");
      }
      return out;
    },

    /* Mô tả độ khó cho 3 khe bài đọc — chữ trong đoạn văn XUNG QUANH từ
       vựng khó/dễ khác nhau, còn số lượng/chọn từ vựng thì luôn giữ
       nguyên (đề bài yêu cầu — không đổi cấp độ chính các từ đang học). */
    DIFFICULTY: {
      easy:   "DỄ (A2-B1): câu ngắn 10-15 từ, cấu trúc đơn giản, từ xung quanh (ngoài từ vựng đang học) đều là từ cơ bản thường gặp",
      medium: "TRUNG BÌNH (B1-B2): câu 15-20 từ, có thể dùng mệnh đề phụ, từ xung quanh ở mức thông dụng-khá",
      hard:   "KHÓ (B2-C1): câu dài 20-28 từ, dùng cấu trúc phức tạp (mệnh đề quan hệ, đảo ngữ, câu ghép nhiều vế), từ xung quanh nâng cao hơn"
    },

    /* Kho bối cảnh + văn phong + góc nhìn — TỰ CHỌN NGẪU NHIÊN ở phía code
       (không nhờ AI "tự nghĩ ra cho đa dạng") rồi ép thẳng vào prompt mỗi
       lần sinh bài. Lý do: nếu chỉ đưa AI 1 câu gợi ý chung chung, model
       (nhất là bản "flash" nhẹ/rẻ) có xu hướng LUÔN quay lại đúng vài chủ
       đề "an toàn" quen thuộc (họp hành văn phòng...) dù nhiệt độ đã cao —
       ép random cứng ở code mới chắc chắn đổi bài mỗi lần. */
    SETTINGS: [
      "một chuyến du lịch/phượt xa nhà", "bữa tiệc gia đình nhiều thế hệ",
      "một trận đấu thể thao nghiệp dư", "phòng thí nghiệm/nghiên cứu khoa học",
      "một quán cà phê nhỏ trong hẻm", "chuyến bay bị hoãn ở sân bay",
      "dự án khởi nghiệp công nghệ", "một khu chợ đêm địa phương",
      "buổi phỏng vấn xin việc", "chuyến thám hiểm/leo núi",
      "lớp học nấu ăn cuối tuần", "một bệnh viện/phòng khám thú y",
      "buổi biểu diễn âm nhạc đường phố", "vụ mất tích của một con thú cưng",
      "cuộc thi nấu ăn truyền hình", "một hiệu sách cũ sắp đóng cửa",
      "chuyến đi biển với bạn bè", "công trường xây dựng đang gấp rút",
      "một lớp học online xuyên múi giờ", "câu chuyện khởi nghiệp thất bại rồi gượng dậy"
    ],
    STYLES: [
      "kể chuyện ngôi thứ nhất (tôi)", "tường thuật báo chí khách quan",
      "nhật ký cá nhân", "lời kể lại của một nhân vật phụ",
      "bài blog chia sẻ trải nghiệm", "đối thoại xen lẫn tường thuật"
    ],

    /* Mẫu prompt MẶC ĐỊNH (phần "viết gì" — không gồm hướng dẫn schema
       JSON, cái đó luôn cố định để không vỡ parsing dù user chỉnh prompt
       tuỳ ý). Placeholder code tự thay lúc gọi: {{TOPIC_HINT}} (tên
       Notebook/Section — CHỈ là gợi ý yếu), {{PICK}} (số 1-3 random),
       {{AVOID}} (tiêu đề các bài đã có của Block, để khỏi lặp), {{STYLE}},
       {{DIFF}}, {{WORDLIST}}; {{SETTING}} vẫn còn thay được cho ai tự viết
       prompt cũ. Thiếu {{WORDLIST}} thì generateAI() tự nối danh sách từ
       vào cuối. Hiện ở UI thành ô textarea cạnh nút "🔄 Tạo lại".
       ĐỔI 2026-09-24 (TJ: "sao nó cứ Survival hoài vậy?"): bản cũ ép 1
       SETTING random (sân bay, tiệc...) + ép tên Notebook làm "CHỦ ĐỀ NỘI
       DUNG CHÍNH" — Notebook tên "SURVIVAL" nên bài nào cũng ra chuyện
       sinh tồn, còn SETTING random thì lệch hẳn nghĩa bộ từ. Giờ chủ đề
       suy ra từ CHÍNH nghĩa bộ từ; độ đa dạng giữ bằng cách bắt AI tự nghĩ
       3 kịch bản khác nhau rồi viết theo đúng số {{PICK}} code random
       (không để model tự chọn — model hay chọn phương án an toàn nhất). */
    DEFAULT_PROMPT_TEMPLATE:
      "Viết một BÀI ĐỌC HIỂU tiếng Anh hoàn chỉnh, TỰ NHIÊN, dài khoảng 450–550 từ: ĐÚNG 5 " +
      "đoạn văn (ngăn cách bằng 1 dòng trống), MỖI ĐOẠN 90–110 từ.\n\n" +
      "BƯỚC 1 — TÌM CHỦ ĐỀ TỪ CHÍNH BỘ TỪ VỰNG: đọc kỹ nghĩa + định nghĩa của TẤT CẢ từ vựng " +
      "bên dưới, xác định lĩnh vực / tình huống đời thực mà các từ này HAY XUẤT HIỆN CÙNG NHAU " +
      "nhất (vd: hợp đồng, bồi thường, điều khoản → pháp lý/kinh doanh; triệu chứng, kê đơn → " +
      "khám bệnh; ngân sách, chiến dịch, chuyển đổi → marketing). Chủ đề bài đọc PHẢI đến từ " +
      "chính bộ từ này, sao cho mỗi từ được dùng ĐÚNG NGHĨA đã cho mà không gượng ép.\n" +
      "Nếu bộ từ trải nhiều lĩnh vực, chọn 1 tình huống đời thực đủ rộng để chứa hết (vd 1 ngày " +
      "làm việc của 1 nhân vật, 1 cuộc trò chuyện giữa 2 người bạn, 1 bài báo tổng hợp) — không " +
      "ép từ vào chủ đề lệch nghĩa.\n" +
      "Tên thư mục người học đặt cho bộ từ này: \"{{TOPIC_HINT}}\". Đây CHỈ LÀ NHÃN tự đặt, thường " +
      "KHÔNG mô tả nội dung (vd \"SURVIVAL\", \"TJ\", \"Batch 3\"). Chỉ dùng nếu nó THẬT SỰ khớp " +
      "với nghĩa bộ từ; không khớp thì BỎ QUA hoàn toàn, tuyệt đối không viết về chữ trong tên " +
      "thư mục.\n\n" +
      "BƯỚC 2 — ĐA DẠNG HOÁ: nghĩ ra 3 kịch bản KHÁC HẲN NHAU (khác nhân vật, địa điểm, mục đích, " +
      "tình tiết) đều hợp với chủ đề ở bước 1, rồi viết bài theo ĐÚNG kịch bản số {{PICK}}. " +
      "Tránh các kịch bản nhàm chán kiểu \"họp văn phòng\" trừ khi bộ từ thật sự cần.\n" +
      "{{AVOID}}\n" +
      "VĂN PHONG: {{STYLE}}.\n" +
      "ĐỘ KHÓ của câu văn xung quanh (không phải độ khó của từ vựng cần học, cái đó giữ " +
      "nguyên): {{DIFF}}.\n\n" +
      "BƯỚC 3 — LỒNG TỪ VỰNG: bài đọc PHẢI chứa TẤT CẢ các từ sau, mỗi từ xuất hiện ĐÚNG MỘT " +
      "LẦN, NGUYÊN VĂN (không chia động từ, không đổi số ít/nhiều), dùng ĐÚNG NGHĨA ghi kèm, " +
      "xen kẽ tự nhiên — KHÔNG dồn nhiều từ vào 1 câu, KHÔNG viết kiểu mỗi từ 1 câu rời rạc, " +
      "để bài trôi chảy như văn viết thật. Ngữ cảnh quanh mỗi từ phải đủ rõ để người đọc đoán " +
      "được nghĩa của từ đó:\n\n{{WORDLIST}}",

    /* words: [{term, meaning_vi, def_en}] -> Promise<string> (đã kèm meta).
       Sinh MỘT BÀI ĐỌC LIỀN MẠCH (~450-550 từ) chứ không phải kiểu "mỗi từ 1
       câu rời" — từ vựng chỉ là điểm neo xen giữa văn xuôi tự nhiên.
       difficulty: "easy" | "medium" | "hard" — ĐỂ TRỐNG/undefined thì TỰ
       RANDOM 1 trong 3 mức (đa dạng hoá độ khó câu văn xung quanh giữa các
       lần sinh, không cần UI chọn — UI chọn độ khó đã bị bỏ trước đây vì
       "hong có tác dụng", đây là random NGẦM, không hiện lựa chọn nào cho
       user). Chỉ ảnh hưởng ĐỘ KHÓ CÂU/TỪ XUNG QUANH, số từ vẫn ~500, vẫn
       đủ hết từ vựng của Block như nhau ở cả 3 mức.
       promptOverride: chuỗi thay cho DEFAULT_PROMPT_TEMPLATE nếu user tự
       sửa trong ô prompt cạnh nút "🔄 Tạo lại" — để trống/undefined thì
       dùng mẫu mặc định.
       topicHint: gợi ý CHỦ ĐỀ/LĨNH VỰC GỐC của bộ từ này (vd tên Notebook/
       Section — "Digital Marketing", "TOEIC Reading"...) — có thì bài đọc
       sẽ nghiêng nội dung về đúng lĩnh vực đó thay vì hoàn toàn random
       theo SETTINGS; để trống/undefined thì bỏ qua, chỉ dùng SETTINGS.
       (Từ 2026-09-24 topicHint chỉ còn là GỢI Ý YẾU — xem chú thích ở
       DEFAULT_PROMPT_TEMPLATE; chủ đề thật suy ra từ nghĩa bộ từ.)
       avoidTitles: tiêu đề các bài đã có của Block (bài đang dùng +
       candidates) — AI được dặn không lặp lại kịch bản đó. */
    generateAI: async function (words, cfg, difficulty, promptOverride, topicHint, quotaCtx, avoidTitles) {
      var terms = (words || []).map(function (x) { return x.term; }).filter(Boolean);
      if (!terms.length) throw new Error("Block chưa có từ vựng");
      /* KHÔNG tự check "chưa có key" ở đây — để _callProvider() làm việc đó,
         vì nó ném lỗi có đủ `.kind = "no_key"` cho describeError() hiển thị
         đúng thông báo trên UI (check trùng ở đây từng ném Error thường,
         thiếu field .kind, khiến UI hiện "Lỗi không xác định" sai). */
      var DIFF_KEYS = ["easy", "medium", "hard"];
      var diffKey = w.Context.DIFFICULTY[difficulty] ? difficulty : DIFF_KEYS[Math.floor(Math.random() * DIFF_KEYS.length)];
      var diffDesc = w.Context.DIFFICULTY[diffKey];

      var setting = w.Context.SETTINGS[Math.floor(Math.random() * w.Context.SETTINGS.length)];
      var style = w.Context.STYLES[Math.floor(Math.random() * w.Context.STYLES.length)];

      var wordList = words.map(function (x) {
        return "- " + x.term +
          (x.meaning_vi ? " (nghĩa: " + x.meaning_vi + ")" : "") +
          (x.def_en ? " — " + x.def_en : "");
      }).join("\n");

      var template = (promptOverride && String(promptOverride).trim()) ? String(promptOverride) : w.Context.DEFAULT_PROMPT_TEMPLATE;
      var pick = 1 + Math.floor(Math.random() * 3);
      var avoid = (avoidTitles || []).filter(Boolean).slice(-8);
      var avoidText = avoid.length
        ? "Block này ĐÃ CÓ các bài sau — viết kịch bản MỚI, không lặp lại nhân vật/tình tiết của chúng: " +
          avoid.map(function (t) { return "\"" + t + "\""; }).join(", ") + ".\n"
        : "";
      var body = template
        .replace(/\{\{SETTING\}\}/g, setting)
        .replace(/\{\{STYLE\}\}/g, style)
        .replace(/\{\{DIFF\}\}/g, diffDesc)
        .replace(/\{\{TOPIC_HINT\}\}/g, String(topicHint || "").trim() || "(không có)")
        .replace(/\{\{PICK\}\}/g, String(pick))
        .replace(/\{\{AVOID\}\}\n?/g, avoidText);
      /* Nếu prompt tự sửa lỡ xoá mất {{WORDLIST}} -> vẫn nối danh sách từ
         vào cuối, tránh gọi AI mà thiếu hẳn từ vựng thật của Block. */
      body = body.indexOf("{{WORDLIST}}") >= 0 ? body.replace(/\{\{WORDLIST\}\}/g, wordList) : (body + "\n\n" + wordList);

      var sys = "Bạn là trợ lý viết bài đọc hiểu tiếng Anh để luyện từ vựng cho người Việt học " +
        "tiếng Anh. Luôn trả lời DUY NHẤT một object JSON đúng schema được yêu cầu, không thêm " +
        "chữ nào khác, không dùng markdown code fence.";
      var user = body +
        "\n\nSau khi viết xong, với MỖI từ ở trên, ghi lại bản dịch tiếng Việt của ĐÚNG câu trong " +
        "bài chứa từ đó (chỉ câu đó thôi, không phải cả đoạn).\n\n" +
        "Đặt thêm 1 tiêu đề tiếng Anh ngắn (5–8 từ), 1 dòng tiếng Việt nêu chủ đề chung bạn đã " +
        "suy ra từ bộ từ ở BƯỚC 1 (topic_vi), và 1 dòng mô tả nguồn bằng tiếng Việt.\n\n" +
        "NHẮC LẠI: passage_en PHẢI có ĐÚNG 5 đoạn, mỗi đoạn 90–110 từ (tổng TỐI THIỂU 450 từ " +
        "tiếng Anh — bài ngắn hơn là không đạt) — phát triển câu chuyện bằng chi tiết, cảm xúc, hội thoại, đừng tóm tắt.\n\n" +
        "Trả về đúng schema JSON sau, không thêm trường khác:\n" +
        '{"topic_vi":"...", "title":"...", "source_vi":"...", "passage_en":"...", ' +
        '"translations":[{"term":"...","vi":"..."}]}';

      w.Context._lastCostUsd = null;   /* reset để không lỡ giữ số cũ nếu lần này ném lỗi trước khi gọi xong */
      var raw = await w.Context._callProvider(cfg, sys, user, quotaCtx);
      var parsed = JSON.parse(raw);
      if (!parsed.passage_en) throw new Error("Thiếu 'passage_en' trong JSON trả về");

      var marked = w.Context._markTerms(parsed.passage_en, terms);

      var viMap = {};
      (parsed.translations || []).forEach(function (t) {
        if (t && t.term && t.vi) viMap[String(t.term).toLowerCase()] = t.vi;
      });

      /* provider: "openai" | "gemini" — ghi lại đúng nhà cung cấp THẬT SỰ
         vừa sinh bài này (đọc từ _callProvider ở trên) để TJ kiểm soát
         chi phí (OpenAI trả phí, Gemini free) — hiện ở badge nguồn bài đọc.
         origin: "local" | "web" — máy nào gọi (dựa vào location.hostname,
         không có "location" thì coi là "local" — đúng cho trường hợp chạy
         qua Node script, xem tools/ hoặc lịch sử phiên làm việc). Không
         thay thế provider — 1 bài Gemini có thể sinh từ local HOẶC web,
         còn OpenAI thì luôn "local" (key chỉ nằm trong keys.local.js).
         cost_usd: ước tính USD lần gọi OpenAI vừa rồi tốn (null nếu chạy
         qua Gemini free) — đọc từ _lastCostUsd ngay sau _callProvider ở
         trên, xem OPENAI_PRICING/_callOpenAI. */
      var origin = w.Context._isWebOrigin() ? "web" : "local";
      var meta = {
        ai: true,
        vi: viMap,
        title: parsed.title || "",
        source: (parsed.topic_vi ? "Chủ đề: " + parsed.topic_vi + " · " : "") +
          (parsed.source_vi || "Bài đọc do AI sinh riêng cho Block này."),
        provider: w.Context._lastProvider || "",
        origin: origin,
        cost_usd: w.Context._lastCostUsd
      };
      return marked + w.Context.META_SEP + JSON.stringify(meta);
    },

    /* ═══════════ "AI FRAMEWORK" — dán 1 câu hỏi/tình huống, AI phân tích
       theo 7 framework của TJ (xem Framework Primer, Notebook TJ_DATA
       ANALYST) rồi tự sinh từ vựng + bài đọc cho ĐÚNG 2 Block "Speaking"
       + "Writing" trong cùng 1 Batch (TJ chốt 2026-09-14).
       **2 lệnh gọi AI** (không phải 1 — xem "Gotcha" bên dưới), vẫn rẻ
       hơn nhiều so với gọi AI riêng cho từng framework (sẽ là 7+ lệnh):
         Call 1 (nhẹ): chấm fit_tier + why/communication_method/mở đầu/
           từ khoá theo mạch/kết luận/paraphrase cho CẢ 7 framework.
         Call 2 (nặng nội dung): full_words dùng chung cho cả 2 Block +
           2 bài đọc tổng quan (speaking_passage_en văn nói, writing_
           passage_en văn viết Introduction/Body/Conclusion) + với MỖI
           framework: words (tập con) + passage_en (bài đọc riêng giải
           thích cách framework đó hoạt động) + writing_material (bản
           viết Introduction/Body/Conclusion của riêng framework đó).
       **Gotcha tìm ra khi test thật 2026-09-14 (xem test_ai_framework*.js
       trong scratchpad, không còn tồn tại sau phiên):** ban đầu gộp HẾT
       vào 1 lệnh gọi duy nhất (7 framework × ~9 field/framework bao gồm
       cả bài đọc dài) — test qua openai-proxy (gpt-4o-mini, response_
       format json_object) chỉ trả về ĐÚNG 1/7 framework dù prompt ghi rõ
       "ĐÚNG 7" nhiều lần, dù JSON hợp lệ (không phải lỗi truncate) — hạ
       temperature 0.9→0.5 KHÔNG sửa được (test lại vẫn 1/7). Tách làm 2
       lệnh (mỗi lệnh yêu cầu ít field/framework hơn) → cả 2 lệnh đều ra
       đủ 7/7 ổn định. Cũng phát hiện: dù đủ 7/7, số framework AI gán
       "top" không luôn đúng 3 (test ra 2 "top") — KHÔNG coi là lỗi cần
       gọi lại (tốn thêm quota vô ích), mà CHUẨN HOÁ PHÍA CLIENT (xem
       normalizeFitTiers bên dưới): xếp hạng theo điểm tier AI đã gán
       (top=2/ok=1/stretch=0), rồi LUÔN gán lại đúng 3 hạng cao nhất =
       "top", 2 tiếp = "ok", 2 cuối = "stretch" — giữ đúng thứ tự tương
       đối AI đánh giá, chỉ ép cứng SỐ LƯỢNG mỗi mức.
       fit_tier hiển thị: "top" (tô xanh) | "ok" (tô vàng, vẫn dùng được
       nếu paraphrase câu hỏi) | "stretch" (tô xám, khá gượng ép). */
    FRAMEWORK_BANK: [
      { key: "opinion", name: "OPINION (O-R-R-E-C)", chain: "Opinion → Reason → Reason → Example → Conclusion" },
      { key: "why", name: "WHY", chain: "Why → 3 Reasons → Personal Example → Future" },
      { key: "story", name: "STORY (S-C-A-R-L)", chain: "Situation → Complication → Action → Result → Link" },
      { key: "self_intro", name: "SELF-INTRODUCTION", chain: "Present → Past → Strength → Future" },
      { key: "problem_solving", name: "PROBLEM SOLVING", chain: "Problem → Impact → Cause → Solution → Next Step" },
      { key: "presentation", name: "PRESENTATION (T-3P-I-A)", chain: "Topic → 3 Points → Insight → Action" },
      { key: "data_analysis", name: "DATA ANALYSIS", chain: "Number/Data → Insight → Implication → Action" }
    ],

    /* 6 "communication method" CHUẨN (2026-09-15, TJ yêu cầu — xem view
       "Theo phương pháp giao tiếp" trong detail.js) — trước đây AI chỉ
       viết `communication_method` dạng CÂU VĂN TỰ DO (không có tên chuẩn),
       nên không nhóm chính xác theo phương pháp được (chuỗi tự do không
       khớp nhau dù cùng ý). Giờ bắt AI GÁN THÊM đúng 1 `method_key` trong
       6 key cố định này cho mỗi framework (xem generateFrameworkAnalysis
       Call 1 bên dưới) — cùng 1 lệnh gọi, không tốn thêm tiền. `desc` là
       lời giải thích tiếng Việt hiển thị tĩnh (không phải AI sinh) khi
       user chọn xem theo phương pháp đó. */
    METHOD_BANK: [
      { key: "scqa", name: "SCQA", chain: "Situation → Complication → Question → Answer → Conclusion/Resolution",
        desc: "Bối cảnh (Situation) → Vấn đề phát sinh (Complication) → Câu hỏi cần giải quyết (Question) → Câu trả lời (Answer) → Kết luận (Conclusion/Resolution). Hợp mở đầu thuyết trình/báo cáo — kéo người nghe vào vấn đề trước khi đưa giải pháp.",
        stages: ["Situation", "Complication", "Question", "Answer", "Conclusion/Resolution"] },
      { key: "pyramid", name: "Pyramid Matrix (Pyramid Principle)", chain: "Key Insight → 3 Supporting Insight (mỗi cái có Evidence riêng) → Conclusion",
        desc: "Nêu KẾT LUẬN/luận điểm chính (Key Insight) TRƯỚC, rồi 3 luận điểm phụ (Supporting Insight), mỗi luận điểm phụ có 2-3 bằng chứng riêng (Evidence) — đi từ tổng quát xuống chi tiết (top-down), ngược cách kể chuyện thông thường. Hợp báo cáo cho sếp/stakeholder muốn biết kết quả ngay. TJ đưa nguyên cấu trúc lồng nhau từ Google Sheet (2026-09-15) — bảng \"TJ\" liệt kê phẳng theo đúng thứ tự Sheet, tiền tố SI1/SI2/SI3 để phân biệt Evidence của từng Supporting Insight.",
        stages: ["Dimension/Question", "Punchlines", "Key Insight",
          "Supporting Insight 1", "SI1 → Evidence 1", "SI1 → Evidence 2", "SI1 → Evidence 3",
          "Supporting Insight 2", "SI2 → Evidence 1", "SI2 → Evidence 2",
          "Supporting Insight 3", "SI3 → Evidence 1", "SI3 → Evidence 2", "SI3 → Evidence 3",
          "Conclusion/Resolution"] },
      { key: "bluf", name: "BLUF (Bottom Line Up Front)", chain: "Kết luận/hành động → Giải thích lý do",
        desc: "Câu ĐẦU TIÊN nói thẳng kết luận/hành động cần làm, rồi mới giải thích lý do — giống Pyramid nhưng đơn giản, ngắn gọn hơn. Hay dùng trong email/report công sở.",
        stages: ["Bottom Line (Kết luận ngay)", "Lý do/Chi tiết 1", "Lý do/Chi tiết 2"] },
      { key: "prep", name: "PREP", chain: "Point → Reason → Example → Point",
        desc: "Nêu quan điểm (Point) → Lý do (Reason) → Ví dụ minh hoạ (Example) → Lặp lại quan điểm để chốt (Point). Rất hợp trả lời câu hỏi ý kiến (opinion) trong phỏng vấn.",
        stages: ["Point (Quan điểm)", "Reason (Lý do)", "Example (Ví dụ)", "Point — chốt lại"] },
      { key: "5w1h", name: "5W-1H (Critical Thinking)", chain: "Who → What → Which → When → Why → How → Where → Whom",
        desc: "Khai thác đầy đủ khía cạnh 1 vấn đề/sự kiện bằng cách trả lời đủ 8 câu hỏi Who/What/Which/When/Why/How/Where/Whom — hợp khi cần phân tích/tường thuật đầy đủ, tư duy phản biện (Critical Thinking) về vấn đề trước khi kết luận.",
        stages: ["Who", "What", "Which", "When", "Why", "How", "Where", "Whom"] },
      { key: "claim_evidence", name: "Claim → Evidence → Reasoning", chain: "Luận điểm → Dẫn chứng → Giải thích",
        desc: "Đưa ra luận điểm (Claim) → Dẫn chứng cụ thể, số liệu/quan sát (Evidence) → Giải thích TẠI SAO dẫn chứng đó ủng hộ luận điểm (Reasoning). Gốc là khung lập luận khoa học (CER, hay dạy trong môn Khoa học ở Mỹ — chuẩn NGSS), không phải khung giao tiếp kinh doanh thuần, nhưng hợp khi lập luận có số liệu/bằng chứng — đúng kiểu framework DATA ANALYSIS.",
        stages: ["Claim (Luận điểm)", "Evidence (Dẫn chứng)", "Reasoning (Giải thích)"] },
      { key: "star", name: "STAR", chain: "Situation → Task → Action → Result",
        desc: "Bối cảnh (Situation) → Nhiệm vụ/mục tiêu (Task) → Hành động đã làm (Action) → Kết quả đạt được (Result). Cực phổ biến khi trả lời câu hỏi phỏng vấn HÀNH VI (\"Kể 1 lần bạn từng...\") — kể lại 1 tình huống thực tế có đầu có cuối, khác SCQA/Pyramid vốn thiên về trình bày lập luận/báo cáo hơn là kể chuyện trải nghiệm.",
        stages: ["Situation (Bối cảnh)", "Task (Nhiệm vụ)", "Action (Hành động)", "Result (Kết quả)"] },
      { key: "take_action", name: "TAKE ACTION", chain: "3 Resolution, mỗi cái theo Purpose → Fact → Insight → Action",
        desc: "3 đề xuất hành động (Resolution) song song, MỖI Resolution đi qua đủ 4 bước: Purpose (mục đích) → Fact (dữ kiện) → Insight (nhận định) → Action (hành động cụ thể). TJ đưa nguyên từ Google Sheet (2026-09-15) — chỉ có trong bảng \"TJ\", không nằm trong 6 phương pháp AI có thể tự gán ở panel 7-framework (method_key), vì đây là khung RIÊNG để khai triển 1 Resolution cụ thể, không phải cách mở đầu câu trả lời.",
        stages: ["R1 → Resolution", "R1 → Purpose", "R1 → Fact", "R1 → Insight", "R1 → Action",
          "R2 → Resolution", "R2 → Purpose", "R2 → Fact", "R2 → Insight", "R2 → Action",
          "R3 → Resolution", "R3 → Purpose", "R3 → Fact", "R3 → Insight", "R3 → Action"] }
    ],

    /* Ép cứng ĐÚNG 3 "top" / 2 "ok" / 2 "stretch" bằng cách xếp hạng
       theo điểm AI đã gán (top=2đ/ok=1đ/stretch=0đ, giữ nguyên thứ tự
       mảng gốc khi đồng điểm) — không gọi lại AI chỉ vì lệch số lượng. */
    _normalizeFitTiers: function (items) {
      var scored = items.map(function (it, i) {
        var s = it.fit_tier === "top" ? 2 : it.fit_tier === "stretch" ? 0 : 1;
        return { it: it, i: i, s: s };
      });
      scored.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
      scored.forEach(function (row, rank) {
        row.it.fit_tier = rank < 3 ? "top" : rank < 5 ? "ok" : "stretch";
      });
      return items;
    },

    /* previousWords (tuỳ chọn, 2026-09-15) — TJ yêu cầu: bấm "🔄 Tạo lại"
       thì từ vựng chủ chốt KHÔNG được đổi lung tung sang chủ đề khác, chỉ
       nên đổi dạng ngữ pháp (danh từ/động từ/tính từ) hoặc từ đồng nghĩa
       gần nghĩa của bộ từ ĐANG CÓ trong Block (giữ tính liên tục cho
       người học đã quen mặt chữ cũ) — truyền mảng term cũ vào đây (xem
       detail.js #btn-fw-regen), CHỈ dùng để nhắc AI, không ép cứng schema. */
    generateFrameworkAnalysis: async function (question, cfg, quotaCtx, previousWords) {
      var q = String(question || "").trim();
      if (!q) throw new Error("Chưa dán câu hỏi/tình huống nào");
      if (q.length > 2000) throw new Error("Câu hỏi/tình huống dài " + q.length + " ký tự, quá giới hạn 2000 — cắt bớt rồi dán lại");

      var bank = w.Context.FRAMEWORK_BANK;
      var bankList = bank.map(function (f) { return "- key=\"" + f.key + "\", tên=\"" + f.name + "\", chuỗi=\"" + f.chain + "\""; }).join("\n");
      var methodBank = w.Context.METHOD_BANK;
      var methodList = methodBank.map(function (m) { return "- method_key=\"" + m.key + "\" (" + m.name + ")"; }).join("\n");
      var sys = "Bạn là huấn luyện viên giao tiếp tiếng Anh chuyên nghiệp (business/data communication " +
        "coach), giúp người Việt học cách TRẢ LỜI có cấu trúc bằng tiếng Anh. " +
        "Luôn trả lời DUY NHẤT một object JSON đúng schema được yêu cầu, không thêm chữ nào khác, " +
        "không dùng markdown code fence.";

      /* ── CALL 1: chấm fit + why/method/mở đầu/từ khoá/kết luận/paraphrase — nhẹ ── */
      var user1 =
        "CÂU HỎI/TÌNH HUỐNG cần phân tích:\n\"\"\"\n" + q + "\n\"\"\"\n\n" +
        "Đây là 7 MASTER FRAMEWORK cố định (không được đổi tên/key, không được thêm/bớt framework " +
        "nào khác):\n" + bankList + "\n\n" +
        "Với ĐÚNG 7 framework trên (không thiếu, không thừa — đây là YÊU CẦU CỨNG, đếm lại trước khi " +
        "trả lời), đánh giá mức độ PHÙ HỢP với câu hỏi/tình huống trên. Gán fit_tier: khoảng 3 framework " +
        "fit nhất -> \"top\", khoảng 2 tiếp theo (vẫn dùng ổn nếu paraphrase lại câu hỏi cho khớp) -> " +
        "\"ok\", còn lại (khá gượng ép, ít khuyến khích) -> \"stretch\".\n\n" +
        "Với MỖI framework (cả 7), viết:\n" +
        "- why: 1-2 câu tiếng Việt giải thích TẠI SAO framework này fit/không fit với câu hỏi này.\n" +
        "- communication_method: 1 phương pháp tổ chức câu trả lời phù hợp đi kèm framework này " +
        "(vd Pyramid Principle, SCQA, SCQA+Pyramid, BLUF, PREP, Claim→Evidence→Reasoning), kèm 1 câu " +
        "giải thích ngắn tại sao hợp.\n" +
        "- method_key: BẮT BUỘC đúng 1 trong các key CỐ ĐỊNH sau (khớp với communication_method vừa " +
        "chọn ở trên, không tự bịa key khác):\n" + methodList + "\n\n" +
        "- opening_lines: 2 câu tiếng Anh mẫu để MỞ ĐẦU câu trả lời theo framework này khi NÓI.\n" +
        "- keywords_by_stage: chia framework thành các giai đoạn theo đúng chuỗi đã cho, mỗi giai đoạn " +
        "liệt kê 2-4 từ khoá/cụm từ tiếng Anh (chunk) tự nhiên nên dùng ở giai đoạn đó.\n" +
        "- linking_words: 3-4 LINKING WORD/cụm nối câu tiếng Anh TỰ NHIÊN nên dùng để CHUYỂN Ý giữa " +
        "các giai đoạn của CHÍNH framework này khi nói (vd \"Firstly,\", \"As a result,\", \"On top of " +
        "that,\", \"To sum up,\") — ưu tiên chọn linking word PHÙ HỢP với đúng thứ tự các giai đoạn " +
        "trong chuỗi (chain) của framework này, không phải danh sách chung chung.\n" +
        "- closing_lines: 2 câu tiếng Anh mẫu để KẾT LUẬN câu trả lời theo framework này khi NÓI.\n" +
        "- paraphrase: 1 câu tiếng Anh diễn đạt lại câu hỏi/tình huống gốc theo góc nhìn phù hợp với " +
        "framework này (giúp người học vẫn dùng được framework này dù câu hỏi gốc có vẻ không khớp).\n\n" +
        "Trả về đúng schema JSON sau, PHẢI CÓ ĐỦ 7 PHẦN TỬ trong mảng \"frameworks\", không thêm trường khác:\n" +
        '{"frameworks":[{"key":"...","fit_tier":"top|ok|stretch","why":"...","communication_method":"...",' +
        '"method_key":"scqa|pyramid|bluf|prep|5w1h|claim_evidence|star",' +
        '"opening_lines":["...","..."],"keywords_by_stage":[{"stage":"...","keywords":["...","..."]}],' +
        '"linking_words":["...","..."],' +
        '"closing_lines":["...","..."],"paraphrase":"..."}]}';

      w.Context._lastCostUsd = null;
      var p1 = await w.Context._callProviderJSONValidated(cfg, sys, user1, quotaCtx, function (p) {
        if (!Array.isArray(p.frameworks) || p.frameworks.length !== 7) {
          throw new Error("AI (lượt 1) trả về " + (p.frameworks ? p.frameworks.length : 0) + " framework, cần đúng 7 — đã tự thử lại vẫn không đủ, thử lại sau hoặc rút ngắn câu hỏi.");
        }
      });
      /* method_key phòng hờ sai/thiếu (AI bịa key lạ, hoặc model yếu bỏ
         sót trường) — KHÔNG coi là lỗi cần gọi lại (tốn quota vô ích),
         tự rơi về "scqa" (phổ biến nhất) để view "Theo phương pháp" luôn
         nhóm được, không bao giờ crash vì thiếu method_key. */
      var validMethodKeys = {};
      methodBank.forEach(function (m) { validMethodKeys[m.key] = true; });
      p1.frameworks.forEach(function (f) {
        if (!validMethodKeys[f.method_key]) f.method_key = "scqa";
      });
      var costCall1 = w.Context._lastCostUsd || 0;

      /* ── CALL 2: từ vựng + 2 bài đọc tổng quan + bài đọc/writing riêng từng framework — nặng nội dung ── */
      var keysInOrder = p1.frameworks.map(function (f) { return f.key; }).join(", ");
      /* Nhắc AI giữ liên tục từ vựng khi "Tạo lại" (xem ghi chú previousWords
         ở trên) — chỉ 1 đoạn hướng dẫn thêm vào Call 2, không đổi schema. */
      var continuityNote = (previousWords && previousWords.length) ?
        ("\nLƯU Ý QUAN TRỌNG (đang TẠO LẠI, không phải lần đầu): người học đã quen với bộ từ vựng " +
         "cũ sau đây, đừng đổi sang chủ đề từ vựng khác hẳn — ƯU TIÊN GIỮ LẠI các từ này nếu còn hợp " +
         "ngữ cảnh, chỉ được đổi DẠNG NGỮ PHÁP (danh từ/động từ/tính từ/trạng từ) hoặc thay bằng " +
         "TỪ ĐỒNG NGHĨA sát nghĩa, miễn ĐÚNG NGỮ PHÁP và TỰ NHIÊN/CHUYÊN NGHIỆP như người bản xứ viết. " +
         "Không bắt buộc dùng y hệt 100%, nhưng full_words mới phải VẪN LÀ CÙNG 1 CHỦ ĐỀ TỪ VỰNG:\n" +
         previousWords.join(", ") + "\n") : "";
      var user2 =
        "CÂU HỎI/TÌNH HUỐNG cần phân tích:\n\"\"\"\n" + q + "\n\"\"\"\n" + continuityNote + "\n" +
        "7 framework (key, theo đúng thứ tự cần trả về): " + keysInOrder + "\n\n" +
        "YÊU CẦU (PHẢI CÓ ĐỦ 7 PHẦN TỬ trong mảng \"frameworks\", đếm lại trước khi trả lời):\n" +
        "Với MỖI framework (cả 7), viết:\n" +
        "- words: liệt kê 3-6 TỪ/CỤM TỪ tiếng Anh B1 trở lên xuất hiện NGUYÊN VĂN trong nội dung " +
        "riêng của framework này — đây LÀ TẬP CON của full_words bên dưới, phải trùng term y hệt.\n" +
        "- passage_en: 1 đoạn văn tiếng Anh 100-160 từ GIẢI THÍCH CÁCH framework này hoạt động cho " +
        "chính câu hỏi/tình huống trên (không phải bài mẫu trả lời, mà là bài giải thích khung tư duy), " +
        "dùng tự nhiên các từ trong words ở trên.\n" +
        "- writing_material: BẢN VIẾT của CHÍNH framework này (không phải nói, mà viết — email/report/ " +
        "memo chuyên nghiệp), gồm 3 phần: introduction (1-2 câu văn viết mở bài, nêu thẳng ý chính " +
        "kiểu BLUF-Bottom Line Up Front), body (2-3 câu văn viết triển khai ý theo đúng chuỗi framework " +
        "này), conclusion (1 câu văn viết chốt lại/đề xuất bước tiếp theo). Văn phong TRANG TRỌNG hơn " +
        "văn nói, câu đầy đủ, không dùng kiểu nói chuyện (không \"so\", \"well\", \"you know\"...).\n\n" +
        "Ngoài ra, tổng hợp:\n" +
        "- full_words: TOÀN BỘ từ vựng B1+ xuất hiện trong TẤT CẢ 7 framework ở trên gộp lại, KHÔNG " +
        "trùng lặp — với mỗi từ ghi term/level(CEFR B1-C2)/pos/ipa/def_en/meaning_vi/freq(\"common\"|\"uncommon\").\n" +
        "- speaking_title: 1 tiêu đề tiếng Anh ngắn (5-8 từ) tóm tắt câu hỏi/tình huống này.\n" +
        "- speaking_passage_en: 1 đoạn văn tiếng Anh 150-220 từ, VĂN NÓI tự nhiên (câu ngắn, giọng hội " +
        "thoại), TỔNG QUAN giới thiệu câu hỏi này nên tiếp cận thế nào khi NÓI (không đi sâu 1 framework " +
        "cụ thể), dùng tự nhiên càng nhiều từ trong full_words càng tốt.\n" +
        "- writing_title: 1 tiêu đề tiếng Anh ngắn (5-8 từ) cho bản viết (có thể khác speaking_title).\n" +
        "- writing_passage_en: 1 đoạn văn tiếng Anh 150-220 từ, VĂN VIẾT trang trọng, có cấu trúc RÕ " +
        "Introduction/Body/Conclusion (dùng luôn từ \"Introduction:\"/\"Body:\"/\"Conclusion:\" làm nhãn " +
        "đầu mỗi đoạn), TỔNG QUAN giới thiệu câu hỏi này nên tiếp cận thế nào khi VIẾT (không đi sâu 1 " +
        "framework cụ thể), dùng tự nhiên càng nhiều từ trong full_words càng tốt.\n\n" +
        "Trả về đúng schema JSON sau, không thêm trường khác:\n" +
        '{"speaking_title":"...","speaking_passage_en":"...","writing_title":"...","writing_passage_en":"...",' +
        '"full_words":[{"term":"...","level":"...","pos":"...","ipa":"...","def_en":"...","meaning_vi":"...","freq":"common|uncommon"}],' +
        '"frameworks":[{"key":"...","words":["...","..."],"passage_en":"...",' +
        '"writing_material":{"introduction":"...","body":"...","conclusion":"..."}}]}';

      var p2 = await w.Context._callProviderJSONValidated(cfg, sys, user2, quotaCtx, function (p) {
        if (!p.speaking_passage_en) throw new Error("AI (lượt 2) thiếu 'speaking_passage_en' — đã tự thử lại vẫn thiếu, thử lại sau.");
        if (!p.writing_passage_en) throw new Error("AI (lượt 2) thiếu 'writing_passage_en' — đã tự thử lại vẫn thiếu, thử lại sau.");
        if (!Array.isArray(p.full_words) || !p.full_words.length) throw new Error("AI (lượt 2) thiếu 'full_words' — đã tự thử lại vẫn thiếu, thử lại sau.");
        if (!Array.isArray(p.frameworks) || p.frameworks.length !== 7) {
          throw new Error("AI (lượt 2) trả về " + (p.frameworks ? p.frameworks.length : 0) + " framework, cần đúng 7 — đã tự thử lại vẫn không đủ, thử lại sau hoặc rút ngắn câu hỏi.");
        }
      });
      /* Tổng chi phí = cả 2 lệnh cộng lại (call 2 vừa gọi xong đã ghi đè
         _lastCostUsd, cộng thêm phần đã lưu tạm của call 1 ở trên). */
      var totalCost = costCall1 + (w.Context._lastCostUsd || 0);

      w.Context._normalizeFitTiers(p1.frameworks);

      var fullTerms = p2.full_words.map(function (x) { return x.term; }).filter(Boolean);
      var origin = w.Context._isWebOrigin() ? "web" : "local";
      function buildStorable(passageEn, title, sourceNote) {
        var marked = w.Context._markTerms(passageEn, fullTerms);
        var meta = {
          ai: true, vi: {}, title: title || "", source: sourceNote,
          provider: w.Context._lastProvider || "", origin: origin, cost_usd: totalCost
        };
        return marked + w.Context.META_SEP + JSON.stringify(meta);
      }
      var speakingPassageStorable = buildStorable(p2.speaking_passage_en, p2.speaking_title,
        "AI Framework — bản NÓI, tổng quan 7 framework cho câu hỏi/tình huống này.");
      var writingPassageStorable = buildStorable(p2.writing_passage_en, p2.writing_title,
        "AI Framework — bản VIẾT (Introduction/Body/Conclusion), tổng quan 7 framework cho câu hỏi/tình huống này.");

      /* Gộp kết quả call 1 (fit/why/method/mở đầu/từ khoá/kết luận/
         paraphrase) + call 2 (words/passage/writing_material) theo đúng
         "key" — 2 mảng có thể không cùng thứ tự nếu AI tự sắp xếp lại. */
      var byKey1 = {}; p1.frameworks.forEach(function (f) { byKey1[f.key] = f; });
      var byKey2 = {}; p2.frameworks.forEach(function (f) { byKey2[f.key] = f; });
      var byDef = {}; bank.forEach(function (f) { byDef[f.key] = f; });
      var frameworks = bank.map(function (def) {
        var f1 = byKey1[def.key], f2 = byKey2[def.key];
        if (!f1) throw new Error("AI (lượt 1) thiếu framework key: " + def.key);
        if (!f2) throw new Error("AI (lượt 2) thiếu framework key: " + def.key);
        var words = Array.isArray(f2.words) ? f2.words : [];
        var wm = f2.writing_material || {};
        return {
          key: def.key, name: def.name, chain: def.chain,
          fit_tier: (f1.fit_tier === "top" || f1.fit_tier === "ok" || f1.fit_tier === "stretch") ? f1.fit_tier : "ok",
          why: f1.why || "", communication_method: f1.communication_method || "",
          method_key: f1.method_key || "scqa",
          opening_lines: Array.isArray(f1.opening_lines) ? f1.opening_lines : [],
          keywords_by_stage: Array.isArray(f1.keywords_by_stage) ? f1.keywords_by_stage : [],
          linking_words: Array.isArray(f1.linking_words) ? f1.linking_words : [],
          closing_lines: Array.isArray(f1.closing_lines) ? f1.closing_lines : [],
          writing_material: { introduction: wm.introduction || "", body: wm.body || "", conclusion: wm.conclusion || "" },
          paraphrase: f1.paraphrase || "",
          words: words,
          passage: w.Context._markTerms(f2.passage_en || "", words)
        };
      });

      return {
        fullWords: p2.full_words,
        speakingPassageStorable: speakingPassageStorable,
        writingPassageStorable: writingPassageStorable,
        speakingTitle: p2.speaking_title || "",
        writingTitle: p2.writing_title || "",
        /* _meta (2026-09-15) — TJ muốn khi khôi phục bản cũ phải "rõ
           nguồn AI nào, chi phí nhiêu" (giống các nguồn bài đọc đã có
           sẵn kiểu này) — đóng dấu ngay lúc sinh, đi kèm theo
           frameworkData khi lưu lịch sử (xem detail.js #btn-fw-regen). */
        frameworkData: {
          question: q, frameworks: frameworks,
          _meta: { provider: w.Context._lastProvider || "", cost_usd: totalCost, generated_at: Date.now() }
        }
      };
    },

    /* ═══════════ Bảng "Theo phương pháp" kiểu Excel (2026-09-15) ═══════
       TJ tham khảo 1 Google Sheet của chị: hàng = ĐÚNG các giai đoạn
       RIÊNG của 1 phương pháp (vd SCQA: Situation/Complication/Question/
       Answer), cột = cả 7 master framework — khác hẳn view "So sánh"
       (cột=framework, hàng=mục chung why/mở đầu/kết luận...) vì ở đây
       hàng phải khớp ĐÚNG tên giai đoạn của phương pháp đang chọn.
       Dữ liệu 7-framework gốc (why/opening_lines/...) không có sẵn dạng
       này — cần 1 LỆNH GỌI AI RIÊNG mỗi khi user bấm xem 1 phương pháp
       (KHÔNG tự động gọi lúc mở/tạo Block, tốn thêm tiền mỗi phương pháp
       — chỉ gọi khi user chủ động bấm "✨ Tạo bảng chi tiết", xem
       detail.js). Kết quả cache vào framework_data.method_breakdowns[key]
       (lưu DB), lần sau xem lại phương pháp đó không gọi AI nữa trừ khi
       bấm "🔄 Tạo lại" riêng bảng đó. */
    generateMethodBreakdown: async function (question, frameworks, methodDef, cfg, quotaCtx) {
      var q = String(question || "").trim();
      if (!q) throw new Error("Thiếu câu hỏi/tình huống gốc");
      var stages = methodDef.stages || [];
      if (!stages.length) throw new Error("Phương pháp này chưa có danh sách giai đoạn (stages)");

      var fwList = frameworks.map(function (f) { return "- key=\"" + f.key + "\" (" + f.name + ")"; }).join("\n");
      var stageList = stages.map(function (s, i) { return (i + 1) + ". " + s; }).join("\n");
      var sys = "Bạn là huấn luyện viên giao tiếp tiếng Anh chuyên nghiệp, giúp người Việt học cách " +
        "TRẢ LỜI có cấu trúc bằng tiếng Anh. Luôn trả lời DUY NHẤT 1 object JSON đúng schema yêu cầu, " +
        "không thêm chữ nào khác, không dùng markdown code fence.";
      var user =
        "CÂU HỎI/TÌNH HUỐNG cần phân tích:\n\"\"\"\n" + q + "\n\"\"\"\n\n" +
        "PHƯƠNG PHÁP GIAO TIẾP đang áp dụng: " + methodDef.name + " — theo ĐÚNG " + stages.length +
        " giai đoạn cố định sau (không đổi tên/số lượng):\n" + stageList + "\n\n" +
        "7 MASTER FRAMEWORK cần áp dụng phương pháp trên (không thiếu, không thừa — đếm lại trước khi " +
        "trả lời):\n" + fwList + "\n\n" +
        "Với MỖI framework (cả 7), viết 1 mảng ĐÚNG " + stages.length + " phần tử (theo thứ tự giai " +
        "đoạn ở trên) — mỗi phần tử là 1 câu tiếng Anh NGẮN (10-20 từ), TỰ NHIÊN/CHUYÊN NGHIỆP như " +
        "người bản xứ viết, thể hiện NỘI DUNG của giai đoạn đó khi trả lời câu hỏi/tình huống trên theo " +
        "góc nhìn riêng của framework đó (framework khác nhau thì nội dung câu trả lời khác nhau, dù " +
        "cùng đi qua các giai đoạn của phương pháp này).\n\n" +
        "Trả về đúng schema JSON sau, PHẢI CÓ ĐỦ 7 KEY framework, mỗi key ĐÚNG " + stages.length +
        " phần tử, không thêm trường khác:\n" +
        '{"breakdown":{"<framework_key>":["...","..."]}}';

      w.Context._lastCostUsd = null;
      var parsed = await w.Context._callProviderJSON(cfg, sys, user, quotaCtx);
      var bd = parsed.breakdown;
      if (!bd || typeof bd !== "object") throw new Error("AI thiếu 'breakdown' — thử lại");
      /* KHOAN DUNG số phần tử mỗi framework thay vì fail cứng bắt gọi lại
         (tốn quota) — model đôi khi lệch 1-2 phần tử dù prompt đã yêu cầu
         đúng số, nhất là các phương pháp nhiều giai đoạn (Pyramid Matrix/
         TAKE ACTION, 15 giai đoạn). Thiếu thì đệm "—" (hiện như ô trống
         trong fwTjTableHtml), thừa thì cắt bớt — không đổi thứ tự đã có. */
      frameworks.forEach(function (f) {
        var arr = Array.isArray(bd[f.key]) ? bd[f.key].slice() : [];
        while (arr.length < stages.length) arr.push("—");
        if (arr.length > stages.length) arr = arr.slice(0, stages.length);
        bd[f.key] = arr;
      });
      /* _meta (2026-09-15) — TJ muốn bảng "TJ" cũng giữ NHIỀU phiên bản
         như panel chính (rõ nguồn AI/chi phí mỗi bản), không chỉ đè mất
         bản cũ — xem detail.js #fw-table .fw-tj-gen-btn. */
      return {
        stages: stages, breakdown: bd,
        _meta: { provider: w.Context._lastProvider || "", cost_usd: w.Context._lastCostUsd || 0, generated_at: Date.now() }
      };
    },

    /* ═══════════ Tab "Bảo" — kiểu deep-dive của anh Bảo (2026-09-15) ═════
       TJ gửi 1 PDF mẫu của anh Bảo ("20 Deep-Dive Answers — Structured
       Speaking Practice"), khác hẳn METHOD_BANK/TJ tab: mỗi câu hỏi KHÔNG
       gán 1 phương pháp cố định (SCQA/Pyramid/...) mà AI tự CHỌN/ĐẶT 1
       "chain" 4 bước RIÊNG cho từng câu hỏi (vd "Definition -> Contrast ->
       Example -> Takeaway", "Problem -> System -> Example -> Lesson"),
       kèm 1 bài SPOKEN ANSWER đầy đủ (75-105 giây khi đọc to, ~130-190
       từ, văn nói tự nhiên có contraction/signpost, KHÔNG phải văn viết
       trang trọng) và 1 RECALL PATH (4 cụm từ ngắn cách nhau " | ", dùng
       để tập nói lại KHÔNG nhìn bài, không phải tóm tắt nghĩa). Không có
       trục "phương pháp" để chọn như tab TJ — SINH LUÔN cho cả 7 master
       framework trong 1 lệnh gọi AI DUY NHẤT (không tự động gọi lúc mở
       panel, chỉ khi bấm nút — xem detail.js fwBaoContentHtml), cache vào
       framework_data.bao_breakdown (không lồng theo method_key vì không
       có trục đó). Phần "cách luyện tập"/"guardrail câu nối" trong PDF là
       NỘI DUNG TĨNH (không đổi theo câu hỏi) — hiển thị cứng trong
       detail.js, không cần AI sinh. */
    generateBaoAnswers: async function (question, frameworks, cfg, quotaCtx) {
      var q = String(question || "").trim();
      if (!q) throw new Error("Thiếu câu hỏi/tình huống gốc");
      var fwList = frameworks.map(function (f) { return "- key=\"" + f.key + "\" (" + f.name + ": " + f.chain + ")"; }).join("\n");
      var sys = "Bạn là huấn luyện viên giao tiếp tiếng Anh chuyên nghiệp, chuyên soạn bài luyện NÓI kiểu " +
        "'deep-dive' cho người học trình độ cao (phong cách 1 tài liệu mẫu tên 'Structured Speaking' — " +
        "câu trả lời tự nhiên như nói chuyện với sếp/nhà sáng lập, không phải bài luận trang trọng). " +
        "Luôn trả lời DUY NHẤT 1 object JSON đúng schema yêu cầu, không thêm chữ nào khác, không dùng " +
        "markdown code fence.";
      var user =
        "CÂU HỎI/TÌNH HUỐNG gốc cần phân tích:\n\"\"\"\n" + q + "\n\"\"\"\n\n" +
        "7 MASTER FRAMEWORK cần áp dụng (không thiếu, không thừa — đếm lại trước khi trả lời):\n" + fwList + "\n\n" +
        "Với MỖI framework (cả 7), đứng trên góc nhìn RIÊNG của framework đó để viết:\n" +
        "- chain: TỰ ĐẶT 1 chuỗi 4 BƯỚC tiếng Anh ngắn gọn (mỗi bước 1-3 từ, nối bằng ' -> '), PHÙ HỢP " +
        "với góc nhìn framework này cho câu hỏi này — vd 'Definition -> Contrast -> Example -> Takeaway', " +
        "'Problem -> System -> Example -> Lesson', 'Position -> Trade-off -> Rule -> Close', 'Observation " +
        "-> Pattern -> Diagnosis -> Adjustment' — ĐƯỢC TỰ SÁNG TẠO chain khác nếu hợp hơn, không bắt " +
        "buộc dùng đúng các ví dụ trên, miễn đúng 4 bước và hợp lý với framework/câu hỏi.\n" +
        "- spoken_answer: 1 bài trả lời tiếng Anh 130-190 từ theo ĐÚNG 4 bước của chain vừa đặt, VĂN NÓI " +
        "chuyên nghiệp nhưng tự nhiên (có contraction như 'I'm'/'don't', câu ngắn, có thể dùng vài " +
        "signpost tự nhiên như 'The way I see it is...', 'A good example is...', 'What I learned from " +
        "that is...' — KHÔNG phải văn viết/email, không liệt kê gạch đầu dòng), nghe như người bản xứ " +
        "trả lời thật trong 1 buổi nói chuyện nghiêm túc với quản lý/nhà sáng lập/đồng nghiệp cấp cao.\n" +
        "- recall_path: 4 CỤM TỪ tiếng Anh RẤT NGẮN (2-5 từ mỗi cụm), mỗi cụm ứng với ĐÚNG 1 bước trong " +
        "chain, cách nhau bởi ' | ' — dùng để người học nhìn lướt rồi tự nói lại KHÔNG đọc nguyên văn " +
        "spoken_answer (không phải bản tóm tắt nghĩa, mà là 'mỏ neo trí nhớ' ngắn nhất có thể).\n\n" +
        "Trả về đúng schema JSON sau, PHẢI CÓ ĐỦ 7 PHẦN TỬ trong mảng \"frameworks\", không thêm trường khác:\n" +
        '{"frameworks":[{"key":"...","chain":"...","spoken_answer":"...","recall_path":"..."}]}';

      w.Context._lastCostUsd = null;
      var parsed = await w.Context._callProviderJSONValidated(cfg, sys, user, quotaCtx, function (p) {
        if (!Array.isArray(p.frameworks) || p.frameworks.length !== 7) {
          throw new Error("AI trả về " + (p.frameworks ? p.frameworks.length : 0) + " framework, cần đúng 7 — đã tự thử lại vẫn không đủ, thử lại sau hoặc rút ngắn câu hỏi.");
        }
      });
      return {
        frameworks: parsed.frameworks,
        _meta: { provider: w.Context._lastProvider || "", cost_usd: w.Context._lastCostUsd || 0, generated_at: Date.now() }
      };
    },

    /* Dọn nhiễu trước khi phân tích/hiển thị — để dán được nhiều nguồn:
         · Bài báo: thường dính link, quảng cáo, "Read more", "Share"...
           -> phần này để AI tự bỏ qua (nêu rõ trong prompt), khó lọc bằng
           regex vì không có mẫu cố định.
         · Transcript YouTube/Yglish: MỖI DÒNG hay có mốc thời gian kiểu
           "0:12", "[00:12]", "(1:23:45)" đứng đầu -> lọc được bằng regex,
           làm sạch để bài đọc không lộ số thời gian lung tung khi hiển thị. */
    stripPasteNoise: function (text) {
      var t = String(text || "")
        /* File .srt THẬT (TJ tự tải sub YouTube về vì app chưa có ô dán
           link video, 2026-09-15) — mỗi khối là 1 dòng SỐ THỨ TỰ riêng,
           rồi 1 dòng mốc giờ "00:00:00,000 --> 00:00:02,480" (định dạng
           SRT chuẩn, dấu phẩy phần mili giây — chấp nhận cả dấu chấm kiểu
           VTT phòng khi TJ tải nhầm .vtt), rồi mới tới dòng lời thoại —
           khác hẳn kiểu "0:12 nội dung" (1 mốc giờ + chữ CÙNG 1 dòng, xem
           regex bên dưới) mà YouTube "Hiện bản ghi" hay tạo ra. Xoá 2 dòng
           đầu mỗi khối, GIỮ LẠI dòng lời thoại. */
        .replace(/^\d+[ \t]*\r?\n\d{1,2}:\d{2}:\d{2}[,.]\d{3}[ \t]*-->[ \t]*\d{1,2}:\d{2}:\d{2}[,.]\d{3}.*\r?\n/gm, "")
        /* Kiểu "0:12 nội dung câu" / "[00:12] nội dung" (mốc giờ + chữ
           chung 1 dòng) — YouTube "Hiện bản ghi" copy tay, hoặc Yglish. */
        .replace(/^[ \t]*[\[(]?\d{1,2}:\d{2}(?::\d{2})?[\])]?[ \t]*[-–—]?[ \t]*/gm, "");
      return t
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    },

    /* ═══════════ CHIA 1 QUYỂN SÁCH THÀNH TỪNG CHAPTER ═══════════
       Dùng khi dán/upload nguyên 1 quyển sách (TJ yêu cầu 2026-09-12) —
       extractVocab bên dưới giới hạn 12000 ký tự/lần nên không nhét được
       cả sách vào 1 lần gọi AI. Hàm này CHỈ cắt text theo tiêu đề chapter
       (không gọi AI, không tốn quota) — mỗi phần trả về sẽ được xử lý
       RIÊNG qua extractVocab + tạo 1 batch riêng ở app.js (doPasteBook).
       Nhận diện dòng tiêu đề kiểu "Chapter 1"/"CHƯƠNG 2"/"Chapter One" —
       PHẢI đứng riêng 1 dòng, ngắn (tối đa ~80 ký tự sau số/tên) để tránh
       khớp nhầm câu văn thường có chữ "chapter" ở giữa (vd "In chapter 5
       of her life, she..." — câu này DÀI hơn 80 ký tự nên không khớp).
       Phần nào sau khi cắt vẫn dài hơn giới hạn của extractVocab thì tự
       cắt tiếp theo ranh giới ĐOẠN VĂN (dòng trống, không cắt giữa câu),
       đặt tên "... (phần 2)" để phân biệt.
       Trả về [{title, text}] — title rỗng nếu không tìm thấy chapter nào
       (coi cả bài là 1 phần duy nhất, ứng dụng vẫn xử lý bình thường). */
    splitChapters: function (text) {
      var raw = w.Context.stripPasteNoise(text);
      if (!raw) return [];

      var re = /^[ \t]*(chapter|chương)\s+([ivxlcdmIVXLCDM]+|\d+|[a-zA-ZÀ-ỹ]+)\s*[:.\-–—]?\s*[^\n]{0,80}$/gim;
      var matches = [];
      var m;
      while ((m = re.exec(raw))) { matches.push({ index: m.index, heading: m[0].trim() }); }

      var chunks = [];
      if (!matches.length) {
        chunks.push({ title: "", text: raw });
      } else {
        /* Phần trước chapter đầu tiên (lời mở đầu/mục lục/lời tựa) — chỉ
           giữ lại nếu đủ dài để có ý nghĩa học được, tránh tạo 1 batch
           rỗng/vụn vặt từ vài dòng mục lục. */
        var lead = raw.slice(0, matches[0].index).trim();
        if (lead.length > 200) chunks.push({ title: "Mở đầu", text: lead });

        for (var i = 0; i < matches.length; i++) {
          var start = matches[i].index;
          var end = (i + 1 < matches.length) ? matches[i + 1].index : raw.length;
          var body = raw.slice(start, end).trim();
          if (body) chunks.push({ title: matches[i].heading, text: body });
        }
      }

      /* MAX nhỏ hơn hẳn (5000 thay vì 11000) khi CẢ BÀI gần như không có
         dấu câu (transcript tự động, xem needsPunct trong extractVocab) —
         2026-09-15, TJ đưa file mẫu THẬT: 1 phần 10995 ký tự KHÔNG dấu
         câu nhờ AI chấm câu lại (punctuated_text) bị TIMEOUT (25 giây,
         cả OpenAI lẫn Gemini dự phòng) vì AI phải ECHO LẠI gần 11000 ký
         tự output thêm — chậm hơn hẳn lượt trích từ vựng bình thường
         (chỉ trả JSON từ, không phải cả đoạn văn). Cắt phần nhỏ hơn để
         lượt gọi nào cũng đủ nhanh xong trong 25 giây, dù tốn nhiều lượt
         AI hơn (vẫn rẻ — mỗi lượt vẫn tính 1 "Block" quota như cũ, số
         lượt AI không đổi giá). Bài ĐÃ có dấu câu bình thường giữ MAX
         11000 như cũ (extractVocab không cần echo lại toàn bài). */
      var wcAll = raw.trim().split(/\s+/).filter(Boolean).length;
      var punctCountAll = (raw.match(/[.!?]/g) || []).length;
      var lowPunctAll = wcAll > 40 && punctCountAll < wcAll * 0.01;

      /* Sub-split phần nào > MAX ký tự theo ranh giới đoạn văn (dòng trống
         \n\n) — chừa lề dưới 12000 thật của extractVocab vì stripPasteNoise
         gọi lần 2 trong đó có thể đổi độ dài đôi chút. Có nguồn dán vào
         KHÔNG giữ dòng trống giữa đoạn văn (vd copy từ PDF/OCR, cả chapter
         dính thành 1 khối) — 1 "đoạn văn" tách được theo \n{2,} vẫn có thể
         TỰ NÓ dài hơn MAX, lúc đó cắt tiếp theo CÂU (. ! ? + khoảng trắng)
         thay vì để lọt 1 phần vẫn vượt giới hạn ra ngoài. */
      var MAX = lowPunctAll ? 5000 : 11000;
      /* 2026-09-15 — TJ đưa file mẫu THẬT (transcript YouTube auto-gen,
         .txt/.srt) dài >12000 ký tự nhưng KHÔNG có 1 dấu chấm/phẩy/xuống
         dòng đôi nào cả (mỗi dòng phụ đề chỉ cách nhau 1 \n, không phải
         đoạn văn \n\n) — bậc cắt theo CÂU (.!?) cũ chỉ ra ĐÚNG 1 mảnh
         (không tìm thấy dấu câu nào để cắt), mảnh đó vẫn dài hơn MAX,
         lọt ra ngoài giới hạn 12000 ký tự của extractVocab -> lỗi thẳng.
         Sửa thành CẮT TẦNG (cascade), tầng sau chỉ chạy khi tầng trước
         "không cắt được gì" (trả về đúng 1 mảnh y hệt input): đoạn văn
         (\n\n) -> câu (.!?) -> dòng đơn (\n) -> cắt cứng theo TỪ (luôn
         cắt được, đảm bảo không bao giờ lọt phần nào vượt MAX). */
      function hardSplitByWords(text, max) {
        var words = text.split(/\s+/).filter(Boolean);
        var parts = [], cur = "";
        words.forEach(function (wd) {
          if (cur && (cur.length + wd.length + 1) > max) { parts.push(cur); cur = wd; }
          else { cur = cur ? cur + " " + wd : wd; }
        });
        if (cur) parts.push(cur);
        return parts.length ? parts : [text];
      }
      function regroup(pieces, sep, max, nextSplitter) {
        var out = [], buf = "";
        pieces.forEach(function (p) {
          if (p.length > max) {
            if (buf) { out.push(buf); buf = ""; }
            out = out.concat(nextSplitter(p, max));
            return;
          }
          if (buf && (buf.length + p.length + sep.length) > max) { out.push(buf); buf = p; }
          else { buf = buf ? buf + sep + p : p; }
        });
        if (buf) out.push(buf);
        return out;
      }
      function splitBySentence(text, max) {
        var sentences = text.split(/(?<=[.!?])\s+/);
        if (sentences.length <= 1) return splitByLine(text, max);   /* không cắt được gì -> tầng kế */
        return regroup(sentences, " ", max, splitBySentence);
      }
      function splitByLine(text, max) {
        var lines = text.split(/\n+/).filter(Boolean);
        if (lines.length <= 1) return hardSplitByWords(text, max);   /* vẫn không cắt được -> cắt cứng */
        return regroup(lines, "\n", max, splitByLine);
      }
      function splitByLimit(text, max) {
        var paras = text.split(/\n{2,}/);
        var parts = [], part = "";
        function flush() { if (part.trim()) parts.push(part.trim()); part = ""; }
        paras.forEach(function (p) {
          if (p.length > max) {
            if (part.trim()) { parts.push(part.trim()); part = ""; }
            splitBySentence(p, max).forEach(function (piece) {
              if (piece.trim()) parts.push(piece.trim());
            });
            return;
          }
          if (part && (part.length + p.length + 2) > max) { flush(); part = p; }
          else { part = part ? part + "\n\n" + p : p; }
        });
        flush();
        return parts;
      }

      var out = [];
      chunks.forEach(function (c) {
        if (c.text.length <= MAX) { out.push(c); return; }
        var parts = splitByLimit(c.text, MAX);
        parts.forEach(function (p, i) {
          out.push({ title: (c.title ? c.title + " " : "") + "(phần " + (i + 1) + ")", text: p });
        });
      });

      return out;
    },

    /* ═══════════ CẮT NHỎ ĐỂ TRÍCH TỪ VỰNG ĐẦY ĐỦ HƠN ═══════════
       TJ báo 2026-09-16 (kèm đối chiếu tay 1 bài thật): bài dán dù CHƯA
       chạm giới hạn 12000 ký tự vẫn hay bị model BỎ SÓT rất nhiều từ
       B1+/collocation — không phải do prompt giới hạn số lượng (đã bỏ
       từ 2026-09-12) mà do model rẻ (gpt-4o-mini/gemini-flash-lite) tự
       "lười" liệt kê hết khi văn bản dài — cùng 1 model xử lý đoạn NGẮN
       đầy đủ hơn hẳn đoạn DÀI. Cắt bài thành nhiều đoạn nhỏ (~CHUNK_MAX
       ký tự, ưu tiên cắt theo đoạn văn/câu, không cắt giữa câu) rồi gọi
       extractVocab RIÊNG từng đoạn, gộp kết quả — tốn nhiều lượt AI hơn
       nhưng vẫn tính đúng 1 "Block" quota (dùng CHUNG quotaCtx, xem ghi
       chú extractVocab bên dưới), đổi lại recall cao hơn hẳn. Cùng kiểu
       cắt tầng (đoạn văn -> câu -> dòng -> cắt cứng theo từ) như
       splitChapters() ở trên, chỉ khác KHÔNG nhận diện chapter, luôn cắt
       nếu vượt max (kể cả bài chỉ 1 đoạn văn duy nhất dài). */
    _CHUNK_MAX_EXTRACT: 2200,
    splitForExtraction: function (text, max) {
      max = max || w.Context._CHUNK_MAX_EXTRACT;
      var raw = w.Context.stripPasteNoise(text);
      if (!raw) return [];
      if (raw.length <= max) return [raw];

      function hardSplitByWords(t) {
        var ws = t.split(/\s+/).filter(Boolean);
        var parts = [], cur = "";
        ws.forEach(function (wd) {
          if (cur && (cur.length + wd.length + 1) > max) { parts.push(cur); cur = wd; }
          else { cur = cur ? cur + " " + wd : wd; }
        });
        if (cur) parts.push(cur);
        return parts.length ? parts : [t];
      }
      function regroup(pieces, sep, nextSplitter) {
        var out = [], buf = "";
        pieces.forEach(function (p) {
          if (p.length > max) {
            if (buf) { out.push(buf); buf = ""; }
            out = out.concat(nextSplitter(p));
            return;
          }
          if (buf && (buf.length + p.length + sep.length) > max) { out.push(buf); buf = p; }
          else { buf = buf ? buf + sep + p : p; }
        });
        if (buf) out.push(buf);
        return out;
      }
      function splitByLine(t) {
        var lines = t.split(/\n+/).filter(Boolean);
        if (lines.length <= 1) return hardSplitByWords(t);
        return regroup(lines, "\n", splitByLine);
      }
      function splitBySentence(t) {
        var sentences = t.split(/(?<=[.!?])\s+/);
        if (sentences.length <= 1) return splitByLine(t);
        return regroup(sentences, " ", splitBySentence);
      }
      function splitByPara(t) {
        var paras = t.split(/\n{2,}/);
        if (paras.length <= 1) return splitBySentence(t);
        return regroup(paras, "\n\n", splitByPara);
      }
      return splitByPara(raw);
    },

    /* ═══════════ DÁN 1 ĐOẠN VĂN CÓ SẴN -> TRÍCH TỪ B1+ ═══════════
       Không có sẵn từ điển CEFR offline trong app này, nên nhờ AI đọc
       đoạn văn và tự chấm cấp độ từng từ. Trả về
       {words:[{term, level, pos, def_en, meaning_vi, sentence_vi}],
       punctuatedText} — term LUÔN là chuỗi con thật sự có trong đoạn văn
       gốc (lọc bỏ từ AI bịa thêm không có trong bài, để bước đánh dấu
       [..] sau này luôn tìm thấy). Nhận nhiều nguồn: bài báo dán nguyên
       trang, transcript YouTube/Yglish (còn dính mốc thời gian), ghi chú
       tự gõ…
       Đây là WRAPPER (2026-09-16) — tự cắt nhỏ qua splitForExtraction()
       nếu bài quá 1 đoạn, gọi _extractVocabOnce() riêng từng đoạn rồi
       gộp/loại trùng (xem ghi chú splitForExtraction phía trên) — bài
       ngắn (≤ CHUNK_MAX) thì gọi thẳng 1 lượt như cũ, không đổi hành vi.
       quotaCtx: { userId, blockId } — 2026-09-13 (TJ yêu cầu "chỉ giới
       hạn lại gemini lượt xài của user thôi", sau khi đã mở "Dán bài, tự
       trích từ"/"Dán cả sách" cho MỌI user) — dùng CHUNG cơ chế quota
       "3 Block AI/ngày cho user thường" với generateAI() (Admin không bị
       giới hạn, xem checkQuota() trong gemini-proxy/openai-proxy). Vì
       tính năng này CHƯA có Block thật lúc gọi AI (Block chỉ được tạo
       SAU khi trích xong), gọi nơi dùng (processArticleToBatch) tự sinh
       1 blockId GIẢ dùng CHUNG cho MỌI lượt gọi bên trong CÙNG 1 lượt
       dán/1 cuốn sách — mỗi lượt dán (dù giờ bị chia thành nhiều đoạn
       nhỏ để gọi AI nhiều lượt) tính đúng 1 "Block" quota, không bị tính
       nhiều lần dù bên trong gọi AI bao nhiêu lượt. */
    extractVocab: async function (text, cfg, quotaCtx) {
      var raw0 = w.Context.stripPasteNoise(text);
      if (!raw0) throw new Error("Chưa dán đoạn văn nào");
      if (raw0.length > 12000) {
        throw new Error("Đoạn văn dài " + raw0.length + " ký tự, quá giới hạn 12000 (~1 bài báo dài / ~15 phút transcript) — cắt bớt rồi dán lại");
      }
      var chunks = w.Context.splitForExtraction(raw0);
      if (chunks.length <= 1) return w.Context._extractVocabOnce(raw0, cfg, quotaCtx);

      /* Nhiều lượt gọi AI (1/đoạn) -> CỘNG DỒN chi phí + đếm nhà cung cấp
         ở ĐÂY (giống enrichWords khi >25 từ) thay vì chỉ đọc _lastProvider/
         _lastCostUsd 1 lần cuối cùng (side-channel đó chỉ giữ lượt gọi
         CUỐI, mất thông tin các lượt trước) — rồi GHI ĐÈ LẠI 2 biến đó
         bằng tổng thật trước khi trả về, để processArticleToBatch (đọc
         ngay sau extractVocab) vẫn hiện đúng tổng chi phí/nguồn chủ đạo,
         không bị lệch chỉ theo đoạn cuối. */
      var allWords = [], seen = {}, punctPieces = [], anyPunct = false;
      var totalCost = 0, providers = {};
      for (var i = 0; i < chunks.length; i++) {
        var r;
        try {
          r = await w.Context._extractVocabOnce(chunks[i], cfg, quotaCtx);
        } catch (e) {
          /* 1 đoạn không có từ B1+ nào (đoạn toàn A1/A2, câu chào hỏi...)
             -> bỏ qua, vẫn thử các đoạn còn lại thay vì fail cả bài. Lỗi
             khác (hết quota, JSON hỏng...) thì ném ra ngoài như cũ. */
          if (e && e.message && e.message.indexOf("Không tìm thấy từ B1+") >= 0) {
            punctPieces.push(chunks[i]);
            continue;
          }
          throw e;
        }
        if (w.Context._lastProvider) providers[w.Context._lastProvider] = (providers[w.Context._lastProvider] || 0) + 1;
        if (typeof w.Context._lastCostUsd === "number") totalCost += w.Context._lastCostUsd;
        r.words.forEach(function (x) {
          var t = String(x.term).toLowerCase();
          if (seen[t]) return;
          seen[t] = 1;
          allWords.push(x);
        });
        if (r.punctuatedText) anyPunct = true;
        punctPieces.push(r.punctuatedText || chunks[i]);
      }
      if (!allWords.length) throw new Error("Không tìm thấy từ B1+ nào trong đoạn văn này");
      var domProvider = null, domCount = -1;
      Object.keys(providers).forEach(function (p) { if (providers[p] > domCount) { domCount = providers[p]; domProvider = p; } });
      w.Context._lastProvider = domProvider;
      w.Context._lastCostUsd = totalCost;
      return { words: allWords, punctuatedText: anyPunct ? punctPieces.join("\n\n") : null };
    },

    _extractVocabOnce: async function (text, cfg, quotaCtx) {
      var raw = w.Context.stripPasteNoise(text);
      if (!raw) throw new Error("Chưa dán đoạn văn nào");
      /* Không tự check "chưa có key" ở đây — xem lý do ở generateAI() phía trên. */
      if (raw.length > 12000) {
        throw new Error("Đoạn văn dài " + raw.length + " ký tự, quá giới hạn 12000 (~1 bài báo dài / ~15 phút transcript) — cắt bớt rồi dán lại");
      }

      /* Đưa số từ THẬT của bài vào prompt chỉ để AI biết bài dài/ngắn cỡ
         nào — KHÔNG kèm theo khoảng số lượng kỳ vọng nào (từng thử ép 1
         khoảng cụ thể, TJ yêu cầu bỏ 2026-09-12: "có bao nhiêu thì lấy ra
         bấy nhiêu" — bài có ít từ khó thật thì danh sách ngắn cũng được,
         không cần AI cố nặn thêm cho đủ số; bài nhiều thì cứ liệt kê hết,
         không tự giới hạn). Chỉ mục 4 dưới đây nhắc "đọc từng câu" để
         tránh bỏ sót, không ép số lượng. */
      var wordCount = raw.trim().split(/\s+/).filter(Boolean).length;

      /* Transcript tự động (YouTube auto-generated) THƯỜNG không có dấu
         câu (TJ báo 2026-09-15, kèm file mẫu .txt/.srt thật — toàn bộ
         bài ~2400 từ không 1 dấu chấm/phẩy nào). Chỉ nhờ AI TRẢ THÊM 1
         bản có dấu câu (KHÔNG gọi thêm lệnh AI riêng — tốn thêm tiền,
         nhét chung vào CÙNG lệnh trích từ vựng này) khi phát hiện bài
         gần như KHÔNG có dấu câu (mật độ .!? cực thấp) — bài đã có dấu
         câu bình thường thì bỏ qua hẳn phần này, không đổi hành vi/giá. */
      var punctCount = (raw.match(/[.!?]/g) || []).length;
      var needsPunct = wordCount > 40 && punctCount < wordCount * 0.01;
      var punctInstruction = needsPunct ?
        ("\n\nĐOẠN VĂN TRÊN GẦN NHƯ KHÔNG CÓ DẤU CÂU (dấu chấm/phẩy) — có vẻ là transcript " +
         "video tự động. Ngoài danh sách từ vựng, HÃY VIẾT LẠI TOÀN BỘ đoạn văn đó vào trường " +
         "\"punctuated_text\": GIỮ NGUYÊN 100% TỪ NGỮ VÀ THỨ TỰ TỪ (không đổi từ, không paraphrase, " +
         "không thêm/bớt từ nào) — CHỈ được thêm dấu câu (. , ! ?), viết hoa chữ đầu câu, và ngắt " +
         "đoạn văn hợp lý (dòng trống giữa các đoạn). Đây là việc CHẤM CÂU LẠI, không phải viết lại " +
         "nội dung.") : "";
      var punctSchemaField = needsPunct ? ',"punctuated_text":"..."' : "";

      var sys = "Bạn là trợ lý phân tích văn bản tiếng Anh để giúp người Việt học từ vựng. " +
        "Luôn trả lời DUY NHẤT một object JSON đúng schema được yêu cầu, không thêm chữ nào khác, " +
        "không dùng markdown code fence.";
      var user =
        "Đoạn văn bên dưới có thể là bài báo dán nguyên trang, transcript video (YouTube/Yglish), " +
        "hoặc văn bản thường — có thể còn sót link, quảng cáo, tên người dẫn lặp lại, câu chào mở " +
        "đầu không liên quan nội dung chính. HÃY BỎ QUA những phần nhiễu đó, chỉ phân tích PHẦN NỘI " +
        "DUNG CHÍNH.\n\n" +
        "Liệt kê các TỪ/CỤM TỪ có cấp độ CEFR TỪ B1 TRỞ LÊN " +
        "(B1, B2, C1, C2 — bỏ qua từ A1/A2 quá cơ bản như 'the', 'go', 'happy'...) THỰC SỰ " +
        "XUẤT HIỆN NGUYÊN VĂN trong đoạn văn bên dưới, mỗi từ chỉ liệt kê 1 lần (không lặp các " +
        "dạng gần giống nhau của cùng 1 từ).\n\n" +
        "QUAN TRỌNG — LIỆT KÊ ĐA DẠNG LOẠI, KHÔNG CHỈ TỪ ĐƠN B2/C1 KHÓ:\n" +
        "1. ĐỪNG bỏ sót từ B1 phổ biến chỉ vì nó \"dễ\" hơn B2/C1/C2 — nếu đoạn văn có từ B1 " +
        "thực sự đạt ngưỡng (không phải A1/A2 quá cơ bản), PHẢI liệt kê đầy đủ, đừng chỉ chọn " +
        "toàn từ khó nhất bài.\n" +
        "2. NGOÀI từ đơn (Verb/Noun/Adjective/Adverb), CHỦ ĐỘNG tìm thêm CỤM ĐỘNG TỪ/phrasal verb " +
        "(vd \"point out\", \"carry out\", \"look into\"), CỤM TỪ CỐ ĐỊNH/collocation (vd \"make a " +
        "decision\", \"heavy rain\", \"take responsibility for\"), và THÀNH NGỮ/idiom (vd \"a piece " +
        "of cake\", \"under the weather\") NẾU đoạn văn có — đừng chỉ liệt kê từ đơn.\n" +
        "3. Với cụm từ (phrasal verb/collocation/idiom): CHỈ lấy nếu các từ trong cụm đứng LIỀN " +
        "NHAU, NGUYÊN VẸN, ĐÚNG THỨ TỰ trong đoạn văn (không bị chia cắt bởi từ khác ở giữa, vd " +
        "câu có \"pointed several risks out\" thì KHÔNG được lấy \"point out\" vì 2 từ không liền " +
        "nhau trong câu này) — cụm nào bị tách rời thì BỎ QUA, đừng cố liệt kê.\n" +
        "4. LIỆT KÊ ĐẦY ĐỦ, ĐỪNG CHỈ CHỌN VÀI TỪ \"NỔI BẬT\" NHẤT BÀI — hãy đọc LẦN LƯỢT TỪNG " +
        "CÂU một trong đoạn văn (đoạn văn bên dưới dài " + wordCount + " từ tiếng Anh), với MỖI " +
        "câu tự hỏi \"câu này có từ/cụm nào đạt B1 trở lên không\" rồi liệt kê hết, đừng bỏ qua " +
        "câu nào (rất nhiều từ B1 thông dụng vẫn tính, không chỉ từ B2/C1 \"khó\", ấn tượng). " +
        "CÓ BAO NHIÊU TỪ ĐẠT CHUẨN THÌ LIỆT KÊ BẤY NHIÊU — KHÔNG có số lượng mục tiêu cố định " +
        "nào cả: bài dùng toàn từ đơn giản thì danh sách ngắn cũng được, đừng cố nặn thêm từ " +
        "không thực sự có trong bài; bài nhiều từ khó thì liệt kê hết, đừng tự dừng sớm.\n\n" +
        'ĐOẠN VĂN:\n"""\n' + raw + '\n"""\n\n' +
        "Với mỗi từ, ghi lại ĐẦY ĐỦ, KHÔNG ĐƯỢC bỏ trống trường nào:\n" +
        "- term: đúng NGUYÊN VĂN dạng xuất hiện trong đoạn văn (giữ nguyên chia động từ/số nhiều; " +
        "với cụm từ phải giữ NGUYÊN các từ liền nhau đúng như trong bài)\n" +
        "- level: cấp độ CEFR (B1/B2/C1/C2)\n" +
        "- pos: loại từ/cụm (Verb/Noun/Adjective/Adverb/Phrasal Verb/Collocation/Idiom…)\n" +
        "- ipa: phiên âm quốc tế (IPA) của TỪ GỐC (dạng từ điển, ví dụ /ˈlevərɪdʒ/), kể cả khi " +
        "term trong bài đang chia động từ/số nhiều\n" +
        "- def_en: định nghĩa tiếng Anh ngắn gọn\n" +
        "- meaning_vi: nghĩa tiếng Việt\n" +
        "- sentence_vi: bản dịch tiếng Việt của ĐÚNG câu chứa từ đó trong đoạn văn\n" +
        "- freq: từ này THÔNG DỤNG hay ÍT THÔNG DỤNG — đánh giá theo TẦN SUẤT SỬ DỤNG NGOÀI ĐỜI " +
        "THẬT trong tiếng Anh (giao tiếp/báo chí/công việc hàng ngày nói chung), KHÔNG PHẢI tần " +
        "suất xuất hiện trong riêng đoạn văn này. Chỉ trả về ĐÚNG 1 trong 2 giá trị \"common\" " +
        "(thông dụng, người bản ngữ dùng/gặp thường xuyên trong đời sống) hoặc \"uncommon\" (ít " +
        "thông dụng, hiếm gặp hơn trong đời sống thật dù có thể đoạn văn này lặp lại nhiều lần), " +
        "không suy từ cấp độ CEFR (từ B2/C1 vẫn có thể rất thông dụng ngoài đời)" +
        punctInstruction + "\n\n" +
        "Trả về đúng schema JSON sau, không thêm trường khác:\n" +
        '{"words":[{"term":"...","level":"...","pos":"...","ipa":"...","def_en":"...","meaning_vi":"...","sentence_vi":"...","freq":"common|uncommon"}]' +
        punctSchemaField + '}';

      var raw2 = await w.Context._callProvider(cfg, sys, user, quotaCtx);
      var parsed = JSON.parse(raw2);
      var lower = raw.toLowerCase();
      var seen = {};
      var words = (parsed.words || []).filter(function (x) {
        if (!x || !x.term) return false;
        var t = String(x.term).toLowerCase();
        if (seen[t]) return false;                       /* AI lỡ liệt kê trùng */
        if (lower.indexOf(t) < 0) return false;           /* AI bịa từ không có trong bài -> bỏ */
        seen[t] = 1;
        return true;
      });
      if (!words.length) throw new Error("Không tìm thấy từ B1+ nào trong đoạn văn này");

      /* Chấm câu lại (nếu có yêu cầu) — CHỈ tin dùng nếu số từ ra gần
         bằng bản gốc (cho phép lệch ±15%, dấu câu/viết hoa không đổi số
         từ đáng kể) — AI lỡ paraphrase/rút gọn thì lệch nhiều, tự rơi về
         bản KHÔNG dấu câu (raw) như hành vi cũ, không vỡ gì cả. */
      var punctuatedText = null;
      if (needsPunct && parsed.punctuated_text) {
        var candidate = String(parsed.punctuated_text);
        var normOrig = raw.toLowerCase().replace(/[^a-z0-9']+/g, " ").trim().split(/\s+/).filter(Boolean);
        var normCand = candidate.toLowerCase().replace(/[^a-z0-9']+/g, " ").trim().split(/\s+/).filter(Boolean);
        var ratio = normCand.length / (normOrig.length || 1);
        if (ratio > 0.9 && ratio < 1.15) punctuatedText = candidate;
      }
      return { words: words, punctuatedText: punctuatedText };
    },

    /* ═══════════ TRA 1 TỪ/CỤM TỪ THEO NGỮ CẢNH (bảng tra từ trong bài đọc) ═══════════
       2026-09-24, TJ hỏi "sao nó hong có đề xuất tiếng Việt... ko tra google
       hoặc từ điển dc hả?" — trước đó Reader.suggest CHỈ tìm trong kho từ
       của Notebook đang mở, từ mới hoàn toàn không có gợi ý nào. Đã thử
       Google Translate (endpoint không chính thức translate_a/single — bị
       429 chặn) và dictionaryapi.dev (lúc được lúc 522, không có tiếng
       Việt) -> không tin cậy. Dùng Gemini qua proxy sẵn có: ra nghĩa ĐÚNG
       THEO CÂU trong bài (từ nhiều nghĩa), kèm IPA/loại từ/định nghĩa EN.
       quotaCtx CỐ Ý null: proxy chỉ chấm quota khi có userId+blockId, và
       _callProvider chỉ đi OpenAI (trả phí) trước khi nhận ra TJ qua
       quotaCtx — tra từ là thao tác nhỏ, bấm liên tục, không nên ăn vào
       hạn mức "3 Block AI/ngày" hay tốn tiền OpenAI. Cache theo term+câu. */
    _lookupCache: {},
    lookupWord: async function (term, sentence, cfg) {
      var key = String(term).toLowerCase().trim() + "||" + String(sentence || "").trim();
      if (w.Context._lookupCache[key]) return w.Context._lookupCache[key];
      var sys = "Bạn là từ điển Anh-Việt cho người Việt học tiếng Anh. Trả lời DUY NHẤT 1 object JSON " +
        "đúng schema, không thêm chữ nào khác, không dùng markdown code fence.";
      var user =
        "Tra từ/cụm từ tiếng Anh: \"" + term + "\"" +
        (sentence ? "\nCâu chứa nó trong bài đọc: \"" + sentence + "\"" : "") + "\n\n" +
        "Cho biết:\n" +
        "- meaning_vi: nghĩa tiếng Việt ĐÚNG THEO NGỮ CẢNH câu trên (ngắn gọn, kiểu từ điển, 2-8 chữ)" +
        (sentence ? "" : " — không có câu thì lấy nghĩa phổ biến nhất") + ".\n" +
        "- other_vi: tối đa 3 nghĩa tiếng Việt KHÁC thường gặp của từ này (mảng, có thể rỗng).\n" +
        "- base: dạng gốc/từ điển nếu từ đang chia (vd \"running\" -> \"run\"), không chia thì để giống term.\n" +
        "- pos (Verb/Noun/Adjective/Adverb/Phrase/Idiom…), ipa (kiểu từ điển, có / /), level (CEFR A1-C2), " +
        "def_en (định nghĩa tiếng Anh ngắn đúng nghĩa trong câu), explain_vi (1 câu tiếng Việt giải thích " +
        "vì sao trong câu này nó mang nghĩa đó).\n\n" +
        'Schema: {"meaning_vi":"...","other_vi":["..."],"base":"...","pos":"...","ipa":"...","level":"...","def_en":"...","explain_vi":"..."}';
      var parsed = await w.Context._callProviderJSON(cfg, sys, user, null, 1);
      if (!parsed || !parsed.meaning_vi) throw new Error("AI không trả về nghĩa");
      parsed.other_vi = Array.isArray(parsed.other_vi) ? parsed.other_vi.filter(Boolean).slice(0, 3) : [];
      w.Context._lookupCache[key] = parsed;
      return parsed;
    },

    /* ═══════════ TỰ ĐIỀN CÁC CỘT CÒN THIẾU CHO 1 DANH SÁCH TỪ ═══════════
       Dùng khi người dùng dán vào chỉ có term (+ có thể vài cột khác),
       thiếu level/pos/ipa/def_en/meaning_vi. CHỈ điền vào chỗ ĐANG RỖNG —
       không bao giờ ghi đè lên dữ liệu đã có sẵn (dù AI gợi ý khác), để
       không phá dữ liệu đã được biên soạn/sửa tay từ trước.
       words: [{term, level?, pos?, ipa?, def_en?, meaning_vi?}] — SỬA
       TRỰC TIẾP (mutate) từng phần tử đang thiếu, trả về {words, filled}.
       quotaCtx: xem ghi chú ở extractVocab() phía trên — CÙNG 1 quotaCtx
       (1 blockId giả) dùng lại cho MỌI batch bên trong 1 lượt "+ Paste từ
       mới", tính đúng 1 "Block" quota cho cả lượt dán dù >25 từ phải
       chia nhiều lượt gọi AI. */
    enrichWords: async function (words, cfg, quotaCtx) {
      /* Không tự check "chưa có key" ở đây — xem lý do ở generateAI() phía trên. */
      /* meaning_zh/meaning_es: nghĩa tiếng Trung/Tây Ban Nha — CHỈ dùng cho
         tab "Nghĩa" khi chọn "🇨🇳 意思 ZH"/"🇪🇸 Significado ES" (TJ yêu cầu
         2026-09-13/2026-09-14), KHÔNG phải cột hiển thị trong bảng từ vựng
         chính (đó vẫn chỉ VI/EN như cũ). */
      var needy = (words || []).filter(function (x) {
        return x && x.term && (!x.level || !x.pos || !x.ipa || !x.def_en || !x.meaning_vi || !x.freq || !x.meaning_zh || !x.meaning_es);
      });
      if (!needy.length) return { words: words, filled: 0, cost_usd: 0, providers: {} };

      var BATCH = 25;
      var filled = 0;
      /* Điền cho >25 từ chia nhiều lượt gọi AI (1 lượt/25 từ) — CỘNG DỒN
         chi phí + đếm số lượt qua từng nhà cung cấp ở ĐÂY thay vì chỉ đọc
         _lastProvider/_lastCostUsd 1 lần ở cuối (side-channel đó chỉ giữ
         kết quả lượt gọi CUỐI CÙNG, sẽ mất thông tin các lượt trước nếu
         >25 từ) — để badge "nguồn nào tốn kém" cạnh bảng từ vựng phản ánh
         ĐÚNG tổng chi phí thật của CẢ đợt điền, không chỉ đợt cuối. */
      var totalCost = 0, providers = {};

      for (var i = 0; i < needy.length; i += BATCH) {
        var chunk = needy.slice(i, i + BATCH);
        var listText = chunk.map(function (x, j) {
          var known = [];
          if (x.meaning_vi) known.push("nghĩa VI đã biết: " + x.meaning_vi);
          if (x.def_en) known.push("định nghĩa EN đã biết: " + x.def_en);
          if (x.meaning_zh) known.push("nghĩa ZH đã biết: " + x.meaning_zh);
          if (x.meaning_es) known.push("nghĩa ES đã biết: " + x.meaning_es);
          if (x.level) known.push("cấp độ đã biết: " + x.level);
          if (x.pos) known.push("loại từ đã biết: " + x.pos);
          if (x.freq) known.push("độ thông dụng đã biết: " + x.freq);
          return (j + 1) + '. "' + x.term + '"' + (known.length ? " (" + known.join("; ") + ")" : "");
        }).join("\n");

        var sys = "Bạn là từ điển Anh-Việt cho người học tiếng Anh. Trả lời DUY NHẤT 1 object JSON " +
          "đúng schema được yêu cầu, không thêm chữ nào khác, không dùng markdown code fence.";
        var user =
          "Với ĐÚNG " + chunk.length + " từ/cụm từ tiếng Anh sau (đã đánh số thứ tự), cho biết đầy " +
          "đủ: cấp độ CEFR (A1/A2/B1/B2/C1/C2), loại từ (Verb/Noun/Adjective/Adverb/Phrase…), phiên " +
          "âm IPA kiểu từ điển (có dấu / /), định nghĩa tiếng Anh ngắn gọn, nghĩa tiếng Việt, nghĩa " +
          "tiếng Trung giản thể (ngắn gọn, đúng nghĩa dùng trong từ điển), nghĩa tiếng Tây Ban Nha " +
          "(ngắn gọn, đúng nghĩa dùng trong từ điển), và độ " +
          "THÔNG DỤNG NGOÀI ĐỜI THẬT của từ đó (freq: chỉ \"common\" [thông dụng — người bản ngữ " +
          "dùng/gặp thường xuyên trong đời sống thật] hoặc \"uncommon\" [ít thông dụng — hiếm gặp " +
          "hơn trong đời sống thật], KHÔNG suy từ cấp độ CEFR — từ khó vẫn có thể thông dụng ngoài đời). " +
          "Trả về ĐÚNG THEO THỨ TỰ đã đánh số, đủ " + chunk.length + " mục, không bỏ mục nào, không " +
          "gộp/tách mục:\n\n" + listText + "\n\n" +
          "Trả về đúng schema JSON sau, không thêm trường khác:\n" +
          '{"words":[{"term":"...","level":"...","pos":"...","ipa":"...","def_en":"...","meaning_vi":"...","meaning_zh":"...","meaning_es":"...","freq":"common|uncommon"}]}';

        w.Context._lastCostUsd = null;
        var raw = await w.Context._callProvider(cfg, sys, user, quotaCtx);
        var parsed = JSON.parse(raw);
        var got = parsed.words || [];

        var pUsed = w.Context._lastProvider || "?";
        providers[pUsed] = (providers[pUsed] || 0) + 1;
        if (typeof w.Context._lastCostUsd === "number") totalCost += w.Context._lastCostUsd;

        for (var k = 0; k < chunk.length; k++) {
          var orig = chunk[k], suggestion = got[k];
          if (!suggestion) continue;
          if (!orig.level && suggestion.level) { orig.level = suggestion.level; filled++; }
          if (!orig.pos && suggestion.pos) { orig.pos = suggestion.pos; filled++; }
          if (!orig.ipa && suggestion.ipa) { orig.ipa = suggestion.ipa; filled++; }
          if (!orig.def_en && suggestion.def_en) { orig.def_en = suggestion.def_en; filled++; }
          if (!orig.meaning_vi && suggestion.meaning_vi) { orig.meaning_vi = suggestion.meaning_vi; filled++; }
          if (!orig.meaning_zh && suggestion.meaning_zh) { orig.meaning_zh = suggestion.meaning_zh; filled++; }
          if (!orig.meaning_es && suggestion.meaning_es) { orig.meaning_es = suggestion.meaning_es; filled++; }
          if (!orig.freq && suggestion.freq) { orig.freq = suggestion.freq; filled++; }
        }
      }
      /* providers: đếm số LƯỢT GỌI qua từng nhà cung cấp (vd {openai:2} nếu
         >25 từ cần 2 lượt, cả 2 đều qua OpenAI) — "nguồn nào" dùng cái có
         số lượt nhiều nhất để hiện badge, xem app.js/detail.js. */
      return { words: words, filled: filled, cost_usd: totalCost, providers: providers };
    },

    /* Lấy các câu trong đoạn văn, mỗi câu chứa 1 từ vựng, để dựng đề điền từ.
       Trả về [{term, text}] với text có dấu {{GAP}} ở đúng chỗ cần điền.
       Đây chính là chỗ nối "bài thi cuối bài" với "đoạn văn đã gen". */
    gapSentences: function (marked) {
      var text = String(marked || "");
      var out = [], seen = {}, re = /[^.!?\n]+[.!?]+/g, m, lastEnd = 0;

      function processSentence(raw) {
        var s = String(raw || "").trim();
        if (!s) return;
        /* 1 câu có thể chứa NHIỀU hơn 1 từ đánh dấu — văn AI tự sinh thì
           luôn tách mỗi từ 1 câu riêng nên trước đây lấy match đầu tiên là
           đủ, nhưng bài do người dùng TỰ DÁN thì 2 từ khó rơi chung 1 câu
           là chuyện thường -> phải lặp qua HẾT, không chỉ lấy match đầu,
           nếu không từ thứ 2 trở đi bị rớt khỏi bài thi mà không báo lỗi. */
        var termRe = /\[([^\]]+)\]/g, hit, termsInSentence = [];
        while ((hit = termRe.exec(s)) !== null) termsInSentence.push(hit[1]);
        if (!termsInSentence.length) return;

        termsInSentence.forEach(function (term) {
          if (seen[term.toLowerCase()]) return;
          seen[term.toLowerCase()] = 1;
          var t = s.replace("[" + term + "]", "{{GAP}}")
                   .replace(/\[([^\]]+)\]/g, "$1");
          out.push({ term: term, text: t });
        });
      }

      while ((m = re.exec(text)) !== null) {
        processSentence(m[0]);
        lastEnd = re.lastIndex;
      }
      /* Câu/đoạn CUỐI không có dấu chấm câu kết thúc (transcript bị cắt
         ngang, bài báo dán qua "Thử tải" bị cắt đoạn giữa chừng…) trước
         đây bị regex trên bỏ qua hoàn toàn -> từ vựng rơi vào đó biến
         mất khỏi đề thi mà không có cảnh báo gì. Xử lý nốt phần dư này,
         tách theo dòng phòng khi dư nhiều đoạn chưa có dấu câu. */
      text.slice(lastEnd).split(/\n+/).forEach(processSentence);

      return out;
    },

    /* Tách chuỗi có [đánh dấu] thành:
         plain : văn bản thuần để đọc bằng giọng máy
         html  : từng từ bọc <span class="kw" data-s data-e> để chạy karaoke  */
    build: function (marked) {
      var parts = [], re = /\[([^\]]+)\]/g, last = 0, m;
      while ((m = re.exec(marked)) !== null) {
        if (m.index > last) parts.push({ t: marked.slice(last, m.index), v: false });
        parts.push({ t: m[1], v: true });
        last = re.lastIndex;
      }
      if (last < marked.length) parts.push({ t: marked.slice(last), v: false });

      var plain = "", html = "", si = 0, sentOpen = false;

      function span(tok, cls) {
        var s = plain.length;
        plain += tok;
        return '<span class="' + cls + '" data-s="' + s + '" data-e="' + plain.length +
               '" data-w="' + w.esc(tok) + '">' + w.esc(tok) + "</span>";
      }
      /* Bọc từng câu lại để chế độ đọc "từng câu" (Sentence View) dùng được */
      function openSent() {
        if (!sentOpen) { html += '<span class="sent" data-si="' + si + '">'; sentOpen = true; }
      }
      function closeSent() {
        if (sentOpen) { html += "</span>"; sentOpen = false; si++; }
      }

      parts.forEach(function (p) {
        if (p.v) { openSent(); html += span(p.t, "kw vhl"); return; }
        p.t.split(/(\s+)/).forEach(function (tok) {
          if (tok === "") return;
          if (/^\s+$/.test(tok)) {
            plain += tok;
            if (tok.indexOf("\n\n") >= 0) { closeSent(); html += "</p><p>"; }
            else html += w.esc(tok);
          } else {
            openSent();
            html += span(tok, "kw");
            if (/[.!?]["')\]]?$/.test(tok)) closeSent();
          }
        });
      });
      closeSent();

      return { plain: plain, html: "<p>" + html + "</p>", sentences: si };
    },

    /* Bài đọc do TJ/Claude tự viết tay theo Markdown thật (## tiêu đề,
       **đậm**, bảng |a|b|c|, gạch đầu dòng - mục) — khác hẳn định dạng
       [term] do AI sinh. Context.build() cũ chỉ hiểu [term], không hiểu
       Markdown nên in ra y nguyên dấu ** và | (TJ báo lỗi 2026-09-28, xem
       ảnh chụp PDF Ch.11 AMT). Hàm này dựng thật bảng/đậm/tiêu đề/list
       thành HTML, vẫn bọc từng từ trong đoạn văn/list bằng <span class="kw">
       để giữ được tính năng chạm-vào-từ + đọc từng câu (Sentence View) —
       RIÊNG ô bảng thì hiện chữ thường (không bọc span từng từ), coi là
       bảng tra cứu chứ không phải bài đọc chính. */
    buildMarkdown: function (md) {
      var text = String(md || "").replace(/\r\n/g, "\n");
      var lines = text.split("\n");
      var blocks = [], i = 0;
      function isTableLine(l) { return /^\s*\|.*\|\s*$/.test(l); }
      function isHeaderLine(l) { return /^#{1,6}\s+/.test(l); }
      function isListLine(l) { return /^\s*[-*]\s+/.test(l); }

      while (i < lines.length) {
        var line = lines[i];
        if (!line.trim()) { i++; continue; }
        if (isTableLine(line)) {
          var rows = [];
          while (i < lines.length && isTableLine(lines[i])) { rows.push(lines[i]); i++; }
          blocks.push({ type: "table", rows: rows });
          continue;
        }
        if (isHeaderLine(line)) {
          blocks.push({ type: "h", text: line.replace(/^#{1,6}\s+/, "") });
          i++;
          continue;
        }
        if (isListLine(line)) {
          var items = [];
          while (i < lines.length && isListLine(lines[i])) {
            items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
            i++;
          }
          blocks.push({ type: "ul", items: items });
          continue;
        }
        var pLines = [];
        while (i < lines.length && lines[i].trim() && !isTableLine(lines[i]) && !isHeaderLine(lines[i]) && !isListLine(lines[i])) {
          pLines.push(lines[i]); i++;
        }
        blocks.push({ type: "p", text: pLines.join(" ") });
      }

      var plain = "", html = "", si = 0, sentOpen = false;
      function span(tok, cls) {
        var s = plain.length;
        plain += tok;
        return '<span class="' + cls + '" data-s="' + s + '" data-e="' + plain.length +
               '" data-w="' + w.esc(tok) + '">' + w.esc(tok) + "</span>";
      }
      function openSent() { if (!sentOpen) { html += '<span class="sent" data-si="' + si + '">'; sentOpen = true; } }
      function closeSent() { if (sentOpen) { html += "</span>"; sentOpen = false; si++; } }

      /* **đậm** trong 1 đoạn/mục — xử lý y hệt cách build() xử lý [term],
         chỉ khác là bọc thêm <b> quanh các span từ thay vì đánh dấu vhl. */
      function renderInline(t) {
        var segs = [], re = /\*\*([^*]+)\*\*/g, last = 0, m;
        while ((m = re.exec(t)) !== null) {
          if (m.index > last) segs.push({ t: t.slice(last, m.index), b: false });
          segs.push({ t: m[1], b: true });
          last = re.lastIndex;
        }
        if (last < t.length) segs.push({ t: t.slice(last), b: false });

        segs.forEach(function (seg) {
          if (seg.b) html += "<b>";
          seg.t.split(/(\s+)/).forEach(function (tok) {
            if (tok === "") return;
            if (/^\s+$/.test(tok)) { plain += tok; html += w.esc(tok); }
            else {
              openSent();
              html += span(tok, "kw");
              if (/[.!?:]["')\]]?$/.test(tok)) closeSent();
            }
          });
          if (seg.b) html += "</b>";
        });
      }

      blocks.forEach(function (b) {
        if (b.type === "table") {
          closeSent();
          var cells = b.rows.map(function (r) {
            return r.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map(function (c) { return c.trim(); });
          });
          /* bỏ dòng phân cách |---|---|---| */
          cells = cells.filter(function (row) { return !row.every(function (c) { return /^:?-+:?$/.test(c); }); });
          if (cells.length) {
            var headRow = cells[0], bodyRows = cells.slice(1);
            html += '<table class="pv-md-table"><thead><tr>' +
              headRow.map(function (c) { plain += c + " "; return "<th>" + w.esc(c) + "</th>"; }).join("") +
              "</tr></thead><tbody>" +
              bodyRows.map(function (row) {
                return "<tr>" + row.map(function (c) { plain += c + " "; return "<td>" + w.esc(c) + "</td>"; }).join("") + "</tr>";
              }).join("") +
              "</tbody></table>";
            plain += "\n\n";
          }
        } else if (b.type === "h") {
          closeSent(); html += '<h4 class="pv-md-h">'; renderInline(b.text); closeSent(); html += "</h4>"; plain += "\n\n";
        } else if (b.type === "ul") {
          closeSent(); html += "<ul>";
          b.items.forEach(function (it) { html += "<li>"; renderInline(it); closeSent(); html += "</li>"; });
          html += "</ul>"; plain += "\n\n";
        } else {
          closeSent(); html += "<p>"; renderInline(b.text); closeSent(); html += "</p>"; plain += "\n\n";
        }
      });

      return { plain: plain, html: html, sentences: si };
    },

    /* Tự nhận biết bài đọc là Markdown thật (viết tay, có chữ đậm, bảng,
       gạch đầu dòng) hay định dạng [term] cũ do AI sinh, rồi gọi đúng hàm
       dựng — mọi chỗ hiển thị bài đọc (đọc trong app + xuất PDF) nên gọi
       qua đây thay vì Context.build() thẳng, để tự động ăn cả 2 kiểu. */
    buildAuto: function (marked) {
      var s = String(marked || "");
      var looksMarkdown = /\*\*[^*]+\*\*/.test(s) || /^\s*\|.*\|\s*$/m.test(s) || /^\s*[-*]\s+/m.test(s);
      return looksMarkdown ? w.Context.buildMarkdown(s) : w.Context.build(s);
    }
  };
})(window);
