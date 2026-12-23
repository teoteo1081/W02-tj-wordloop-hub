/**
 * validate_strict.js — kiểm chặt hơn validate.js cho đề từ số 3 trở đi (đề 1-2 chỉ báo, không chặn).
 * Dẫn chứng phải là trích nguyên văn; đáp án điền từ phải có trong bài; tiêu đề/phần kết phải thừa;
 * câu Listening theo đúng thứ tự audio; đáp án không dồn vào một chữ cái; dẫn chứng không có dấu ' (làm gãy nút "Xem dẫn chứng").
 */
const d = require('../data/ielts-lr.json');
let bad = 0, old = 0;
const FOLLOW = ['tfng', 'ynng', 'mcq_single', 'matching_endings'];
for (const t of [...d.reading, ...d.listening]) {
  const isR = !!t.passages, strict = !/-0[12]$/.test(t.id), keys = {};
  const err = (q, m) => { if (strict) { bad++; console.error(` [FAIL] ${t.id} Q${q}: ${m}`); } else old++; };
  for (const p of t.passages || t.sections) {
    const src = isR ? p.paragraphs : p.turns.map(x => ({ id: x.turnId, text: x.text }));
    const full = src.map(x => x.text).join('\n').toLowerCase(), pos = e => { let o = 0; for (const x of src) { if (x.id === e.ref) return o + x.text.indexOf(e.quote); o += x.text.length + 1; } return -1; };
    let last = -1;
    for (const g of p.questionGroups) {
      let glast = -1;
      if (['matching_headings', 'matching_endings'].includes(g.type) && g.sharedOptions.length <= g.questions.length) err(g.qRange[0], 'không có phương án thừa');
      for (const q of g.questions) {
        const par = src.find(x => x.id === q.evidence.ref);
        if (!par || !par.text.includes(q.evidence.quote)) err(q.q, 'dẫn chứng không nguyên văn');
        if (q.evidence.quote.includes("'")) err(q.q, "dẫn chứng có dấu '");
        if (q.wordLimit && !full.includes(q.answer.toLowerCase()) && !/\d/.test(q.answer)) err(q.q, `đáp án "${q.answer}" không có trong bài`);
        if (q.wordLimit && !/\{\{gap\}\}/.test(q.stem)) err(q.q, 'thiếu {{gap}}');
        const at = pos(q.evidence);
        if (!isR && g.type !== 'mcq_multi') { if (at < last) err(q.q, 'sai thứ tự audio'); last = at; }
        if (isR && (FOLLOW.includes(g.type) || ['short_answer', 'sentence_completion'].includes(g.subType))) { if (at < glast) err(q.q, 'sai thứ tự bài đọc'); glast = at; }
        if (!isR && g.type === 'mcq_single' && q.options.length !== 3) err(q.q, 'Listening trắc nghiệm phải 3 phương án');
        if (g.type === 'mcq_single') keys[q.answer] = (keys[q.answer] || 0) + 1;
        if (g.type === 'matching_info' && q.answer !== q.evidence.ref) err(q.q, 'đáp án khác đoạn dẫn chứng');
      }
    }
  }
  const tot = Object.values(keys).reduce((a, b) => a + b, 0);
  if (tot >= 4 && Math.max(...Object.values(keys)) > tot * 0.6) err('-', 'đáp án dồn vào một chữ: ' + JSON.stringify(keys));
  console.log(` ${t.id}: trắc nghiệm ${JSON.stringify(keys)}`);
}
console.log(old ? `Đề 1-2 (cũ): ${old} điểm chưa đạt chuẩn chặt (chỉ báo)` : '');
if (bad) { console.error(`KHÔNG ĐẠT: ${bad} lỗi`); process.exit(1); }
console.log('ĐẠT: đề 3 trở đi không có lỗi');
