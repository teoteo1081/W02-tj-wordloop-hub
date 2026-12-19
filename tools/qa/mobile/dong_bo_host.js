const H=require('./h.js');const ph=process.argv[2]==='phone';const T='e'+(ph?'ph':'pc')+'-';let bad=0;
(async()=>{const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'  OK  ':'  SAI ')+n+(x!==undefined?'  -> '+JSON.stringify(x):''))};try{
const h=await H.client('HOST',0,{tj:1,phone:ph,url:'index.html'});await H.sleep(6500);const a=await H.client('P1',1,{phone:1});
const g=()=>h.game();const G=c=>c.game().evaluate(()=>{const s=__G.st||{};return{ph:s.phase,bd:!!s.board,bid:s.bdoc&&s.bdoc.bid,title:s.title,scope:(s.scope||[]).map(x=>x.table),host:__G.isHost,man:[...document.querySelectorAll('.g-screen')].filter(x=>!x.hidden).map(x=>x.id).join(),bang:document.body.classList.contains('bd-on')}});
const W=()=>h.page.evaluate(()=>({nb:(S.notebooks.find(x=>x.id===S.notebookId)||{}).name,pg:(S.pages.find(x=>x.id===S.pageId)||{}).name,tick:[...document.querySelectorAll('#page-list [data-page]')].filter(x=>x.querySelector('.gl-pgck:checked')).map(x=>x.querySelector('.nm').textContent),open:!document.querySelector('#game-layer').hidden,drawer:['left','right'].filter(s=>document.querySelector('#sidebar-'+s).classList.contains('open')).join(),nav:[...document.querySelectorAll('.mobile-nav button.active')].map(x=>x.dataset.m).join()}));
const tab=m=>h.page.locator('.mobile-nav [data-m='+m+']').click();
const click=async(sel)=>{await h.page.locator(sel).first().click({timeout:5000})};
await click(ph?'#mnav-game':'#btn-game');await H.sleep(11000);
let w=await W(),s=await G(h);ok('mo Game: tu lay Page dang mo lam chu de',s.title===w.pg&&w.tick.join()===w.pg,[s.title,w.tick]);await H.shot(h,T+'1');
if(ph){await tab('left');await H.sleep(900);await H.shot(h,T+'2-left');w=await W();ok('cham Notebook: game van mo',w.open&&w.drawer==='left',w)}
await h.page.locator('#sidebar-left [data-nb]').nth(4).click({timeout:5000});await H.sleep(4500);w=await W();s=await G(h);let p=await G(a);ok('chon Notebook -> chu de + nguoi choi theo',s.title===w.nb&&p.title===w.nb&&w.open,[w,p.title]);if(ph)ok('nut day ve Game',w.nav==='game',w.nav);await H.shot(h,T+'3');
if(ph){await tab('right');await H.sleep(900)}await h.page.locator('#page-list [data-page] .nm').nth(1).click({timeout:5000});await H.sleep(800);await h.page.locator('#page-list [data-page] .nm').nth(2).click({timeout:5000});await H.sleep(2000);await H.shot(h,T+'4-right');w=await W();s=await G(h);p=await G(a);ok('tick 2 Page',w.tick.length===2&&s.scope.length===2&&p.title===s.title,[w.tick,p.title]);
if(ph){await h.page.mouse.click(30,400);await H.sleep(500);w=await W();ok('dong ngan keo',!w.drawer&&w.open&&w.nav==='game',w)}
// Bang trong game -> bam Game
await g().evaluate(()=>[...document.querySelectorAll('button')].filter(e=>/Bảng$/.test(e.textContent.trim())&&e.offsetHeight)[0].click());await H.sleep(3500);p=await G(a);ok('bat Bang -> nguoi choi thay Bang',p.bd&&p.bang,p);await H.shot(a,T+'5-P1-cho');
await click(ph?'#mnav-game':'#btn-game');await H.sleep(3000);w=await W();s=await G(h);p=await G(a);ok('tu Bang bam Game -> ca phong ve Game',w.open&&!s.bd&&!p.bang&&p.man==='s-lobby',[w.open,s.bd,p]);await H.shot(h,T+'6');
// ve Hoc, mo Bang tu Block
await click(ph?'.mobile-nav [data-m=main]':'#btn-learning');await H.sleep(800);await click('[data-boardblock]');await H.sleep(6000*3);p=await G(a);ok('Mo bang tu Block',p.bang&&!!p.bid,p);await H.shot(h,T+'7');await H.shot(a,T+'7-P1');
// doi doc sang page khac tren bang -> cot theo
const tgt=await h.page.evaluate(()=>{const pg=S.pages[5],bt=S.batches.find(b=>b.page_id===pg.id),b=S.blocks.find(x=>x.batch_id===bt.id);return{pg:pg.name,bid:b.id,n:b.name}});
await g().evaluate(t=>Board.openBlocks([[t.bid,t.n]],'vt',true),tgt);await H.sleep(2500*3);w=await W();p=await G(a);ok('Bang sang Block khac -> cot Pages theo',w.pg===tgt.pg&&p.bid===tgt.bid,[w.pg,tgt.pg]);
if(ph){await tab('left');await H.sleep(700);await H.shot(h,T+'8-left')}await h.page.locator('#sidebar-left [data-nb]').nth(3).click({timeout:5000});await H.sleep(5000*3);w=await W();p=await G(a);const inPg=await h.page.evaluate(b=>S.blocks.some(x=>x.id===b),p.bid);ok('Bang: doi Notebook -> bai + nguoi choi theo',inPg&&p.bang,[w.nb,w.pg]);
if(ph){await tab('right');await H.sleep(700);await H.shot(h,T+'9-right')}await h.page.locator('#page-list [data-page] .nm').nth(2).click({timeout:5000});await H.sleep(4000*3);w=await W();p=await G(a);const okp=await h.page.evaluate(b=>{const x=S.blocks.find(x=>x.id===b);const bt=x&&S.batches.find(y=>y.id===x.batch_id);return bt&&bt.page_id===S.pageId},p.bid);ok('Bang: doi Page',okp,[w.pg]);
await click(ph?'.mobile-nav [data-m=main]':'#btn-learning');await H.sleep(2000);p=await G(a);ok('host roi Bang ve Hoc -> nguoi choi khong ket o Bang',!p.bd&&!p.bang,p);
await click('[data-gameblock]');await H.sleep(5000*3);w=await W();s=await G(h);p=await G(a);ok('Choi game tu Block',w.open&&p.title===s.title&&/Block/.test(s.title)&&!p.bang,[s.title,p.man]);await H.shot(h,T+'10');
await g().evaluate(()=>document.querySelector('#l-start').click());await H.sleep(7000);s=await G(h);p=await G(a);ok('Bat dau',s.man==='s-play'&&p.man==='s-play',[s.man,p.man]);await H.shot(h,T+'11');
await g().evaluate(()=>document.querySelector('#p-stop').click());await H.sleep(5000*3);s=await G(h);p=await G(a);ok('Ket thuc',s.man==='s-end'&&p.man==='s-end',[s.man,p.man]);await H.shot(h,T+'12');await H.shot(a,T+'12-P1');
await g().evaluate(()=>document.querySelector('#e-again').click());await H.sleep(3000);s=await G(h);p=await G(a);ok('Van moi',s.man==='s-lobby'&&p.man==='s-lobby',[s.man,p.man]);
// song lai sau khi kenh chet
for(const k of H.socks)if(k.who==='P1')k.dead=true;
await g().evaluate(()=>document.querySelector('#l-start').click());await H.sleep(5000*3);p=await G(a);ok('(kenh P1 chet -> dang ket)',p.man==='s-lobby',p.man);
await a.page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await H.sleep(9000);p=await G(a);ok('P1 mo lai may -> theo kip van',p.man==='s-play',p);
for(const k of H.socks)if(k.who==='P1')k.dead=true;await g().evaluate(()=>document.querySelector('#p-stop').click());await H.sleep(42000);p=await G(a);ok('kenh chet khi dang mo -> tu noi lai <45s',p.man==='s-end',p.man);
for(const k of H.socks)if(k.who==='HOST')k.dead=true;await h.page.frames().find(f=>/game/.test(f.url())).evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await H.sleep(9000);s=await G(h);await g().evaluate(()=>document.querySelector('#e-again').click());await H.sleep(3000);p=await G(a);ok('host mo lai may -> van la host, phong theo',s.host&&p.man==='s-lobby',[s.host,p.man]);
// F5
await h.page.reload();await H.sleep(12000);w=await W();s=await G(h);ok('F5: van o Game, cot khop',w.open&&s.title&&s.host,[w,s.title]);await H.shot(h,T+'13');
}catch(e){bad++;console.log('FAIL',e.stack.slice(0,500))}console.log('ERR',H.errs,'SAI:',bad);await H.close()})()
