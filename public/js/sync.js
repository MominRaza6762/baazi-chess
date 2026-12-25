// Login aur khud-ba-khud sync. Data pehle localStorage mein jata hai, phir server par: internet na ho to bhi kuch nahi khota.
import {S,save,onSave,adopt,meta,setMeta,wipe} from './store.js';
import {merge} from './merge.js';
export let status='idle',at=0,mode='cloud';// mode: cloud | local (jab API maujood nahi)
let timer,busy=null,again=false,dirty=false,need=()=>{},fails=0;
const set=s=>{status=s;dispatchEvent(new CustomEvent('sync',{detail:s}))};
const api=async(p,o={})=>{const c=new AbortController,t=setTimeout(()=>c.abort(),20000);try{const r=await fetch('api/'+p,{credentials:'same-origin',cache:'no-store',signal:c.signal,...o});const j=/json/.test(r.headers.get('content-type')||'')?await r.json():null;return{code:r.status,j}}finally{clearTimeout(t)}};
const post=(p,b)=>api(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
const snap=()=>JSON.parse(JSON.stringify(S));
// Server ka data lekar milana. Pichhla push pohanch gaya tha lekin jawab nahi aaya ho to mids se pata chal jata hai.
function absorb(d){const m=meta();let base=m.base;if(m.pend&&d.mids?.includes(m.pend.mid))base=m.pend.snap;
  const o=adopt(merge(snap(),d.state,base));setMeta({rev:d.rev,base:d.state,ok:1});if(o.lang||o.live||d.state)dispatchEvent(new CustomEvent('synced',{detail:o}))}
const same=(a,b)=>JSON.stringify(a)==JSON.stringify(b);
async function cycle(){
  const m=meta();const r=await api('state?rev='+(m.rev||0));
  if(r.code==404||(r.code==200&&!r.j)){mode='local';set('local');return'local'}
  if(r.code==401){set('login');need(null);return'login'}
  if(r.code!=200)throw Object.assign(new Error('api'),{j:r.j});
  if(!r.j.same)absorb(r.j);else if(m.pend&&!m.ok)setMeta({...m,ok:1});
  for(let i=0;i<5;i++){const n=meta(),s=snap();if(n.rev&&same(s,n.base))break;
    const mid=crypto.randomUUID?.()||Date.now()+'-'+Math.random();setMeta({...n,pend:{mid,snap:s}});
    const p=await post('state',{rev:n.rev||0,state:s,mid});
    if(p.code==200){setMeta({rev:p.j.rev,base:s,ok:1});break}
    if(p.code==409){absorb(p.j);continue}
    if(p.code==401){set('login');need(null);return'login'}
    throw Object.assign(new Error('api'),{j:p.j})}
  at=Date.now();fails=0;set('ok');return'ok'}
export function sync(){if(mode=='local')return Promise.resolve('local');if(busy){again=true;return busy}clearTimeout(timer);dirty=false;set('busy');
  return busy=cycle().catch(e=>{fails++;dirty=true;set('off');if(e.j?.error=='env')need(e.j);return'off'}).finally(()=>{busy=null;if(again||(dirty&&fails&&fails<6)){again=false;timer=setTimeout(sync,fails?Math.min(60000,4000*2**fails):300)}})}
export async function login(username,password){const r=await post('login',{username,password});if(r.code==200){mode='cloud';return{ok:1,first:await sync()}}return{ok:0,error:r.j?.error||'server',missing:r.j?.missing}}
export async function logout(){if(await sync()!='ok')return false;await post('logout',{});wipe();return true}
export const known=()=>!!meta().ok;
export function start(onNeed){need=onNeed;onSave(()=>{dirty=true;if(mode!='local'){clearTimeout(timer);timer=setTimeout(sync,1500)}});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'||dirty)sync()});addEventListener('online',()=>{fails=0;sync()});addEventListener('pagehide',()=>{if(dirty)sync()});
  setInterval(()=>{if(document.visibilityState=='visible'&&status!='login'&&navigator.onLine)sync()},15000);return sync()}
