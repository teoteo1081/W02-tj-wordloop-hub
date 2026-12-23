/** IELTS Academic Reading Test 4 — bài đọc và câu hỏi tự soạn; sự kiện lịch sử/khoa học là kiến thức phổ thông. */
const { maker, passage } = require('./_dsl.js');
const ID = 'ie-ac-rd-04', m = maker(ID);

const p1 = passage(ID, 1, {
  title: 'The Frozen Cargo',
  subtitle: 'How New England sold its winters to the tropics',
  topic: 'Economic History', targetBand: '5.5–6.5', style: 'narrative'
}, [
  `In February 1806 a ship called the Favorite left Boston for the Caribbean island of Martinique with a cargo so odd that a local newspaper felt obliged to assure its readers that the story was not a joke. In its hold were more than a hundred tons of ice, cut from a pond in Massachusetts. The owner, Frederic Tudor, was twenty-two years old and had been unable to find a captain willing to carry the ice, since they all feared that it would melt and flood the ship, so he had bought a vessel of his own. Much of the ice did in fact survive the three-week voyage. What Tudor had failed to consider was what would happen next. Martinique had no building in which ice could be stored, and its inhabitants had no idea what to do with it. The cargo melted away within weeks, and so did several thousand dollars of his money.`,
  `Tudor spent much of the following decade in debt, and was more than once sent to prison because of it, but he used the time to study the two problems on which his business depended. The first was insulation. He experimented with straw, wood shavings and even blankets before settling on sawdust, which the timber mills of Maine were glad to give away. Packed tightly around the blocks, it kept out warm air remarkably well. The second problem was storage on arrival. Tudor designed ice houses with double walls and good drainage, having observed that ice melts far more quickly when it is standing in its own water. With these improvements, losses in his Havana ice house fell dramatically.`,
  `Cutting the ice remained slow and dangerous until 1825, when one of his suppliers, Nathaniel Wyeth, invented a horse-drawn cutter with two parallel blades. The process that developed from it was almost industrial. Once the ice on a pond was thick enough to bear the weight of men and animals, any snow was scraped from the surface, because snow slowed down freezing and the ice still had to thicken further. The cutter was then drawn across the ice in one direction and afterwards at right angles, marking out a grid like a giant chessboard. Workers with long saws and iron bars separated the blocks, which were floated along a channel of open water to the shore. There they were lifted by a steam-powered chain into a storehouse and packed in sawdust until spring. Because the blocks were now identical in size, they could be stacked with hardly any gaps between them, and this alone greatly reduced melting at sea.`,
  `Supply was useless without demand, and here Tudor showed a talent that a modern marketing department might envy. He offered bartenders free ice for a year, calculating that customers who had grown used to cold drinks would refuse to go back to warm ones. He taught café owners to make ice cream and encouraged hospitals to use ice in the treatment of fever. In 1833 he sent a ship to Calcutta, a journey of four months that crossed the equator twice. About a hundred of the original hundred and eighty tons arrived intact, and the city’s British residents were so delighted that they paid for the construction of an ice house by public subscription.`,
  `By the middle of the century ice was among the leading exports of the United States by weight, and it had changed habits at home as well. Wooden iceboxes stood in ordinary kitchens, and railway wagons cooled with ice carried fresh meat and fruit between distant cities. In London, a shop in the Strand displayed a large block from Wenham Lake in Massachusetts in its window, so clear that passers-by could read a newspaper through it. The name became such a guarantee of quality that a Norwegian exporter later renamed one of his own lakes after it.`,
  `The trade that Tudor had created did not long outlive the century. Machines capable of making ice had existed since the 1850s, but they were expensive and had a tendency to explode, and for decades natural ice remained cheaper. What finally turned customers against it was not price but dirt. As towns grew, the rivers and ponds that supplied the ice became polluted, and outbreaks of illness were traced to it. A series of unusually warm winters added to the uncertainty of supply. By the time of the First World War factories were producing most of the ice consumed in America, and the electric refrigerator was soon to make even that unnecessary. The great wooden storehouses, still full of dry sawdust, had an unfortunate habit of catching fire, and hardly any survive today.`
], [
  ['hold', 'the part of a ship where goods are carried'],
  ['subscription', 'here, money given by many people to pay for a shared project']
], [
  m.tfng('Do the following statements agree with the information given in Reading Passage 1? Write TRUE, FALSE or NOT GIVEN.', 'Chọn TRUE nếu khớp thông tin trong bài, FALSE nếu trái với bài, NOT GIVEN nếu bài không nói tới.', [
    ['Tudor bought a ship because other captains considered his cargo a risk.', 'TRUE', 'A', 'since they all feared that it would melt and flood the ship, so he had bought a vessel of his own', 'Đoạn A: các thuyền trưởng sợ băng tan làm ngập tàu nên Tudor phải tự mua tàu -> TRUE.'],
    ['Nearly all the ice on the Favorite melted before it reached Martinique.', 'FALSE', 'A', 'Much of the ice did in fact survive the three-week voyage', 'Đoạn A: phần lớn băng vẫn còn sau chuyến đi ba tuần (did in fact survive), nó chỉ tan sau khi tới nơi -> FALSE.'],
    ['Tudor had to pay a high price for the sawdust he used.', 'FALSE', 'B', 'before settling on sawdust, which the timber mills of Maine were glad to give away', 'Đoạn B: các xưởng gỗ sẵn lòng cho không mùn cưa (glad to give away) -> FALSE.'],
    ['Tudor’s ice house in Havana was larger than those he built elsewhere.', 'NOT GIVEN', 'B', 'losses in his Havana ice house fell dramatically', 'Đoạn B chỉ nói lượng hao hụt ở kho Havana giảm mạnh, không so kích thước với các kho khác -> NOT GIVEN.']
  ]),
  m.gap('flowchart_completion', 'ONE_WORD_ONLY', 'Complete the flow chart below. Choose', 'Harvesting ice after 1825', 'Hoàn thành lưu đồ quy trình khai thác băng bằng từ trong bài đọc.', [
    ['Step 1: Workers remove {{gap}} from the frozen pond, since it delays freezing.', 'snow', 'C', 'any snow was scraped from the surface, because snow slowed down freezing', 'Đoạn C: tuyết bị cạo khỏi mặt băng vì nó làm nước đóng băng chậm lại -> snow.'],
    ['Step 2: A horse-drawn cutter is used in two directions to mark a {{gap}} on the ice.', 'grid', 'C', 'marking out a grid like a giant chessboard', 'Đoạn C: máy cắt kéo theo hai hướng vuông góc tạo thành lưới ô vuông (grid) như bàn cờ -> grid.'],
    ['Step 3: Blocks are separated and floated to the shore along a {{gap}}.', 'channel', 'C', 'which were floated along a channel of open water to the shore', 'Đoạn C: các khối băng được thả trôi theo một luồng nước (channel) vào bờ -> channel.'],
    ['Step 4: A {{gap}} driven by steam raises the blocks into a storehouse.', 'chain', 'C', 'they were lifted by a steam-powered chain into a storehouse', 'Đoạn C: khối băng được nâng lên kho bằng dây xích chạy hơi nước (steam-powered chain) -> chain.']
  ]),
  m.gap('sentence_completion', 'ONE_WORD_ONLY', 'Complete the sentences below. Choose', '', 'Hoàn thành câu bằng từ trong bài đọc.', [
    ['Tudor gave free ice to {{gap}} because he expected their customers to become used to cold drinks.', 'bartenders', 'D', 'He offered bartenders free ice for a year', 'Đoạn D: Tudor tặng băng miễn phí một năm cho người pha rượu (bartenders) -> bartenders.'],
    ['Tudor suggested that ice could help patients suffering from {{gap}}.', 'fever', 'D', 'encouraged hospitals to use ice in the treatment of fever', 'Đoạn D: ông khuyến khích bệnh viện dùng băng chữa sốt (treatment of fever) -> fever.'],
    ['The transparency of Wenham Lake ice was shown by the fact that a {{gap}} could be read through it.', 'newspaper', 'E', 'so clear that passers-by could read a newspaper through it', 'Đoạn E: khối băng trong tới mức đọc được báo xuyên qua nó -> newspaper.'],
    ['Natural ice lost its popularity mainly because its sources had become {{gap}}.', 'polluted', 'F', 'the rivers and ponds that supplied the ice became polluted', 'Đoạn F: khách bỏ băng tự nhiên không vì giá mà vì bẩn; sông hồ cấp băng bị ô nhiễm (polluted) -> polluted.'],
    ['Few of the old storehouses remain because many were destroyed by {{gap}}.', 'fire', 'F', 'had an unfortunate habit of catching fire, and hardly any survive today', 'Đoạn F: các nhà kho gỗ đầy mùn cưa khô hay bị cháy nên gần như không còn cái nào -> fire.']
  ])
]);

const p2 = passage(ID, 2, {
  title: 'Insurance in a Packet',
  subtitle: 'What seed banks can preserve, and what they cannot',
  topic: 'Biology & Food Security', targetBand: '6.0–7.0', style: 'analytical'
}, [
  `During the siege of Leningrad in the Second World War, when hundreds of thousands of the city’s people died of hunger, a group of botanists shut themselves in an institute filled with rice, wheat, maize and beans. They were guarding one of the largest collections of crop seeds in the world, assembled over two decades by the geneticist Nikolai Vavilov and his colleagues. Several of the staff starved to death at their posts rather than eat it. The episode is often told as a tale of extraordinary devotion, which it is, but it also raises a question: what could possibly be so valuable about a packet of seeds that a person would die to protect it?`,
  `The answer lies in the way we now farm. A field of modern wheat may contain millions of plants that are genetically almost identical, all bred to ripen on the same day and to give the same generous yield. Uniformity is efficient, but it is also dangerous, since a disease that can kill one plant can kill them all. The older varieties that farmers once grew, and the wild relatives from which crops descend, are far less productive, yet somewhere among them there may be a gene that offers resistance to a new fungus or tolerance of salty soil. As those varieties have vanished from the fields, the packets in the world’s seed banks have in many cases become the only place where such genes still exist.`,
  `In principle, looking after them is simple. Seeds are cleaned, dried until they contain very little moisture, sealed in airtight containers and kept at around minus eighteen degrees Celsius. Treated in this way, those of many cereals should remain alive for many decades and possibly for centuries. In practice the work never ends. A sample has to be removed at regular intervals and tested to see how many seeds will still sprout. When the proportion falls too low, the remaining seeds must be planted, grown to maturity and harvested to provide a fresh supply, and care must be taken that they are not fertilised by pollen from a neighbouring plot. For a collection of a hundred thousand varieties this is an immense task, and it is generally the first to suffer when money is short.`,
  `Even well-run collections can be lost to war, flood or a faulty freezer, and for that reason duplicates are kept elsewhere. The most famous store of duplicates is the vault opened in 2008 on the Norwegian island of Spitsbergen, deep inside a frozen mountain about 1,300 kilometres from the North Pole. It works like a set of boxes in a bank: the institutions that send seeds remain their owners, and nobody else may open the containers. The value of this arrangement was demonstrated sooner than anyone had expected. In 2015 researchers who had been forced by the conflict in Syria to abandon their gene bank near Aleppo asked for some of their boxes back, used the contents to re-establish the collection in Lebanon and Morocco, and afterwards returned new seeds to the mountain.`,
  `There are, however, plants for which no freezer is of any use. The seeds of cocoa, mango, avocado and many rainforest trees die if they are dried, and those of the oak are hardly easier to handle. Others, such as the banana varieties we eat, produce no seeds at all. These species have traditionally been conserved as living plants in orchards and field collections, which occupy a great deal of land and are exposed to storms and pests. A more recent method is to remove a tiny piece of growing tissue and plunge it into liquid nitrogen at minus 196 degrees. The technique is effective, but it has to be adapted separately to almost every species, and it demands skilled staff and equipment that many tropical countries, where most of these plants grow, find hard to afford.`,
  `Some critics have a more basic objection. A seed in a freezer, they say, is a photograph of evolution rather than evolution itself. While it sleeps, the climate, the insects and the diseases outside continue to change, and a variety woken after fifty years may find itself a stranger in its own valley. They would prefer to see more support for farmers who still plant traditional varieties, whose crops adapt a little with every harvest. Most seed bank managers do not disagree. They point out that the two approaches answer different needs, one keeping diversity in motion and the other making sure that nothing is lost when a farmer retires or a valley is flooded, and that it is only the shortage of funds that makes them look like rivals.`
], [
  ['siege', 'a military operation in which a city is surrounded and its supplies cut off'],
  ['tissue', 'a group of similar cells that form part of a plant or animal']
], [
  m.match('headings', 'Reading Passage 2 has six paragraphs, A–F. Choose the correct heading for each paragraph from the list of headings below.', 'Chọn tiêu đề phù hợp nhất cho từng đoạn A–F. Có tiêu đề thừa.', [
    'Species that need a different solution',
    'The rising price of modern seeds',
    'Protection against the loss of a whole collection',
    'A sacrifice that prompts a question',
    'Should diversity be stored or grown?',
    'The hidden weakness of uniform crops',
    'An easy method with endless demands',
    'Why farmers reject older varieties'
  ], [
    ['Paragraph A', 'iv', 'A', 'Several of the staff starved to death at their posts rather than eat it', 'Đoạn A kể các nhà khoa học chết đói để giữ hạt giống rồi đặt câu hỏi vì sao hạt giống quý đến vậy -> iv.'],
    ['Paragraph B', 'vi', 'B', 'Uniformity is efficient, but it is also dangerous, since a disease that can kill one plant can kill them all', 'Đoạn B nói cây trồng đồng nhất có điểm yếu: một bệnh có thể giết tất cả -> vi.'],
    ['Paragraph C', 'vii', 'C', 'In principle, looking after them is simple', 'Đoạn C: nguyên tắc bảo quản đơn giản nhưng thực tế công việc không bao giờ hết (the work never ends) -> vii.'],
    ['Paragraph D', 'iii', 'D', 'Even well-run collections can be lost to war, flood or a faulty freezer, and for that reason duplicates are kept elsewhere', 'Đoạn D nói về bản sao dự phòng để không mất cả bộ sưu tập, ví dụ hầm hạt giống ở Na Uy -> iii.'],
    ['Paragraph E', 'i', 'E', 'There are, however, plants for which no freezer is of any use', 'Đoạn E nói về các loài không đông lạnh hạt được nên cần cách bảo tồn khác -> i.'],
    ['Paragraph F', 'v', 'F', 'one keeping diversity in motion and the other making sure that nothing is lost', 'Đoạn F bàn hai cách: trồng tiếp ngoài đồng hay cất trong kho lạnh -> v.']
  ], { reuseAllowed: false }),
  m.multi('Choose TWO letters, A–E. Which TWO of the following are mentioned as problems with the routine work of a seed bank?', 'Chọn HAI chữ cái A–E: hai khó khăn trong công việc thường ngày của ngân hàng hạt giống.', [
    'Seeds have to be checked repeatedly to see if they are alive.',
    'Containers often fail to keep out moisture.',
    'Cereals survive for a shorter time than other plants.',
    'New plants must be protected from unwanted pollen.',
    'Staff are rarely trained in modern farming.'
  ], [
    ['Problem with routine seed bank work (first answer)', 'A', 'C', 'A sample has to be removed at regular intervals and tested to see how many seeds will still sprout', 'Đoạn C: phải lấy mẫu định kỳ để kiểm tra hạt còn nảy mầm không -> A.'],
    ['Problem with routine seed bank work (second answer)', 'D', 'C', 'care must be taken that they are not fertilised by pollen from a neighbouring plot', 'Đoạn C: phải giữ cây khỏi bị thụ phấn bởi phấn hoa từ ruộng bên cạnh -> D.']
  ]),
  m.multi('Choose TWO letters, A–E. Which TWO statements are made about the vault on Spitsbergen?', 'Chọn HAI chữ cái A–E: hai điều bài đọc nói về hầm hạt giống ở Spitsbergen.', [
    'It was built in response to the war in Syria.',
    'It charges institutions for the space they use.',
    'Its contents still belong to the institutions that sent them.',
    'It carries out its own research on frozen seeds.',
    'It has already helped to replace a collection.'
  ], [
    ['Statement about the vault on Spitsbergen (first answer)', 'C', 'D', 'the institutions that send seeds remain their owners, and nobody else may open the containers', 'Đoạn D: nơi gửi hạt vẫn là chủ sở hữu (remain their owners) -> C.'],
    ['Statement about the vault on Spitsbergen (second answer)', 'E', 'D', 'used the contents to re-establish the collection in Lebanon and Morocco', 'Đoạn D: hạt lấy từ hầm đã dùng để dựng lại bộ sưu tập ở Lebanon và Morocco -> E.']
  ]),
  m.gap('summary_text', 'TWO_WORDS_ONLY', 'Complete the summary below. Choose', 'Plants that cannot be frozen as seeds', 'Hoàn thành đoạn tóm tắt bằng từ trong bài đọc.', [
    ['Some seeds cannot survive being dried, while the {{gap}} we eat have no seeds at all.', ['banana varieties', 'bananas'], 'E', 'Others, such as the banana varieties we eat, produce no seeds at all', 'Đoạn E: các giống chuối ta ăn không có hạt (produce no seeds at all) -> banana varieties.'],
    ['They have usually been kept as living plants, which need plenty of {{gap}} and may be damaged by pests or bad weather.', 'land', 'E', 'which occupy a great deal of land and are exposed to storms and pests', 'Đoạn E: trồng cây sống chiếm rất nhiều đất (a great deal of land) và dễ gặp bão, sâu bệnh -> land.'],
    ['It is now possible to preserve small pieces of the plant in {{gap}}, although this is costly.', 'liquid nitrogen', 'E', 'remove a tiny piece of growing tissue and plunge it into liquid nitrogen', 'Đoạn E: lấy mẩu mô nhỏ nhúng vào nitơ lỏng (liquid nitrogen) để bảo quản -> liquid nitrogen.']
  ])
]);

const p3 = passage(ID, 3, {
  title: 'When the Measure Becomes the Goal',
  subtitle: 'The unexpected cost of trying to count everything that matters',
  topic: 'Economics & Public Policy', targetBand: '7.0–8.0', style: 'argumentative'
}, [
  `There is a story, told in almost every introductory economics course, about a colonial governor of Delhi who wished to rid the city of cobras. He offered a reward for each dead snake, and for a while the scheme appeared to be a triumph. Then it was discovered that enterprising citizens were breeding cobras in order to kill them and collect the money. When the reward was withdrawn, the breeders released their worthless stock, and the city ended up with more snakes than before. Historians have found little evidence that any of this actually happened. That the tale should be repeated so eagerly in spite of this is itself revealing. We recognise it because we have all worked somewhere like it.`,
  `The principle at stake is usually named after the British economist Charles Goodhart, and its popular version runs as follows: when a measure becomes a target, it ceases to be a good measure. A measure is useful because it stands in for something we care about but cannot observe directly. Examination results stand in for learning, and waiting times for the quality of a hospital. As long as nobody is paying much attention to the number, it rises and falls with the thing it represents. Attach a reward or a punishment to it, however, and people will naturally look for the least costly way of moving the number, which is seldom the same as improving the reality behind it.`,
  `Examples are not hard to find. When English hospitals were told that patients must be dealt with within four hours of entering the emergency department, average waits fell sharply, and there is good reason to think that many patients were better off. But there were also reports of ambulances queuing outside with patients still on board, since the clock did not start until they came through the door, and records showed a suspicious rush of decisions in the final minutes before the limit expired. None of the staff involved were wicked. They were conscientious people who had been given two jobs, caring for the sick and satisfying the target, and who discovered that the second was inspected far more often than the first.`,
  `It would be easy to conclude from such cases that measurement itself is the enemy, and there is a fashionable kind of essay that does precisely that. I cannot agree. Before outcomes were published, some surgeons lost many more patients than their colleagues and nobody outside the operating theatre knew. Schools that failed their poorest pupils were able to do so quietly for generations. Those who say that professionals should simply be trusted tend to be professionals. Numbers, for all their faults, allow outsiders to ask awkward questions, and a society that gave them up would not become wiser; it would merely become easier to deceive.`,
  `The sensible course is to change not whether we measure but how we use the results. A single figure is easily manipulated, whereas several that pull in different directions are not: a hospital judged on speed, on survival and on the opinions of its patients cannot easily improve one by sacrificing the others without being noticed. It also helps if some of the checks are unpredictable. A teacher who does not know which topics will be examined has little choice but to teach them all. Above all, figures should be treated as the beginning of a conversation. A sudden change in a number tells us where to look; it does not tell us what we shall find when we get there.`,
  `This last point is the one most often forgotten, because it is the most expensive. To find out why a figure has moved, somebody with experience has to go and look, to talk to those who do the work and to exercise judgement. Judgement is slow, it cannot be displayed on a screen, and it may be wrong. Managers are therefore tempted to let the number speak for itself, and to describe this as objectivity. Yet the decision to count one thing and not another was a judgement in the first place. All that has happened is that it was made earlier, by someone else, and is no longer open to discussion.`,
  `The lesson of the cobras, then, is not that the governor should have closed his eyes to the snakes. It is that he should have left his office from time to time. Had he taken an occasional walk through the back streets, he would have noticed some unusually well-stocked cages, and no table of figures, however carefully prepared, would have told him as much.`
], [
  ['manipulate', 'to control something cleverly, often dishonestly'],
  ['conscientious', 'careful to do one’s work well and thoroughly']
], [
  m.mcq('Choose the correct letter, A, B, C or D.', 'Chọn chữ cái đúng A, B, C hoặc D.', [
    ['What does the writer find significant about the story of the cobras?', ['It was invented by an economist.', 'It is popular although it may not be true.', 'It shows how colonial governments worked.', 'It is misunderstood by most students.'], 'B', 'A', 'That the tale should be repeated so eagerly in spite of this is itself revealing', 'Đoạn A: ít bằng chứng chuyện có thật, vậy mà ai cũng thích kể lại, chính điều đó đáng chú ý -> B.'],
    ['According to Paragraph B, a measure stops being reliable when', ['people have a reason to influence it.', 'it is used for too many purposes.', 'the public loses interest in it.', 'it represents something that cannot be observed.'], 'A', 'B', 'Attach a reward or a punishment to it, however, and people will naturally look for the least costly way of moving the number', 'Đoạn B: khi gắn thưởng phạt vào con số, người ta tìm cách rẻ nhất để đẩy con số, nên nó hết đáng tin -> A.'],
    ['What is the writer’s attitude to the hospital staff in Paragraph C?', ['They should have refused to accept the target.', 'They were mainly interested in their own careers.', 'They were too busy to keep accurate records.', 'They were reacting understandably to pressure.'], 'D', 'C', 'They were conscientious people who had been given two jobs', 'Đoạn C: nhân viên không xấu, họ tận tâm nhưng bị giao hai việc và việc chạy chỉ tiêu bị kiểm tra nhiều hơn -> D.'],
    ['The writer mentions surgeons and schools in Paragraph D in order to', ['suggest that some professions are harder to measure.', 'criticise the way in which results are published.', 'show what can happen when results are not known.', 'compare the health service with education.'], 'C', 'D', 'some surgeons lost many more patients than their colleagues and nobody outside the operating theatre knew', 'Đoạn D nêu ví dụ yếu kém bị che giấu khi kết quả không được công bố -> C.']
  ]),
  m.ynng('Do the following statements agree with the claims of the writer in Reading Passage 3? Write YES, NO or NOT GIVEN.', 'Chọn YES nếu đúng ý tác giả, NO nếu trái ý tác giả, NOT GIVEN nếu không thể biết tác giả nghĩ gì.', [
    ['The four-hour target probably brought benefits to many patients.', 'YES', 'C', 'there is good reason to think that many patients were better off', 'Đoạn C: có lý do chính đáng để tin nhiều bệnh nhân được lợi (better off) -> YES.'],
    ['Professionals should simply be trusted, without their results being published.', 'NO', 'D', 'Those who say that professionals should simply be trusted tend to be professionals', 'Đoạn D: tác giả mỉa mai rằng người nói nên tin giới chuyên môn thường chính là giới chuyên môn, và ủng hộ người ngoài đặt câu hỏi -> NO.'],
    ['Hospitals are generally better than schools at using several measures at once.', 'NOT GIVEN', 'E', 'a hospital judged on speed, on survival and on the opinions of its patients', 'Đoạn E lấy bệnh viện và giáo viên làm ví dụ, không hề so bên nào dùng nhiều thước đo tốt hơn -> NOT GIVEN.'],
    ['It is useful if people cannot predict exactly what will be checked.', 'YES', 'E', 'It also helps if some of the checks are unpredictable', 'Đoạn E: sẽ có ích nếu một phần việc kiểm tra không đoán trước được (unpredictable) -> YES.'],
    ['Relying on numbers alone removes personal judgement from decisions.', 'NO', 'F', 'Yet the decision to count one thing and not another was a judgement in the first place', 'Đoạn F: chọn đếm cái gì đã là một phán đoán, nên phán đoán không mất đi mà chỉ diễn ra sớm hơn -> NO.']
  ]),
  m.match('endings', 'Complete each sentence with the correct ending, A–H, below.', 'Ghép nửa đầu câu với phần kết đúng (A–H). Có phần kết thừa.', [
    'is less likely to be manipulated than a single figure.',
    'requires time and may lead to mistakes.',
    'should be hidden from the people being judged.',
    'would make it harder to discover the truth.',
    'shows where further investigation is needed.',
    'proves that a policy has been successful.',
    'might have revealed what was really happening.',
    'has always been unpopular with managers.'
  ], [
    ['A society that abandoned measurement {{gap}}', 'D', 'D', 'it would merely become easier to deceive', 'Đoạn D: xã hội bỏ đo lường chỉ trở nên dễ bị lừa hơn, tức khó thấy sự thật hơn -> D.'],
    ['A combination of different measures {{gap}}', 'A', 'E', 'A single figure is easily manipulated, whereas several that pull in different directions are not', 'Đoạn E: một con số dễ bị thao túng, nhiều con số kéo theo hướng khác nhau thì không -> A.'],
    ['An unexpected change in a figure {{gap}}', 'E', 'E', 'A sudden change in a number tells us where to look', 'Đoạn E: con số đổi đột ngột cho ta biết cần nhìn vào đâu (where to look) -> E.'],
    ['The use of human judgement {{gap}}', 'B', 'F', 'Judgement is slow, it cannot be displayed on a screen, and it may be wrong', 'Đoạn F: phán đoán thì chậm và có thể sai (slow… may be wrong) -> B.'],
    ['Direct observation by the governor {{gap}}', 'G', 'G', 'he would have noticed some unusually well-stocked cages', 'Đoạn G: nếu chịu đi bộ quanh phố, thống đốc đã thấy những chuồng rắn đầy bất thường -> G.']
  ])
]);

module.exports = { id: ID, title: 'Academic Reading Test 4 — The Ice Trade · Seed Banks · When Measures Become Goals', fmt: 3, module: 'academic', timeLimitSec: 3600, totalQuestions: 40, passages: [p1, p2, p3] };
