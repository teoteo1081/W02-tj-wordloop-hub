/** IELTS Academic Listening Test 6 — kịch bản và câu hỏi tự soạn. */
const { maker, section } = require('./_dsl.js');
const ID = 'ie-ac-ls-06', m = maker(ID);
const sp = (speakerId, label, gender, accentPref, pitch) => ({ speakerId, label, gender, accentPref, pitch, rateMultiplier: 1 });

const s1 = section(ID, 6, 1, { contextType: 'social_dialogue', title: 'Section 1 — A Room for Next Year', topic: 'Booking student accommodation', targetBand: '5.0–5.5' }, [
  sp('spk_paul', 'Paul (Accommodation Officer)', 'male', ['en-GB', 'en-IE'], 0.95), sp('spk_lena', 'Lena (Student)', 'female', ['en-NZ', 'en-AU'], 1.05)
], [
  ['spk_paul', 'Student accommodation, Paul speaking. What can I do for you?'],
  ['spk_lena', 'Hello. I’m starting a course in September and I’d like to book a room, please.'],
  ['spk_paul', 'Right, let’s see what we’ve got. Can I have your name first?'],
  ['spk_lena', 'It’s Lena Marlowe. Marlowe is M-A-R-L-O-W-E.'],
  ['spk_paul', 'Thanks, Lena. And what are you going to study?'],
  ['spk_lena', 'I applied for biology, but in the end I’ve been offered a place in geology.'],
  ['spk_paul', 'Geology. So you’ll be in the science building, on the north side. When would you like to move in? Term starts on the twenty-first of September, but rooms are ready from the fourteenth.'],
  ['spk_lena', 'I’ve got a summer job until the fifteenth, so could I come on the seventeenth?'],
  ['spk_paul', 'The seventeenth is fine. Is there anything we should know about your health? Any allergies?'],
  ['spk_lena', 'I’m not allowed nuts, but I’ll be cooking for myself. The thing that really affects me is dust, so I’d rather not have a carpet.'],
  ['spk_paul', 'I’ll write that down: dust. Most of our rooms have wooden floors now, so that shouldn’t be difficult. And do you have any interests? We try to put people together who’ll get on.'],
  ['spk_lena', 'I like most sports, but I suppose what I do most is climbing. I go nearly every weekend.'],
  ['spk_paul', 'There’s a very good climbing club here. Now, I’ve got three places I could offer you. The first is Ashby Hall. It’s right on the campus, so you could get up five minutes before your lecture.'],
  ['spk_lena', 'That sounds like me. How much is it?'],
  ['spk_paul', 'It’s a hundred and forty-five pounds a week. The only disadvantage is that you’d share a bathroom with three other people.'],
  ['spk_lena', 'Hmm. I’m not keen on that. What else is there?'],
  ['spk_paul', 'There’s Weston House, near the river. That’s a hundred and sixty. Every room has its own shower, and there’s a big garden. But it’s on a main road, so I have to tell you that some students complain about the traffic.'],
  ['spk_lena', 'And the third one?'],
  ['spk_paul', 'That’s Milford Court. It’s the cheapest, at a hundred and twenty. It’s quite new, it’s very quiet, and there’s a gym in the basement which you can use for nothing. It’s two miles out, though, so you’d need a bicycle, or there’s a bus.'],
  ['spk_lena', 'Two miles is nothing. I’ll take that one, please.'],
  ['spk_paul', 'Good choice. To hold the room we need a deposit of two hundred pounds by the end of June.'],
  ['spk_lena', 'That’s fine. Does the rent include everything?'],
  ['spk_paul', 'It covers heating, water and the internet. What it doesn’t cover is the laundry. The machines take cards, and it’s about three pounds a time.'],
  ['spk_lena', 'OK. Thank you very much.']
], [
  m.gap('form_completion', 'ONE_WORD_OR_NUMBER', 'Complete the form below. Write', 'ACCOMMODATION REQUEST', 'Điền mẫu đăng ký chỗ ở.', [
    ['Name: Lena {{gap}}', 'Marlowe', '', 'Marlowe is M-A-R-L-O-W-E', 'Lena đánh vần họ: M-A-R-L-O-W-E -> Marlowe.'],
    ['Course: {{gap}}', 'geology', '', 'I’ve been offered a place in geology', 'Nộp đơn ngành sinh học nhưng được nhận vào địa chất (geology) -> geology.'],
    ['Date of arrival: {{gap}} September', ['17', '17th', 'seventeenth'], '', 'could I come on the seventeenth', 'Phòng sẵn từ ngày 14, cô làm việc tới 15 nên đến ngày 17 -> 17.'],
    ['Health: problems with {{gap}}, so no carpet', 'dust', '', 'The thing that really affects me is dust', 'Điều thật sự ảnh hưởng tới cô là bụi (dust) -> dust.'],
    ['Main interest: {{gap}}', 'climbing', '', 'what I do most is climbing', 'Cô thích nhiều môn nhưng hay chơi nhất là leo núi (climbing) -> climbing.']
  ]),
  m.gap('table_completion', 'ONE_WORD_OR_NUMBER', 'Complete the table below. Write', 'Rooms available', 'Hoàn thành bảng các phòng còn trống.', [
    ['Ashby Hall (£145): on campus, but students share a {{gap}}', 'bathroom', '', 'you’d share a bathroom with three other people', 'Ở Ashby Hall phải dùng chung phòng tắm (bathroom) với ba người -> bathroom.'],
    ['Weston House (£160): own shower and a garden, but there is noise from {{gap}}', 'traffic', '', 'some students complain about the traffic', 'Weston House nằm trên đường lớn, sinh viên than tiếng xe cộ (traffic) -> traffic.'],
    ['Milford Court (£120): quiet, with free use of a {{gap}}', 'gym', '', 'there’s a gym in the basement which you can use for nothing', 'Milford Court có phòng tập (gym) miễn phí ở tầng hầm -> gym.'],
    ['Deposit: £{{gap}}, to be paid by the end of June', ['200', '£200'], '', 'we need a deposit of two hundred pounds', 'Tiền cọc hai trăm bảng (two hundred) -> 200.'],
    ['Not included in the rent: {{gap}}', 'laundry', '', 'What it doesn’t cover is the laundry', 'Tiền thuê gồm sưởi, nước, internet; không gồm giặt đồ (laundry) -> laundry.']
  ])
]);

const s2 = section(ID, 6, 2, { contextType: 'social_monologue', title: 'Section 2 — Fenner Street Community Garden', topic: 'Talk to new members of a community garden', targetBand: '5.5–6.0' }, [
  sp('spk_joan', 'Joan (Garden Secretary)', 'female', ['en-AU', 'en-NZ'], 0.99)
], [
  ['spk_joan', 'Hello, everybody. I’m Joan, the secretary of the Fenner Street Community Garden, and it’s lovely to see so many new members. I’ll tell you a bit about how we work, and then I’ll hand out some gloves.'],
  ['spk_joan', 'It’s hard to believe it now, but nine years ago this was just an empty piece of ground covered with rubbish. There’d been a factory here once, and after it was pulled down there was a plan for a car park. The money ran out, so some of us asked the council if we could use the land, and to our surprise they said yes.'],
  ['spk_joan', 'We’re often asked who the vegetables belong to. In some gardens every member has a private piece of land. We tried that for a year, and people began to argue about whose tomatoes were bigger. So now we grow everything together, and on Sundays we share out whatever’s ready. If there’s anything left, it goes to the primary school.'],
  ['spk_joan', 'The garden’s open every day, but the time when we’d really like you to come is Wednesday evening. That’s when we decide what needs doing. Some people prefer Saturday afternoons, when it’s quiet, and there’s a good crowd on Sunday mornings, but by then the work’s been planned.'],
  ['spk_joan', 'There are two things we ask of everyone, and only two. We used to charge a yearly fee, but we’ve stopped, because some people couldn’t afford it. You don’t need to know anything about plants. But please do write your name in the book by the gate whenever you come in, so that we know who’s here. And please clean the tools before you put them back. You needn’t buy your own, we’ve got plenty.'],
  ['spk_joan', 'Now, let me tell you who’s who, because each part of the garden has somebody looking after it, and they’d all be glad of some help. The greenhouse is Victor’s. He grows all our young plants there from seed. It gets very hot by midday, so if you’d like to help him, you’ll have to be an early riser.'],
  ['spk_joan', 'The pond was dug by our younger members, and it’s full of frogs. Because the water’s deep in the middle, we have a rule that nobody works there alone. So bring a friend, or find one here.'],
  ['spk_joan', 'Over by the wall are the fruit trees. You might think there’s nothing to do until autumn, but the pruning, the cutting back, is done in winter. So that’s a job for people who don’t mind the cold.'],
  ['spk_joan', 'Then there are the beehives. Please don’t go near them without Amina. She’ll be running a training course in May, and you do have to complete it before you’re allowed to open a hive.'],
  ['spk_joan', 'And last of all, the compost, where all our waste is turned into good soil. I won’t pretend it’s attractive, and yes, it does smell. But it’s the most important corner of the garden, and at the moment nobody’s in charge of it. So if one of you would like to take that on, I’d be delighted.'],
  ['spk_joan', 'Well, that’s enough from me. Who’d like some gloves?']
], [
  m.mcq('Choose the correct letter, A, B or C.', 'Chọn chữ cái đúng A, B hoặc C.', [
    ['What was on the land just before the garden was made?', ['a factory', 'nothing but waste', 'a car park'], 'B', '', 'this was just an empty piece of ground covered with rubbish', 'Nhà máy đã bị phá trước đó, bãi xe chỉ là kế hoạch; lúc ấy chỉ có đất trống đầy rác -> B.'],
    ['What happens to most of the vegetables?', ['They are divided among the members.', 'They are given to a school.', 'They are sold on Sundays.'], 'A', '', 'on Sundays we share out whatever’s ready', 'Chủ nhật chia nhau; chỉ phần dư mới đưa cho trường -> A.'],
    ['When does Joan particularly want members to come?', ['on Sunday mornings', 'on Saturday afternoons', 'on Wednesday evenings'], 'C', '', 'the time when we’d really like you to come is Wednesday evening', 'Tối thứ Tư là lúc bàn việc cần làm nên Joan mong mọi người đến -> C.']
  ]),
  m.multi('Choose TWO letters, A–E. Which TWO things must all members do?', 'Chọn HAI chữ cái A–E: hai việc mọi thành viên phải làm.', [
    'pay a fee every year', 'record their visits', 'bring their own tools', 'learn about plants', 'clean the equipment they use'
  ], [
    ['First thing members must do', 'B', '', 'please do write your name in the book by the gate whenever you come in', 'Mỗi lần đến phải ghi tên vào sổ ở cổng -> B.'],
    ['Second thing members must do', 'E', '', 'please clean the tools before you put them back', 'Phải rửa sạch dụng cụ trước khi cất -> E.']
  ]),
  m.match('features', 'What does Joan say about helping in each part of the garden? Choose FIVE answers from the box and write the correct letter, A–G.', 'Ghép điều Joan nói (A–G) với từng khu trong vườn.', [
    'It is suitable for children.', 'You must finish a course first.', 'It needs a new person to manage it.', 'You should come early in the day.', 'You must not work there by yourself.', 'There is work to do in winter.', 'It is closed at present.'
  ], [
    ['greenhouse', 'D', '', 'you’ll have to be an early riser', 'Nhà kính nóng vào giữa trưa nên phải đến sớm -> D.'],
    ['pond', 'E', '', 'we have a rule that nobody works there alone', 'Ao sâu nên có quy định không ai làm một mình -> E.'],
    ['fruit trees', 'F', '', 'the pruning, the cutting back, is done in winter', 'Việc tỉa cành cây ăn quả làm vào mùa đông -> F.'],
    ['beehives', 'B', '', 'you do have to complete it before you’re allowed to open a hive', 'Phải học xong khoá tập huấn mới được mở tổ ong -> B.'],
    ['compost', 'C', '', 'at the moment nobody’s in charge of it', 'Khu ủ phân hiện chưa có ai phụ trách -> C.']
  ])
]);

const s3 = section(ID, 6, 3, { contextType: 'educational_discussion', title: 'Section 3 — A Presentation on Vertical Farming', topic: 'Two students plan a presentation', targetBand: '6.0–6.5' }, [
  sp('spk_hannah', 'Hannah (Student)', 'female', ['en-GB', 'en-IE'], 1.05), sp('spk_leo', 'Leo (Student)', 'male', ['en-AU', 'en-US'], 0.95)
], [
  ['spk_hannah', 'Leo, have you got half an hour? We ought to plan our presentation on vertical farming.'],
  ['spk_leo', 'Sure. I visited that farm on Friday, by the way, the one in the old warehouse by the docks.'],
  ['spk_hannah', 'Oh, what was it like? I’ve seen photographs, with all those purple lights.'],
  ['spk_leo', 'The lights are just as you’d imagine. What struck me was that there was hardly anybody there. A place that size, and I counted four people. Everything’s done by machines.'],
  ['spk_hannah', 'Interesting. We should mention that. So what’s our main argument? A lot of articles say that this is how we’re going to feed the world.'],
  ['spk_leo', 'I don’t believe that any more. They can grow salad and herbs, but nobody’s growing wheat or rice like that. It’d cost a fortune. I think we should say it’s useful, but only for certain crops.'],
  ['spk_hannah', 'Yes, I agree with that. It’s more honest. And what do you think is the greatest advantage? For me it’s the water. They use about a tenth of what an ordinary farm uses.'],
  ['spk_leo', 'That’s impressive, but we’re in a country where it never stops raining! I’d put the short distance to the shops first. The lettuces are on the shelf the same day, so far less gets thrown away.'],
  ['spk_hannah', 'All right, you’ve persuaded me. We’ll begin with that and put water second. Now the problems. Electricity’s the obvious one.'],
  ['spk_leo', 'Yes, the manager was very open about it. He told me that two other companies in the area had closed down last year, and it wasn’t because of a lack of customers. It was because their energy bills had doubled.'],
  ['spk_hannah', 'That’s a good example. We can use that. What about Professor Dean? He’s bound to ask us something difficult.'],
  ['spk_leo', 'He always wants to know where the figures come from. Last time he spent five minutes on one graph.'],
  ['spk_hannah', 'Then let’s make sure there’s a source on every slide. OK, could you explain how the farm actually works? I’d like to have a diagram of the process.'],
  ['spk_leo', 'Right. First they put the seeds on small squares of cloth. There’s no soil at all, which is what surprises people.'],
  ['spk_hannah', 'Cloth. And then they water them?'],
  ['spk_leo', 'Not yet. The trays go into a dark room for two or three days. They need to be warm, and they don’t need light until they’ve opened.'],
  ['spk_hannah', 'I see. So darkness first. What’s next?'],
  ['spk_leo', 'Next they’re moved to the main hall and put on the shelves, under the lamps. The roots hang down in the air, and every few minutes they’re sprayed with a fine mist that’s got everything the plant needs in it.'],
  ['spk_hannah', 'A mist, not running water. That must be why they use so little. And how do they know if something’s wrong?'],
  ['spk_leo', 'There are cameras above every shelf. They take pictures all day long, and the computer compares the colour of the leaves with what it ought to be.'],
  ['spk_hannah', 'Clever. And how long before they’re ready?'],
  ['spk_leo', 'About sixteen days. Then a machine cuts them, and they’re packed straight away, without being washed, because they’ve never touched any dirt.'],
  ['spk_hannah', 'So no washing. That’s a nice point to finish on. Shall I draw the diagram, and you do the slides on costs?'],
  ['spk_leo', 'Perfect.']
], [
  m.mcq('Choose the correct letter, A, B or C.', 'Chọn chữ cái đúng A, B hoặc C.', [
    ['What surprised Leo most when he visited the farm?', ['the colour of the lights', 'the size of the building', 'the small number of workers'], 'C', '', 'What struck me was that there was hardly anybody there', 'Đèn thì đúng như tưởng tượng; điều gây ấn tượng là gần như không có người -> C.'],
    ['What will be the students’ main argument about vertical farming?', ['It is suitable only for some kinds of food.', 'It will solve the problem of world hunger.', 'It is too expensive to be useful.'], 'A', '', 'I think we should say it’s useful, but only for certain crops', 'Hai bạn thống nhất: có ích nhưng chỉ với vài loại cây -> A.'],
    ['Which advantage will they present first?', ['It uses less water.', 'Food reaches the shops quickly.', 'Crops can be grown all year.'], 'B', '', 'I’d put the short distance to the shops first', 'Leo thuyết phục Hannah đưa khoảng cách gần cửa hàng lên trước, nước xếp thứ hai -> B.'],
    ['According to the manager, two local companies closed because', ['their energy costs rose.', 'they had too few customers.', 'their equipment was old.'], 'A', '', 'It was because their energy bills had doubled', 'Không phải thiếu khách mà vì hoá đơn điện tăng gấp đôi -> A.'],
    ['What do the students expect Professor Dean to ask about?', ['the design of their slides', 'the length of their talk', 'the origin of their data'], 'C', '', 'He always wants to know where the figures come from', 'Thầy Dean lần nào cũng hỏi số liệu lấy từ đâu (where the figures come from) -> C.']
  ]),
  m.gap('flowchart_completion', 'ONE_WORD_ONLY', 'Complete the flow chart below. Write', 'How the vertical farm works', 'Hoàn thành lưu đồ quy trình của nông trại thẳng đứng.', [
    ['Step 1: Seeds are placed on squares of {{gap}}.', 'cloth', '', 'First they put the seeds on small squares of cloth', 'Hạt đặt trên miếng vải (cloth) nhỏ, không dùng đất -> cloth.'],
    ['Step 2: Trays are kept for a few days in a warm, {{gap}} room.', 'dark', '', 'The trays go into a dark room for two or three days', 'Khay để trong phòng tối (dark) hai ba ngày -> dark.'],
    ['Step 3: On the shelves, the roots are sprayed with a {{gap}} containing food for the plants.', 'mist', '', 'they’re sprayed with a fine mist', 'Rễ được phun sương (mist) mang đủ dưỡng chất -> mist.'],
    ['Step 4: Cameras check the {{gap}} of the leaves.', ['colour', 'color'], '', 'the computer compares the colour of the leaves with what it ought to be', 'Máy tính so màu (colour) lá với màu chuẩn -> colour.'],
    ['Step 5: Plants are cut and packed without {{gap}}.', 'washing', '', 'So no washing', 'Cắt xong đóng gói luôn, không rửa (no washing) -> washing.']
  ])
]);

const s4 = section(ID, 6, 4, { contextType: 'academic_monologue', title: 'Section 4 — What Ancient Teeth Can Tell Us', topic: 'Archaeology lecture on the study of teeth', targetBand: '6.5–7.5' }, [
  sp('spk_prof', 'Dr Fraser (Lecturer)', 'male', ['en-GB', 'en-IE'], 0.95)
], [
  ['spk_prof', 'Good afternoon. In this course so far we’ve talked mostly about objects: pots, tools, buildings. Today I want to talk about people, and in particular about their teeth. If I could take only one thing from an ancient grave, I wouldn’t choose the gold. I’d choose a tooth, and I hope that by the end of this lecture you’ll see why.'],
  ['spk_prof', 'The first reason is simply that teeth last. The outer layer, the enamel, is the hardest substance in the human body. Bones are often destroyed when the soil is acid, but teeth can survive for hundreds of thousands of years. So in many places they’re all we have.'],
  ['spk_prof', 'The second reason is that teeth are formed in childhood and then hardly change. Bone is constantly being replaced, so it tells you about the last ten years or so of somebody’s life. A tooth is more like a diary that was closed when its owner was about twelve. It even has lines in it, rather like the rings of a tree, and if a child went through a period of serious illness or hunger, one of those lines will be darker than the others.'],
  ['spk_prof', 'So what can we read in this diary? Let’s start with diet. Under a microscope, the surface of a tooth is covered with tiny marks. Meat tends to leave long scratches, while hard foods such as nuts and seeds leave small round holes. And then there’s something that dentists spend their lives removing, and that we’re delighted to find: the hard yellow material that builds up when teeth aren’t cleaned. It traps tiny pieces of whatever was in the mouth, including plants. From this we know that Neanderthals, who used to be described as pure meat eaters, were also eating plants, and that some of them had been cooked.'],
  ['spk_prof', 'It isn’t only food that gets trapped. A few years ago, researchers in Germany were studying the teeth of a woman who’d been buried about nine hundred years ago, near a religious house. They found bright blue specks, which turned out to be a very expensive stone from Afghanistan, used at that time for decorating books. The best explanation is that she was a painter, and that she used to put the tip of her brush between her lips to give it a point. Until then, most historians had assumed that work of that quality was done by men.'],
  ['spk_prof', 'Now, movement. The water we drink as children carries a chemical signal that differs from region to region, and that signal is locked into our teeth. If the signal in the teeth doesn’t match the place where the person was buried, then we know that he or she had moved. A famous example is a man found not far from Stonehenge, in the south of England. He’d been buried with great care, with more than a hundred objects around him, including some of the earliest gold ever found in Britain. His teeth showed that he’d grown up in central Europe, probably near the Alps.'],
  ['spk_prof', 'When this method is used on a whole cemetery, patterns begin to appear. At several early farming sites, for instance, most of the men turn out to be local, whereas many of the women grew up somewhere else. That suggests that it was women who moved when they married.'],
  ['spk_prof', 'I should mention some limits. To take a sample we have to drill into the tooth, so a small part of it is lost for good. For that reason, museums are quite rightly careful about giving permission. And the chemical signal can only rule places out. It can tell us that someone didn’t come from here, but there may be several regions with the same signal where they could have been born.'],
  ['spk_prof', 'Next week we’ll move on to ancient DNA, which, as it happens, is often best preserved inside a tooth as well. Please read chapter six before then.']
], [
  m.gap('note_completion', 'ONE_WORD_ONLY', 'Complete the notes below. Write', 'Why archaeologists study teeth', 'Hoàn thành ghi chú bài giảng.', [
    ['Teeth survive in places where {{gap}} are destroyed by acid soil.', 'bones', '', 'Bones are often destroyed when the soil is acid', 'Đất chua phá huỷ xương (bones) nhưng răng vẫn còn -> bones.'],
    ['A tooth is like a {{gap}} that records a person’s childhood.', 'diary', '', 'A tooth is more like a diary that was closed when its owner was about twelve', 'Răng giống cuốn nhật ký (diary) khép lại lúc khoảng mười hai tuổi -> diary.'],
    ['A dark line may be a sign of {{gap}} or lack of food.', 'illness', '', 'if a child went through a period of serious illness or hunger', 'Vạch sẫm cho thấy đứa trẻ từng bệnh nặng (illness) hoặc đói -> illness.'],
    ['Long scratches on the surface suggest that the person ate {{gap}}.', 'meat', '', 'Meat tends to leave long scratches', 'Ăn thịt (meat) để lại vết xước dài -> meat.'],
    ['Material on the teeth of Neanderthals shows that they also ate {{gap}}.', 'plants', '', 'were also eating plants, and that some of them had been cooked', 'Cao răng cho thấy người Neanderthal cũng ăn thực vật (plants) -> plants.'],
    ['Blue specks on the teeth of a woman in Germany suggest that she was a {{gap}}.', 'painter', '', 'The best explanation is that she was a painter', 'Hạt xanh là bột đá quý để vẽ sách, nên bà là hoạ sĩ (painter) -> painter.']
  ]),
  m.gap('sentence_completion', 'ONE_WORD_ONLY', 'Complete the sentences below. Write', '', 'Hoàn thành câu theo bài giảng.', [
    ['The chemical signal in teeth comes from {{gap}} that is drunk in childhood.', 'water', '', 'The water we drink as children carries a chemical signal that differs from region to region', 'Nước (water) uống lúc nhỏ mang dấu hoá học khác nhau theo từng vùng -> water.'],
    ['The man buried near Stonehenge had many objects with him, some of them made of {{gap}}.', 'gold', '', 'including some of the earliest gold ever found in Britain', 'Trong mộ có hơn trăm đồ vật, gồm vàng (gold) thuộc loại sớm nhất ở Anh -> gold.'],
    ['At some early farming sites, many of the {{gap}} had grown up in another area.', 'women', '', 'many of the women grew up somewhere else', 'Đàn ông là người địa phương, còn nhiều phụ nữ (women) lớn lên ở nơi khác -> women.'],
    ['Because samples cause damage, {{gap}} are careful about allowing them to be taken.', 'museums', '', 'museums are quite rightly careful about giving permission', 'Phải khoan vào răng nên bảo tàng (museums) thận trọng khi cho phép -> museums.']
  ])
]);

module.exports = { id: ID, title: 'Academic Listening Test 6 — Student Room · Community Garden · Vertical Farming · Ancient Teeth', fmt: 3, module: 'academic', approxAudioSec: 1680, reviewTimeSec: 120, totalQuestions: 40, sections: [s1, s2, s3, s4] };
