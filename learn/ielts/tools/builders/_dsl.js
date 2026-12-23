/**
 * _dsl.js — khung viết gọn cho đề IELTS L/R từ đề số 3 trở đi (đề 1-2 viết tay đầy đủ trường).
 * Sinh ra ĐÚNG cấu trúc nhóm câu/câu hỏi mà ielts-lr.js đang đọc; không thêm loại câu mới.
 * Hàng câu hỏi: [stem, answer | [answer, ...biến thể], ref, quote, explanationVi]
 */
const LIMIT = {
  ONE_WORD_ONLY: ['ONE WORD ONLY', 'DUY NHẤT MỘT TỪ'],
  ONE_WORD_OR_NUMBER: ['ONE WORD AND/OR A NUMBER', 'MỘT TỪ VÀ/HOẶC MỘT CON SỐ'],
  TWO_WORDS_ONLY: ['NO MORE THAN TWO WORDS', 'KHÔNG QUÁ HAI TỪ'],
  TWO_WORDS_OR_NUMBER: ['NO MORE THAN TWO WORDS AND/OR A NUMBER', 'KHÔNG QUÁ HAI TỪ VÀ/HOẶC MỘT CON SỐ']
};
const KEYS = 'ABCDEFGHIJ'.split('');
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
const opts = (arr, keys = KEYS) => arr.map((text, i) => ({ key: keys[i], text }));

function maker(testId) {
  let q = 0, g = 0;
  function group(type, head, rows, perQ) {
    const from = q + 1, to = q + rows.length;
    const grp = { groupId: `${testId}-g${++g}`, type, ...head, qRange: [from, to] };
    grp.instructionEn = `Questions ${from}–${to}: ${head.instructionEn}`;
    grp.questions = rows.map(r => {
      const o = perQ ? perQ(r) : {};
      const row = o.row || r;
      const [stem, ans, ref, quote, explanationVi] = row;
      const accept = Array.isArray(ans) ? ans : [ans];
      const item = { q: ++q, type, ...(head.wordLimit ? { wordLimit: head.wordLimit } : {}), ...(o.extra || {}), stem };
      if (o.options) item.options = o.options;
      return Object.assign(item, { answer: accept[0], accept, evidence: { ref, quote }, explanationVi });
    });
    return grp;
  }
  const fixed = ks => ks.map(k => ({ key: k, text: k }));
  return {
    tfng: (en, vi, rows) => group('tfng', { instructionEn: en, instructionVi: vi }, rows, () => ({ options: fixed(['TRUE', 'FALSE', 'NOT GIVEN']) })),
    ynng: (en, vi, rows) => group('ynng', { instructionEn: en, instructionVi: vi }, rows, () => ({ options: fixed(['YES', 'NO', 'NOT GIVEN']) })),
    /* hàng mcq: [stem, [phương án...], key, ref, quote, vi] */
    mcq: (en, vi, rows) => group('mcq_single', { instructionEn: en, instructionVi: vi }, rows, r => ({ row: [r[0], r[2], r[3], r[4], r[5]], options: opts(r[1]) })),
    multi: (en, vi, options, rows) => group('mcq_multi', { pickCount: rows.length, correctSet: rows.map(r => r[1]), instructionEn: en, instructionVi: vi, sharedOptions: opts(options) }, rows),
    match: (kind, en, vi, options, rows, extra = {}) => group('matching_' + kind, { ...extra, instructionEn: en, instructionVi: vi, sharedOptions: opts(options, kind === 'headings' ? ROMAN : KEYS) }, rows,
      kind === 'headings' ? r => ({ extra: { targetParagraph: r[0].replace('Paragraph ', '') } }) : null),
    map: (en, vi, svgMarkup, n, rows) => group('diagram_label', { inputMode: 'select_letter', instructionEn: en, instructionVi: vi, svgMarkup, sharedOptions: KEYS.slice(0, n).map(k => ({ key: k, text: 'Location ' + k })) }, rows),
    bank: (en, vi, title, options, rows) => group('gap_fill', { subType: 'summary_wordbank', instructionEn: en, instructionVi: vi, contextTitle: title, sharedOptions: opts(options) }, rows),
    gap: (subType, limit, verb, title, vi, rows) => group('gap_fill', {
      subType, wordLimit: limit, wordLimitLabel: LIMIT[limit][0],
      instructionEn: `${verb} ${LIMIT[limit][0]} for each answer.`,
      instructionVi: `${vi} Dùng ${LIMIT[limit][1]} cho mỗi câu.`, ...(title ? { contextTitle: title } : {})
    }, rows)
  };
}

const words = s => s.trim().split(/\s+/).filter(Boolean).length;
const rangeOf = groups => [groups[0].qRange[0], groups[groups.length - 1].qRange[1]];

function passage(testId, i, meta, paras, glossary, questionGroups) {
  const paragraphs = paras.map((text, k) => ({ id: KEYS[k], text }));
  return { id: `${testId}-p${i}`, passageIndex: i, qRange: rangeOf(questionGroups), ...meta, wordCount: paragraphs.reduce((a, p) => a + words(p.text), 0), paragraphs, glossary: glossary.map(([term, def]) => ({ term, def })), questionGroups };
}
/* lượt nói: [mã người nói, lời]; turnId = L3-S1-T01… */
function section(testId, n, i, meta, speakers, lines, questionGroups) {
  const turns = lines.map(([speakerId, text], k) => ({ turnId: `L${n}-S${i}-T${String(k + 1).padStart(2, '0')}`, speakerId, text, pauseAfterMs: 500 }));
  /* ref để trống ('') -> tự tìm lượt nói DUY NHẤT chứa câu dẫn chứng */
  questionGroups.forEach(g => g.questions.forEach(q => {
    const hit = turns.filter(t => t.text.includes(q.evidence.quote));
    if (hit.length !== 1) throw new Error(`${testId} câu ${q.q}: dẫn chứng khớp ${hit.length} lượt nói: ${q.evidence.quote}`);
    q.evidence.ref = hit[0].turnId;
  }));
  return {
    id: `${testId}-s${i}`, sectionIndex: i, qRange: rangeOf(questionGroups), ...meta, audioUrl: null, preReadPauseMs: 4500, postCheckPauseMs: 3000, speakers,
    turns, questionGroups
  };
}
module.exports = { maker, passage, section };
