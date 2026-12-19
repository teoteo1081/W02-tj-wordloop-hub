// mang cham: bam Game ngay khi vua mo web, kho tai cham 9 giay
const H = require('./h.js');
(async () => { try {
  for (const ph of [true, false]) {
    const h = await H.client('HOST', 0, { tj: 1, phone: ph, url: 'index.html' });
    await h.ctx.route(/rest\/v1\/sections/, async r => { await H.sleep(9000); await r.fallback(); });
    await h.page.reload(); await H.sleep(2500);
    await h.page.evaluate(p => document.querySelector(p ? '#mnav-game' : '#btn-game').click(), ph);
    for (const t of [6000, 8000, 10000, 10000]) { await H.sleep(t); const g = h.game(); console.log(ph ? 'DT' : 'PC', JSON.stringify(await g.evaluate(() => window.__G && __G.st ? [__G.st.title, (__G.st.scope || []).length] : 'chua vao')), await h.page.evaluate(() => S.pages.length)); }
    await H.shot(h, 'cham' + ph); await h.ctx.close();
  }
  const h = await H.client('HOST', 0, { tj: 1, phone: true, url: 'index.html' }); await H.sleep(9000);
  await h.page.evaluate(() => document.querySelector('#btn-board').click()); await H.sleep(6000); await H.shot(h, 'dai');
  console.log('dai avatar', await h.page.evaluate(() => [Math.round(document.querySelector('.lbd-people').getBoundingClientRect().bottom), Math.round(document.querySelector('.mobile-nav').getBoundingClientRect().top)]));
} catch (e) { console.log(e.stack); } console.log(H.errs); await H.close(); })();
