"""IELTS Writing đề 14-23: Task 1 thuộc các dạng còn thiếu (bản đồ, bảng, tròn, quy trình sản xuất...) + Task 2.
Chủ đề/dạng bài tham khảo danh sách đề được thí sinh kể lại năm 2026 (xem NGUON_THAM_KHAO_SW_IELTS.md); câu chữ, số liệu và hình đều TỰ SOẠN.
Chạy: py tools/sw/ielts_build_writing2.py <thư mục ra>   -> w14.png … w23.png + wdata2.json"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ielts_charts import *

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); T = []
S1 = ' Summarise the information by selecting and reporting the main features, and make comparisons where relevant.'
INK = (30, 30, 30)


def add(n, title, img, t1, t2):
    img.save(os.path.join(OUT, 'w%02d.png' % n)); T.append({'n': n, 'title': title, 't1': t1 + S1, 't2': t2})


def table(title, head, rows, note=''):
    im, d = base(title, note); n = len(head); L, R, top, rh = 50, W - 50, 100, min(70, 430 // (len(rows) + 1)); fw = 250; cw = (R - L - fw) / (n - 1)
    X = [L, L + fw] + [L + fw + cw * i for i in range(1, n)]
    for r, row in enumerate([head] + rows):
        y = top + r * rh
        if r == 0: d.rectangle([L, y, R, y + rh], fill=(222, 234, 246))
        for c, v in enumerate(row):
            f = FB if r == 0 or c == 0 else F
            d.multiline_text(((X[c] + X[c + 1]) / 2 if c else L + 14, y + rh / 2), str(v), fill=INK, font=f, anchor='mm' if c else 'lm', align='center')
        d.line([L, y, R, y], fill=(120, 120, 120), width=1)
    b = top + rh * (len(rows) + 1); d.line([L, b, R, b], fill=(120, 120, 120))
    for x in X: d.line([x, top, x, b], fill=(120, 120, 120))
    return im


def pies(title, sets, names):
    im, d = base(title); n = len(sets); r = 135 if n < 3 else 105
    for k, (lab, vals) in enumerate(sets):
        assert sum(vals) == 100, (title, lab, sum(vals))
        cx, cy = W * (2 * k + 1) / (2 * n), 310; a = -90; d.text((cx, 130), lab, fill=INK, font=FB, anchor='mm')
        for i, v in enumerate(vals):
            d.pieslice([cx - r, cy - r, cx + r, cy + r], a, a + v * 3.6, fill=COL[i], outline='white', width=2); m = math.radians(a + v * 1.8)
            d.text((cx + (r + 26) * math.cos(m), cy + (r + 22) * math.sin(m)), '%d%%' % v, fill=INK, font=F, anchor='mm'); a += v * 3.6
    legend(d, names, y=H - 60); return im


def process(title, steps):
    """các bước xếp 2 hàng, hàng dưới đi ngược lại (chữ U)"""
    im, d = base(title); n = len(steps); top = (n + 1) // 2; bw, bh = 205, 130; gap = (W - 60 - top * bw) / (top - 1); P = []
    for i in range(n):
        c = i if i < top else (2 * top - 1 - i); P.append((30 + c * (bw + gap), 120 if i < top else 380))
    for i, ((name, note), (x, y)) in enumerate(zip(steps, P)):
        d.rounded_rectangle([x, y, x + bw, y + bh], 14, fill=(240, 246, 252), outline=COL[0], width=3)
        d.text((x + bw / 2, y + 28), '%d. %s' % (i + 1, name), fill=INK, font=FB, anchor='mm'); d.multiline_text((x + bw / 2, y + 82), note, fill=(70, 70, 70), font=F, anchor='mm', align='center')
        if i < n - 1:
            x2, y2 = P[i + 1]
            if y == y2:
                s = 1 if x2 > x else -1; a = (x + bw + 4 if s > 0 else x - 4, y + bh / 2); b = (x2 - 4 if s > 0 else x2 + bw + 4, y + bh / 2); hd = [(b[0], b[1]), (b[0] - 13 * s, b[1] - 9), (b[0] - 13 * s, b[1] + 9)]
            else:
                a = (x + bw / 2, y + bh + 4); b = (x2 + bw / 2, y2 - 4); hd = [b, (b[0] - 9, b[1] - 14), (b[0] + 9, b[1] - 14)]
            d.line([a, b], fill=(70, 70, 70), width=4); d.polygon(hd, fill=(70, 70, 70))
    return im


def maps(title, plans):
    """2 bản vẽ cạnh nhau; mỗi khối = (x0,y0,x1,y1,chữ,màu) theo hệ 0-100"""
    im, d = base(title)
    for k, (lab, items) in enumerate(plans):
        ox, oy, s, t = 25 + k * 465, 100, 4.45, 4.3; d.text((ox + 222, 78), lab, fill=INK, font=FB, anchor='mm'); d.rectangle([ox, oy, ox + 100 * s, oy + 100 * t], fill=(247, 250, 243), outline=INK, width=2)
        for x0, y0, x1, y1, txt, col in items:
            d.rectangle([ox + x0 * s, oy + y0 * t, ox + x1 * s, oy + y1 * t], fill=col, outline=(110, 110, 110)); d.multiline_text((ox + (x0 + x1) * s / 2, oy + (y0 + y1) * t / 2), txt, fill=INK, font=font(16), anchor='mm', align='center')
        d.text((ox + 100 * s - 14, oy + 16), 'N', fill=INK, font=FB, anchor='mm'); d.line([ox + 100 * s - 14, oy + 50, ox + 100 * s - 14, oy + 28], fill=INK, width=2)
        d.polygon([(ox + 100 * s - 14, oy + 25), (ox + 100 * s - 20, oy + 36), (ox + 100 * s - 8, oy + 36)], fill=INK)
    return im


ROAD, BLD, GRN, WAT, PARK, NEW = (205, 205, 205), (250, 214, 165), (190, 225, 175), (180, 215, 240), (225, 225, 235), (245, 190, 190)

add(14, 'Village of Alderby 1990 and today · Opinion essay (Environment)',
    maps('The village of Alderby, 1990 and today', [
        ('1990', [(0, 46, 100, 54, 'Main Road', ROAD), (5, 8, 45, 38, 'Farmland', GRN), (55, 8, 85, 38, 'Woodland', (150, 200, 140)), (5, 60, 25, 76, 'School', BLD), (32, 60, 52, 76, 'Shops', BLD), (60, 60, 90, 76, 'Houses', BLD), (0, 86, 100, 98, 'River', WAT)]),
        ('Today', [(0, 46, 100, 54, 'Main Road', ROAD), (5, 8, 28, 38, 'Housing\nestate', NEW), (31, 8, 48, 38, 'Sports\ncentre', NEW), (55, 8, 85, 38, 'Woodland', (150, 200, 140)), (5, 60, 25, 76, 'School', BLD), (32, 60, 52, 76, 'Super-\nmarket', NEW), (60, 60, 90, 76, 'Houses', BLD), (70, 79, 90, 85, 'Car park', PARK), (0, 86, 100, 98, 'River', WAT), (6, 82, 22, 100, 'Bridge', ROAD)])]),
    'The maps below show the village of Alderby in 1990 and today.',
    'Some people think that planting trees and creating green spaces in cities is more important than building new homes. To what extent do you agree or disagree?')
add(15, 'Museum ground floor before and after · Discussion (Culture)',
    maps('Ground floor of a town museum, 2015 and 2025', [
        ('2015', [(4, 5, 48, 40, 'Local history\ngallery', BLD), (52, 5, 86, 40, 'Storage', PARK), (4, 60, 30, 95, 'Office', PARK), (36, 72, 64, 95, 'Entrance and\nticket desk', ROAD), (70, 60, 96, 95, 'Shop', BLD)]),
        ('2025', [(4, 5, 48, 40, 'Local history\ngallery', BLD), (52, 5, 86, 40, 'Interactive\ngallery', NEW), (4, 60, 30, 95, 'Café', NEW), (36, 72, 64, 95, 'Entrance and\nticket desk', ROAD), (70, 60, 96, 76, 'Shop', BLD), (70, 79, 96, 95, 'Lift and\ntoilets', NEW)])]),
    'The plans below show the ground floor of a museum in 2015 and in 2025, after it was redeveloped.',
    'Some people believe that public money should be spent on museums and the arts. Others think that it should go to health care and education instead. Discuss both views and give your own opinion.')
add(16, 'Household water use in four countries · Problems/Solutions (Transport)',
    table('Household water use by purpose (litres per person per day)', ['', 'Australia', 'Germany', 'Japan', 'Kenya'], [['Washing and showering', 95, 44, 90, 14], ['Toilet flushing', 60, 33, 52, 5], ['Laundry', 45, 15, 38, 8], ['Cooking and drinking', 20, 9, 24, 12], ['Garden and other uses', 80, 19, 16, 3], ['Total', 300, 120, 220, 42]], 'Illustrative figures'),
    'The table below shows how much water was used in the home for different purposes in four countries in one year.',
    'In many cities the cost of using buses and trains is rising. What problems does this cause, and what could be done to solve them?')
add(17, 'Five underground railway systems · Discussion (Work)',
    table('Underground railway systems in five cities', ['City', 'Opened', 'Length\n(km)', 'Stations', 'Passengers per\nyear (millions)'], [['City A', 1902, 210, 296, 1450], ['City B', 1935, 415, 250, 2400], ['City C', 1974, 330, 290, 1900], ['City D', 1987, 82, 90, 640], ['City E', 2011, 48, 35, 120]], 'Illustrative figures'),
    'The table below gives information about the underground railway systems in five cities.',
    'Some people prefer to make friends at work, while others keep their working life and their social life separate. Discuss both views and give your own opinion.')
add(18, 'Electricity use by sector 2005 and 2020 · Advantages/Disadvantages (Media)',
    pies('Electricity use by sector in one country', [('2005', [34, 30, 24, 2, 10]), ('2020', [22, 33, 27, 11, 7])], ['Industry', 'Homes', 'Offices and shops', 'Transport', 'Farming']),
    'The pie charts below show the proportion of electricity used by five sectors in one country in 2005 and 2020.',
    'Many people now get their news from social media rather than from newspapers or television. Do the advantages of this outweigh the disadvantages?')
add(19, 'New car sales by fuel type · Positive or negative (Lifestyle)',
    pies('New cars sold in one country, by type', [('2010', [55, 36, 6, 3]), ('2017', [49, 34, 12, 5]), ('2024', [33, 9, 31, 27])], ['Petrol', 'Diesel', 'Hybrid', 'Electric']),
    'The pie charts below show the types of new car sold in one country in 2010, 2017 and 2024.',
    'More and more young adults are choosing to live alone. Why is this happening? Is it a positive or a negative development?')
add(20, 'How smoked fish is produced · Opinion essay (Environment)',
    process('Producing smoked fish', [('Delivery', 'fresh fish arrive\nfrom the harbour'), ('Cleaning', 'heads and bones\nare removed'), ('Salting', 'fish lie in salt\nwater for 12 hours'), ('Drying', 'fish hang on\nracks for 3 hours'), ('Smoking', 'smoke from burning\noak, 24 hours at 28°C'), ('Slicing', 'machine cuts\nthin slices'), ('Packing', 'slices are sealed\nin plastic'), ('Transport', 'cooled lorries\ngo to shops')]),
    'The diagram below shows how smoked fish is produced.',
    'Environmental problems are too big for individual countries to solve, so one international organisation should be responsible for them. To what extent do you agree or disagree?')
add(21, 'How ceramic pots are made · Opinion essay (Education)',
    process('Making ceramic pots', [('Digging', 'clay is dug out\nof the ground'), ('Crushing', 'clay is broken\nup and sieved'), ('Mixing', 'water is added to\nmake a soft paste'), ('Shaping', 'clay is formed on\na turning wheel'), ('Drying', 'pots are left\nfor 2 days'), ('First firing', 'heated in a kiln\nat 1,000°C'), ('Glazing', 'pots are painted\nand glazed'), ('Second firing', 'heated again\nat 1,200°C')]),
    'The diagram below shows the process by which ceramic pots are made.',
    'Some people think that art classes should be compulsory for all high school students. To what extent do you agree or disagree?')
add(22, 'Adults who do no exercise · Causes/Solutions (Society)',
    bar_chart('Adults who take no regular exercise, by age group', ['16-24', '25-34', '35-44', '45-54', '55-64', '65+'], [('Men', [14, 21, 29, 34, 36, 47]), ('Women', [23, 27, 31, 33, 38, 58])], 0, 70, 10, '% of age group'),
    'The bar chart below shows the percentage of men and women in one country who took no regular exercise in 2023, by age group.',
    'In many places, young people and older people spend less time together than they did in the past. What are the causes of this, and what can be done to change it?')
add(23, 'Rail passengers and punctuality · Discussion (Sport)',
    line_chart('Rail travel in one country, 2010-2022 (index, 2010 = 100)', list(range(2010, 2023, 2)), [('Passenger journeys', [100, 108, 119, 127, 131, 62, 104]), ('Punctuality of trains', [100, 99, 95, 91, 88, 107, 93])], 40, 140, 20, 'Index (2010 = 100)'),
    'The line graph below shows changes in the number of rail journeys and in the punctuality of trains in one country between 2010 and 2022 (2010 = 100).',
    'Some people say that dangerous sports should be banned. Others believe that people should be free to choose the sports they do. Discuss both views and give your own opinion.')
json.dump(T, open(os.path.join(OUT, 'wdata2.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(T))
