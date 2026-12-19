const H=require('./h.js');const T=[];const ok=(n,c,x)=>{T.push(!!c);console.log(c?'DAT ':'SAI ',n,c?'':JSON.stringify(x))};
(async()=>{try{for(const ph of(process.argv[2]==='b'?[]:[false,true])){console.log(ph?'== HOST DIEN THOAI':'== HOST MAY TINH');
const h=await H.client('HOST',0,{tj:1,phone:ph,url:'index.html'});await H.sleep(6500);await h.page.locator(ph?'#mnav-game':'#btn-game').click();await H.sleep(10000);const a=await H.client('P1',1,{phone:1});await H.sleep(3500);const g=h.game(),p=a.game();
const w=()=>p.evaluate(()=>[document.querySelector('#l-wait2').textContent,document.querySelector('#l-info').textContent]);
for(const [k,re]of[['toeic',/TOEIC/],['sp',/Speaking/],['ea',/EA/],['dict',/Dictation/],['',/Từ vựng/]]){await g.evaluate(k=>document.querySelector('#g-learn [data-learn="'+k+'"]').click(),k);await H.sleep(1300);const x=await w();ok('the '+(k||'tu vung')+' -> nguoi choi thay',re.test(x[0]),x);if(k==='toeic')await H.shot(a,'tab'+ph)}
// dang o TOEIC ma chon notebook khac
await g.evaluate(()=>document.querySelector('#g-learn [data-learn="ea"]').click());await H.sleep(1500);
if(ph){await g.evaluate(()=>document.querySelector('#g-learn [data-learn=""]').click());await H.sleep(1500);await H.shot(h,'nutNB');await g.locator('[data-drawer=left]').click({timeout:4000});await H.sleep(900);await H.shot(h,'nganNB')}
const nl=h.page.locator('#notebook-list .nav-item').nth(2);const nb=(await nl.textContent()).trim().slice(0,30);await nl.click({timeout:5000});await H.sleep(4000);if(ph)await H.shot(h,'sauNB');
const r=await g.evaluate(()=>({t:__G.st.title,hub:__G.st.hub,on:(document.querySelector('#g-learn .on')||{}).textContent,phu:document.body.classList.contains('learn-on')}));ok('dang EA, chon Notebook "'+nb+'" -> ve Tu vung, dung chu de',!r.phu&&/Từ vựng|Dictation/.test(r.on||'')&&!/Building effective/.test(r.t),r);const x=await w();ok('nguoi choi theo chu de',x[1].includes(r.t),x);
// bang + tieng
if(ph)await h.page.evaluate(()=>{const b=document.querySelector('.drawer-backdrop');b&&b.click()});
await g.evaluate(()=>{const b=document.querySelector('#g-boardbtn');b&&b.click()});await H.sleep(2500);
await h.ctx.close();await a.ctx.close();await H.sleep(500)}
console.log('== TIENG TREN BANG');const h=await H.client('HOST',0,{tj:1,phone:false,url:'index.html'});await H.sleep(6500);await h.page.locator('#btn-game').click();await H.sleep(9000);const a=await H.client('P1',1,{phone:1});await H.sleep(3500);const g=h.game(),p=a.game();
await h.page.evaluate(()=>document.querySelector('#btn-board').click());await H.sleep(5000);await h.page.evaluate(()=>document.querySelector('[data-boardblock]').click());await H.sleep(8000);
const m=c=>c.evaluate(()=>{const r=document.querySelector('#bd-doc .bd-vr');return r&&r.lastElementChild.textContent});
await p.locator('#bd-ml').click({timeout:3000});ok('cham duoc o tieng tren Bang',1);await p.locator('#bd-ml').selectOption('zh');await H.sleep(2500);ok('chon 中文 -> nghia Trung (tu dich)',/中文/.test(await m(p)),await m(p));await H.shot(a,'bang-zh');
await p.locator('#bd-ml').selectOption('es');await H.sleep(2500);ok('chon ES',/significado/.test(await m(p)),await m(p));ok('host van tieng Viet',/[ăâđêôơưàảãáạèẻẽéẹìỉĩíịòỏõóọùủũúụ]/i.test(await m(g)),await m(g));
const n0=H.gem;await p.locator('#bd-ml').selectOption('zh');await H.sleep(1500);ok('chon lai: dung ban nho, khong goi AI lai',H.gem===n0,[n0,H.gem]);
await g.evaluate(()=>{const l=document.querySelector('#l-lang');l.value='vi';l.dispatchEvent(new Event('change',{bubbles:true}));const c=document.querySelector('#l-force');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))});await H.sleep(2500);ok('host ep tieng Viet -> Bang nguoi choi theo',/[ăâđêôơưàảãáạèẻẽéẹìỉĩíịòỏõóọùủũúụ]/i.test(await m(p)),await m(p));ok('o tieng bi khoa',await p.evaluate(()=>document.querySelector('#bd-ml').disabled));
await g.evaluate(()=>{const c=document.querySelector('#l-force');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))});await H.sleep(2000);ok('bo ep -> ve 中文',/中文/.test(await m(p)),await m(p));
}catch(e){console.log('FAIL',e.stack.slice(0,600))}console.log(T.filter(x=>x).length+'/'+T.length,'ERR',H.errs);await H.close()})()
