/* Sinh SQL nạp Notebook MẸ + các Notebook CON (notebooks.parent_notebook_id) từ data/notebooks/*.json.
   Dùng khi máy cloud không gọi thẳng được Supabase (proxy chặn): chạy SQL in ra qua Supabase MCP / SQL editor.
   node tools/notebooks/nested_sql.js data/notebooks/ielts_rd.json data/notebooks/ielts_rd_1.json [...] > /tmp/out.sql
   - File đầu tiên = Notebook mẹ {id, name, hub_id, sort, icon?} (không có lessons).
   - Các file sau = Notebook con, khuôn như check.js + "parent": <id mẹ>; mỗi bài có thể có
     "translation" (bản dịch cả bài) + "structures" [{pattern, example, vi}] -> hiện ở khung song ngữ (meta.fullReading).
   CHỈ THÊM: mọi INSERT đều "on conflict (id) do nothing" -> chạy lại không ghi đè gì. Chạy check.js trước. */
const fs = require('fs'), path = require('path');
global.window = global; window.esc = s => String(s); window.APP_CONFIG = {}; if (!global.localStorage) global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
require(path.join(__dirname, '../../js/context.js')); const C = window.Context;
const q = v => v == null ? 'null' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const ins = (t, rows) => rows.length ? `insert into ${t} (${Object.keys(rows[0])}) values\n` + rows.map(r => '(' + Object.values(r).map(q).join(',') + ')').join(',\n') + '\non conflict (id) do nothing;\n' : '';
function structText(L) {
  const s = L.structures || []; if (!s.length) return '';
  return '\n\n──────────\n🧩 CẤU TRÚC HAY TRONG BÀI\n\n' + s.map((x, i) => `${i + 1}. ${x.pattern}\n   Ví dụ: ${x.example}\n   → ${x.vi}`).join('\n\n');
}
const files = process.argv.slice(2), P = JSON.parse(fs.readFileSync(files[0], 'utf8'));
let sql = '-- ' + P.name + '\n' + ins('notebooks', [{ id: 'nb_' + P.id, hub_id: P.hub_id, name: P.name, icon: P.icon || '📓', sort: P.sort, visibility: 'restricted', parent_notebook_id: null }]);
for (const f of files.slice(1)) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8')), nb = 'nb_' + d.id;
  if (d.parent !== P.id) throw new Error(f + ': parent khác ' + P.id);
  const R = { notebooks: [{ id: nb, hub_id: d.hub_id, name: d.name, icon: '📓', sort: d.sort, visibility: 'restricted', parent_notebook_id: 'nb_' + P.id }], sections: [], pages: [], batches: [], blocks: [], words: [] };
  d.sections.forEach((s, i) => R.sections.push({ id: `${nb}_${s.id}`, notebook_id: nb, name: s.name, sort: i + 1 }));
  d.lessons.forEach((L, i) => {
    const pg = `${nb}_${L.id}`, bl = pg + '_b1', plain = C.build(L.marked).plain.trim();
    R.pages.push({ id: pg, section_id: `${nb}_${L.section}`, name: `${i + 1}. ${L.title}`, sort: i + 1 });
    R.batches.push({ id: pg + '_bt', page_id: pg, name: L.titleVi, sort: 1 });
    const meta = { title: L.title, vi: L.vi, source: `Bài tự soạn lại bằng lời của Claude, tham khảo: ${L.sources.map(s => s.publisher + ' · ' + s.title + ' ' + s.url).join('; ')}`, claude: true, openReading: true, sources: L.sources };
    if (L.translation) meta.fullReading = { original: plain, translation: L.translation + structText(L) };
    const cp = L.marked + C.META_SEP + JSON.stringify(meta);
    if (C.parseMeta(cp).marked !== L.marked) throw new Error(L.id + ' parseMeta lệch');
    R.blocks.push({ id: bl, batch_id: pg + '_bt', name: `Block ${i + 1}`, global_index: i + 1, sort: 1, context_passage: cp });
    L.words.forEach((w, j) => R.words.push({ id: `${bl}_w${j}`, block_id: bl, sort: j, term: w.term, level: w.level, pos: w.pos, ipa: w.ipa, def_en: w.def_en, meaning_vi: w.meaning_vi, meaning_zh: w.meaning_zh, meaning_es: w.meaning_es }));
  });
  sql += '\n-- ' + d.name + '\n' + Object.entries(R).map(([t, a]) => ins(t, a)).join('');
}
process.stdout.write(sql);
