import {Chessground} from '../vendor/chessground.js';
import {Chess,SQUARES} from '../vendor/chess.js';
import {S} from './store.js';
export {Chess};
export const uci=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
export const toUci=m=>m.from+m.to+(m.promotion||'');
export const color=c=>c=='w'?'white':'black';
export function sanLine(fen,pv,n=6){const c=new Chess(fen),o=[];try{for(const u of pv.slice(0,n))o.push(c.move(uci(u)).san)}catch{}return o}
let ac,nb;
const ctx=()=>{ac??=new (window.AudioContext||webkitAudioContext)();if(ac.state!='running')ac.resume?.();return ac};
// Mobile par awaaz pehle touch ke baad hi khulti hai
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(S.set.sound)try{ctx()}catch{}},{passive:true});
const buzz=p=>{if(S.set.vib)try{navigator.vibrate?.(p)}catch{}};
export function snd(k){
  buzz({move:8,cap:18,check:[14,30,14],castle:[8,40,8],ok:[10,30,18],no:[40],win:[20,50,20,50,60],lose:[60],low:12}[k]||0);
  if(!S.set.sound||!S.set.vol)return;try{const a=ctx(),t=a.currentTime+.005,V=(S.set.vol/100)**1.4*1.5;
  if(!nb){nb=a.createBuffer(1,a.sampleRate*.2,a.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  // lakri par lakri: chota shor + bhari thap
  const knock=(at,f,v,q=2.2,d=.05)=>{const n=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();n.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v*V,t+at);g.gain.exponentialRampToValueAtTime(.0006,t+at+d);n.connect(b).connect(g).connect(a.destination);n.start(t+at);n.stop(t+at+d+.01);
    const o=a.createOscillator(),h=a.createGain();o.frequency.setValueAtTime(f*.22,t+at);o.frequency.exponentialRampToValueAtTime(f*.12,t+at+d*1.6);h.gain.setValueAtTime(v*.55*V,t+at);h.gain.exponentialRampToValueAtTime(.0006,t+at+d*1.8);o.connect(h).connect(a.destination);o.start(t+at);o.stop(t+at+d*2)};
  const bell=(at,f,d=.25,v=.13)=>{for(const[m,w]of[[1,1],[2.01,.35],[3.02,.12]]){const o=a.createOscillator(),g=a.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(.0006,t+at);g.gain.exponentialRampToValueAtTime(v*w*V,t+at+.008);g.gain.exponentialRampToValueAtTime(.0006,t+at+d/m);o.connect(g).connect(a.destination);o.start(t+at);o.stop(t+at+d+.02)}};
  ({move(){knock(0,1150,.7)},cap(){knock(0,1900,.75,1.4,.035);knock(.045,780,.95,1.6,.075)},castle(){knock(0,1150,.6);knock(.11,960,.65)},check(){knock(0,1300,.6);bell(.03,740,.3,.12)},promo(){knock(0,1150,.6);[523,659,784].forEach((f,i)=>bell(.05+i*.06,f,.3,.1))},ok(){bell(0,659,.22);bell(.09,988,.38)},no(){knock(0,300,.8,3,.11);knock(.12,240,.6,3,.13)},win(){[523,659,784,1047].forEach((f,i)=>bell(i*.11,f,.55,.13))},lose(){[440,370,294].forEach((f,i)=>bell(i*.17,f,.5,.11))},end(){bell(0,523,.4);bell(.14,523,.5)},low(){knock(0,2300,.35,5,.03)}}[k]||(()=>{}))()}catch{}}
export const sndMove=m=>snd(/[+#]/.test(m.san)?'check':m.promotion?'promo':m.captured?'cap':/^O-O/.test(m.san)?'castle':'move');
const calm=()=>S.set.anim=='off'||matchMedia('(prefers-reduced-motion:reduce)').matches;
export const speed=()=>calm()?0:{fast:120,normal:220,slow:420}[S.set.anim]||220;
export function confetti(){if(calm())return;const d=document.createElement('div');d.className='conf';d.setAttribute('aria-hidden','true');const C=['#e8ad3c','#7fb0f5','#5cc08b','#ef6f61','#eef1f8'];d.innerHTML=Array.from({length:70},(_,i)=>`<i style="left:${Math.random()*100}%;background:${C[i%5]};--x:${(Math.random()*40-20).toFixed()}vw;--r:${(Math.random()*900).toFixed()}deg;animation-delay:${(Math.random()*.5).toFixed(2)}s;animation-duration:${(1.8+Math.random()*1.4).toFixed(2)}s"></i>`).join('');document.body.append(d);setTimeout(()=>d.remove(),3900)}
export class Board{
  constructor(el,o={}){this.el=el;this.o=o;el.innerHTML='<div></div>';
    this.cg=Chessground(el.firstChild,{orientation:o.flip||'white',coordinates:o.coords!==false&&S.set.coords,viewOnly:!!o.viewOnly,animation:{enabled:speed()>0,duration:speed()||1},highlight:{lastMove:true,check:true},
      movable:{free:false,color:undefined,showDests:S.set.dots,events:{after:(a,b)=>this.after(a,b)}},premovable:{enabled:!!o.premove,showDests:S.set.dots},draggable:{showGhost:true,distance:3},drawable:{enabled:!o.viewOnly}});
    this.fx=document.createElement('div');this.fx.className='fx';this.fx.setAttribute('aria-hidden','true');el.append(this.fx);
    this.ro=new ResizeObserver(()=>this.cg.redrawAll());this.ro.observe(el)}
  destroy(){this.ro.disconnect();this.cg.destroy();this.el.innerHTML=''}
  // who: 'white' | 'black' | 'both' | undefined (kaun hila sakta hai)
  set(c,{who,last,shapes=[],squares}={}){this.c=c;const d=new Map();if(who)for(const m of c.moves({verbose:true}))d.set(m.from,[...(d.get(m.from)||[]),m.to]);
    this.who=who;this.cg.set({fen:c.fen(),turnColor:color(c.turn()),check:c.inCheck()?color(c.turn()):false,lastMove:last?[last.from,last.to]:undefined,movable:{color:who,dests:d},highlight:{custom:squares||new Map()}});this.arrows(shapes);
    const k=last?last.from+last.to+c.fen():'';if(k!=this.lk){this.lk=k;this.fx.innerHTML='';if(last&&!this.o.viewOnly&&!calm()){const t=this.dragged?0:speed()*.75;if(last.captured)this.spot(last.to,'burst',t);else this.spot(last.to,'land',t);if(c.isCheckmate())for(const r of c.board())for(const p of r)if(p?.type=='k'&&p.color==c.turn())this.spot(p.square,'mate',t)}this.dragged=0}
    if(this.o.premove&&who==color(c.turn()))this.cg.playPremove()}
  spot(sq,cls,delay=0,txt=''){const i=document.createElement('i');i.className=cls;let x=sq.charCodeAt(0)-97,y=8-sq[1];if(this.orient=='black'){x=7-x;y=7-y}i.style.cssText=`left:${x*12.5}%;top:${y*12.5}%;animation-delay:${delay|0}ms`;i.dataset.sq=sq;if(txt)i.innerHTML=`<b>${txt}</b>`;this.fx.append(i);return i}
  badge(sq,q,sym){if(sym)this.spot(sq,'badge b-'+q,speed(),sym).classList.toggle('edge',(this.orient=='white'?sq[0]=='h':sq[0]=='a'))}
  arrows(a,force){this.cg.setAutoShapes(force||S.set.arrows?a:a.filter(x=>!x.dest))}
  // Arrow mode: ungli ya mouse se teer kheenchna, pieces nahi hilte
  pen(on){this.ov?.remove();this.ov=null;if(!on){this.cg.setShapes([]);return}
    const o=this.ov=document.createElement('div');o.className='pen';this.el.append(o);let a=null;const at=e=>{const r=o.getBoundingClientRect();let x=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);if(x<0||y<0||x>7||y>7)return null;if(this.orient=='black'){x=7-x;y=7-y}return'abcdefgh'[x]+(8-y)};
    const mk=(a,b)=>a==b?{orig:a,brush:'yellow'}:{orig:a,dest:b,brush:'yellow'},cur=()=>this.cg.state.drawable.shapes;let saved=[];
    o.onpointerdown=e=>{e.preventDefault();a=at(e);saved=[...cur()];try{o.setPointerCapture(e.pointerId)}catch{}};o.onpointermove=e=>{const b=a&&at(e);if(b)this.cg.setShapes([...saved,mk(a,b)])};
    o.onpointerup=e=>{const b=a&&at(e);if(b){const n=mk(a,b),h=saved.filter(s=>!(s.orig==n.orig&&s.dest==n.dest));this.cg.setShapes(h.length<saved.length?h:[...saved,n])}a=null};o.onpointercancel=()=>{a=null;this.cg.setShapes(saved)}}
  flip(c){this.cg.set({orientation:c||(this.cg.state.orientation=='white'?'black':'white')});this.fx.innerHTML=''}
  get orient(){return this.cg.state.orientation}
  async after(a,b){const c=this.c,p=c.get(a);let pr;this.dragged=this.cg.state.stats.dragged;
    if(p?.type=='p'&&/[18]/.test(b[1])){pr=S.set.autoq?'q':await this.promo(p.color);if(!pr)return this.set(c,{who:this.who})}
    this.o.onMove?.({from:a,to:b,promotion:pr})}
  promo(col){return new Promise(r=>{const d=document.createElement('div');d.className='promo';d.innerHTML='<div class="cg-wrap">'+['queen','rook','bishop','knight'].map(k=>`<button aria-label="${k}" data-k="${k=='knight'?'n':k[0]}"><piece class="${k} ${color(col)}"></piece></button>`).join('')+'</div>';
    d.onclick=e=>{const k=e.target.closest('button')?.dataset.k;d.remove();r(k)};this.el.append(d);d.querySelector('button').focus()})}
}
export const arrow=(u,b='green')=>({orig:u.slice(0,2),dest:u.slice(2,4),brush:b});
export const ring=(s,b='yellow')=>({orig:s,brush:b});
export function mini(el,fen,flip,last){const c=new Chess(fen);const b=new Board(el,{viewOnly:true,coords:false,flip});b.set(c,{last});return b}
const V={p:1,n:3,b:3,r:5,q:9};
export function captured(c){const n={w:{p:8,n:2,b:2,r:2,q:1},b:{p:8,n:2,b:2,r:2,q:1}};let d=0;for(const r of c.board())for(const p of r)if(p&&p.type!='k'){n[p.color][p.type]--;d+=(p.color=='w'?1:-1)*V[p.type]}
  const G={q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};const s=x=>Object.keys(G).map(k=>G[k].repeat(Math.max(0,n[x][k]))).join('');return{w:s('b')+(d>0?`<i>+${d}</i>`:''),b:s('w')+(d<0?`<i>+${-d}</i>`:'')}}
