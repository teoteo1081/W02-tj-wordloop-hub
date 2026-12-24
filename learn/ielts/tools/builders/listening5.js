/** IELTS Academic Listening Test 5 — kịch bản và câu hỏi tự soạn. */
const { maker, section } = require('./_dsl.js');
const ID = 'ie-ac-ls-05', m = maker(ID);
const sp = (speakerId, label, gender, accentPref, pitch) => ({ speakerId, label, gender, accentPref, pitch, rateMultiplier: 1 });

const s1 = section(ID, 5, 1, { contextType: 'social_dialogue', title: 'Section 1 — Joining the City Museum', topic: 'Enquiring about museum membership', targetBand: '5.0–5.5' }, [
  sp('spk_karen', 'Karen (Museum Assistant)', 'female', ['en-GB', 'en-IE'], 1.04), sp('spk_omar', 'Omar (Visitor)', 'male', ['en-AU', 'en-NZ'], 0.96)
], [
  ['spk_karen', 'Hello, City Museum, membership desk. This is Karen.'],
  ['spk_omar', 'Oh, hi. I’m thinking about becoming a member, and I’ve got a few questions before I decide.'],
  ['spk_karen', 'Of course. If you like, I can fill in the form while we talk, and then you can tell me yes or no at the end.'],
  ['spk_omar', 'Good idea. My name’s Omar Haddon. That’s H-A-double D-O-N.'],
  ['spk_karen', 'Thank you. And your address?'],
  ['spk_omar', 'It’s 17 Bridge Street. No, sorry, that’s my old one. I’ve just moved. It’s 32 Castle Road.'],
  ['spk_karen', 'Castle Road, lovely. That’s only ten minutes from us. And the postcode?'],
  ['spk_omar', 'It’s LN4 7QB.'],
  ['spk_karen', 'L-N-4, 7-Q-B. Got that. May I ask what you do? We like to know who our visitors are.'],
  ['spk_omar', 'I used to be a journalist, but these days I’m a nurse, at the children’s hospital.'],
  ['spk_karen', 'Oh, then you’ll be pleased to hear that hospital staff get ten per cent off. And how did you hear about the scheme? Was it our website?'],
  ['spk_omar', 'No, actually it was a poster at the station. It had that picture of the elephant on it.'],
  ['spk_karen', 'Everybody mentions that elephant! Now, let me tell you about the types of membership. The first is Individual. That’s thirty-eight pounds a year, and it gives you free entry to all the special exhibitions.'],
  ['spk_omar', 'So I wouldn’t have to buy a ticket each time.'],
  ['spk_karen', 'That’s right. And you also receive our magazine four times a year.'],
  ['spk_omar', 'Nice. My sister and her children often come to stay, though. Could they use my card?'],
  ['spk_karen', 'Not with Individual, I’m afraid. For them you’d want the Family one, which costs sixty-four pounds. It covers two adults and up to three children, and the children can join our Saturday club, where they make things out of clay.'],
  ['spk_omar', 'They’d love that. Is there anything more expensive?'],
  ['spk_karen', 'There’s one called Patron, at a hundred and fifty. With that you’re invited to a dinner with the director every spring.'],
  ['spk_omar', 'I think that’s a bit grand for me. Let’s say Family. Do members get anything in the café?'],
  ['spk_karen', 'You get free coffee on weekdays, but not at weekends, because it’s too busy.'],
  ['spk_omar', 'Fair enough. And what are your opening hours?'],
  ['spk_karen', 'We’re open from ten until five, but on Thursdays we stay open until nine, just for members. It’s very peaceful. The only day we’re closed is Monday.'],
  ['spk_omar', 'That’s perfect. I’ll do it. What do I need to bring?'],
  ['spk_karen', 'Just a photograph, for the card. We can take payment when you come in.'],
  ['spk_omar', 'Great. Thanks for your help, Karen.']
], [
  m.gap('form_completion', 'ONE_WORD_OR_NUMBER', 'Complete the form below. Write', 'CITY MUSEUM — MEMBERSHIP FORM', 'Điền mẫu đăng ký thành viên bảo tàng.', [
    ['Name: Omar {{gap}}', 'Haddon', '', 'That’s H-A-double D-O-N', 'Omar đánh vần họ: H-A-D-D-O-N -> Haddon.'],
    ['Address: 32 {{gap}} Road', 'Castle', '', 'It’s 32 Castle Road', 'Bridge Street là địa chỉ cũ; địa chỉ mới là 32 Castle Road -> Castle.'],
    ['Occupation: {{gap}}', 'nurse', '', 'these days I’m a nurse', 'Trước là nhà báo, nay là y tá (nurse) -> nurse.'],
    ['Heard about us from: a {{gap}} at the station', 'poster', '', 'it was a poster at the station', 'Không phải từ trang web mà từ tấm áp phích (poster) ở nhà ga -> poster.']
  ]),
  m.gap('table_completion', 'ONE_WORD_OR_NUMBER', 'Complete the table below. Write', 'Types of membership and general information', 'Hoàn thành bảng các loại thẻ và thông tin chung.', [
    ['Individual (£{{gap}} a year): free entry to special exhibitions', ['38', '£38', 'thirty-eight'], '', 'That’s thirty-eight pounds a year', 'Thẻ cá nhân ba mươi tám bảng một năm (thirty-eight) -> 38.'],
    ['Individual members also receive a {{gap}}', 'magazine', '', 'you also receive our magazine four times a year', 'Thành viên nhận tạp chí (magazine) bốn lần mỗi năm -> magazine.'],
    ['Family (£64 a year): children’s club, making objects from {{gap}}', 'clay', '', 'where they make things out of clay', 'Câu lạc bộ thứ Bảy cho trẻ nặn đồ bằng đất sét (clay) -> clay.'],
    ['Patron (£150 a year): invitation to a {{gap}} with the director', 'dinner', '', 'you’re invited to a dinner with the director every spring', 'Thẻ Patron được mời dự bữa tối (dinner) với giám đốc -> dinner.'],
    ['All members: late opening every {{gap}}', ['Thursday', 'Thursdays'], '', 'on Thursdays we stay open until nine, just for members', 'Thứ Năm (Thursday) mở tới chín giờ tối, dành riêng cho thành viên -> Thursday.'],
    ['To collect the card: bring a {{gap}}', ['photograph', 'photo'], '', 'Just a photograph, for the card', 'Chỉ cần mang một tấm ảnh (photograph) để làm thẻ -> photograph.']
  ])
]);

const box = (k, x, y) => `<rect x="${x - 15}" y="${y - 13}" width="30" height="26" rx="5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="bold" fill="#0f172a">${k}</text>`;
const lab = (t, x, y, c = '#0f172a') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="13" fill="${c}">${t}</text>`;
const festivalMap = `<svg viewBox="0 0 540 360" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;font-family:sans-serif;background:#f0fdf4;border-radius:8px;border:1px solid #86efac;"><rect x="10" y="10" width="520" height="310" fill="#f7fee7" stroke="#65a30d" stroke-width="2"/><rect x="380" y="11" width="26" height="308" fill="#93c5fd"/><path d="M270 320 V85 M40 190 H510" stroke="#d6b88a" stroke-width="14" fill="none"/><rect x="374" y="180" width="38" height="20" fill="#a16207"/><rect x="215" y="22" width="110" height="50" fill="#fde68a" stroke="#b45309" stroke-width="2"/>`
  + lab('Main Stage', 270, 52) + lab('River', 393, 60, '#1e3a8a') + lab('Bridge', 393, 218) + lab('ENTRANCE', 270, 340) + `<circle cx="140" cy="70" r="24" fill="#4ade80" stroke="#15803d" stroke-width="2"/>` + lab('Oak tree', 140, 110)
  + `<path d="M500 40 V20 M494 27 L500 18 L506 27" stroke="#0f172a" stroke-width="2" fill="none"/>` + lab('N', 500, 54)
  + box('E', 215, 285) + box('G', 325, 285) + box('D', 50, 160) + box('A', 85, 70) + box('H', 230, 150) + box('C', 350, 48) + box('F', 440, 155) + box('B', 490, 290) + `</svg>`;

const s2 = section(ID, 5, 2, { contextType: 'social_monologue', title: 'Section 2 — Larkfield Music Festival', topic: 'Information for people arriving at a music festival', targetBand: '5.5–6.0' }, [
  sp('spk_marcus', 'Marcus (Festival Organiser)', 'male', ['en-GB', 'en-AU'], 0.97)
], [
  ['spk_marcus', 'Good afternoon, and welcome to the Larkfield Music Festival. I’m Marcus, one of the organisers. While you’re waiting for the gates to open, I’ll give you some information that should make the weekend easier.'],
  ['spk_marcus', 'This is our tenth festival. The first one was held in a school hall, with about two hundred people. After that we spent several years in the city park, until the neighbours asked us very politely to go away. This is our third summer here on the farm, and we hope to stay for good.'],
  ['spk_marcus', 'Some of you have asked about the programme. We had hoped to give everybody a printed one, but we’ve decided to save the paper. There is an app, but the phone signal here is terrible. So we’ve painted the times of all the concerts on big boards, and you’ll find one next to every stage.'],
  ['spk_marcus', 'Now, about drinks. You may bring in your own water, but no glass, please, because of the animals that live here the rest of the year. Cans are fine. If you’ve got glass bottles with you, hand them in at the gate and we’ll pour the contents into a plastic one for you.'],
  ['spk_marcus', 'We’ve had a lot of rain this week. The ground’s dried out well and the campsite is fine, but I’m sorry to say that the lower car park is still under water. If you were planning to use it, please follow the yellow signs to the field behind the church instead. All the concerts will go ahead as planned.'],
  ['spk_marcus', 'Right, have a look at your map. The entrance is at the bottom, and the main path goes straight north to the Main Stage. Halfway along, another path crosses it, running from west to east, and on the east side it goes over the river by a little bridge.'],
  ['spk_marcus', 'I’ll start with the first aid tent. It’s very close to the entrance. As you come in, it’s on your right-hand side, before you reach the crossing.'],
  ['spk_marcus', 'When you get hungry, you’ll want the food stalls. Go up to where the paths cross, turn left, and carry on until you can’t go any further. You’ll smell them before you see them.'],
  ['spk_marcus', 'If you’ve come with small children, we’ve put up a family tent, well away from the noise. Look for the large oak tree in the north-west of the site. The tent’s just on the far side of it, to the west.'],
  ['spk_marcus', 'You can charge your phone, even if you can’t get a signal. The charging point is right beside the Main Stage. As you stand facing the stage, it’s on the right, between the stage and the river.'],
  ['spk_marcus', 'We’ve also got a second stage this year, for folk music. For that, turn right at the crossing and go over the bridge, and it’s the first thing you come to, on your left.'],
  ['spk_marcus', 'And lastly the campsite. That’s on the other side of the river too, but keep away from the folk stage and head down to the south-east corner. It’s the quietest part of the farm, so I hope you’ll sleep well. Have a wonderful weekend.']
], [
  m.mcq('Choose the correct letter, A, B or C.', 'Chọn chữ cái đúng A, B hoặc C.', [
    ['Where was the festival held last year?', ['in a school', 'on a farm', 'in a park'], 'B', '', 'This is our third summer here on the farm', 'Đây là mùa hè thứ ba ở nông trại nên năm ngoái cũng ở nông trại -> B.'],
    ['How can visitors find out the times of concerts?', ['by reading notices near the stages', 'by buying a printed programme', 'by using a phone app'], 'A', '', 'we’ve painted the times of all the concerts on big boards', 'Không in chương trình, sóng điện thoại yếu; giờ diễn ghi trên bảng lớn cạnh mỗi sân khấu -> A.'],
    ['What does Marcus say about drinks?', ['They can only be bought on the site.', 'Cans are not allowed.', 'Glass containers must not be brought in.'], 'C', '', 'You may bring in your own water, but no glass, please', 'Được mang nước vào, lon cũng được, chỉ cấm đồ thuỷ tinh -> C.'],
    ['What has been affected by the recent rain?', ['the campsite', 'one of the car parks', 'the times of some concerts'], 'B', '', 'the lower car park is still under water', 'Khu cắm trại ổn, các buổi diễn giữ nguyên; chỉ bãi đỗ xe phía dưới còn ngập -> B.']
  ]),
  m.map('Label the map below. Choose the correct letter, A–H, for each location.', 'Chọn chữ cái đúng (A–H) trên bản đồ cho mỗi địa điểm.', festivalMap, 8, [
    ['First aid tent', 'G', '', 'it’s on your right-hand side, before you reach the crossing', 'Vào cổng, bên phải, trước chỗ hai đường cắt nhau -> G.'],
    ['Food stalls', 'D', '', 'turn left, and carry on until you can’t go any further', 'Tới giao lộ rẽ trái, đi hết đường phía tây -> D.'],
    ['Family tent', 'A', '', 'The tent’s just on the far side of it, to the west', 'Lều gia đình ở phía tây cây sồi lớn, góc tây bắc -> A.'],
    ['Phone charging point', 'C', '', 'it’s on the right, between the stage and the river', 'Đứng đối diện sân khấu chính, điểm sạc ở bên phải, giữa sân khấu và sông -> C.'],
    ['Folk stage', 'F', '', 'it’s the first thing you come to, on your left', 'Rẽ phải, qua cầu, thứ đầu tiên gặp ở bên trái -> F.'],
    ['Campsite', 'B', '', 'head down to the south-east corner', 'Khu cắm trại bên kia sông, góc đông nam -> B.']
  ])
]);

const s3 = section(ID, 5, 3, { contextType: 'educational_discussion', title: 'Section 3 — How Young Children Learn New Words', topic: 'A student discusses her research project with her tutor', targetBand: '6.0–6.5' }, [
  sp('spk_wells', 'Dr Wells (Tutor)', 'male', ['en-GB', 'en-IE'], 0.93), sp('spk_priya', 'Priya (Student)', 'female', ['en-AU', 'en-GB'], 1.06)
], [
  ['spk_wells', 'Come in, Priya. I’ve read the first draft of your project on picture books, and I’ve got some comments. Remind me how you came to choose the subject.'],
  ['spk_priya', 'Well, I’d been to a lecture on it, which was interesting. But really it was because of my nephew. He’s three, and I noticed that he picked up words from one book and not at all from another, although we’d read both of them lots of times.'],
  ['spk_wells', 'That’s a nice beginning. You should put that in your introduction. Now, you worked with a nursery school. How was that?'],
  ['spk_priya', 'The staff were lovely, and the children were happy to join in. What I hadn’t expected was that it would take me five weeks to get permission from all the parents.'],
  ['spk_wells', 'It always takes longer than you’d think. And what did you make of the earlier research?'],
  ['spk_priya', 'There’s plenty of it, and I found it quite easy to follow. My worry is that nearly all of it was done with children who were being read to alone, by an adult. In real life they’re usually in a group.'],
  ['spk_wells', 'A good point, and one you could make more strongly. Now, your main result. Tell me in your own words.'],
  ['spk_priya', 'We had one book with a single picture on each page, and one with pictures everywhere. I’d thought that more pictures would give the children more help. In fact they learned about twice as many words from the simple one.'],
  ['spk_wells', 'Were you disappointed to be wrong?'],
  ['spk_priya', 'No, I was delighted, actually. It’s much more interesting that way. The only thing is, I’m not sure how far I can trust it, with just twenty-four children.'],
  ['spk_wells', 'That’s sensible. But don’t apologise for it. Just say clearly that a larger study is needed. Now let’s go through the sections one by one. The introduction, first.'],
  ['spk_priya', 'I thought that was the best part.'],
  ['spk_wells', 'It is well written, but it’s four pages, and it should be two. You’ll have to cut it.'],
  ['spk_priya', 'OK. And the part on method?'],
  ['spk_wells', 'There I had the opposite feeling. I couldn’t tell how long each child spent with the book, or who was reading. Somebody else should be able to repeat what you did, so give me more detail.'],
  ['spk_priya', 'Right. What about the results? I put in six tables.'],
  ['spk_wells', 'The figures are all there, and they’re correct. But my eyes got tired. Two or three of those tables would be much clearer as graphs.'],
  ['spk_priya', 'I can do that. And the discussion?'],
  ['spk_wells', 'I enjoyed that. The trouble is that you explain the most important idea on the last page, almost as if you’d just thought of it. Bring it to the front, and let the rest follow.'],
  ['spk_priya', 'Yes, I see. And did you look at the list of references?'],
  ['spk_wells', 'I did. It’s complete, and it’s in the right order. Leave it exactly as it is.'],
  ['spk_priya', 'Oh, good. That took me a whole evening. When would you like the next version?'],
  ['spk_wells', 'Shall we say the end of next week?']
], [
  m.mcq('Choose the correct letter, A, B or C.', 'Chọn chữ cái đúng A, B hoặc C.', [
    ['Why did Priya choose the subject of picture books?', ['She had heard a lecture about it.', 'She had observed a child in her family.', 'She had worked in a nursery school.'], 'B', '', 'But really it was because of my nephew', 'Bài giảng chỉ thú vị; lý do thật là quan sát cháu trai (nephew) -> B.'],
    ['What surprised Priya about working with the nursery school?', ['the time needed to get permission', 'the attitude of the staff', 'the behaviour of the children'], 'A', '', 'it would take me five weeks to get permission from all the parents', 'Cô không ngờ mất năm tuần mới xin đủ phép của phụ huynh -> A.'],
    ['What does Priya think is wrong with the earlier research?', ['It is difficult to understand.', 'There is not enough of it.', 'It does not reflect normal conditions.'], 'C', '', 'In real life they’re usually in a group', 'Nghiên cứu cũ đọc cho từng trẻ, còn thực tế trẻ học theo nhóm -> C.'],
    ['The children learned more words from the book which', ['had fewer pictures.', 'was read more often.', 'had brighter colours.'], 'A', '', 'they learned about twice as many words from the simple one', 'Cuốn đơn giản, mỗi trang một hình, giúp học được gấp đôi số từ -> A.'],
    ['How does Priya feel about her main result?', ['disappointed that it was not what she expected', 'certain that it is correct', 'uncertain because the study was small'], 'C', '', 'I’m not sure how far I can trust it, with just twenty-four children', 'Cô vui nhưng chưa chắc tin được vì chỉ có 24 trẻ -> C.']
  ]),
  m.match('features', 'What does Dr Wells say about each part of Priya’s project? Choose FIVE answers from the box and write the correct letter, A–G.', 'Ghép nhận xét của thầy Wells (A–G) với từng phần của bài.', [
    'It should not be changed.', 'It contains mistakes in the figures.', 'It is too long.', 'It needs more information.', 'Its main point should come earlier.', 'It should be presented in a more visual way.', 'It should be left out.'
  ], [
    ['introduction', 'C', '', 'it’s four pages, and it should be two', 'Phần mở đầu bốn trang, chỉ nên hai trang, tức quá dài -> C.'],
    ['method', 'D', '', 'so give me more detail', 'Phần phương pháp thiếu chi tiết, cần thêm thông tin -> D.'],
    ['results', 'F', '', 'Two or three of those tables would be much clearer as graphs', 'Đổi vài bảng thành biểu đồ cho dễ nhìn (visual) -> F.'],
    ['discussion', 'E', '', 'Bring it to the front, and let the rest follow', 'Ý quan trọng nhất nằm ở trang cuối, cần đưa lên đầu -> E.'],
    ['references', 'A', '', 'Leave it exactly as it is', 'Danh mục tài liệu đầy đủ, giữ nguyên -> A.']
  ])
]);

const s4 = section(ID, 5, 4, { contextType: 'academic_monologue', title: 'Section 4 — Salt', topic: 'Lecture on the history of salt and its effects on health', targetBand: '6.5–7.5' }, [
  sp('spk_prof', 'Professor Lane (Lecturer)', 'female', ['en-GB', 'en-AU'], 1.0)
], [
  ['spk_prof', 'Good morning. Last week we looked at sugar. Today I’d like to turn to something that’s even more common in our kitchens, and even harder to give up, and that’s salt. I’ll say a little about its history, and then we’ll consider what it does to our bodies.'],
  ['spk_prof', 'We can’t live without salt. It allows our nerves to carry messages and our muscles to work. People who lived by hunting got all they needed from meat. It was only when human beings settled down and began to live on grain, which contains very little salt, that they had to look for it elsewhere. So the search for salt is really a result of farming.'],
  ['spk_prof', 'Animals need it too, of course, and they often found it first. In many parts of the world, wild animals walked to places where salt lay on the surface, and over the centuries they made paths. People followed those paths, and in some cases they turned into roads, with towns growing up beside them.'],
  ['spk_prof', 'What made salt truly valuable was that it stops food from going bad. Before there were refrigerators, it was the best way to keep fish and meat through the winter. A country with salt could feed an army or send ships across an ocean. And because everybody had to have it, governments soon realised that it was the perfect thing to tax. In France the salt tax was so hated that it’s often listed among the causes of the revolution.'],
  ['spk_prof', 'Now to the present. The amount an adult actually needs is tiny, about a quarter of a teaspoon a day. Most of us eat many times that. And here’s something that surprises my students every year. You might think the answer is simply to take the salt off the table. But only a small part of what we eat is added at home. In wealthy countries around three quarters of it is already in the food when we buy it, and the biggest single source isn’t crisps or salted nuts. It’s bread, simply because we eat so much of it.'],
  ['spk_prof', 'Why does it matter? When there’s too much salt in the blood, the body holds on to water in order to weaken it. That means there’s more of it in the system, and so the pressure rises. Over many years, high blood pressure damages the heart and, although this is less well known, the kidneys as well.'],
  ['spk_prof', 'So what can be done? One approach is education, but on its own that has been disappointing. Finland had better results. In the nineteen seventies it had one of the highest rates of heart disease in the world. It began with education too, but later the government also made companies put a warning on the label of any food that was very salty. Companies didn’t like the look of that, so they changed their recipes, and over thirty years the amount of salt people ate fell by about a third.'],
  ['spk_prof', 'Britain tried something different. There the reduction was made gradually, and without drawing customers’ attention to it. If you cut the salt in a soup by half, customers complain at once. If you cut it by a few per cent every year, nobody notices, because our sense of taste adapts. After a few weeks on a low-salt diet, in fact, ordinary food begins to seem unpleasantly salty.'],
  ['spk_prof', 'I should add that not everyone agrees on the details. Some researchers believe that very low levels may carry risks as well, particularly for people who do hard physical work in hot climates, since a good deal of salt is lost in sweat. But for most of us that isn’t the danger. We’ll look at some of the figures after the break.']
], [
  m.gap('note_completion', 'ONE_WORD_ONLY', 'Complete the notes below. Write', 'Salt: history and health', 'Hoàn thành ghi chú bài giảng.', [
    ['People needed extra salt when they began to live mainly on {{gap}}.', 'grain', '', 'began to live on grain, which contains very little salt', 'Khi định cư và sống bằng ngũ cốc (grain) ít muối, con người phải tìm muối nơi khác -> grain.'],
    ['Paths made by animals looking for salt sometimes became {{gap}}.', 'roads', '', 'in some cases they turned into roads', 'Lối mòn của thú đi tìm muối dần thành đường (roads) -> roads.'],
    ['In France the salt {{gap}} is often named as one of the causes of the revolution.', 'tax', '', 'In France the salt tax was so hated', 'Thuế (tax) muối ở Pháp bị căm ghét tới mức là một nguyên nhân cách mạng -> tax.'],
    ['In wealthy countries the largest single source of salt is {{gap}}.', 'bread', '', 'It’s bread, simply because we eat so much of it', 'Nguồn muối lớn nhất không phải khoai chiên hay hạt mặn mà là bánh mì (bread) -> bread.'],
    ['Extra salt causes the body to keep more {{gap}}.', 'water', '', 'the body holds on to water in order to weaken it', 'Cơ thể giữ nước (water) để làm loãng muối trong máu -> water.'],
    ['High blood pressure harms the heart and also the {{gap}}.', 'kidneys', '', 'although this is less well known, the kidneys as well', 'Huyết áp cao hại tim và cả thận (kidneys) -> kidneys.'],
    ['Finland: very salty food had to carry a warning on its {{gap}}.', 'label', '', 'put a warning on the label of any food that was very salty', 'Phần Lan bắt ghi cảnh báo trên nhãn (label) thực phẩm mặn -> label.'],
    ['Britain: salt was reduced {{gap}}, so customers did not complain.', 'gradually', '', 'There the reduction was made gradually, and without drawing customers’ attention to it', 'Ở Anh, muối được giảm từ từ (gradually) nên không ai nhận ra -> gradually.'],
    ['This works because our sense of {{gap}} is able to adapt.', 'taste', '', 'because our sense of taste adapts', 'Vị giác (sense of taste) của ta thích nghi được -> taste.'],
    ['Very low levels may be risky for some workers, who lose salt in {{gap}}.', 'sweat', '', 'a good deal of salt is lost in sweat', 'Người lao động nặng ở xứ nóng mất nhiều muối qua mồ hôi (sweat) -> sweat.']
  ])
]);

module.exports = { id: ID, title: 'Academic Listening Test 5 — Museum Membership · Music Festival · Picture Books · Salt', fmt: 3, module: 'academic', approxAudioSec: 1680, reviewTimeSec: 120, totalQuestions: 40, sections: [s1, s2, s3, s4] };
