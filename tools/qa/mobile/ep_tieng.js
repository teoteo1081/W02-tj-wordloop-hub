const H=require('./h.js');const fs=require('fs');
const s=fs.readFileSync(__dirname+'/../../../js/config.js','utf8'),u=s.match(/https:\/\/[a-z]+\.supabase\.co/)[0],k=s.match(/eyJ[\w.-]+|sb_publishable_[\w-]+/)[0];
const get=async q=>(await fetch(u+'/rest/v1/'+q,{headers:{apikey:k,Authorization:'Bearer '+k}})).json();
const nm=x=>String(x||'').toLowerCase().replace(/\(.*?\)|（.*?）/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
(async()=>{try{
 const one=(await get('words?select=block_id&meaning_zh=neq.&meaning_es=neq.&def_en=neq.&meaning_vi=neq.&limit=1&offset=3000'))[0].block_id;
 const ws=await get('words?select=*&block_id=eq.'+one);console.log('block',one,ws.length,'tu');
 const D={};for(const w of ws)for(const [l,vs] of Object.entries({T:[w.term],vi:[w.quiz_vi,w.meaning_vi],en:[w.def_en],zh:[w.quiz_zh,w.meaning_zh],es:[w.quiz_es,w.meaning_es]}))for(const v of vs)if(v)D[nm(v)]=(D[nm(v)]||new Set()).add(l);
 const lang=t=>{const n=nm(t);if(!n)return'-';if(D[n])return[...D[n]].join('/');if(/[\u4e00-\u9fff]/.test(t))return'zh~';for(const x in D)if(x.length>5&&(x.startsWith(n)||n.startsWith(x)))return[...D[x]].join('/')+'~';return'?'+t.slice(0,25)};
 const h=await H.client('HOST',0,{tj:1,phone:false,url:'index.html'});await H.sleep(6500);await h.page.locator('#btn-game').click();await H.sleep(10000);
 const a=await H.client('P1',1,{phone:1});await H.sleep(3000);const g=h.game(),p=a.game();
 await g.evaluate(id=>document.dispatchEvent(new CustomEvent('tjwl-pick-scope',{detail:{table:'blocks',id,title:'Block QA'}})),one);await H.sleep(4000);
 const set=async(id,v)=>{await g.evaluate(([id,v])=>{const e=document.querySelector(id);if(e.type==='checkbox'){if(e.checked!==v){e.checked=v;e.dispatchEvent(new Event('change',{bubbles:true}))}}else if(e.value!==v){e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}},[id,v]);await H.sleep(500)};
 const rows=[];const combos=[];
 for(const qt of['meaning','recall','dictm'])for(const tg of['en','zh'])for(const tf of(qt.startsWith('dict')?[false,true]:[false]))for(const [fo,rl] of[[true,'es'],[true,'en']])combos.push({qt,tg,tf,fo,rl});
 await p.evaluate(()=>{const b=document.querySelector('#l-langs [data-ml="vi"]');b&&b.click()});
 for(const c of combos){
  await set('#l-qtype',c.qt);await set('#l-target',c.tg);await H.sleep(700);await set('#l-tforce',c.tf);await set('#l-lang',c.rl);await set('#l-force',c.fo);await set('#l-mode','kahoot');await H.sleep(900);
  if(c.qt.startsWith('dict'))await p.evaluate(()=>{const b=document.querySelector('#l-mytgt [data-mt="es"]');b&&!b.disabled&&b.click()});await H.sleep(700);
  const lob=await p.evaluate(()=>{const v=s=>{const e=document.querySelector(s);return e&&e.offsetHeight?e.textContent.trim():''};const on=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetHeight&&e.classList.contains('on')).map(e=>(e.dataset.mt||e.dataset.ml)+(e.disabled?'*':'')).join();return{hoc:on('#l-mytgt [data-mt],#l-mytgt2 [data-mt]'),nghia:on('#l-langs [data-ml],#l-langs2 [data-ml]'),note:v('#l-forcenote'),tren:v('#g-forcenote'),tn:v('#l-tgtnote'),sum:v('#l-dsum')}});
  const set2=await g.evaluate(()=>{const s=__G.st;return{target:s.target,tforce:!!s.tforce,force:!!s.force,lang:s.lang,qt:s.qtype}});
  await g.evaluate(()=>document.querySelector('#l-start').click());await H.sleep(5200);
  const q=async c=>c.evaluate(()=>{const e=document.querySelector('#p-vi');return{hd:(document.querySelector('#p-hint')||{}).textContent,tag:((document.querySelector('#g-forcenote')||{}).offsetHeight?document.querySelector('#g-forcenote').textContent:''),ph:__G.st&&__G.st.phase,t:e?e.textContent.trim():'',o:[...document.querySelectorAll('#p-opts .g-opt .g-otext')].map(x=>x.childNodes[0]?x.childNodes[0].textContent:x.textContent).slice(0,4),al:(document.querySelector('#l-start')||{}).disabled}});
  const r=await q(p),r2=await q(g);
  console.log(JSON.stringify(c),'| luu',JSON.stringify(set2),'\n   phong cho nguoi choi:',JSON.stringify(lob),'\n   NGUOI CHOI de='+lang(r.t)+' dapan='+[...new Set(r.o.map(lang))]+' huong dan="'+r.hd+'" nhan="'+r.tag+'" | HOST de='+lang(r2.t)+' dapan='+[...new Set(r2.o.map(lang))]+(r.ph!=='play'?'  !!! KHONG VAO VAN ph='+r.ph:''));
  await g.evaluate(()=>{const s=document.querySelector('#p-stop');s&&s.click()});await H.sleep(4800);await g.evaluate(()=>{const b=document.querySelector('#e-again');b&&b.click()});await H.sleep(1800);
 }
}catch(e){console.log('FAIL',e.stack.slice(0,600))}console.log('ERR',H.errs);await H.close()})()
