/* Kiểm Notebook bài đọc + từ vựng (data/notebooks/*.json) trước khi nạp lên Supabase.
   node tools/notebooks/check.js data/notebooks/ai_1.json [...]
   Khuôn: {id, name, hub_id, sort, sections:[{id,name}], lessons:[{id, section, title, titleVi, sources:[{title,publisher,url}],
     marked:"bài đọc tiếng Anh, 10 từ bọc [ngoặc]", viFull:["(tuỳ chọn) bản dịch tiếng Việt từng đoạn"], vi:{"term chữ thường":"bản dịch cả câu chứa từ"}, facts:[{claim,url}],
     words:[{term,pos,ipa,level,def_en,meaning_vi,meaning_zh,meaning_es}]}]} */
const fs = require('fs'), path = require('path');
global.window = global; window.esc = s => String(s); window.APP_CONFIG = {}; if (!global.localStorage) global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
require(path.join(__dirname, '../../js/context.js')); const C = window.Context;
let bad = 0; const allTerms = new Map(), titles = new Set();
for (const f of process.argv.slice(2)) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8')), E = (l, m) => { bad++; console.log(`✗ ${path.basename(f)} ${l}: ${m}`); }, secs = new Set(d.sections.map(s => s.id)), ids = new Set();
  let n = 0;
  for (const L of d.lessons) {
    const e = m => E(L.id, m);
    if (ids.has(L.id)) e('trùng id'); ids.add(L.id); if (!secs.has(L.section)) e('section lạ ' + L.section);
    if (titles.has(L.title.toLowerCase())) e('trùng tiêu đề'); titles.add(L.title.toLowerCase()); if (!L.titleVi) e('thiếu titleVi');
    if (!(L.sources || []).length || L.sources.some(s => !/^https:\/\//.test(s.url) || !s.title || !s.publisher)) e('nguồn thiếu/không phải https');
    if ((L.words || []).length !== 10) e('cần đúng 10 từ, có ' + (L.words || []).length);
    const gaps = C.gapSentences(L.marked), gt = gaps.map(g => g.term), wt = L.words.map(w => w.term);
    for (const t of wt) { if (!gt.includes(t)) e(`từ "${t}" không được bọc [${t}] nguyên văn trong bài`);
      const k = L.marked.split('[' + t + ']').length - 1; if (k > 1) e(`[${t}] bọc ${k} lần`);
      const p = t.toLowerCase(), prev = allTerms.get(p); if (prev) e(`từ "${t}" đã có ở ${prev}`); else allTerms.set(p, d.id + '/' + L.id); }
    for (const t of gt) if (!wt.includes(t)) e(`[${t}] không có trong words`);
    const plain = C.build(L.marked).plain.trim(), wc = plain.split(/\s+/).length; n += wc; if (wc < 450 || wc > 620) e(`bài ${wc} chữ (cần 450-620)`);
    if (L.marked.trim().split(/\n\s*\n/).length < 3) e('cần ít nhất 3 đoạn, ngăn bằng dòng trống');
    if (L.viFull && (L.viFull.length !== L.marked.trim().split(/\n\s*\n/).length || L.viFull.some(x => !String(x).trim()))) e('viFull phải có đúng 1 bản dịch cho mỗi đoạn');
    if (L.vi) { const vv = Object.values(L.vi); if (new Set(vv).size !== vv.length) e('vi: hai từ dùng chung một câu dịch (mỗi từ phải là câu của chính nó)'); if (L.viFull) { const full = L.viFull.join(' '); for (const [k, v] of Object.entries(L.vi)) if (!full.includes(v)) e('vi[' + k + '] không nằm trong viFull'); } }
    const seen = {};
    for (const g of gaps) { const s = g.text; if (seen[s.replace('{{GAP}}', g.term)]) e(`2 từ trong 1 câu: ${g.term}`); seen[s.replace('{{GAP}}', g.term)] = 1;
      if (s.split(/\s+/).length < 7) e(`câu chứa "${g.term}" bị cụt (chữ viết tắt/số thập phân có dấu chấm?): ${s}`);
      if (s.split(/\s+/).length > 45) e(`câu chứa "${g.term}" quá dài`);
      if (/^[a-z]/.test(s)) e(`câu chứa "${g.term}" bắt đầu bằng chữ thường, có thể bị cắt: ${s.slice(0, 60)}`);
      const v = C.translate(s, g.term, null, L.vi); if (!v) e(`thiếu bản dịch câu cho "${g.term}"`); }
    for (const k of Object.keys(L.vi)) if (!wt.some(t => t.toLowerCase() === k)) e(`khoá vi thừa "${k}"`);
    for (const w of L.words) { for (const k of ['pos', 'ipa', 'level', 'def_en', 'meaning_vi', 'meaning_zh', 'meaning_es']) if (!String(w[k] || '').trim()) e(`"${w.term}" thiếu ${k}`);
      if (!/[\u4e00-\u9fff]/.test(w.meaning_zh || '')) e(`"${w.term}" meaning_zh không phải chữ Hán`); if (/\(|（/.test((w.meaning_vi || '') + (w.meaning_zh || '') + (w.meaning_es || ''))) e(`"${w.term}" nghĩa có ngoặc`);
      if ((w.def_en || '').toLowerCase().split(/\W+/).join(' ').includes(' ' + w.term.toLowerCase() + ' ')) e(`"${w.term}" định nghĩa chứa chính từ đó`); if ((w.def_en || '').split(' ').length > 22) e(`"${w.term}" định nghĩa quá dài`); }
    for (const k of ['meaning_vi', 'meaning_zh', 'meaning_es']) { const s = new Set(L.words.map(w => String(w[k]).toLowerCase())); if (s.size !== L.words.length) e(`có 2 từ trùng ${k}`); }
    if (!(L.facts || []).length || L.facts.some(x => !x.claim || !/^https:\/\//.test(x.url))) e('facts thiếu claim/url');
    if (/[—–]/.test(L.marked)) e('bài đọc không dùng gạch dài');
    const meta = { title: L.title, vi: L.vi }; if (C.parseMeta(L.marked + C.META_SEP + JSON.stringify(meta)).marked !== L.marked) e('parseMeta lệch');
  }
  console.log(`${path.basename(f)}: ${d.lessons.length} bài, ${d.lessons.length * 10} từ, ${n} chữ`);
}
console.log(bad ? `CÒN ${bad} LỖI` : 'ĐẠT HẾT'); process.exit(bad ? 1 : 0);
