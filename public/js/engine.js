// Stockfish 19 (lite) ek Web Worker mein. Ek waqt mein ek search; baaqi line mein.
import {S} from './store.js';
let w,ready,q=Promise.resolve(),onl=()=>{};
export let failed=false;
function boot(){return ready??=new Promise((res,rej)=>{
  try{w=new Worker('vendor/stockfish/stockfish-19-lite-single.js')}catch(e){failed=true;return rej(e)}
  const t=setTimeout(()=>{failed=true;rej(new Error('engine timeout'))},45000);
  w.onerror=e=>{failed=true;clearTimeout(t);rej(new Error('engine'))};
  w.onmessage=e=>{const l=typeof e.data=='string'?e.data:'';if(l=='uciok'){clearTimeout(t);w.postMessage('setoption name Hash value '+((navigator.deviceMemory||4)>=4?64:24));res()}else onl(l)};
  w.postMessage('uci')})}
export const warm=()=>boot().catch(()=>{});
let live=0;
// Kitni gehrai tak sochna hai. Depth ya waqt, jo pehle poora ho: tez phone gehra sochta hai, halka phone latakta nahi
const LV={fast:.55,normal:1,deep:2.2};
export const think=(depth,ms)=>{const k=LV[S.set.eng]||1;return{depth:Math.round(depth+(k>1?3:k<1?-2:0)),movetime:Math.round(ms*k)}};
export function stop(){if(live)w?.postMessage('stop')}
// lines ka score us taraf ke hisaab se hai jis ki baari hai
export function go(pos,o={}){
  // Chess object mile to poori game ki history bhi jati hai, taake engine repetition samjhe
  let fen=pos,mv='';if(typeof pos!='string'){const h=pos.history({verbose:true});fen=h.length?h[0].before:pos.fen();if(h.length)mv=' moves '+h.map(m=>m.lan||m.from+m.to+(m.promotion||'')).join(' ')}
  const run=async()=>{await boot();if(o.cancelled?.())return null;
    return new Promise(res=>{const L=[];live=1;
      onl=l=>{if(l.startsWith('info')){const m=l.match(/ depth (\d+).*? multipv (\d+) score (cp|mate) (-?\d+)( \w+bound)?.*? pv (.+)/);if(m&&!m[5]){L[m[2]-1]={d:+m[1],[m[3]]:+m[4],pv:m[6].trim().split(' ')};if(o.on&&+m[2]==(o.multipv||1))o.on(L.filter(Boolean))}}
        else if(l.startsWith('bestmove')){live=0;onl=()=>{};res({lines:L.filter(Boolean),best:l.split(' ')[1]})}};
      const p=s=>w.postMessage(s);
      p('setoption name MultiPV value '+(o.multipv||1));p('setoption name UCI_LimitStrength value '+(o.elo?'true':'false'));if(o.elo)p('setoption name UCI_Elo value '+o.elo);
      p('position fen '+fen+mv);p('go'+(o.depth?' depth '+o.depth:'')+(o.movetime?' movetime '+o.movetime:''))})};
  const r=q.then(run,run);q=r.catch(()=>{});return r}
export const win=s=>!s?50:s.mate!==undefined?(s.mate>0?100:0):50+50*(2/(1+Math.exp(-.00368208*Math.max(-1500,Math.min(1500,s.cp))))-1);
export const neg=s=>s.mate!==undefined?{mate:-s.mate}:{cp:-s.cp};
export const fmt=s=>s.mate!==undefined?(s.mate<0?'-':'')+'M'+Math.abs(s.mate):(s.cp>=0?'+':'')+(s.cp/100).toFixed(1);
// position ka score us taraf ke hisaab se jis ki baari hai; khatam game bhi sambhalta hai
export async function evalPos(c,o){if(c.isCheckmate())return{lines:[{mate:-0.5,pv:[]}],over:1};if(c.isGameOver())return{lines:[{cp:0,pv:[]}],over:1};return go(c,o)}
// Move ko jaanchna: pehle aam gehrai par, aur agar ghalti lage to ilzaam se pehle dobara gehra check
export async function verify(before,c0,c1,o){const d=think(20,2200);const b=await evalPos(c0,{...o,...d,multipv:2});if(!b)return null;const a=await evalPos(c1,{...o,...d});return a&&{before:b,after:a}}
