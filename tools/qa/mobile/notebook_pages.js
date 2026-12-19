const H = require('./h.js');
(async () => {
  let bad = 0;
  try {
    const h = await H.client('HOST', 0, { tj: 1, phone: process.env.PH === '1', url: 'index.html' });
    await h.page.waitForSelector('#notebook-list [data-nb]', { state: 'attached', timeout: 60000 }); await H.sleep(1500);
    await h.page.evaluate(() => document.querySelector('#btn-board').click());
    await h.page.waitForSelector('[data-boardblock]', { state: 'attached', timeout: 25000 });
    await h.page.evaluate(() => document.querySelector('[data-boardblock]').click()); await h.page.waitForFunction(() => { const G = document.querySelector("iframe[title=\"WordLoop Game\"]").contentWindow.__G; return G && G.st && G.st.bdoc; }, null, { timeout: 60000 }); const t0 = Date.now();
    const st = () => h.page.evaluate(() => {
      const f = document.querySelector('iframe[title="WordLoop Game"]'), G = f.contentWindow.__G, first = document.querySelector('#page-list>*');
      const bid = G && G.st && G.st.bdoc && G.st.bdoc.bid;
      return { nb: S.notebookId, vis: first ? getComputedStyle(first).visibility : 'hidden', act: (document.querySelector('#notebook-list .active') || { dataset: {} }).dataset.nb,
        pgOK: [...document.querySelectorAll('#page-list [data-page]')].every(e => S.pages.some(p => p.id === e.dataset.page && S.sections.some(s => s.id === p.section_id && s.notebook_id === (document.querySelector('#notebook-list .active') || { dataset: {} }).dataset.nb))),
        bid, in: !!bid && S.blocks.some(b => b.id === bid) };
    });
    for (const q of [[3], [2, 4], [3, 2, 4], [4, 3]]) {
      let want;
      for (const i of q) { want = await h.page.evaluate(i => { const e = document.querySelectorAll('#notebook-list .nav-item[data-nb]')[i]; e.click(); return e.dataset.nb; }, i); await H.sleep(150); }
      let lech = 0;
      for (let k = 0; k < 200; k++) { const s = await st(); if (!s.pgOK && s.vis !== 'hidden') lech++; if (k > 8 && s.nb === want && s.act === want && s.pgOK && s.in) break; await H.sleep(200); }
      await H.sleep(1500); const s = await st();
      const ok = s.nb === want && s.act === want && s.pgOK && s.in && !lech; if (!ok) bad++;
      console.log(ok ? 'DAT' : 'SAI', 'bam', q.join('>'), '| ms:', Date.now() - t0, "lech", lech, ok ? '' : JSON.stringify([want, s]));
      await h.page.evaluate(() => { const e = document.querySelectorAll('#page-list [data-page] .nm')[1]; if (e) e.click(); }); await H.sleep(2500);
      const p = await h.page.evaluate(() => {
        const G = document.querySelector('iframe[title="WordLoop Game"]').contentWindow.__G, b = S.blocks.find(x => x.id === G.st.bdoc.bid), t = b && S.batches.find(x => x.id === b.batch_id), e = document.querySelectorAll('#page-list [data-page]')[1];
        return [!!t && t.page_id === S.pageId, !!e && e.dataset.page === S.pageId];
      });
      if (!p.every(Boolean)) bad++; console.log(p.every(Boolean) ? 'DAT' : 'SAI', '  Page 2 len Bang', p);
    }
  } catch (e) { bad++; console.log(e.stack.slice(0, 400)); }
  console.log('SAI:', bad, H.errs); await H.close();
})();
