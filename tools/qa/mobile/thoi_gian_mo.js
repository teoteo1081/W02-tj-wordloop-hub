const H = require('./h.js');
(async () => {
  const out = [];
  for (let i = 0; i < 7; i++) {
    const h = await H.client('HOST', 0, { tj: 1, phone: true, url: 'index.html' }); const pend = new Map();
    h.page.on('request', r => pend.set(r, Date.now())); h.page.on('requestfinished', r => pend.delete(r)); h.page.on('requestfailed', r => pend.delete(r));
    const t0 = Date.now(); let up = 0;
    while (Date.now() - t0 < 32000) { await H.sleep(250); if (await h.page.evaluate(() => document.querySelectorAll('#notebook-list [data-nb]').length)) { up = Date.now() - t0; break; } }
    out.push(up || ('KET ' + [...pend].map(([r, t]) => (Date.now() - t) + 'ms ' + r.url().replace(/.*supabase.co.rest.v1/, '').slice(0, 60)).join(' ; ')));
    await h.ctx.close();
  }
  console.log(process.env.REPO ? 'CU ' : 'MOI', out); await H.close();
})();
