const H=require('./h.js');const tag=process.argv[2];
const VN=/[ăâđêôơưĂÂĐÊÔƠƯạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/;
(async()=>{try{
const h=await H.client('HOST',0,{tj:1,phone:false,url:'index.html'});await H.sleep(6500);await h.page.locator('#btn-game').click();await H.sleep(10000);
const a=await H.client('P1',1,{phone:1});await H.sleep(4000);const g=h.game(),p=a.game();
const bid=await g.evaluate(async()=>{const st=window.__G&&__G.st;return null});
await h.page.evaluate(()=>{const b=document.querySelector('#btn-board')||document.querySelector('[data-view="board"]');b&&b.click()});await H.sleep(5000);
await h.page.evaluate(()=>{const b=document.querySelector('[data-boardblock]');b&&b.click()});await H.sleep(8000);
const scan=()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};const w=document.createTreeWalker(document.body,4),o=new Set();let n;while(n=w.nextNode()){const t=n.data.trim(),e=n.parentElement;if(t&&e&&!/SCRIPT|STYLE|OPTION/.test(e.tagName)&&vis(e))o.add(t.slice(0,70))}return[...o]};
for(const l of['vi','zh','es','en']){
 await p.evaluate(l=>{const s=document.querySelector('#g-mylang');s.value=l;s.dispatchEvent(new Event('change',{bubbles:true}))},l);await H.sleep(2500);
 const r=await p.evaluate(()=>({mo:!!document.querySelector('#bd-doc'),dau:[...document.querySelectorAll('.bd-vh span')].pop()?.textContent,nghia:[...document.querySelectorAll('#bd-doc .bd-vr')].slice(0,3).map(r=>r.lastElementChild.textContent.slice(0,50)),pick:document.querySelector('#bd-ml')?.value}));
 console.log('CHON',l,JSON.stringify(r));const tx=(await p.evaluate(scan)).filter(x=>VN.test(x));if(l!=='vi')console.log('  con chu Viet:',tx);await H.shot(a,tag+l)}
if(await p.locator('#bd-ml').count()){await p.evaluate(()=>{const s=document.querySelector('#bd-ml');s.value='zh';s.dispatchEvent(new Event('change',{bubbles:true}))});await H.sleep(1500);console.log('O CHON TREN BANG zh:',await p.evaluate(()=>[document.querySelector('#bd-doc .bd-vr').lastElementChild.textContent,document.querySelector('#g-mylang').value]));
 const hs=await g.evaluate(()=>[document.querySelector('.bd-vh span:last-child')?.textContent]);console.log('host cot nghia',hs)}
}catch(e){console.log('FAIL',e.stack.slice(0,600))}console.log('ERR',H.errs);await H.close()})()
