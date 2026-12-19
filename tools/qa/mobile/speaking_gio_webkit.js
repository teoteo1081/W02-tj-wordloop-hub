const H=require('./h.js');(async()=>{try{
for(const ph of[true]){const c=await H.client('SP',0,{phone:ph,url:'learn/sw/index.html?kind=speaking'});const p=c.page;await H.sleep(5000);
const sets=await p.evaluate(()=>[...document.querySelectorAll('#sel-src option')].map(o=>o.value+':'+o.textContent.slice(0,40)));console.log(ph?'DT':'PC',sets,await p.evaluate(()=>document.querySelector('#sel-set').options.length));
await p.evaluate(()=>{if(!window.speechSynthesis){window.speechSynthesis={};window.SpeechSynthesisUtterance=function(t){this.text=t}}window.__say=[];speechSynthesis.speak=u=>{if(!u.text)return;__say.push(u.text.slice(0,25));window.__hb=[document.querySelector('.badge.prep')?.textContent,!!document.querySelector('#tm')];setTimeout(()=>u.onend&&u.onend({}),700)};speechSynthesis.cancel=()=>{}});
for(const src of (await p.evaluate(()=>[...document.querySelectorAll('#sel-src option')].map(o=>o.value)))){
 await p.selectOption('#sel-src',src);await H.sleep(800);const n=await p.evaluate(()=>document.querySelector('#sel-set').options.length);console.log('-- bo',src,n,'de');
 await p.selectOption('#sel-scope','all').catch(()=>{});await H.sleep(300);await p.click('[data-act=start]');await H.sleep(600);
 for(let i=0;i<11;i++){const has=await p.$('[data-act=go]');if(!has){console.log('  het o cau',i);break}
  const lab=await p.evaluate(()=>document.querySelector('#app').innerText.replace(/\s+/g,' ').match(/Câu \d+[^.]{0,30}/)?.[0]);
  await p.evaluate(()=>{__say.length=0;__hb=null});await p.click('[data-act=go]');const seq=[];let last='';const t0=Date.now();
  while(Date.now()-t0<9000){const x=await p.evaluate(()=>[document.querySelector('.badge.prep,.badge.resp')?.textContent,document.querySelector('#tm')?.textContent]);const k=x[0];if(k!==last){last=k;seq.push(k+(x[1]?' '+x[1]:''));if(/Đang nói/.test(k||''))break;if((k==='Chuẩn bị'&&!/0:0[0-3]/.test(x[1]))||k==='Đọc thông tin'){if(i===2&&k==='Chuẩn bị')await H.shot(c,'sp-'+src+ph);if(k==='Đọc thông tin'){/* bo qua 45s: tua */await p.evaluate(()=>{const d=Date.now;Date.now=()=>d()+46000;setTimeout(()=>{Date.now=d},260)})}else await p.click('[data-act=skipprep]')}}await H.sleep(60)}
  console.log('  ',lab,'|',seq.join(' > '),'| doc',await p.evaluate(()=>__say.length),'lan; luc doc:',JSON.stringify(await p.evaluate(()=>__hb)));
  if(i===10)break;
  await p.evaluate(()=>document.querySelector('[data-act=quit]')&&0);
  await p.evaluate(()=>{document.querySelector('[data-act=stop]').click()});await H.sleep(2500);const nx=await p.$('[data-act=next]');if(nx)await nx.click();else{const r=await p.evaluate(()=>document.querySelector('#app').innerText.slice(0,160));console.log('   khong thay nut tiep',r);break}await H.sleep(400)}
 await p.goto('http://qa.local/learn/sw/index.html?kind=speaking');await H.sleep(4000);await p.evaluate(()=>{if(!window.speechSynthesis){window.speechSynthesis={};window.SpeechSynthesisUtterance=function(t){this.text=t}}window.__say=[];speechSynthesis.speak=u=>{if(!u.text)return;__say.push(u.text.slice(0,25));window.__hb=[document.querySelector('.badge.prep')?.textContent,!!document.querySelector('#tm')];setTimeout(()=>u.onend&&u.onend({}),700)};speechSynthesis.cancel=()=>{}});
 if(ph)break}
await c.ctx.close()}}catch(e){console.log('FAIL',e.stack.slice(0,500))}console.log('ERR',H.errs,[...new Set(H.blocked)]);await H.close()})()
