// QA co lap: file repo phuc vu qua route, Supabase GET that (chi doc), ghi bi nuot, realtime gia 100% (khong bao gio toi phong that)
const PW='C:/Users/PC/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright';
const {chromium,webkit,devices}=require(PW),WK=process.env.WK==='1',fs=require('fs'),path=require('path');
const REPO=process.env.REPO||path.join(__dirname,'../../..'),SH=path.join(process.env.SHOTS||path.join(require('os').tmpdir(),'wl-qa-shots'),'x').slice(0,-1);
const TJ='f3fd95c9-06e8-4d39-b6f2-efc113d436cf',ROOM='ZZ_QA_1219';
const P=[{id:'aaaaaaaa-0000-4000-8000-000000000000',name:'TJ',name_no:1,avatar:'🦊',profile_id:TJ},{id:'aaaaaaaa-0000-4000-8000-000000000001',name:'ZZ_P1',name_no:1,avatar:'🐼',profile_id:null},{id:'aaaaaaaa-0000-4000-8000-000000000002',name:'ZZ_P2',name_no:1,avatar:'🐨',profile_id:null}];
let room={id:'bbbbbbbb-0000-4000-8000-000000000000',code:ROOM,host_id:TJ,title:'',scope:[],mode:'kahoot',qtype:'meaning',minutes:5,q_seconds:15,meaning_lang:'vi',status:'lobby',scoring:'q',rules:null,created_at:'2026-01-01T00:00:00Z'};
const MIME={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/json'};
const CORS={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'*'};
const errs=[],blocked=[],bc=[];const socks=new Set();const cache=new Map();let n=0;
const topics={};
function put(s,topic,event,payload,ref){if(s.dead||s.closed)return;try{s.ws.send(JSON.stringify({topic,event,payload,ref:ref||null}))}catch(e){}}
function metas(t){const o={};for(const s of topics[t]||[]){const m=s.pres[t];if(m)(o[s.key[t]]=o[s.key[t]]||{metas:[]}).metas.push(m)}return o}
function syncP(t){for(const s of topics[t]||[])put(s,t,'presence_state',metas(t))}
function dropSock(s){s.closed=true;socks.delete(s);for(const t in topics)if(topics[t].delete(s))syncP(t)}
function onWs(ws,who){const s={ws,who,key:{},pres:{},self:{},dead:false};socks.add(s);
 ws.onClose(()=>dropSock(s));
 ws.onMessage(raw=>{if(s.dead)return;const m=JSON.parse(raw),t=m.topic,ok=()=>put(s,t,'phx_reply',{status:'ok',response:{postgres_changes:[]}},m.ref);
  if(m.event==='heartbeat')return ok();
  if(m.event==='phx_join'){if(/^realtime:game:/.test(t)&&!/^realtime:game:ZZ/.test(t)){errs.push('KILL '+t);return}
   const c=m.payload.config||{};s.key[t]=c.presence&&c.presence.key||'k'+(++n);s.self[t]=c.broadcast&&c.broadcast.self;(topics[t]=topics[t]||new Set()).add(s);ok();put(s,t,'presence_state',metas(t));return}
  if(m.event==='phx_leave'){ok();delete s.pres[t];if(topics[t])topics[t].delete(s);syncP(t);return}
  if(m.event==='presence'){const p=m.payload;if(p.event==='track')s.pres[t]=Object.assign({phx_ref:'r'+(++n)},p.payload);else delete s.pres[t];ok();syncP(t);return}
  if(m.event==='broadcast'){bc.push({who,ev:m.payload.event,p:m.payload.payload,at:Date.now()});for(const x of topics[t]||[])if(x!==s||s.self[t])setTimeout(()=>put(x,t,'broadcast',m.payload),20);ok()}
 })}
async function route(r){const q=r.request(),url=q.url(),u=new URL(url);try{
 if(u.host==='qa.local'){let f=path.join(REPO,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});let b=fs.readFileSync(f);
  if(u.pathname==='/js/game.js'){let t=b.toString('utf8');if(!t.includes('var DEFAULT_ROOM = "TJ"'))throw Error('no DEFAULT_ROOM');t=t.replace('var DEFAULT_ROOM = "TJ"','var DEFAULT_ROOM = "'+ROOM+'"').replace('  $("#l-start").addEventListener("click"','  window.__G=G;\n  $("#l-start").addEventListener("click"');b=t}
  return r.fulfill({status:200,body:b,headers:{'content-type':MIME[path.extname(f)]||'application/octet-stream','cache-control':'no-store'}})}
 if(u.host==='cdn.jsdelivr.net'){if(!cache.has(url)){const x=await r.fetch();cache.set(url,{status:x.status(),body:await x.body(),headers:{'content-type':x.headers()['content-type'],...CORS}})}return r.fulfill(cache.get(url))}
 if(/supabase\.co$/.test(u.host)){if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:CORS});
  const tb=u.pathname.split('/').pop(),J=(b,s)=>r.fulfill({status:s||200,body:JSON.stringify(b),headers:{'content-type':'application/json',...CORS}});
  const one=/pgrst\.object/.test(q.headers().accept||'');
  if(/broadcast/.test(u.pathname)){blocked.push('HTTP broadcast');return J({},202)}
  if(u.pathname.startsWith('/rest/v1/')){
   if(tb==='game_rooms'){if(q.method()==='GET'){const c=u.searchParams.get('code'),hit=!c||c==='eq.'+ROOM;return one?(hit?J(room):J({code:'PGRST116',details:'0 rows'},406)):J(hit?[room]:[])}if(q.method()==='PATCH')Object.assign(room,JSON.parse(q.postData()||'{}'));return J([])}
   if(tb==='game_players'&&q.method()==='GET'){const i=(u.searchParams.get('id')||'').replace('eq.','');const l=i?P.filter(p=>p.id===i):P;return one?(l[0]?J(l[0]):J({code:'PGRST116',details:'0 rows'},406)):J(l)}
   if(q.method()!=='GET'&&q.method()!=='HEAD'&&!/\/rpc\//.test(u.pathname)){blocked.push(q.method()+' '+tb);return J(one?{id:'x'+(++n)}:[],201)}
   if(/\/rpc\//.test(u.pathname)){blocked.push('rpc '+tb);return J([])}
   const k=url+'|'+(q.headers().range||'')+'|'+(q.headers().accept||'')+(q.headers().prefer||'');if(!cache.has(k)){let x;try{const hd={};for(const n of ['apikey','authorization','accept','prefer','range','range-unit','accept-profile','content-type']){const v=q.headers()[n];if(v)hd[n]=v}x=await fetch(url,{method:q.method(),headers:hd})}catch(e){return r.continue()}const h={};for(const [n,v] of x.headers)if(!/encoding|content-length/.test(n))h[n]=v;cache.set(k,{status:x.status,body:Buffer.from(await x.arrayBuffer()),headers:{'content-type':'application/json',...(h['content-range']?{'content-range':h['content-range']}:{}),...CORS}})}return r.fulfill(cache.get(k))}
  if(u.pathname.startsWith('/storage/v1/object/public/')&&q.method()==='GET')return r.continue();
  if(/gemini-proxy/.test(u.pathname)&&q.method()==='POST'){/*GEMMOCK*/const b=JSON.parse(q.postData()||'{}');const m=(b.user||'').match(/exactly (\d+) strings/);module.exports.gem=(module.exports.gem||0)+1;if(m){const l=/Spanish/.test(b.user)?'significado ':'中文词义';return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify({m:Array.from({length:+m[1]},(_,k)=>l+k)})}]}}]})})}}
  blocked.push(q.method()+' '+u.pathname.slice(0,70));return J({},404)}
 return r.abort()}catch(e){if(!/closed|disposed/.test(e.message))errs.push('route '+url.slice(0,90)+' '+e.message.slice(0,100));try{await r.abort()}catch(_){}}}
let B;
async function client(name,pi,o={}){B=B||await(WK?webkit.launch({headless:true}):chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}));const ctx=await B.newContext(o.phone&&WK?{...devices['iPhone 13'],viewport:{width:+(process.env.W||390),height:664}}:o.phone?{viewport:{width:+(process.env.W||390),height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:1366,height:820}});
 await ctx.route('**/*',route);await ctx.routeWebSocket(/.*/,ws=>onWs(ws,name));const p=P[pi];
 await ctx.addInitScript(([me,tj])=>{if(!localStorage.__qa){localStorage.__qa=1;localStorage.setItem('tjwl_game_player_v1',JSON.stringify(me));if(tj)localStorage.setItem('tjwl_link_user_id_v1',tj);localStorage.setItem('tjwl_game_lang_v1','"vi"');localStorage.setItem('tjwl_game_sound_v1','0')}},[{id:p.id,name:p.name,name_no:1,avatar:p.avatar},o.tj?TJ:null]);
 const page=await ctx.newPage();page.on('pageerror',e=>errs.push(name+' ERR '+(e.stack||e.message).slice(0,350)));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_FAILED/.test(m.text()))errs.push(name+' C '+m.text().slice(0,200))});page.on('dialog',d=>{errs.push(name+' DIALOG '+d.message().slice(0,150));d.accept()});
 await page.goto('http://qa.local/'+(o.url||'game.html'),{waitUntil:'domcontentloaded'});const c={name,ctx,page,game:()=>page.frames().find(f=>/game\.html/.test(f.url()))};return c}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function st(c){const f=c.game();if(!f)return c.name+': khong co khung game';return c.name+': '+JSON.stringify(await f.evaluate(()=>{const v=[...document.querySelectorAll('.g-screen')].filter(x=>!x.hidden&&x.offsetHeight>0).map(x=>x.id),G=window.__G||{};const bd=document.querySelector('.bd:not([hidden]), #bd:not([hidden])');return{man:v,host:G.isHost,cand:G.cand,pha:G.st&&G.st.phase,bang:G.st&&G.st.board,bai:G.st&&G.st.bdoc&&(G.st.bdoc.name||G.st.bdoc.k),chude:G.st&&G.st.title,inHist:G.inHist,learn:document.body.classList.contains('learn-on')}}))}
const shot=(c,t)=>c.page.screenshot({path:SH+t+'.png'});
module.exports={client,sleep,st,shot,errs,blocked,bc,socks,ROOM,TJ,close:()=>B&&B.close()};
