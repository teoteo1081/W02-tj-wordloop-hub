/* Đối chiếu bảng Supabase ielts_topics với tools/sw/ielts_topics.json bằng khoá công khai + thử ghi (phải bị từ chối).
   node tools/sw/ielts_topics_check.js */
const fs = require('fs'), assert = require('assert'), c = fs.readFileSync('js/config.js', 'utf8');
const U = c.match(/SUPABASE_URL:\s*"([^"]+)"/)[1], K = c.match(/SUPABASE_ANON_KEY:\s*"([^"]+)"/)[1], H = { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' };
const rows = JSON.parse(fs.readFileSync('tools/sw/ielts_topics.json', 'utf8'));
(async () => {
  const got = await (await fetch(U + '/rest/v1/ielts_topics?select=' + Object.keys(rows[0]).join() + '&order=id', { headers: H })).json(), M = new Map(got.map(x => [x.id, x]));
  let bad = 0; for (const r of rows) try { assert.deepStrictEqual(M.get(r.id), r); } catch (e) { bad++; console.log('LỆCH', r.id); }
  const w = await fetch(U + '/rest/v1/ielts_topics', { method: 'POST', headers: H, body: JSON.stringify({ ...rows[0], id: 'zz-test' }) });
  console.log('repo', rows.length, 'supabase', got.length, 'lệch', bad, '| ghi bằng khoá công khai:', w.status, w.ok ? 'GHI ĐƯỢC (SAI!)' : 'bị từ chối (đúng)');
})();
