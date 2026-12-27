// 10 trang "Bí kíp nói lưu loát" xoay vòng: Topic 1 -> bí kíp 1, Topic 11 -> bí kíp 1 lại (nhắc đi nhắc lại).
const rows = (title, list, color) => `<div class="tipbox"${color ? ` style="border-left:4px solid ${color}"` : ""}><h4>${title}</h4>${list.map(r => `<div class="row"><div class="e">${r[0]}</div><div class="v">${r[1]}</div></div>`).join("")}</div>`;
const flow = (items) => `<div class="flow">${items.map(x => `<div style="background:${x[0]}"><b>${x[1]}</b>${x[2]}</div>`).join("")}</div>`;
const dd = (bad, good) => `<div class="dont"><div class="x"><b>✗ Tránh</b>${bad}</div><div class="ok"><b>✓ Nên</b>${good}</div></div>`;

module.exports = [
  { title: "Mở đầu câu trả lời sao cho tự nhiên", sub: "3 giây đầu quyết định ấn tượng. Có sẵn câu mở = không bị đứng hình!",
    html: (t, esc) => flow([["#f472b6", "1", "Nghe hết câu hỏi"], ["#fb7185", "2", "Chọn câu mở hợp loại câu"], ["#60a5fa", "3", "Trả lời thẳng ngay"], ["#34d399", "4", "Thêm lý do + ví dụ"]]) +
      rows("💗 Câu hỏi thích / không thích", [["Oh, I absolutely love it, actually.", "Ồ, thật ra mình cực kỳ thích."], ["To be honest, I'm not a big fan of it.", "Nói thật, mình không mê lắm."], ["It's not really my cup of tea.", "Không hợp gu mình lắm."]], "#f472b6") +
      rows("🤔 Câu hỏi ý kiến (Part 3)", [["In my view, …", "Theo quan điểm của mình, …"], ["I'd say that, generally speaking, …", "Mình sẽ nói là nhìn chung thì …"], ["Well, it's a complex issue, but I think …", "Đây là vấn đề phức tạp, nhưng mình nghĩ …"]], "#60a5fa") +
      rows("🕰 Câu hỏi về quá khứ / thói quen", [["When I was a kid, I used to …", "Hồi nhỏ, mình từng hay …"], ["These days I tend to …", "Dạo này mình thường …"], ["Not as often as I'd like, to be honest.", "Không thường như mình muốn, nói thật là vậy."]], "#34d399") +
      dd("Lặp nguyên câu hỏi: \"Do I like… Yes, I like…\"", "Đổi cách nói: \"Oh, definitely, I'm really into it.\""),
    foot: "🌸 Nhắc lại: Mở đầu → Trả lời thẳng → Lý do → Ví dụ. Câu mở chỉ 2–4 chữ thôi, đừng vòng vo quá lâu nha!" },

  { title: "Từ nối (linking words): keo dính các ý", sub: "Giám khảo chấm \"Fluency & Coherence\": ý nối mượt = điểm cao hơn.",
    html: () => rows("➕ Thêm ý", [["What's more, / On top of that, / Also,", "Hơn nữa, / Thêm vào đó, / Cũng…"], ["Not only that, but …", "Không chỉ vậy, mà còn …"]], "#60a5fa") +
      rows("↔️ Đối lập", [["However, / That said, / On the other hand,", "Tuy nhiên, / Dù vậy, / Mặt khác,"], ["…, whereas …", "…, trong khi …"]], "#f472b6") +
      rows("🎯 Nguyên nhân → kết quả", [["because / since / The main reason is that …", "vì / bởi vì / Lý do chính là …"], ["so / As a result, / That's why …", "nên / Kết quả là, / Đó là lý do …"]], "#34d399") +
      rows("📌 Ví dụ & kể chuyện", [["For instance, / Take … for example.", "Ví dụ như, / Lấy … làm ví dụ."], ["At first, … Then, … In the end, …", "Lúc đầu, … Sau đó, … Cuối cùng, …"]], "#a78bfa") +
      dd("Câu nào cũng \"and… and… and…\"", "Đổi đa dạng: and → what's more → on top of that"),
    foot: "🔗 Mỗi câu trả lời dùng ít nhất 2 từ nối khác nhau. Nhìn các chữ tô XANH DƯƠNG trong bài mẫu để bắt chước nha!" },

  { title: "Câu giờ thông minh khi bí ý", sub: "Im lặng lâu = mất điểm trôi chảy. Có câu giờ = vẫn đang nói, não kịp nghĩ!",
    html: () => flow([["#34d399", "⏳ 2–3 giây", "đủ để nghĩ ý"], ["#60a5fa", "🗣 vẫn nói", "giám khảo thấy bạn trôi chảy"], ["#f472b6", "💡 rồi trả lời", "thẳng vào ý chính"]]) +
      rows("🧠 Khi cần nghĩ", [["That's an interesting question. Let me think…", "Câu hỏi hay đó. Để mình nghĩ chút…"], ["Hmm, I've never really thought about that, but…", "Hmm, mình chưa từng nghĩ về điều đó, nhưng…"], ["How should I put it…", "Nói sao cho đúng nhỉ…"]], "#34d399") +
      rows("🔍 Khi quên từ (nói vòng)", [["It's a kind of … that you use to …", "Nó là một loại … dùng để …"], ["I can't think of the exact word, but it's like …", "Mình không nhớ đúng từ, nhưng nó giống như …"]], "#60a5fa") +
      rows("🙋 Khi không nghe rõ (được phép!)", [["Sorry, could you repeat the question, please?", "Xin lỗi, bạn nhắc lại câu hỏi được không?"], ["Do you mean … ?", "Ý bạn là … phải không?"]], "#f472b6") +
      dd("\"Ummm… ahhh…\" kéo dài, hoặc im lặng 5 giây", "1 câu giờ ngắn rồi vào ý ngay. Đừng dùng cùng 1 câu cả bài"),
    foot: "⏳ Câu giờ là gia vị, không phải món chính: tối đa 1 lần mỗi câu trả lời. Chữ tô XANH LÁ trong bài mẫu là câu giờ đó!" },

  { title: "Trình bày ý: công thức A.R.E.A", sub: "Answer – Reason – Example – Alternative. Nhớ 4 chữ này là không bao giờ cạn ý.",
    html: () => flow([["#f472b6", "A · Answer", "Trả lời thẳng"], ["#60a5fa", "R · Reason", "Vì sao?"], ["#34d399", "E · Example", "Ví dụ thật"], ["#a78bfa", "A · Alternative", "Mặt khác / tương lai"]]) +
      rows("🧩 Câu mẫu cho từng bước", [["A: I'd say yes, mostly.", "Trả lời: Mình nghĩ là có, phần lớn."], ["R: The main reason is that …", "Lý do: Lý do chính là …"], ["E: For example, my cousin …", "Ví dụ: Ví dụ, đứa em họ mình …"], ["A: That said, some people might argue …", "Mặt khác: Dù vậy, có người sẽ cho rằng …"]]) +
      rows("📏 Độ dài nên có", [["Part 1: A + R (+ E) → 2–3 câu", "Part 1: 2–3 câu là đẹp"], ["Part 3: A + R + E + A → 4–6 câu", "Part 3: đủ 4 bước, 4–6 câu"]], "#60a5fa") +
      dd("Nói 1 câu rồi dừng: \"Yes, I think so.\"", "Thêm \"because…\" và \"for example…\" ngay sau đó"),
    foot: "🧩 A.R.E.A = Trả lời → Lý do → Ví dụ → Mặt khác. Nhìn 4 ô màu ở trang mẫu Part 3, chính là công thức này đó!" },

  { title: "Part 2: dùng 1 phút chuẩn bị cho đúng", sub: "Không viết câu! Chỉ ghi từ khoá theo từng gạch đầu dòng.",
    html: () => flow([["#f472b6", "0–15s", "Chọn chuyện CÓ THẬT, dễ kể"], ["#60a5fa", "15–45s", "Ghi 2–3 từ khoá mỗi ý"], ["#34d399", "45–60s", "Nghĩ câu mở + câu kết"]]) +
      rows("🎬 Câu mở bài Part 2", [["I'd like to talk about …", "Mình muốn kể về …"], ["The … I've chosen to describe is …", "Cái … mình chọn để kể là …"], ["Let me tell you about a time when …", "Để mình kể về một lần …"]], "#f472b6") +
      rows("🧵 Nối các ý cho liền mạch", [["As for where it was, …", "Còn về địa điểm thì, …"], ["Moving on to why …", "Chuyển sang lý do vì sao …"], ["What I remember most is …", "Điều mình nhớ nhất là …"]], "#60a5fa") +
      rows("🎀 Câu kết bài", [["So that's why it means so much to me.", "Vì vậy nó rất có ý nghĩa với mình."], ["All in all, it was an experience I'll never forget.", "Nói chung, đó là trải nghiệm mình không bao giờ quên."]], "#a78bfa") +
      dd("Viết cả câu dài rồi đọc lại → nghe như đọc bài", "Ghi từ khoá trong sơ đồ 4 ô, nói tự nhiên theo từ khoá"),
    foot: "⏱ Hết ý trước 2 phút? Kể thêm: cảm xúc lúc đó, nếu được làm lại thì sao, so với bây giờ thế nào." },

  { title: "Paraphrase: nói lại câu hỏi bằng lời của mình", sub: "Dùng từ khác với câu hỏi = khoe vốn từ (điểm Lexical Resource).",
    html: () => rows("🔄 Đổi từ trong câu hỏi", [["Do you like …? → I'm quite keen on …", "Bạn thích …? → Mình khá mê …"], ["Is it important …? → It plays a key role in …", "Có quan trọng …? → Nó đóng vai trò then chốt …"], ["Why do people …? → There are a few reasons why folks …", "Vì sao người ta …? → Có vài lý do khiến mọi người …"]], "#f472b6") +
      rows("🧺 Bộ từ thay thế hay dùng", [["like → enjoy / be into / be fond of", "thích → thích thú / mê / ưa"], ["important → essential / vital / crucial", "quan trọng → thiết yếu / sống còn / then chốt"], ["many people → a lot of folks / quite a few people", "nhiều người → khá nhiều người"], ["good → beneficial / rewarding / worthwhile", "tốt → có lợi / đáng giá / xứng đáng"]], "#60a5fa") +
      rows("🧪 Tập ngay", [["\"Do you often …?\" → \"I'd say I … fairly regularly.\"", "Tự đổi 1 câu hỏi trong topic này thử nhé"]], "#34d399") +
      dd("Lặp lại y chang từ trong câu hỏi", "Đổi ít nhất 1 từ khoá sang từ đồng nghĩa"),
    foot: "🔄 Mỗi câu trả lời: đổi ít nhất 1 từ của câu hỏi. Học kèm trang Từ vựng để có sẵn từ thay thế nha!" },

  { title: "Quá khứ – hiện tại – tương lai", sub: "So sánh trước và bây giờ = có ngay 2–3 câu nữa để nói. Lại khoe được ngữ pháp!",
    html: () => flow([["#a78bfa", "Trước đây", "used to / back then"], ["#60a5fa", "Bây giờ", "these days / nowadays"], ["#34d399", "Tương lai", "I reckon / probably will"]]) +
      rows("🕰 Quá khứ", [["When I was younger, I used to …", "Hồi nhỏ hơn, mình từng …"], ["Back then, people didn't have …", "Hồi đó, người ta không có …"]], "#a78bfa") +
      rows("📍 Hiện tại", [["These days, I tend to …", "Dạo này mình thường …"], ["Nowadays, more and more people are …", "Ngày nay, ngày càng nhiều người …"]], "#60a5fa") +
      rows("🔮 Tương lai", [["I reckon that in ten years, …", "Mình đoán là mười năm nữa, …"], ["It's likely that … will …", "Có khả năng là … sẽ …"]], "#34d399") +
      dd("Chỉ nói thì hiện tại cả bài", "Thêm 1 câu \"used to\" và 1 câu \"will probably\""),
    foot: "🕰 Bí cách kéo dài? Hỏi chính mình: \"Hồi trước thế nào? Sau này sẽ ra sao?\" là có ngay ý mới!" },

  { title: "Nêu ý kiến & so sánh cho thuyết phục", sub: "Part 3 thích người dám có quan điểm + biết nhìn 2 mặt.",
    html: () => rows("💬 Nêu ý kiến (mạnh → nhẹ)", [["I'm absolutely convinced that …", "Mình hoàn toàn tin rằng …"], ["I'd argue that …", "Mình cho rằng …"], ["I suppose … / I guess …", "Mình đoán là …"]], "#f472b6") +
      rows("⚖️ So sánh", [["Compared with …, … is much more …", "So với …, … thì … hơn nhiều"], ["… whereas …", "… trong khi …"], ["It's not as … as it used to be.", "Nó không còn … như trước nữa."]], "#60a5fa") +
      rows("🌍 Nói rộng ra (rất hợp Part 3)", [["In Vietnam, generally speaking, …", "Ở Việt Nam, nhìn chung, …"], ["It depends on the person / the age group.", "Còn tuỳ từng người / từng độ tuổi."], ["Younger people …, while older people …", "Người trẻ …, trong khi người lớn tuổi …"]], "#34d399") +
      dd("\"I don't know.\" rồi dừng", "\"I'm not an expert, but I'd guess…\" rồi nêu 1 lý do"),
    foot: "⚖️ Công thức Part 3 hay: Ý kiến của mình → Lý do → Nhưng mặt khác… → Chốt lại. Nhìn ô tím ④ trong trang mẫu nha!" },

  { title: "Kéo dài câu trả lời bằng 5W1H", sub: "Who – What – Where – When – Why – How: hết ý thì tự hỏi mình 1 chữ W.",
    html: () => flow([["#f472b6", "Who?", "với ai"], ["#fb923c", "What?", "cái gì"], ["#60a5fa", "Where?", "ở đâu"], ["#34d399", "When?", "khi nào"], ["#a78bfa", "Why?", "vì sao"], ["#2dd4bf", "How?", "như thế nào"]]) +
      rows("🧱 Từ 1 câu thành 4 câu", [["I like walking. (ngắn quá!)", "Mình thích đi bộ."], ["+ Where: usually around the lake near my house", "+ Ở đâu: thường quanh hồ gần nhà"], ["+ When/Who: early in the morning with my friend", "+ Khi nào/Với ai: sáng sớm với bạn"], ["+ Why: it clears my head before work", "+ Vì sao: giúp đầu óc tỉnh táo trước giờ làm"]], "#60a5fa") +
      rows("🗝 Cụm thêm ý nhanh", [["…, especially when …", "…, nhất là khi …"], ["…, which is why …", "…, đó là lý do …"]], "#34d399") +
      dd("Liệt kê ý rời rạc không nối", "Nối bằng \"especially\", \"which\", \"because\""),
    foot: "🧱 Mỗi câu trả lời Part 1 hãy thêm ít nhất 1 chữ W. Part 2 thì dùng cả 6 chữ là dư sức nói 2 phút!" },

  { title: "Nhịp nói, nhấn âm & tự sửa lỗi", sub: "Nói chậm mà rõ còn hơn nhanh mà vấp. Sai thì sửa nhẹ nhàng, không sao cả!",
    html: () => rows("🎵 Nói theo cụm (chunk), ngắt hơi ở dấu /", [["I think / the main reason / is that people / are busier these days.", "Ngắt theo cụm ý, không ngắt giữa cụm"], ["What I love most / about it / is the peaceful atmosphere.", "Nhấn mạnh từ khoá: LOVE, PEACEFUL"]], "#60a5fa") +
      rows("🩹 Tự sửa lỗi tự nhiên", [["…I go, sorry, I went there last year.", "…mình đi, à xin lỗi, mình đã đi năm ngoái."], ["…it's cheap, or rather, it's good value.", "…nó rẻ, hay đúng hơn là đáng tiền."], ["What I mean is …", "Ý mình là …"]], "#34d399") +
      rows("🔊 Nhấn để nghe có cảm xúc", [["It was REALLY amazing.", "Nó thật sự TUYỆT."], ["I'd NEVER done anything like that before.", "Mình CHƯA BAO GIỜ làm điều gì như thế."]], "#f472b6") +
      dd("Đọc đều đều như robot, sai rồi dừng hẳn", "Lên xuống giọng, sai thì \"sorry, I mean…\" rồi nói tiếp"),
    foot: "🎵 Luyện: đọc to bài mẫu, dùng bút gạch dấu / ở chỗ ngắt hơi, rồi ghi âm giọng mình nghe lại nha!" },
];
