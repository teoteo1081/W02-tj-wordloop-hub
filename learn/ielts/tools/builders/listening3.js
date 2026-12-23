/** IELTS Academic Listening Test 3 — kịch bản và câu hỏi tự soạn. */
const { maker, section } = require('./_dsl.js');
const ID = 'ie-ac-ls-03', m = maker(ID);
const sp = (speakerId, label, gender, accentPref, pitch) => ({ speakerId, label, gender, accentPref, pitch, rateMultiplier: 1 });

const s1 = section(ID, 3, 1, { contextType: 'social_dialogue', title: 'Section 1 — Booking Riverside Hall', topic: 'Hiring a community hall for a family party', targetBand: '5.0–5.5' }, [
  sp('spk_helen', 'Helen (Hall Manager)', 'female', ['en-GB', 'en-IE'], 1.04), sp('spk_daniel', 'Daniel (Caller)', 'male', ['en-US', 'en-CA'], 0.96)
], [
  ['spk_helen', 'Good morning, Riverside Hall, Helen speaking. How can I help?'],
  ['spk_daniel', 'Oh, hello. I’d like to hire the hall for a party, if it’s free. A friend of mine used it last year and said it was very good value.'],
  ['spk_helen', 'That’s nice to hear. Let me open the booking form. Could I take your name, please?'],
  ['spk_daniel', 'Yes, it’s Daniel Pritchard. That’s P-R-I-T-C-H-A-R-D.'],
  ['spk_helen', 'Thank you. And what date were you thinking of?'],
  ['spk_daniel', 'I was hoping for Saturday the fourteenth of June.'],
  ['spk_helen', 'Let me look. I’m sorry, there’s a wedding here on the fourteenth. I could offer you the following Saturday, the twenty-first of June.'],
  ['spk_daniel', 'The twenty-first. Yes, that would actually suit my sister better. Let’s go for that.'],
  ['spk_helen', 'Lovely. And what’s the occasion? Is it a birthday?'],
  ['spk_daniel', 'People always guess that! No, my parents are retiring. They’ve run a bakery together for thirty years, so it’s a retirement party.'],
  ['spk_helen', 'How lovely. Roughly how many guests will there be? The hall takes a hundred and twenty at the most.'],
  ['spk_daniel', 'We’ve invited ninety, but I should think about seventy-five will come. Put seventy-five.'],
  ['spk_helen', 'Seventy-five. That’s fine. Now, the hire charge. On a weekday it’s forty pounds an hour, but on Saturdays it goes up to fifty-five.'],
  ['spk_daniel', 'Fifty-five pounds an hour. OK. We’d need it from six until eleven.'],
  ['spk_helen', 'Right. We also ask for a deposit of a hundred pounds, which you get back if everything is left as you found it.'],
  ['spk_daniel', 'That seems fair. Is there anything we need to bring ourselves? What’s in the kitchen?'],
  ['spk_helen', 'There’s a big fridge and an oven, and we’ve got plenty of plates and cutlery. What we don’t have is glasses, I’m afraid. We had so many broken that we stopped providing them.'],
  ['spk_daniel', 'No glasses. I’ll make a note of that. And can we put up decorations?'],
  ['spk_helen', 'Yes, but please don’t use tape on the walls, because it takes the paint off. There are hooks all the way round the room, so string is the best thing.'],
  ['spk_daniel', 'String, not tape. Got it. We’re planning to have a small band as well. Is that a problem?'],
  ['spk_helen', 'Not at all, but because of the neighbours, all music has to stop at ten thirty.'],
  ['spk_daniel', 'Ten thirty. That’s all right, my parents won’t want to be up late. What about parking?'],
  ['spk_helen', 'There are only twelve spaces outside, and we like to keep those for people who find walking difficult. Everyone else can use the car park at the library. It’s free after six, and it’s just across the road.'],
  ['spk_daniel', 'The library, great. And how do I get in on the day?'],
  ['spk_helen', 'Our caretaker will meet you. His name’s Mr Doyle, D-O-Y-L-E. He’ll show you how the heating works and give you the key.'],
  ['spk_daniel', 'Perfect. Thanks very much for your help, Helen.']
], [
  m.gap('form_completion', 'ONE_WORD_OR_NUMBER', 'Complete the form below. Write', 'RIVERSIDE HALL — BOOKING FORM', 'Điền mẫu đặt hội trường.', [
    ['Name: Daniel {{gap}}', 'Pritchard', '', 'That’s P-R-I-T-C-H-A-R-D', 'Daniel đánh vần họ của mình: P-R-I-T-C-H-A-R-D -> Pritchard.'],
    ['Date of event: Saturday {{gap}} June', ['21', '21st', 'twenty-first'], '', 'The twenty-first. Yes, that would actually suit my sister better', 'Ngày 14 đã có đám cưới nên Daniel nhận ngày 21 tháng 6 (the twenty-first) -> 21.'],
    ['Type of event: {{gap}} party', 'retirement', '', 'so it’s a retirement party', 'Không phải sinh nhật mà là tiệc nghỉ hưu của bố mẹ (retirement party) -> retirement.'],
    ['Expected number of guests: {{gap}}', ['75', 'seventy-five'], '', 'I should think about seventy-five will come', 'Mời 90 nhưng dự kiến khoảng 75 người tới, Daniel bảo ghi 75 -> 75.'],
    ['Cost of hire: £{{gap}} per hour', ['55', '£55', 'fifty-five'], '', 'but on Saturdays it goes up to fifty-five', 'Ngày thường 40 bảng, thứ Bảy tăng lên 55 bảng một giờ -> 55.']
  ]),
  m.gap('note_completion', 'ONE_WORD_OR_NUMBER', 'Complete the notes below. Write', 'Information for hirers', 'Hoàn thành ghi chú cho người thuê.', [
    ['Hirers must bring their own {{gap}}.', 'glasses', '', 'What we don’t have is glasses, I’m afraid', 'Bếp có đĩa, dao nĩa nhưng không có ly (glasses) nên người thuê phải tự mang -> glasses.'],
    ['Instead of tape, decorations should be put up with {{gap}}.', 'string', '', 'There are hooks all the way round the room, so string is the best thing', 'Không dùng băng dính vì tróc sơn; nên dùng dây (string) buộc vào móc -> string.'],
    ['Music must finish by {{gap}} p.m.', ['10.30', '10:30'], '', 'all music has to stop at ten thirty', 'Vì hàng xóm nên nhạc phải tắt lúc mười giờ rưỡi (ten thirty) -> 10.30.'],
    ['Most guests should park at the {{gap}}.', 'library', '', 'Everyone else can use the car park at the library', 'Chỗ trước cửa dành cho người khó đi lại, còn lại đậu ở thư viện (library) -> library.'],
    ['Collect the key from the caretaker, Mr {{gap}}.', 'Doyle', '', 'His name’s Mr Doyle, D-O-Y-L-E', 'Helen đánh vần tên người trông coi: D-O-Y-L-E -> Doyle.']
  ])
]);

const box = (k, x, y) => `<rect x="${x - 20}" y="${y - 15}" width="40" height="30" fill="#fed7aa" stroke="#ea580c"/><text x="${x}" y="${y + 5}" font-size="13" font-weight="bold" text-anchor="middle" fill="#9a3412">${k}</text>`;
const farmMap = `<svg viewBox="0 0 540 360" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;font-family:sans-serif;background:#f0fdf4;border-radius:8px;border:1px solid #86efac;"><rect x="10" y="10" width="520" height="300" fill="#f7fee7" stroke="#4d7c0f" stroke-width="2"/><path d="M 270 310 L 270 95" stroke="#a8a29e" stroke-width="16" fill="none"/><path d="M 80 200 L 455 200" stroke="#a8a29e" stroke-width="14" fill="none"/><rect x="215" y="45" width="110" height="50" fill="#e7e5e4" stroke="#57534e" stroke-width="2"/><text x="270" y="75" font-size="13" text-anchor="middle" fill="#1c1917">Farmhouse</text><ellipse cx="455" cy="150" rx="45" ry="24" fill="#bae6fd" stroke="#0284c7"/><text x="455" y="155" font-size="12" text-anchor="middle" fill="#075985">Pond</text><text x="270" y="332" font-size="13" font-weight="bold" text-anchor="middle" fill="#1c1917">Entrance</text><text x="270" y="350" font-size="11" text-anchor="middle" fill="#44403c">(from car park)</text>${box('A', 215, 285)}${box('B', 325, 285)}${box('C', 60, 200)}${box('D', 215, 160)}${box('E', 325, 160)}${box('F', 478, 200)}${box('G', 60, 45)}${box('H', 478, 45)}<g transform="translate(35,285)"><path d="M 0 0 L 0 -26 M -5 -19 L 0 -27 L 5 -19" stroke="#1c1917" stroke-width="2" fill="none"/><text x="0" y="15" font-size="12" text-anchor="middle">N</text></g></svg>`;

const s2 = section(ID, 3, 2, { contextType: 'social_monologue', title: 'Section 2 — Hollin Farm Open Day', topic: 'Talk to visitors at a farm open day', targetBand: '5.5–6.0' }, [
  sp('spk_ruth', 'Ruth (Farm Owner)', 'female', ['en-AU', 'en-NZ'], 1.0)
], [
  ['spk_ruth', 'Good morning, everybody, and welcome to Hollin Farm. I’m Ruth, and my husband and I have been running the place for eleven years. Before you wander off, let me tell you a little about what we do and how to find your way around.'],
  ['spk_ruth', 'When we took over, this was a dairy farm, and most of our neighbours still keep cows. We found we couldn’t make a living from milk, so we sold the herd and changed to sheep. We’ve thought about growing fruit too, but the soil is too wet.'],
  ['spk_ruth', 'We started these open days six years ago. People often assume it’s to earn some extra money, but once we’ve paid for the insurance and the extra staff there’s nothing left. Others say it must be good advertising. The truth is that a local teacher told me half her class had never seen a farm animal, and I thought, well, we can do something about that. So that’s the reason we’re here.'],
  ['spk_ruth', 'Now, there’s one change this year. In the past we’ve let children feed the lambs with bottles, and I know that was popular. This time, on the advice of our vet, we’re asking you just to watch. You can still stroke the ponies, and the tractor rides are running every half hour as usual.'],
  ['spk_ruth', 'The weather looks good, so I won’t go on about raincoats. But please do wash your hands before you eat anything. There are taps beside every building. And although your dogs are welcome, they do need to stay on a lead the whole time, even in the open fields.'],
  ['spk_ruth', 'Right, let’s look at the map. You’re standing at the entrance, at the bottom of the map, and the main track runs north in front of you, straight up to the farmhouse. About halfway along it’s crossed by another path, and I’ll call that the crossroads.'],
  ['spk_ruth', 'A lot of you will be interested in the farm shop. That’s very easy. As you leave the entrance, it’s the first building on your right, before you get to the crossroads.'],
  ['spk_ruth', 'To see the newborn lambs, you want the lambing shed. Walk up to the crossroads, turn left, and keep going right to the very end of the path. We’ve put it there because the mothers like it quiet.'],
  ['spk_ruth', 'When you need a cup of tea, the tea room is close to the middle of things. Go straight over the crossroads, and it’s immediately on your left, on the way up to the farmhouse.'],
  ['spk_ruth', 'We’ve got a potter and a basket maker with us today, and they’re both in the craft barn. For that, turn right at the crossroads and walk to the far end of the path. You’ll see it just below the pond.'],
  ['spk_ruth', 'If you’ve brought your own lunch, there’s a picnic field. It’s up in the north-east corner of the farm, beyond the pond, and there’s a wonderful view of the valley from there.'],
  ['spk_ruth', 'And finally, I hope nobody needs it, but the first aid point is very near where we are now. It’s just inside the entrance on the left, opposite the shop. Enjoy your day, everyone.']
], [
  m.mcq('Choose the correct letter, A, B or C.', 'Chọn chữ cái đúng A, B hoặc C.', [
    ['What does the farm mainly keep or grow now?', ['dairy cows', 'sheep', 'fruit trees'], 'B', '', 'so we sold the herd and changed to sheep', 'Trước là trại bò sữa, nay đã bán đàn bò và chuyển sang nuôi cừu; đất quá ướt để trồng cây ăn quả -> B.'],
    ['Why did Ruth decide to hold open days?', ['to educate local children', 'to increase the farm’s income', 'to advertise the farm’s products'], 'A', '', 'a local teacher told me half her class had never seen a farm animal', 'Ruth bác bỏ lý do tiền bạc và quảng cáo; lý do thật là trẻ em chưa từng thấy vật nuôi -> A.'],
    ['Which activity is not available this year?', ['stroking the ponies', 'riding on a tractor', 'feeding the lambs'], 'C', '', 'we’re asking you just to watch', 'Năm nay theo lời bác sĩ thú y, trẻ chỉ được xem chứ không được cho cừu con bú bình -> C.'],
    ['What does Ruth ask all visitors with dogs to do?', ['leave them outside the fields', 'keep them on a lead', 'give them water at the taps'], 'B', '', 'they do need to stay on a lead the whole time', 'Chó được vào nhưng phải luôn đeo dây dắt (stay on a lead) kể cả ngoài đồng -> B.']
  ]),
  m.map('Label the map below. Choose the correct letter, A–H, for each location.', 'Chọn chữ cái đúng (A–H) trên bản đồ cho mỗi địa điểm.', farmMap, 8, [
    ['Farm shop', 'B', '', 'it’s the first building on your right, before you get to the crossroads', 'Từ cổng đi lên, toà nhà đầu tiên bên phải, trước ngã tư -> B.'],
    ['Lambing shed', 'C', '', 'turn left, and keep going right to the very end of the path', 'Tới ngã tư rẽ trái, đi tới tận cuối đường phía tây -> C.'],
    ['Tea room', 'D', '', 'Go straight over the crossroads, and it’s immediately on your left', 'Đi thẳng qua ngã tư, quán trà nằm ngay bên trái trước khi tới nhà chính -> D.'],
    ['Craft barn', 'F', '', 'turn right at the crossroads and walk to the far end of the path', 'Rẽ phải ở ngã tư, đi tới cuối đường, ngay dưới cái ao -> F.'],
    ['Picnic field', 'H', '', 'It’s up in the north-east corner of the farm, beyond the pond', 'Khu dã ngoại ở góc đông bắc, phía trên cái ao -> H.'],
    ['First aid point', 'A', '', 'It’s just inside the entrance on the left, opposite the shop', 'Điểm sơ cứu ngay trong cổng, bên trái, đối diện cửa hàng -> A.']
  ])
]);

const s3 = section(ID, 3, 3, { contextType: 'educational_discussion', title: 'Section 3 — A Study of Noise in the University Library', topic: 'Two students review their research project', targetBand: '6.0–6.5' }, [
  sp('spk_amira', 'Amira (Student)', 'female', ['en-GB', 'en-IE'], 1.06), sp('spk_tom', 'Tom (Student)', 'male', ['en-AU', 'en-GB'], 0.95)
], [
  ['spk_amira', 'So, Tom, we’ve got the tutorial on Thursday. Shall we go through what we’re going to say about the library noise project?'],
  ['spk_tom', 'Good idea. I suppose Dr Marsh will start by asking why we picked the topic.'],
  ['spk_amira', 'Well, there’d been all those complaints in the student newspaper.'],
  ['spk_tom', 'True, but that was after we’d started. What gave me the idea was that lecture on open-plan offices, and how sound affects concentration there. I wondered if it was the same for libraries.'],
  ['spk_amira', 'Oh yes, of course. Then there’s the question of method. We’d planned to hand out a questionnaire.'],
  ['spk_tom', 'And I’m glad we dropped it. We’d have had plenty of replies, but people aren’t very good at describing what disturbs them. They say it’s phones, because that’s what they expect to say.'],
  ['spk_amira', 'Exactly. Watching what they actually did, when they looked up or put headphones on, was much more reliable.'],
  ['spk_tom', 'So what surprised you most in the results? For me it was that the silent floor wasn’t really any quieter than the others.'],
  ['spk_amira', 'I’d half expected that, to be honest. What I hadn’t expected was that people were hardly bothered by steady noise, even when it was loud. It was the sudden little sounds that made them look up.'],
  ['spk_tom', 'Like a pen dropping. Yes. Now, the weak point. Dr Marsh is bound to say we only observed for two weeks.'],
  ['spk_amira', 'I think two weeks is all right. What worries me is that both of them were just before the exams, when everybody’s unusually tense. We can’t claim that’s typical of the whole year.'],
  ['spk_tom', 'No, you’re right. We’d better admit that before she does. OK, let’s look at the recommendations for each part of the building. What did we decide about the entrance hall?'],
  ['spk_amira', 'The trouble there is the hard floor. You hear every footstep. We said they should put down a carpet.'],
  ['spk_tom', 'Right. And the group study rooms? The walls are fine, it’s just that people leave the doors open.'],
  ['spk_amira', 'So the suggestion was doors that close automatically. That’s cheap enough. Then the computer area. The machines themselves are quiet now.'],
  ['spk_tom', 'It’s the printers. They start up without any warning. We thought they should be moved to a different room altogether.'],
  ['spk_amira', 'Yes, just the printers, though. Next, the café. I know some people want it closed.'],
  ['spk_tom', 'That would be a pity. It’s only a problem at lunchtime, so we’re proposing shorter opening hours, so that it’s shut between twelve and two.'],
  ['spk_amira', 'Good. What about the silent floor? There are already notices everywhere.'],
  ['spk_tom', 'And nobody reads them. No more signs. We agreed that a member of staff should walk round regularly.'],
  ['spk_amira', 'Fine. And last of all, the reading room on the top floor.'],
  ['spk_tom', 'That was the nicest place in the whole building. We couldn’t find anything wrong with it, so we’re not suggesting any changes there.'],
  ['spk_amira', 'Great. I’ll put all that on a slide tonight.']
], [
  m.mcq('Choose the correct letter, A, B or C.', 'Chọn chữ cái đúng A, B hoặc C.', [
    ['What gave Tom the idea for the project?', ['complaints in a newspaper', 'a lecture about offices', 'his own experience in the library'], 'B', '', 'What gave me the idea was that lecture on open-plan offices', 'Tom nói ý tưởng đến từ bài giảng về văn phòng mở; các lời phàn nàn trên báo xuất hiện sau -> B.'],
    ['Why did the students decide against using a questionnaire?', ['They thought the answers would be unreliable.', 'They expected to receive few replies.', 'They did not have time to prepare one.'], 'A', '', 'people aren’t very good at describing what disturbs them', 'Sẽ có nhiều người trả lời, nhưng họ không mô tả đúng điều làm mình khó chịu nên không đáng tin -> A.'],
    ['What surprised Amira about the results?', ['The silent floor was as noisy as other floors.', 'Most students wore headphones.', 'Constant noise did not disturb people much.'], 'C', '', 'people were hardly bothered by steady noise, even when it was loud', 'Amira không ngờ tiếng ồn đều đều hầu như không làm phiền ai; chuyện tầng yên lặng là điều Tom ngạc nhiên -> C.'],
    ['Amira is concerned that their observations', ['were made at an unusual time of year.', 'continued for too short a period.', 'involved too few students.'], 'A', '', 'both of them were just before the exams, when everybody’s unusually tense', 'Amira thấy hai tuần là đủ, nhưng cả hai tuần đều sát kỳ thi nên không tiêu biểu cho cả năm -> A.']
  ]),
  m.match('features', 'What do the students recommend for each part of the library? Choose SIX answers from the box and write the correct letter, A–H.', 'Ghép đề xuất (A–H) với từng khu vực của thư viện.', [
    'fitting doors that shut by themselves', 'making no changes', 'putting up more notices', 'opening for fewer hours', 'laying a carpet', 'having regular visits by staff', 'closing the area permanently', 'moving some equipment elsewhere'
  ], [
    ['entrance hall', 'E', '', 'We said they should put down a carpet', 'Sàn cứng nên nghe rõ tiếng chân, đề nghị trải thảm (put down a carpet) -> E.'],
    ['group study rooms', 'A', '', 'So the suggestion was doors that close automatically', 'Mọi người hay để cửa mở nên đề nghị lắp cửa tự đóng (close automatically) -> A.'],
    ['computer area', 'H', '', 'We thought they should be moved to a different room altogether', 'Máy in gây ồn bất chợt nên chuyển sang phòng khác, tức dời một số thiết bị -> H.'],
    ['café', 'D', '', 'so we’re proposing shorter opening hours', 'Quán cà phê chỉ ồn giờ trưa nên đề nghị rút ngắn giờ mở cửa -> D.'],
    ['silent floor', 'F', '', 'We agreed that a member of staff should walk round regularly', 'Biển báo không ai đọc, nên cho nhân viên đi vòng quanh thường xuyên -> F.'],
    ['top-floor reading room', 'B', '', 'so we’re not suggesting any changes there', 'Phòng đọc tầng trên cùng không có vấn đề gì nên không đề xuất thay đổi -> B.']
  ])
]);

const s4 = section(ID, 3, 4, { contextType: 'academic_monologue', title: 'Section 4 — The Shipping Container', topic: 'Lecture on the history of global trade', targetBand: '6.5–7.5' }, [
  sp('spk_prof', 'Lecturer', 'male', ['en-US', 'en-CA'], 0.97)
], [
  ['spk_prof', 'In today’s lecture I’d like to look at an invention that nobody would call beautiful, and that most of us never think about: the shipping container. It is only a metal box, and yet some economists believe it has done more for world trade than any international agreement.'],
  ['spk_prof', 'To see why, we need to picture a port in about 1950. Goods arrived in sacks, barrels and wooden crates of every size, and each one had to be lifted into the ship by hand and fitted in with the others, rather like a puzzle. A vessel could easily spend as long tied up in the port as it did at sea.'],
  ['spk_prof', 'The work was hard and often dangerous. It was also a great opportunity for theft. There was a joke among dock workers in New York that their wages were twenty dollars a day and all the whisky they could carry home.'],
  ['spk_prof', 'The man usually given credit for changing this was an American, Malcom McLean. The interesting thing is that he wasn’t a sailor or an engineer. He had made his money in trucks, and what annoyed him was the time his drivers wasted waiting to unload at the docks.'],
  ['spk_prof', 'At first he thought of driving the whole vehicle onto the ship. But then the wheels would take up valuable space. So he asked, why not leave the wheels behind and just lift the body off? In April 1956 a converted oil tanker, the Ideal X, left Newark for Houston with fifty-eight of these metal bodies on its deck.'],
  ['spk_prof', 'The savings were astonishing. According to McLean’s own figures, loading loose cargo cost nearly six dollars a ton. Loading the Ideal X cost less than sixteen cents.'],
  ['spk_prof', 'So why didn’t everyone copy him the next day? One reason was that each company built boxes to suit itself. They had different lengths, and above all different corners, which meant that one firm’s cranes couldn’t pick up another firm’s boxes. It took more than ten years of argument before an international standard was agreed.'],
  ['spk_prof', 'Another reason was opposition from the unions, who could see what was coming. A ship that had once needed a hundred men for a week could now be dealt with by a small team in a day. In several countries there were long strikes, and some ports eventually agreed to pay workers a pension in return for accepting the new system.'],
  ['spk_prof', 'What finally convinced the doubters was, sadly, a war. In the late 1960s the American army was struggling to supply its forces in Vietnam, and the harbours there were in chaos. Containers solved the problem, and because the ships would otherwise have come home empty, McLean had them stop in Japan on the way back and fill up with electronics. That was the beginning of a very important trade route.'],
  ['spk_prof', 'The effects on cities were dramatic. Container ports need a huge amount of flat land for storage, and old harbours in city centres simply didn’t have it. So places like London and San Francisco lost their docks, while smaller ports nearby grew rich. Many of the old waterfronts stood empty for years before they were turned into housing.'],
  ['spk_prof', 'And there were effects on all of us as consumers. When transport costs almost nothing, distance stops mattering. A shirt may be made from cotton grown on one continent, sewn on a second and sold on a third, and the journey adds only a few cents to the price.'],
  ['spk_prof', 'There is, of course, another side to the story. The ships burn very heavy fuel, and because inspecting a sealed box is slow, only a small percentage are ever opened by customs officers. That is something we’ll come back to next week, when we discuss smuggling. For now, are there any questions?']
], [
  m.gap('note_completion', 'ONE_WORD_ONLY', 'Complete the notes below. Write', 'The history of the shipping container', 'Hoàn thành ghi chú bài giảng.', [
    ['Before containers: goods were loaded individually, like the pieces of a {{gap}}.', 'puzzle', '', 'fitted in with the others, rather like a puzzle', 'Từng kiện hàng phải xếp khít với nhau như trò ghép hình (puzzle) -> puzzle.'],
    ['Working in the docks was dangerous, and {{gap}} was common.', 'theft', '', 'It was also a great opportunity for theft', 'Hàng rời tạo cơ hội lớn cho nạn trộm cắp (theft) -> theft.'],
    ['Malcom McLean had previously made his money in {{gap}}.', 'trucks', '', 'He had made his money in trucks', 'McLean không phải thuỷ thủ hay kỹ sư; ông làm giàu nhờ xe tải (trucks) -> trucks.'],
    ['He decided to load containers without their {{gap}} in order to save space.', 'wheels', '', 'why not leave the wheels behind and just lift the body off', 'Bánh xe chiếm chỗ nên ông bỏ bánh lại, chỉ nhấc thùng lên tàu -> wheels.'],
    ['Early problem: boxes from different companies had different lengths and {{gap}}.', 'corners', '', 'They had different lengths, and above all different corners', 'Các hãng làm thùng khác chiều dài và nhất là khác góc (corners) nên cần cẩu không dùng chung được -> corners.'],
    ['In some ports, workers accepted the change after being offered a {{gap}}.', 'pension', '', 'some ports eventually agreed to pay workers a pension in return for accepting the new system', 'Một số cảng trả lương hưu (pension) để công nhân chấp nhận hệ thống mới -> pension.'],
    ['After delivering supplies to Vietnam, ships returned to America carrying {{gap}}.', 'electronics', '', 'stop in Japan on the way back and fill up with electronics', 'Tàu ghé Nhật trên đường về để chất đầy hàng điện tử (electronics) -> electronics.'],
    ['Old city harbours were unsuitable because they lacked flat land for {{gap}}.', 'storage', '', 'Container ports need a huge amount of flat land for storage', 'Cảng container cần rất nhiều đất bằng để chứa hàng (storage) -> storage.'],
    ['Many former waterfronts were later used for {{gap}}.', 'housing', '', 'stood empty for years before they were turned into housing', 'Nhiều bến cảng cũ bỏ trống nhiều năm rồi thành khu nhà ở (housing) -> housing.'],
    ['Disadvantages: ships use heavy {{gap}}, and few containers are inspected.', 'fuel', '', 'The ships burn very heavy fuel', 'Mặt trái: tàu đốt loại nhiên liệu rất nặng (heavy fuel) và ít thùng được kiểm tra -> fuel.']
  ])
]);

module.exports = { id: ID, title: 'Academic Listening Test 3 — Hall Booking · Farm Open Day · Library Noise · Shipping Containers', fmt: 3, module: 'academic', approxAudioSec: 1680, reviewTimeSec: 120, totalQuestions: 40, sections: [s1, s2, s3, s4] };
