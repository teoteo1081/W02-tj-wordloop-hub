/* Notebook MẸ + Notebook CON (data/notebooks/harness_ai_*.json, khuôn như check.js + "nested": true).
   Mỗi section của file = 1 Notebook con (parent_notebook_id = Notebook mẹ), bên trong có 1 Section cùng tên.
   Mỗi bài = 1 Page > 1 Batch > 1 Block (10 từ). Bài có "translation" thì Block hiện tiếng Anh trọn bài rồi tiếng Việt trọn bài
   (meta.fullReading, giống 2 bài ADK của Harness AI); câu điền từ vẫn lấy từ bài có [ngoặc].
   node tools/notebooks/check.js <file>          (kiểm trước, phải ĐẠT HẾT)
   node tools/notebooks/nested.js sql <file>     -> in SQL "insert ... on conflict (id) do nothing" (chạy qua Supabase SQL / MCP)
   node tools/notebooks/nested.js rows <file>    -> in các dòng JSON để đối chiếu
   CHỈ THÊM, không ghi đè dòng đã có. Notebook tạo ở chế độ "restricted" (chỉ Admin/TJ thấy). */
const fs = require('fs'), path = require('path'), SEP = '\n<<<TJWL_META>>>\n';
global.window = global; window.esc = s => String(s); window.APP_CONFIG = {};
if (!global.localStorage) global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
require(path.join(__dirname, '../../js/context.js')); const C = window.Context;

function rows(d) {
  if (!d.nested) throw new Error('file thiếu "nested": true');
  const nb = 'nb_' + d.id, R = { notebooks: [{ id: nb, hub_id: d.hub_id, name: d.name, icon: '📓', sort: d.sort, visibility: 'restricted', parent_notebook_id: null }], sections: [], pages: [], batches: [], blocks: [], words: [] };
  d.sections.forEach((s, i) => {
    const cid = `${nb}_${s.id}`;
    R.notebooks.push({ id: cid, hub_id: d.hub_id, name: s.name, icon: '📓', sort: i + 1, visibility: 'restricted', parent_notebook_id: nb });
    R.sections.push({ id: cid + '_s', notebook_id: cid, name: s.name, sort: 1 });
  });
  const perSec = {};
  d.lessons.forEach((L, i) => {
    const n = (perSec[L.section] = (perSec[L.section] || 0) + 1), pg = `${nb}_${L.id}`, bl = pg + '_b1';
    R.pages.push({ id: pg, section_id: `${nb}_${L.section}_s`, name: `${n}. ${L.title}`, sort: n });
    R.batches.push({ id: pg + '_bt', page_id: pg, name: L.titleVi, sort: 1 });
    const meta = { title: L.title, vi: L.vi, source: `Bài tự soạn, tham khảo: ${L.sources.map(s => s.publisher + ' · ' + s.title).join('; ')}`, claude: true, openReading: true, sources: L.sources, officialUrl: L.sources[0].url };
    if (L.translation) meta.fullReading = { original: C.build(L.marked).plain.trim(), translation: L.translation };
    R.blocks.push({ id: bl, batch_id: pg + '_bt', name: `Block ${n}`, global_index: n, sort: 1, context_passage: L.marked + SEP + JSON.stringify(meta) });
    L.words.forEach((w, j) => R.words.push({ id: `${bl}_w${j}`, block_id: bl, sort: j, term: w.term, level: w.level, pos: w.pos, ipa: w.ipa, def_en: w.def_en, meaning_vi: w.meaning_vi, meaning_zh: w.meaning_zh, meaning_es: w.meaning_es }));
  });
  return R;
}
const q = v => v === null || v === undefined ? 'null' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
function sql(R) {
  return Object.entries(R).map(([t, a]) => a.length ? `insert into ${t} (${Object.keys(a[0]).join(',')}) values\n` + a.map(x => '(' + Object.values(x).map(q).join(',') + ')').join(',\n') + '\non conflict (id) do nothing;' : '').join('\n');
}
const [mode, f] = process.argv.slice(2), R = rows(JSON.parse(fs.readFileSync(f, 'utf8')));
console.log(mode === 'sql' ? sql(R) : JSON.stringify(R, null, 1));
