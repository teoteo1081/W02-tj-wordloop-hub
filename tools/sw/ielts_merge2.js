/* Ghép Speaking 51-70 + Writing 14-23 vào learn/sw/ielts.json (chỉ NỐI THÊM, chạy lại không nhân đôi) và tải ảnh Task 1 lên bucket toeic/sw/ie/.
   node tools/sw/ielts_merge2.js <thư mục ảnh + wdata2.json>   (chạy từ gốc repo, sau tools/sw/ielts_build_writing2.py) */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const dir = process.argv[2], F = 'learn/sw/ielts.json', d = JSON.parse(fs.readFileSync(F, 'utf8')), c = fs.readFileSync('js/config.js', 'utf8');
const U = c.match(/SUPABASE_URL:\s*"([^"]+)"/)[1], K = c.match(/SUPABASE_ANON_KEY:\s*"([^"]+)"/)[1];
const put = (arr, s) => { const i = arr.findIndex(x => x.id === s.id); if (i < 0) arr.push(s); else arr[i] = s; };
(async () => {
  require('./ielts_speaking2.js').forEach(([topic, p1, card, bullets, p3], i) => {
    const r = (q, scenario, question) => ({ q, type: 'respond', scenario, question });
    put(d.speaking, { id: 'ie-sp-' + (51 + i), title: topic + ' · ' + card, fmt: 3, topic, tasks: [...p1.map((x, k) => r(k + 1, 'IELTS Speaking Part 1 · Topic: ' + topic, x)), { q: 5, type: 'cue', topic, cue: 'Describe ' + card, bullets }, ...p3.map((x, k) => r(k + 6, 'IELTS Speaking Part 3 · Discussion: ' + card, x))] });
  });
  for (const w of JSON.parse(fs.readFileSync(path.join(dir, 'wdata2.json'), 'utf8'))) {
    const img = fs.readFileSync(path.join(dir, `w${w.n}.png`)), p = `sw/ie/w${w.n}-${crypto.createHash('sha1').update(img).digest('hex').slice(0, 6)}.png`, url = `${U}/storage/v1/object/public/toeic/${p}`;
    const up = await fetch(`${U}/storage/v1/object/toeic/${p}`, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'image/png', 'x-upsert': 'true' }, body: img });
    if (!up.ok) throw new Error(w.n + ' ' + up.status + ' ' + await up.text());
    const chk = await fetch(url), buf = Buffer.from(await chk.arrayBuffer()); if (!chk.ok || !buf.equals(img)) throw new Error('ảnh tải về không khớp ' + url);
    put(d.writing, { id: 'ie-wr-' + w.n, title: w.title, fmt: 3, tasks: [{ q: 1, type: 'task1', question: w.t1, image: url, credit: 'Biểu đồ minh hoạ do AI tạo', min: 150 }, { q: 2, type: 'task2', question: w.t2, min: 250 }] });
  }
  const more = ' Speaking 51-70 và Writing 14-23 (12/2026): chủ đề/dạng bài tham khảo danh sách thí sinh kể lại trên ielts9.io, cathoven.com, ieltsworldly.com, ieltswritingpractice.app, allthingsielts.com; câu hỏi, số liệu và hình đều tự soạn, không phải đề thật.';
  if (!d.note.includes('Speaking 51-70')) d.note += more;
  fs.writeFileSync(F, JSON.stringify(d)); console.log('speaking', d.speaking.length, 'writing', d.writing.length);
})();
