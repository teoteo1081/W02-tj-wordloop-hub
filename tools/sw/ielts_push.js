/* Đẩy các đề IELTS CHƯA CÓ (4 kỹ năng) lên bảng Supabase ielts_sets, hoặc chỉ đối chiếu.
   node tools/sw/ielts_push.js check                 -> đọc bằng khoá công khai, so từng đề với file trong repo + thử ghi (phải bị từ chối)
   IELTS_TOKEN=... node tools/sw/ielts_push.js push  -> ghi qua hàm TẠM public._ielts_import(token, rows) (tạo bằng SQL, xong phải drop) */
const fs = require('fs'), assert = require('assert'), c = fs.readFileSync('js/config.js', 'utf8');
const U = c.match(/SUPABASE_URL:\s*"([^"]+)"/)[1], K = c.match(/SUPABASE_ANON_KEY:\s*"([^"]+)"/)[1], H = { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' };
const sw = JSON.parse(fs.readFileSync('learn/sw/ielts.json', 'utf8')), lr = JSON.parse(fs.readFileSync('learn/ielts/data/ielts-lr.json', 'utf8'));
const NEW = { speaking: ['https://ielts9.io/blog/ielts-speaking-cue-cards-september-december-2026', 'https://resources.cathoven.com/ielts-speaking/topics-2026', 'https://www.ieltsworldly.com/september-to-december-speaking-cue-cards-topics-questions/'],
  writing: ['https://ieltswritingpractice.app/recent-ielts-writing-questions/', 'https://www.ieltsworldly.com/recent-ielts-questions-topics/', 'https://allthingsielts.com/recent-exam-questions.php'],
  reading: ['https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-reading'], listening: ['https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-listening'] };
// Đề Đọc/Nghe 5-6: chủ đề lấy từ bảng ielts_topics
const TOPIC = {"reading":["https://simplyielts.com/recent-ielts-exam-questions-september-2026/","https://simplyielts.com/recent-ielts-academic-reading-passages-may-2026-topics-and-question-types/","https://simplyielts.com/recent-ielts-academic-reading-passages-q1-2026-quarterly-topic-review/","https://allthingsielts.com/recent-exam-questions.php"],"listening":["https://simplyielts.com/recent-ielts-exam-questions-september-2026/","https://allthingsielts.com/recent-exam-questions.php"]};
const srcOf = (skill, n) => n < first[skill] ? [] : NEW[skill].concat(n >= 5 && TOPIC[skill] ? TOPIC[skill] : []);
const first = { speaking: 51, writing: 14, reading: 3, listening: 3 }, rows = [];
for (const [skill, arr] of Object.entries({ speaking: sw.speaking, writing: sw.writing, reading: lr.reading, listening: lr.listening }))
  for (const s of arr) rows.push({ id: s.id, skill, title: s.title, data: s, sources: srcOf(skill, +s.id.match(/(\d+)$/)[1]) });
(async () => {
  // chỉ gửi đề chưa có trên Supabase, không ghi lại dòng cũ
  const have = new Set((await (await fetch(U + "/rest/v1/ielts_sets?select=id", { headers: H })).json()).map(x => x.id)), send = rows.filter(r => !have.has(r.id));
  if (process.argv[2] === 'push') for (let i = 0; i < send.length; i += 20) {
    const r = await fetch(U + '/rest/v1/rpc/_ielts_import', { method: 'POST', headers: H, body: JSON.stringify({ tok: process.env.IELTS_TOKEN, rows: send.slice(i, i + 20) }) });
    if (!r.ok) throw new Error(r.status + ' ' + await r.text());
  }
  const got = await (await fetch(U + '/rest/v1/ielts_sets?select=id,skill,title,data,sources&order=id', { headers: H })).json(), M = new Map(got.map(x => [x.id, x]));
  let bad = 0; for (const r of rows) try { assert.deepStrictEqual(M.get(r.id), r); } catch (e) { bad++; console.log('LỆCH', r.id); }
  const n = {}; got.forEach(x => n[x.skill] = (n[x.skill] || 0) + 1);
  const w = await fetch(U + '/rest/v1/ielts_sets', { method: 'POST', headers: H, body: JSON.stringify({ id: 'zz-test', skill: 'reading', title: 'x', data: {} }) });
  console.log('repo', rows.length, 'supabase', got.length, n, 'lệch', bad, '| ghi bằng khoá công khai:', w.status, w.ok ? 'GHI ĐƯỢC (SAI!)' : 'bị từ chối (đúng)');
})();
