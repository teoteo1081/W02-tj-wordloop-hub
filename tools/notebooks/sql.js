/* In SQL để nạp Notebook data/notebooks/*.json lên Supabase khi máy không gọi thẳng được REST (chạy SQL qua Supabase MCP / SQL editor).
   node tools/notebooks/sql.js data/notebooks/ea27_4.json > /tmp/x.sql      (chạy check.js trước)
   CHỈ THÊM: insert ... on conflict (id) do nothing — dòng đã có không bị ghi đè.
   Khoá tuỳ chọn trong JSON: parent_notebook_id (Notebook cha), visibility (mặc định "restricted"), icon.
   Bài có viFull (bản dịch từng đoạn) thì lưu thêm meta.vi_full để sau này app hiện được. */
const fs = require('fs'), SEP = '\n<<<TJWL_META>>>\n';
const q = v => v === null || v === undefined ? 'null' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
function rows(d) {
  const nb = 'nb_' + d.id, R = { notebooks: [{ id: nb, hub_id: d.hub_id, parent_notebook_id: d.parent_notebook_id || null, name: d.name, icon: d.icon || '📓', sort: d.sort, visibility: d.visibility || 'restricted' }], sections: [], pages: [], batches: [], blocks: [], words: [] };
  d.sections.forEach((s, i) => R.sections.push({ id: `${nb}_${s.id}`, notebook_id: nb, name: s.name, sort: i + 1 }));
  d.lessons.forEach((L, i) => {
    const pg = `${nb}_${L.id}`, bl = pg + '_b1';
    R.pages.push({ id: pg, section_id: `${nb}_${L.section}`, name: `${i + 1}. ${L.title}`, sort: i + 1 });
    R.batches.push({ id: pg + '_bt', page_id: pg, name: L.titleVi, sort: 1 });
    const meta = { title: L.title, vi: L.vi, source: `Bài tự soạn, tham khảo: ${L.sources.map(s => s.publisher + ' · ' + s.title + ' ' + s.url).join('; ')}`, claude: true, openReading: true, sources: L.sources };
    if (L.viFull) meta.vi_full = L.viFull;
    R.blocks.push({ id: bl, batch_id: pg + '_bt', name: `Block ${i + 1}`, global_index: i + 1, sort: 1, context_passage: L.marked + SEP + JSON.stringify(meta) });
    L.words.forEach((w, j) => R.words.push({ id: `${bl}_w${j}`, block_id: bl, sort: j, term: w.term, level: w.level, pos: w.pos, ipa: w.ipa, def_en: w.def_en, meaning_vi: w.meaning_vi, meaning_zh: w.meaning_zh, meaning_es: w.meaning_es }));
  });
  return R;
}
for (const f of process.argv.slice(2)) {
  const R = rows(JSON.parse(fs.readFileSync(f, 'utf8')));
  for (const [t, a] of Object.entries(R)) { if (!a.length) continue; const k = Object.keys(a[0]);
    console.log(`insert into ${t} (${k.join(',')}) values\n${a.map(x => '(' + k.map(c => q(x[c])).join(',') + ')').join(',\n')}\non conflict (id) do nothing;`); }
}
