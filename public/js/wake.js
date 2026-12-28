// Board khula ho to phone ki screen on rakhna (Screen Wake Lock API).
// Koi setInterval nahi: phone ko ek dafa kaha jata hai, phir sirf board khulne/band hone, app ke samne aane aur touch par kaam hota hai.
import {S} from './store.js';
export const canWake='wakeLock'in navigator;
const IDLE=10*60e3;// itni der koi touch na ho to phone apne mutabiq so sakta hai, taake battery khatam na ho
let on=false,lock=null,asking=false,timer=0,last=0;
const want=()=>on&&S.set.awake&&document.visibilityState=='visible'&&Date.now()-last<IDLE;
const drop=()=>{clearTimeout(timer);timer=0;const l=lock;lock=null;l?.release().catch(()=>{})};
// Har touch par naya timer nahi banta: ek hi timer poora hone par dekhta hai ke aakhri touch kab tha
const arm=()=>{if(!timer)timer=setTimeout(()=>{timer=0;const left=IDLE-(Date.now()-last);if(!lock)return;left>0?arm():drop()},Math.max(1000,IDLE-(Date.now()-last)))};
async function hold(){if(!canWake||lock||asking||!want())return;asking=true;
  try{const l=await navigator.wakeLock.request('screen');if(!want())l.release().catch(()=>{});else{lock=l;arm();l.addEventListener('release',()=>{if(lock==l){lock=null;clearTimeout(timer);timer=0}})}}catch{/* battery saver waghera ne mana kiya: agle touch par dobara */}finally{asking=false}}
export function keepAwake(v){on=v;if(v){last=Date.now();hold()}else drop()}
export const refresh=()=>{if(S.set.awake){last=Date.now();hold()}else drop()};
if(canWake){document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'){last=Date.now();hold()}});
  addEventListener('pointerdown',()=>{last=Date.now();if(on&&!lock)hold()},{passive:true,capture:true})}
