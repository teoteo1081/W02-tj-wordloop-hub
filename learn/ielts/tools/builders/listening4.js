/** IELTS Academic Listening Test 4 — kịch bản và câu hỏi tự soạn. */
const { maker, section } = require('./_dsl.js');
const ID = 'ie-ac-ls-04', m = maker(ID);
const sp = (speakerId, label, gender, accentPref, pitch) => ({ speakerId, label, gender, accentPref, pitch, rateMultiplier: 1 });

const s1 = section(ID, 4, 1, { contextType: 'social_dialogue', title: 'Section 1 — Moving House', topic: 'Asking a removals company for a quotation', targetBand: '5.0–5.5' }, [
  sp('spk_neil', 'Neil (Removals Company)', 'male', ['en-GB', 'en-IE'], 0.96), sp('spk_sofia', 'Sofia (Customer)', 'female', ['en-NZ', 'en-AU'], 1.05)
], [
  ['spk_neil', 'Swift Removals, Neil speaking.'],
  ['spk_sofia', 'Hi. I’m moving flat next month and I’d like to know what it would cost.'],
  ['spk_neil', 'Certainly. I’ll need a few details first. What’s your name, please?'],
  ['spk_sofia', 'Sofia Lindgren. The surname’s L-I-N-D-G-R-E-N.'],
  ['spk_neil', 'Thanks. And where are you moving from?'],
  ['spk_sofia', 'Flat 6, 48 Orchard Street.'],
  ['spk_neil', 'Orchard Street, like the fruit trees. I know it. Is that on the ground floor?'],
  ['spk_sofia', 'No, it’s on the third floor, and I’m afraid the lift has been out of order for months.'],
  ['spk_neil', 'Ah. Third floor, no lift. We’ll send three men instead of two, then. And where are you going to?'],
  ['spk_sofia', 'To a village called Marston. It’s about twenty-five miles away. It’s a little cottage, so there are no stairs to worry about there.'],
  ['spk_neil', 'Good. And the date?'],
  ['spk_sofia', 'I get the keys on the ninth of October, which is a Friday, but I’d rather move on the Monday after that. So the twelfth.'],
  ['spk_neil', 'The twelfth of October. Yes, we’re free. Now, is there anything very heavy or awkward?'],
  ['spk_sofia', 'The sofa comes apart, so that’s easy. The only thing is my piano. It belonged to my grandmother, so I’m rather nervous about it.'],
  ['spk_neil', 'We’ve moved plenty of those. I’ll add piano to the list, and we’ll bring special straps.'],
  ['spk_sofia', 'Thank you. So how much will it be?'],
  ['spk_neil', 'Let me see. We’ve got three packages. The Basic one is three hundred and forty pounds. For that we load the van, drive and unload at the other end, but you do all the packing yourself.'],
  ['spk_sofia', 'And do I have to find my own boxes?'],
  ['spk_neil', 'With Basic, yes. The next one up is called Standard, at four hundred and sixty pounds. We deliver thirty boxes a week before, and on the day we pack the kitchen for you, because that’s where most things get broken.'],
  ['spk_sofia', 'That sounds useful. And the third?'],
  ['spk_neil', 'That’s Premium. It’s six hundred and fifteen. We pack everything in the flat, and when we get to the new place we put the furniture together again, and we’ll even do the cleaning in your old flat after it’s empty.'],
  ['spk_sofia', 'Goodness. That’s tempting, but I think Standard will do for me. Is insurance included?'],
  ['spk_neil', 'It is, up to ten thousand pounds. But I should warn you that it doesn’t cover plants. We’ll carry them, but we can’t promise they’ll survive the journey.'],
  ['spk_sofia', 'That’s fine. I’ll take those in my car. Do I need to pay something now?'],
  ['spk_neil', 'No, nothing today. Somebody will visit you to check the details, and then we ask for twenty per cent to confirm the booking.'],
  ['spk_sofia', 'Great. Thanks, Neil.']
], [
  m.gap('form_completion', 'ONE_WORD_OR_NUMBER', 'Complete the form below. Write', 'SWIFT REMOVALS — CUSTOMER DETAILS', 'Điền mẫu thông tin khách chuyển nhà.', [
    ['Name: Sofia {{gap}}', 'Lindgren', '', 'The surname’s L-I-N-D-G-R-E-N', 'Sofia đánh vần họ: L-I-N-D-G-R-E-N -> Lindgren.'],
    ['Moving from: Flat 6, 48 {{gap}} Street', 'Orchard', '', 'Orchard Street, like the fruit trees', 'Neil nhắc lại tên đường, giống vườn cây ăn quả (orchard) -> Orchard.'],
    ['Access: third floor, and the {{gap}} is not working', 'lift', '', 'I’m afraid the lift has been out of order for months', 'Thang máy (lift) hỏng đã mấy tháng nên phải khiêng bộ từ tầng ba -> lift.'],
    ['Moving to: a cottage in Marston, {{gap}} miles away', ['25', 'twenty-five'], '', 'It’s about twenty-five miles away', 'Làng Marston cách khoảng hai mươi lăm dặm (twenty-five miles) -> 25.'],
    ['Date of move: {{gap}} October', ['12', '12th', 'twelfth'], '', 'I’d rather move on the Monday after that. So the twelfth', 'Nhận chìa khoá ngày 9 nhưng muốn chuyển vào thứ Hai sau đó, ngày 12 -> 12.'],
    ['Items needing special care: {{gap}}', 'piano', '', 'The only thing is my piano', 'Ghế sofa tháo rời được; chỉ có cây đàn piano của bà để lại cần cẩn thận -> piano.']
  ]),
  m.gap('table_completion', 'ONE_WORD_OR_NUMBER', 'Complete the table below. Write', 'Packages and conditions', 'Hoàn thành bảng các gói dịch vụ.', [
    ['Standard (£460): 30 boxes delivered; company packs items in the {{gap}}', 'kitchen', '', 'on the day we pack the kitchen for you', 'Gói Standard: công ty đóng gói đồ trong bếp (kitchen) vì chỗ đó dễ vỡ nhất -> kitchen.'],
    ['Premium: total price £{{gap}}', ['615', '£615'], '', 'It’s six hundred and fifteen', 'Gói Premium giá sáu trăm mười lăm bảng (six hundred and fifteen) -> 615.'],
    ['Premium also includes {{gap}} the old flat', 'cleaning', '', 'we’ll even do the cleaning in your old flat after it’s empty', 'Gói Premium gồm cả dọn dẹp (cleaning) căn hộ cũ sau khi chuyển hết đồ -> cleaning.'],
    ['Insurance: up to £10,000, but not for {{gap}}', 'plants', '', 'I should warn you that it doesn’t cover plants', 'Bảo hiểm không áp dụng cho cây cối (plants) -> plants.']
  ])
]);

const s2 = section(ID, 4, 2, { contextType: 'social_monologue', title: 'Section 2 — Volunteering at Penwick Museum', topic: 'Welcome talk for new museum volunteers', targetBand: '5.5–6.0' }, [
  sp('spk_grace', 'Grace (Volunteer Coordinator)', 'female', ['en-GB', 'en-IE'], 1.03)
], [
  ['spk_grace', 'Hello, everyone, and thank you for giving up your Saturday. I’m Grace, and I look after the volunteers here at Penwick Museum. I’ll talk for a few minutes and then we’ll have a walk round.'],
  ['spk_grace', 'The building itself has had several lives. People see the tall windows and think it must have been a school. In fact it was put up in 1882 as a hospital, and it stayed one until the nineteen sixties. After that the council used it to store furniture, until the museum moved in.'],
  ['spk_grace', 'We ask each volunteer to give us one day a fortnight. Some people come more often, and that’s lovely, but please don’t promise more than you can manage. What we really need is people we can count on. If you can’t come, ring us, don’t e-mail, because nobody looks at the messages at weekends.'],
  ['spk_grace', 'Now, what do you get in return? We can’t pay you, of course. I wish I could offer you free parking, but there simply isn’t room. What we can do is refund your bus or train fare, so do keep your tickets. You’ll also get a third off everything in the shop. The café would like to do the same, but at the moment it’s run by a separate company.'],
  ['spk_grace', 'Let me tell you about the different jobs, so that you can think about what would suit you. First, the welcome desk. You’ll be answering the same four questions all day long, so the thing you need there is patience. Knowing a lot of history doesn’t matter at all.'],
  ['spk_grace', 'Then there’s the costume store. We’ve got two thousand dresses, coats and hats, and each one has to be checked and described in the catalogue. It’s slow and exact, and a single wrong number can mean something’s lost for years. So that’s for people who pay attention to detail.'],
  ['spk_grace', 'In the garden we grow the plants that the hospital once used for medicine. The gardener will teach you all you need to know. But there’s a good deal of digging and lifting, so you do need to be physically fit.'],
  ['spk_grace', 'School visits are great fun. We get up to sixty children at a time, and a teacher always stays with them, so you won’t have to keep order. But you’ll be speaking to a big group in a noisy room, so you must have a clear, confident voice.'],
  ['spk_grace', 'And finally the photograph archive. We’re putting twelve thousand old pictures on our website. We’ll show you how the scanner works, but we’d like people who are already comfortable with computers, because there’s nobody down there to help if the program freezes.'],
  ['spk_grace', 'Right. If you’ll leave your coats here, we’ll begin in the costume store.']
], [
  m.mcq('Choose the correct letter, A, B or C.', 'Chọn chữ cái đúng A, B hoặc C.', [
    ['What was the museum building originally?', ['a school', 'a furniture store', 'a hospital'], 'C', '', 'it was put up in 1882 as a hospital', 'Nhìn giống trường học nhưng toà nhà xây năm 1882 để làm bệnh viện; kho chứa đồ là về sau -> C.'],
    ['How often are volunteers expected to work?', ['once every two weeks', 'once a week', 'twice a week'], 'A', '', 'We ask each volunteer to give us one day a fortnight', 'One day a fortnight nghĩa là một ngày mỗi hai tuần -> A.'],
    ['Volunteers who cannot come should', ['send an e-mail.', 'telephone the museum.', 'find another volunteer.'], 'B', '', 'If you can’t come, ring us, don’t e-mail', 'Grace dặn gọi điện, đừng gửi thư điện tử vì cuối tuần không ai đọc -> B.']
  ]),
  m.multi('Choose TWO letters, A–E. Which TWO benefits do volunteers receive?', 'Chọn HAI chữ cái A–E: hai quyền lợi tình nguyện viên được hưởng.', [
    'free parking', 'a discount in the shop', 'cheaper meals in the café', 'a small payment', 'the cost of public transport'
  ], [
    ['Benefit for volunteers (first answer)', 'E', '', 'What we can do is refund your bus or train fare', 'Bảo tàng hoàn lại tiền vé xe buýt hoặc tàu, tức chi phí đi phương tiện công cộng -> E.'],
    ['Benefit for volunteers (second answer)', 'B', '', 'You’ll also get a third off everything in the shop', 'Được giảm một phần ba giá mọi món trong cửa hàng (a third off) -> B.']
  ]),
  m.match('features', 'What quality is needed for each volunteer job? Choose FIVE answers from the box and write the correct letter, A–G.', 'Ghép phẩm chất cần có (A–G) với từng công việc.', [
    'physical strength', 'computer skills', 'knowledge of history', 'patience', 'the ability to control children', 'accuracy', 'confidence in speaking'
  ], [
    ['welcome desk', 'D', '', 'so the thing you need there is patience', 'Cả ngày trả lời cùng bốn câu hỏi nên cần kiên nhẫn; không cần rành lịch sử -> D.'],
    ['costume store', 'F', '', 'So that’s for people who pay attention to detail', 'Ghi sai một con số là thất lạc nhiều năm, nên cần chính xác, để ý chi tiết -> F.'],
    ['garden', 'A', '', 'so you do need to be physically fit', 'Phải đào và khiêng nhiều nên cần thể lực (physically fit) -> A.'],
    ['school visits', 'G', '', 'so you must have a clear, confident voice', 'Nói trước nhóm đông trong phòng ồn nên cần giọng tự tin; giáo viên lo giữ trật tự -> G.'],
    ['photograph archive', 'B', '', 'we’d like people who are already comfortable with computers', 'Đưa ảnh lên mạng, không ai ở đó giúp khi máy treo nên cần rành máy tính -> B.']
  ])
]);

const s3 = section(ID, 4, 3, { contextType: 'educational_discussion', title: 'Section 3 — Food Waste in the Student Canteen', topic: 'A student and a tutor plan a research project', targetBand: '6.0–6.5' }, [
  sp('spk_drhall', 'Dr Hall (Tutor)', 'male', ['en-GB', 'en-IE'], 0.94), sp('spk_mei', 'Mei (Student)', 'female', ['en-US', 'en-CA'], 1.06)
], [
  ['spk_drhall', 'Come in, Mei. I’ve read your proposal on food waste in the student canteen, and there’s a lot I like about it.'],
  ['spk_mei', 'Thank you. I was afraid you’d say the topic had been done too many times already.'],
  ['spk_drhall', 'Well, it’s a popular one. But most studies look at what restaurants throw away in the kitchen. You’re looking at what people leave on their plates, and that’s what makes it worth doing.'],
  ['spk_mei', 'That’s a relief. I wasn’t sure about the reading, though. I’ve used about fifteen articles.'],
  ['spk_drhall', 'Fifteen’s plenty. And they’re well summarised. The trouble is that nearly all of them are American, and portions there are quite different. Try to find some work from this part of the world.'],
  ['spk_mei', 'OK, I’ll do that. Did you see that I did a small trial last week?'],
  ['spk_drhall', 'I did. What did you learn from it?'],
  ['spk_mei', 'I’d expected vegetables to be the main thing left over, and I’d thought people might object to being watched. Nobody minded at all. As for the food, it wasn’t vegetables but rice, far more than anything else. The staff serve everyone the same large spoonful, whether they want that much or not.'],
  ['spk_drhall', 'Interesting. So what does that suggest to you?'],
  ['spk_mei', 'At first I was going to test posters asking people to waste less. But now I think it would be better to let students choose the size of their portion.'],
  ['spk_drhall', 'I agree. It’s easier to change the system than to change people’s minds. Have you spoken to the canteen manager?'],
  ['spk_mei', 'Yes, on Monday. I thought she’d be worried about the cost, but she’s expecting to save money. What she doesn’t want is longer queues at lunchtime, if everybody stops to think about what size they’d like.'],
  ['spk_drhall', 'That’s a fair point. You could measure that too. Now, take me through what will actually happen each day.'],
  ['spk_mei', 'Right. First, when students pay, they’ll be given a coloured card. Blue for a small portion, red for a large one.'],
  ['spk_drhall', 'And they keep that with them on the tray?'],
  ['spk_mei', 'Yes. Then when they’ve finished, they bring the tray to a table by the exit, where I’ll be standing with two helpers. We’ll take a photograph of each plate, with the card beside it.'],
  ['spk_drhall', 'Good, so you’ve got a record you can go back to.'],
  ['spk_mei', 'Exactly. After that, the leftovers are scraped into separate buckets. One for blue, one for red.'],
  ['spk_drhall', 'And you weigh them at the end of lunch?'],
  ['spk_mei', 'That’s it. I’ve borrowed some scales from the chemistry department. And then all the figures go into a spreadsheet the same evening, so I don’t end up with a mountain of paper.'],
  ['spk_drhall', 'Excellent. And what happens to the food afterwards? It would look rather bad if you threw it all in the bin.'],
  ['spk_mei', 'I’ve thought of that. A farm just outside town will collect it and turn it into compost.'],
  ['spk_drhall', 'Perfect. Well, I think you’re ready to start.']
], [
  m.mcq('Choose the correct letter, A, B or C.', 'Chọn chữ cái đúng A, B hoặc C.', [
    ['Dr Hall thinks the project is worthwhile because it', ['focuses on what customers leave uneaten.', 'is on a subject nobody has studied.', 'compares several different restaurants.'], 'A', '', 'You’re looking at what people leave on their plates, and that’s what makes it worth doing', 'Đề tài phổ biến, nhưng khác ở chỗ Mei xét phần thức ăn khách bỏ lại trên đĩa -> A.'],
    ['What does Dr Hall say about the articles Mei has read?', ['There are not enough of them.', 'They are not clearly summarised.', 'They come mainly from one country.'], 'C', '', 'nearly all of them are American, and portions there are quite different', 'Mười lăm bài là đủ và tóm tắt tốt; vấn đề là hầu hết đều của Mỹ -> C.'],
    ['What did Mei discover in her trial?', ['Vegetables were wasted most often.', 'A lot of rice was left uneaten.', 'Students disliked being observed.'], 'B', '', 'but rice, far more than anything else', 'Mei tưởng rau bị bỏ nhiều nhất, nhưng thật ra là cơm (rice), hơn hẳn các món khác -> B.'],
    ['What change does Mei now want to test?', ['putting up posters', 'offering a choice of portion size', 'training the canteen staff'], 'B', '', 'it would be better to let students choose the size of their portion', 'Ban đầu định dán áp phích, nay Mei muốn cho sinh viên tự chọn cỡ khẩu phần -> B.'],
    ['The canteen manager is worried that the project will', ['be expensive.', 'annoy her staff.', 'cause delays.'], 'C', '', 'What she doesn’t want is longer queues at lunchtime', 'Quản lý không lo tiền mà lo hàng chờ dài hơn vào giờ trưa, tức bị chậm trễ -> C.']
  ]),
  m.gap('flowchart_completion', 'ONE_WORD_ONLY', 'Complete the flow chart below. Write', 'Daily procedure for the experiment', 'Hoàn thành lưu đồ các bước thí nghiệm mỗi ngày.', [
    ['When they pay, students receive a coloured {{gap}} showing the size of their portion.', 'card', '', 'when students pay, they’ll be given a coloured card', 'Khi trả tiền, sinh viên nhận một thẻ màu (coloured card): xanh là nhỏ, đỏ là lớn -> card.'],
    ['Mei and her helpers take a {{gap}} of every plate.', ['photograph', 'photo'], '', 'We’ll take a photograph of each plate, with the card beside it', 'Mỗi đĩa được chụp ảnh lại (take a photograph) kèm tấm thẻ -> photograph.'],
    ['The leftovers are put into separate {{gap}} and weighed after lunch.', 'buckets', '', 'the leftovers are scraped into separate buckets', 'Thức ăn thừa được gạt vào các xô riêng (separate buckets) rồi cân -> buckets.'],
    ['The results are entered in a {{gap}} on the same day.', 'spreadsheet', '', 'all the figures go into a spreadsheet the same evening', 'Số liệu được nhập vào bảng tính (spreadsheet) ngay buổi tối hôm đó -> spreadsheet.'],
    ['A farm collects the waste food to make {{gap}}.', 'compost', '', 'will collect it and turn it into compost', 'Một nông trại sẽ lấy thức ăn thừa về ủ thành phân (compost) -> compost.']
  ])
]);

const s4 = section(ID, 4, 4, { contextType: 'academic_monologue', title: 'Section 4 — How Animals Sleep', topic: 'Lecture on sleep in the animal kingdom', targetBand: '6.5–7.5' }, [
  sp('spk_lect', 'Lecturer', 'female', ['en-AU', 'en-GB'], 1.0)
], [
  ['spk_lect', 'Good afternoon. Last week we looked at what happens in the human brain during sleep. Today I want to widen the picture and ask how other animals manage it, because when you think about it, sleep is a very strange thing to have evolved.'],
  ['spk_lect', 'An animal that is asleep can’t feed, can’t look for a mate and, most seriously, can’t watch for predators. If sleep weren’t essential, we’d expect natural selection to have got rid of it long ago. Yet every animal that’s been carefully studied seems to need it, even flies. Jellyfish are a particularly interesting case. They become less active at night and are slow to respond, and yet they have no brain at all.'],
  ['spk_lect', 'So how do scientists decide whether an animal is sleeping or just resting? They look for three things. First, it stops moving, often in a typical position. Second, it takes a stronger stimulus than usual to get a reaction. And third, if you keep the animal awake, it’ll sleep for longer afterwards, as if it were paying back a debt.'],
  ['spk_lect', 'The amount of sleep varies enormously. Some bats sleep for around twenty hours a day, while wild elephants seem to manage on about two. You might expect this to depend on intelligence, but there’s little sign of that. A better guide is diet. Animals that live on grass and leaves have to spend most of the day eating, simply because their food contains so little energy, and there isn’t much time left for anything else.'],
  ['spk_lect', 'Safety plays a part too. Animals which sleep in a protected place, such as a burrow, generally sleep longer and more deeply than those that lie down in the open.'],
  ['spk_lect', 'Now let’s turn to some unusual solutions, beginning with dolphins. A dolphin has to come to the surface to breathe, so if it lost consciousness completely, it would drown. What it does is to let one half of its brain sleep at a time. The other half stays awake, and one eye stays open.'],
  ['spk_lect', 'Something similar is found in ducks. If you watch a row of them sleeping beside a pond, you’ll see that the birds in the middle usually close both eyes, but those at the ends keep one eye open, and it’s nearly always the eye that faces away from the group. They’re acting as guards.'],
  ['spk_lect', 'Then there are frigatebirds, which can stay in the air over the ocean for weeks. For a long time people assumed they must sleep on the wing, but there was no proof. Then a team of researchers fitted some of them with tiny recorders. The birds did sleep in flight, usually while they were rising on warm air, but for a total of only about forty-two minutes a day. Back on land, they slept for more than twelve hours.'],
  ['spk_lect', 'What is all this sleep for? There are several theories, and they aren’t in competition, because sleep probably does more than one job. One idea is that it’s a time for repair, when the body mends damaged tissue. Another, which I find very convincing, concerns memory. When rats have learned the way through a maze, the same brain cells fire in the same order while they’re asleep, as though they were practising the route.'],
  ['spk_lect', 'Finally, a word of warning. Most of what we know comes from animals in laboratories or zoos, and they may not behave normally. Sloths are the famous example. In captivity they sleep for almost sixteen hours, and that’s how they got their reputation for being lazy. When they were studied in the rainforest, the figure turned out to be less than ten. So we need far more research in the wild, and luckily the equipment is getting smaller and cheaper all the time.']
], [
  m.gap('note_completion', 'ONE_WORD_ONLY', 'Complete the notes below. Write', 'Sleep in the animal kingdom', 'Hoàn thành ghi chú bài giảng.', [
    ['Sleep is dangerous because animals cannot look out for {{gap}}.', 'predators', '', 'most seriously, can’t watch for predators', 'Nguy hiểm nhất khi ngủ là không canh chừng được thú săn mồi (predators) -> predators.'],
    ['Jellyfish appear to sleep although they do not have a {{gap}}.', 'brain', '', 'yet they have no brain at all', 'Sứa ít hoạt động về đêm dù hoàn toàn không có não (no brain at all) -> brain.'],
    ['Signs of sleep: no movement; weaker reactions; sleeping longer after being kept {{gap}}.', 'awake', '', 'if you keep the animal awake, it’ll sleep for longer afterwards', 'Nếu bắt con vật thức (keep awake), sau đó nó ngủ bù lâu hơn -> awake.'],
    ['The length of sleep is linked to {{gap}} more than to intelligence.', 'diet', '', 'A better guide is diet', 'Thời lượng ngủ không phụ thuộc trí thông minh; chế độ ăn (diet) giải thích tốt hơn -> diet.'],
    ['Animals sleep more deeply in a safe place, for example a {{gap}}.', 'burrow', '', 'Animals which sleep in a protected place, such as a burrow', 'Con vật ngủ ở nơi được che chắn như hang (burrow) thì ngủ lâu và sâu hơn -> burrow.'],
    ['Dolphins rest half of the brain at a time so that they do not {{gap}}.', 'drown', '', 'if it lost consciousness completely, it would drown', 'Cá heo phải ngoi lên thở, nếu ngủ hẳn sẽ chết đuối (drown) -> drown.']
  ]),
  m.gap('sentence_completion', 'ONE_WORD_ONLY', 'Complete the sentences below. Write', '', 'Hoàn thành câu theo bài giảng.', [
    ['Ducks at the ends of a row keep one eye open and act as {{gap}}.', 'guards', '', 'They’re acting as guards', 'Vịt ở hai đầu hàng mở một mắt để canh gác cho cả nhóm (guards) -> guards.'],
    ['Small {{gap}} attached to frigatebirds showed that they sleep while flying.', 'recorders', '', 'a team of researchers fitted some of them with tiny recorders', 'Nhóm nghiên cứu gắn máy ghi nhỏ xíu (tiny recorders) lên chim để chứng minh -> recorders.'],
    ['The behaviour of rats suggests that sleep is important for {{gap}}.', 'memory', '', 'Another, which I find very convincing, concerns memory', 'Chuột ngủ mà tế bào não lặp lại đường mê cung, cho thấy ngủ liên quan trí nhớ -> memory.'],
    ['In captivity, sloths sleep much longer than they do in the {{gap}}.', ['wild', 'rainforest'], '', 'When they were studied in the rainforest, the figure turned out to be less than ten', 'Trong rừng mưa, con lười ngủ dưới mười giờ, còn khi nuôi nhốt gần mười sáu giờ -> wild / rainforest.']
  ])
]);

module.exports = { id: ID, title: 'Academic Listening Test 4 — Moving House · Museum Volunteers · Food Waste · How Animals Sleep', fmt: 3, module: 'academic', approxAudioSec: 1740, reviewTimeSec: 120, totalQuestions: 40, sections: [s1, s2, s3, s4] };
