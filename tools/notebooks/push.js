/* Nạp / đối chiếu Notebook data/notebooks/*.json với Supabase. CHỈ THÊM: dòng đã có mà khác nội dung thì dừng, không ghi đè.
   node tools/notebooks/push.js check|push data/notebooks/ai_1.json [...]     (chạy check.js trước)
   Notebook tạo ở chế độ "restricted" (chỉ Admin/TJ thấy) */
const fs = require('fs'), c = fs.readFileSync('js/config.js', 'utf8'), SEP = '\n<<<TJWL_META>>>\n';
const U = c.match(/SUPABASE_URL:\s*"([^"]+)"/)[1], K = c.match(/SUPABASE_ANON_KEY:\s*"([^"]+)"/)[1], H = { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' };
async function api(p, o = {}) { const r = await fetch(U + '/rest/v1/' + p, { ...o, headers: { ...H, ...(o.headers || {}) } }); if (!r.ok) throw new Error(p.slice(0, 60) + ' ' + r.status + ' ' + await r.text()); const t = await r.text(); return t ? JSON.parse(t) : null; }
function rows(d) {
  const nb = 'nb_' + d.id, R = { notebooks: [{ id: nb, hub_id: d.hub_id, name: d.name, icon: '📓', sort: d.sort, visibility: 'restricted' }], sections: [], pages: [], batches: [], blocks: [], words: [] };
  d.sections.forEach((s, i) => R.sections.push({ id: `${nb}_${s.id}`, notebook_id: nb, name: s.name, sort: i + 1 }));
  d.lessons.forEach((L, i) => {
    const pg = `${nb}_${L.id}`, bl = pg + '_b1';
    R.pages.push({ id: pg, section_id: `${nb}_${L.section}`, name: `${i + 1}. ${L.title}`, sort: i + 1 });
    R.batches.push({ id: pg + '_bt', page_id: pg, name: L.titleVi, sort: 1 });
    const meta = { title: L.title, vi: L.vi, source: `Bài tự soạn, tham khảo: ${L.sources.map(s => s.publisher + ' · ' + s.title + ' ' + s.url).join('; ')}`, claude: true, openReading: true, sources: L.sources };
    R.blocks.push({ id: bl, batch_id: pg + '_bt', name: `Block ${i + 1}`, global_index: i + 1, sort: 1, context_passage: L.marked + SEP + JSON.stringify(meta) });
    L.words.forEach((w, j) => R.words.push({ id: `${bl}_w${j}`, block_id: bl, sort: j, term: w.term, level: w.level, pos: w.pos, ipa: w.ipa, def_en: w.def_en, meaning_vi: w.meaning_vi, meaning_zh: w.meaning_zh, meaning_es: w.meaning_es }));
  });
  return R;
}
(async () => {
  const push = process.argv[2] === 'push'; let err = 0;
  for (const f of process.argv.slice(3)) {
    const R = rows(JSON.parse(fs.readFileSync(f, 'utf8'))), plan = [];
    const read = async (t, a) => { const M = new Map(); for (let i = 0; i < a.length; i += 60) (await api(`${t}?select=${Object.keys(a[0])}&id=in.(${a.slice(i, i + 60).map(x => encodeURIComponent('"' + x.id + '"'))})`)).forEach(x => M.set(x.id, x)); return M; };
    const diff = (a, b) => Object.keys(a).filter(k => a[k] !== b[k]);
    for (const [t, a] of Object.entries(R)) { const M = await read(t, a), miss = a.filter(x => !M.has(x.id)); for (const x of a) if (M.has(x.id) && diff(x, M.get(x.id)).length) { err++; console.log('KHÁC', t, x.id, diff(x, M.get(x.id))); } plan.push([t, miss]); }
    if (err) { console.log(f, 'dừng, không ghi'); continue; }
    if (push) for (const [t, m] of plan) for (let i = 0; i < m.length; i += 50) await api(t, { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(m.slice(i, i + 50)) });
    let ok = 0, tot = 0; for (const [t, a] of Object.entries(R)) { const M = await read(t, a); tot += a.length; ok += a.filter(x => M.has(x.id) && !diff(x, M.get(x.id)).length).length; }
    console.log(f, push ? 'đã nạp;' : '', `khớp ${ok}/${tot} dòng`, Object.entries(R).map(([t, a]) => t + ' ' + a.length).join(', '));
  }
  process.exit(err ? 1 : 0);
})();
