// Do devices ka data milana. base = woh haalat jo pichhle sync par dono taraf ek jaisi thi.
// Ginti (puzzles, jeet/haar, rating): dono taraf ki tabdeeli jama hoti hai. Record: jo bara ho. List: dono ka majmua.
import {def} from './store.js';
const keys=(...o)=>[...new Set(o.flatMap(x=>Object.keys(x||{})))];
const add=(l,r,b,first)=>first?Math.max(l||0,r||0):Math.max(0,(r||0)+(l||0)-(b||0));
const max=(l={},r={})=>{const o={};for(const k of keys(l,r))o[k]=Math.max(l[k]||0,r[k]||0);return o};
const counts=(l={},r={},b={},f)=>{const o={};for(const k of keys(l,r)){o[k]={};for(const q of keys(l[k],r[k]))o[k][q]=add(l[k]?.[q],r[k]?.[q],b[k]?.[q],f)}return o};
const htime=h=>h[2]||Date.parse(h[0]);
const hist=(l=[],r=[])=>{const m=new Map;for(const h of[...r,...l])m.set(h[2]||h[0]+'|'+h[1],h);return[...m.values()].sort((a,b)=>htime(a)-htime(b)).slice(-400)};
export function merge(l,r,b){
  if(!r)return l;const D=def();r={...D,...r};l={...D,...l};
  if((l.epoch||0)!=(r.epoch||0)){const w=(l.epoch||0)>(r.epoch||0)?l:r;const s=(l.setAt||0)>=(r.setAt||0)?l:r;return{...w,set:s.set,setAt:s.setAt}}
  const first=!b||(b.epoch||0)!=(l.epoch||0);b=first?D:{...D,...b};const o={...r,epoch:l.epoch||0};
  const S=(l.setAt||0)>(r.setAt||0)?l:r;o.set={...D.set,...S.set};o.setAt=S.setAt||0;
  if(first){const w=(l.pz.n+l.games.length)>(r.pz.n+r.games.length)?l:r;o.rate={...w.rate}}
  else{o.rate={};for(const k of['puzzle','bot'])o.rate[k]=Math.max(100,r.rate[k]+l.rate[k]-b.rate[k])}
  o.hist={puzzle:hist(l.hist.puzzle,r.hist.puzzle),bot:hist(l.hist.bot,r.hist.bot)};
  o.pz={solved:{...r.pz.solved,...l.pz.solved},n:add(l.pz.n,r.pz.n,b.pz.n,first),ok:add(l.pz.ok,r.pz.ok,b.pz.ok,first)};
  o.lv={};for(const k of keys(l.lv,r.lv))o.lv[k]=max(l.lv[k],r.lv[k]);
  o.rush=max(l.rush,r.rush);o.learn=max(l.learn,r.learn);o.daily=max(l.daily,r.daily);o.coord=Math.max(l.coord||0,r.coord||0);
  o.days=counts(l.days,r.days,b.days,first);o.bots=counts(l.bots,r.bots,b.bots,first);
  const g=new Map;for(const x of[...r.games,...l.games])g.set(x.id,x);o.games=[...g.values()].sort((a,c)=>c.id-a.id).slice(0,150);
  // hal ki hui ghalti kisi bhi device par hati ho to dono se hatti hai
  const L=new Set(l.mist.map(x=>x.fen)),R=new Set(r.mist.map(x=>x.fen)),B=new Set(b.mist.map(x=>x.fen)),seen=new Set;
  o.mist=[...l.mist,...r.mist].filter(x=>{if(seen.has(x.fen))return false;seen.add(x.fen);return!(B.has(x.fen)&&!(L.has(x.fen)&&R.has(x.fen)))}).slice(0,120);
  const v=(l.liveAt||0)>(r.liveAt||0)?l:r;o.live=v.live;o.liveAt=v.liveAt||0;if(o.live&&g.has(o.live.id))o.live=null;
  const z=(l.last?.at||0)>(r.last?.at||0)?l:r;if(z.last)o.last=z.last;return o}
