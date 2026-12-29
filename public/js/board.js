import {Chessground} from '../vendor/chessground.js';
import {Chess,SQUARES} from '../vendor/chess.js';
import {S,T} from './store.js';
export {Chess};
export const uci=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
export const toUci=m=>m.from+m.to+(m.promotion||'');
export const color=c=>c=='w'?'white':'black';
export function sanLine(fen,pv,n=6){const c=new Chess(fen),o=[];try{for(const u of pv.slice(0,n))o.push(c.move(uci(u)).san)}catch{}return o}
let ac,nb;
const ctx=()=>{ac??=new (window.AudioContext||webkitAudioContext)();if(ac.state!='running')ac.resume?.();decode(ac);return ac};
// Mobile par awaaz pehle touch ke baad hi khulti hai
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(S.set.sound)try{ctx()}catch{}},{passive:true});
// Asli lakri ki recordings. Load na hon to neeche wali banawati awaaz chalti hai
const WOOD={move:5,capture:3,check:2,mate:1},raw={},buf={},lastV={};
for(const k in WOOD)for(let i=1;i<=WOOD[k];i++){const n=k=='mate'?k:k+i;fetch(`sounds/${n}.wav`).then(x=>x.ok?x.arrayBuffer():null).then(b=>{raw[n]=b;if(ac)decode(ac)}).catch(()=>{})}
const decode=a=>{for(const n in raw)if(raw[n]){const b=raw[n];raw[n]=null;a.decodeAudioData(b).then(x=>buf[n]=x).catch(()=>{})}};
// Har dafa alag recording aur zara si alag sur, jaise haath se rakha ho
function wood(a,k,at,v){const N=WOOD[k];let i=1+Math.random()*N|0;if(N>1&&i==lastV[k])i=i%N+1;lastV[k]=i;const b=buf[k=='mate'?k:k+i];if(!b)return false;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.playbackRate.value=k=='mate'?1:.96+Math.random()*.08;g.gain.value=v*(.88+Math.random()*.12)*(S.set.vol/100)**1.4*1.5;s.connect(g).connect(a.destination);s.start(a.currentTime+at);return true}
const buzz=p=>{if(S.set.vib)try{navigator.vibrate?.(p)}catch{}};
export function snd(k){
  buzz({move:8,cap:18,check:[14,30,14],mate:[20,60,30],castle:[8,40,8],ok:[10,30,18],no:[40],win:[20,50,20,50,60],lose:[60],low:12}[k]||0);
  if(!S.set.sound||!S.set.vol)return;try{const a=ctx(),t=a.currentTime+.005,V=(S.set.vol/100)**1.4*1.5;
  if({move:()=>wood(a,'move',0,.75),cap:()=>wood(a,'capture',0,.85),check:()=>wood(a,'check',0,.9),mate:()=>wood(a,'mate',0,.9),castle:()=>wood(a,'move',0,.7)&&wood(a,'move',.13,.75),promo:()=>{wood(a,'move',0,.75);return false}}[k]?.())return;
  if(!nb){nb=a.createBuffer(1,a.sampleRate*.2,a.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  // lakri par lakri: chota shor + bhari thap
  const knock=(at,f,v,q=2.2,d=.05)=>{const n=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();n.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v*V,t+at);g.gain.exponentialRampToValueAtTime(.0006,t+at+d);n.connect(b).connect(g).connect(a.destination);n.start(t+at);n.stop(t+at+d+.01);
    const o=a.createOscillator(),h=a.createGain();o.frequency.setValueAtTime(f*.22,t+at);o.frequency.exponentialRampToValueAtTime(f*.12,t+at+d*1.6);h.gain.setValueAtTime(v*.55*V,t+at);h.gain.exponentialRampToValueAtTime(.0006,t+at+d*1.8);o.connect(h).connect(a.destination);o.start(t+at);o.stop(t+at+d*2)};
  const bell=(at,f,d=.25,v=.13)=>{for(const[m,w]of[[1,1],[2.01,.35],[3.02,.12]]){const o=a.createOscillator(),g=a.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(.0006,t+at);g.gain.exponentialRampToValueAtTime(v*w*V,t+at+.008);g.gain.exponentialRampToValueAtTime(.0006,t+at+d/m);o.connect(g).connect(a.destination);o.start(t+at);o.stop(t+at+d+.02)}};
  ({move(){knock(0,1150,.7)},cap(){knock(0,1900,.75,1.4,.035);knock(.045,780,.95,1.6,.075)},castle(){knock(0,1150,.6);knock(.11,960,.65)},check(){knock(0,1300,.6);bell(.03,740,.3,.12)},mate(){knock(0,1300,.7);knock(.5,700,.7)},promo(){if(!buf.move1)knock(0,1150,.6);[523,659,784].forEach((f,i)=>bell(.05+i*.06,f,.3,.1))},ok(){bell(0,659,.22);bell(.09,988,.38)},no(){knock(0,300,.8,3,.11);knock(.12,240,.6,3,.13)},win(){[523,659,784,1047].forEach((f,i)=>bell(i*.11,f,.55,.13))},lose(){[440,370,294].forEach((f,i)=>bell(i*.17,f,.5,.11))},end(){bell(0,523,.4);bell(.14,523,.5)},low(){knock(0,2300,.35,5,.03)}}[k]||(()=>{}))()}catch{}}
export const sndMove=m=>snd(m.san.endsWith('#')?'mate':m.san.endsWith('+')?'check':m.promotion?'promo':m.captured?'cap':/^O-O/.test(m.san)?'castle':'move');
const calm=()=>S.set.anim=='off'||matchMedia('(prefers-reduced-motion:reduce)').matches;
export const speed=()=>calm()?0:{fast:120,normal:220,slow:420}[S.set.anim]||220;
export function confetti(){if(calm())return;const d=document.createElement('div');d.className='conf';d.setAttribute('aria-hidden','true');const C=['#e8ad3c','#7fb0f5','#5cc08b','#ef6f61','#eef1f8'];d.innerHTML=Array.from({length:70},(_,i)=>`<i style="left:${Math.random()*100}%;background:${C[i%5]};--x:${(Math.random()*40-20).toFixed()}vw;--r:${(Math.random()*900).toFixed()}deg;animation-delay:${(Math.random()*.5).toFixed(2)}s;animation-duration:${(1.8+Math.random()*1.4).toFixed(2)}s"></i>`).join('');document.body.append(d);setTimeout(()=>d.remove(),3900)}
export class Board{
  constructor(el,o={}){this.el=el;this.o=o;el.innerHTML='<div></div>';
    this.cg=Chessground(el.firstChild,{orientation:o.flip||'white',coordinates:o.coords!==false&&S.set.coords,viewOnly:!!o.viewOnly,animation:{enabled:speed()>0,duration:speed()||1},highlight:{lastMove:true,check:true},
      movable:{free:false,color:undefined,showDests:S.set.dots,events:{after:(a,b)=>this.after(a,b)}},premovable:{enabled:!!o.premove,showDests:S.set.dots},draggable:{enabled:false},selectable:{enabled:true},drawable:{enabled:!o.viewOnly}});
    this.fx=document.createElement('div');this.fx.className='fx';this.fx.setAttribute('aria-hidden','true');el.append(this.fx);
    if(!o.viewOnly)this.input();
    this.ro=new ResizeObserver(()=>this.cg.redrawAll());this.ro.observe(el)}
  destroy(){this.off?.abort();this.ro.disconnect();this.cg.destroy();this.el.innerHTML=''}
  // who: 'white' | 'black' | 'both' | undefined (kaun hila sakta hai)
  set(c,{who,last,shapes=[],squares}={}){this.c=c;const d=new Map();if(who)for(const m of c.moves({verbose:true}))d.set(m.from,[...(d.get(m.from)||[]),m.to]);
    this.who=who;this.cg.set({fen:c.fen(),turnColor:color(c.turn()),check:c.inCheck()?color(c.turn()):false,lastMove:last?[last.from,last.to]:undefined,movable:{color:who,dests:d},highlight:{custom:squares||new Map()}});this.arrows(shapes);
    const k=last?last.from+last.to+c.fen():'';if(k!=this.lk){this.lk=k;this.wipe();if(last&&!this.o.viewOnly&&!calm())this.effects(c,last);this.dragged=0}
    if(this.o.premove&&who==color(c.turn()))this.cg.playPremove()}
  wipe(){this.fx.innerHTML='';for(const e of this.el.querySelectorAll('piece.gone'))e.classList.remove('gone')}
  xy(sq){let x=sq.charCodeAt(0)-97,y=8-sq[1];if(this.orient=='black'){x=7-x;y=7-y}return[x,y]}
  effects(c,m){const t=this.dragged?0:speed()*.8;
    // sidhi chaal ka halka sa nishan, aur capture par tukre
    if(!this.dragged){const[a,b]=this.xy(m.from),[x,y]=this.xy(m.to),n=Math.hypot(x-a,y-b),l=document.createElement('u');l.className='trail';l.style.cssText=`left:${(a+.5)*12.5}%;top:${(b+.5)*12.5}%;width:${n*12.5}%;transform:rotate(${Math.atan2(y-b,x-a)}rad);animation-duration:${speed()*2.2}ms`;this.fx.append(l)}
    if(m.captured){const s=this.spot(m.to,'burst',t);s.innerHTML=Array.from({length:9},(_,i)=>`<s style="--a:${i*40+Math.random()*24|0}deg;--d:${70+Math.random()*60|0}%;animation-delay:${t|0}ms"></s>`).join('')}else this.spot(m.to,'land',t);
    if(m.promotion)this.spot(m.to,'promoted',t);
    if(c.inCheck())for(const r of c.board())for(const p of r)if(p?.type=='k'&&p.color==c.turn())this.king(c,p.square,p.color,c.isCheckmate(),t)}
  // Check: hamla karne wale piece se king tak roshni ki lakeer, aur king par halka sa jhatka.
  // Checkmate: board madham, roshni sirf king par, king dheere se gir jata hai, phir naam wali patti.
  king(c,sq,k,mate,t){const el=[...this.el.querySelectorAll('cg-board piece')].find(e=>e.cgKey==sq),[x,y]=this.xy(sq);
    if(mate){const d=document.createElement('div');d.className='mdim';d.style.cssText=`--x:${(x+.5)*12.5}%;--y:${(y+.5)*12.5}%;animation-delay:${t}ms`;this.fx.append(d)}
    for(const a of c.attackers(sq,k=='w'?'b':'w')){const[u,v]=this.xy(a),n=Math.hypot(x-u,y-v),b=document.createElement('u');b.className='beam'+(mate?' m':'');b.style.cssText=`left:${(u+.5)*12.5}%;top:${(v+.5)*12.5}%;width:${n*12.5}%;transform:rotate(${Math.atan2(y-v,x-u)}rad);animation-delay:${t}ms`;this.fx.append(b)}
    const s=this.spot(sq,mate?'mate':'chk',t),p=document.createElement('piece');p.className='king '+color(k);p.style.animationDelay=t+(mate?170:120)+'ms';s.append(p);el?.classList.add('gone');
    if(mate){const b=document.createElement('div');b.className='mban';b.style.animationDelay=t+750+'ms';b.innerHTML=`<div><b>Checkmate</b><span>${k=='w'?T('Black jeet gaya','Black wins'):T('White jeet gaya','White wins')}</span></div>`;this.fx.append(b)}
    else setTimeout(()=>{if(s.isConnected){el?.classList.remove('gone');p.remove()}},t+660)}
  // Khane se khana: dabana, kheenchna, ya dono (S.set.input). Kheenchte waqt piece ungli ke upar aata hai aur qareebi legal khane par baithta hai.
  input(){const el=this.el,cg=this.cg,off=this.off=new AbortController,on=(t,f,o={})=>el.addEventListener(t,f,{capture:true,signal:off.signal,...o});let d=null;
    const st=cg.state,box=()=>el.firstChild.getBoundingClientRect();
    const at=(x,y)=>{const b=box();let i=(x-b.left)/b.width*8,j=(y-b.top)/b.height*8;return{i,j,in:i>=0&&j>=0&&i<8&&j<8}};
    const name=(i,j)=>{if(this.orient=='black'){i=7-i;j=7-j}return'abcdefgh'[i]+(8-j)};
    const mine=k=>{const p=st.pieces.get(k);return p&&(st.movable.color=='both'||st.movable.color==p.color)&&(p.color==st.turnColor||st.premovable.enabled)?p:null};
    const dests=k=>{const p=st.pieces.get(k);return p.color==st.turnColor?st.movable.dests?.get(k)||[]:st.premovable.dests||[]};
    const blockTap=e=>{if(S.set.input=='drag'&&e.target.closest('cg-board')&&!(e.button>0)){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}};on('touchstart',blockTap,{passive:false});on('mousedown',blockTap);
    const pick=k=>{if(st.selected!=k){const w=st.selectable.enabled;st.selectable.enabled=true;st.selected=undefined;cg.selectSquare(k);st.selectable.enabled=w}};
    // Mouse par board ka asli piece hi hilta hai (copy nahi): us ki tasveer pehle se bani hoti hai, is liye tez drag mein bhi ghayab nahi hota
    const clear=keep=>{if(!d)return;if(d.p){d.p.classList.remove('dragging');if(!keep&&d.p.cgKey==d.k)d.p.style.transform=d.home}d.f?.remove();d.g?.remove();el.querySelectorAll('piece.lifted').forEach(x=>x.classList.remove('lifted'));el.classList.remove('dragging');d=null};this.stopDrag=()=>clear();
    on('pointerdown',e=>{if(!e.isPrimary||e.button>0||!e.target.closest('cg-board')||this.ov)return;const p=at(e.clientX,e.clientY);if(!p.in)return;const k=name(p.i|0,p.j|0),pc=mine(k);if(!pc)return;d={k,pc,x:e.clientX,y:e.clientY,id:e.pointerId,touch:e.pointerType!='mouse'};if(S.set.input=='drag')pick(k);else if(S.set.input=='click')d=null});
    const target=(x,y)=>{const p=at(x,y);if(p.i<-.6||p.j<-.6||p.i>8.6||p.j>8.6)return null;const i=Math.floor(p.i),j=Math.floor(p.j),raw=p.in?name(i,j):null;if(raw==d.k)return null;if(d.ds.includes(raw))return raw;
      // chuk jane par sab se qareebi legal khana (touch par zyada narmi)
      let best=null,bd=d.touch?.92:.62;for(const q of d.ds){const[a,b]=this.xy(q),z=Math.hypot(a+.5-p.i,b+.5-p.j);if(z<bd){bd=z;best=q}}return best};
    const move=(x,y)=>{const b=box(),q=b.width/8,big=d.touch&&S.set.lift;if(d.p)d.p.style.transform=`translate(${x-b.left-q/2}px,${y-b.top-q/2}px)`;else d.f.style.transform=`translate(${x-b.left-q/2}px,${y-b.top-q/2-(big?q*1.05:0)}px) scale(${big?1.7:1.12})`;const t=target(x,y);if(t!=d.t){d.t=t;if(t){const[a,c]=this.xy(t);d.g.style.cssText=`--x:${a};--y:${c}`;d.g.className='aim'+(d.touch?' touch':'');if(d.touch)buzz(5)}else d.g.className='aim none'}};
    on('pointermove',e=>{if(!d||e.pointerId!=d.id)return;if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<(d.touch?7:3))return;d.on=1;pick(d.k);d.ds=dests(d.k);
        const pe=[...el.querySelectorAll('cg-board piece')].find(z=>z.cgKey==d.k);if(!d.touch&&pe){d.p=pe;d.home=pe.style.transform;pe.classList.remove('anim');pe.classList.add('dragging')}else pe?.classList.add('lifted');d.g=document.createElement('div');d.g.className='aim none';d.g.innerHTML='<i></i><b></b><em></em>';(d.p?el.querySelector('cg-board'):el).append(d.g);if(!d.p){d.f=document.createElement('div');d.f.className='float cg-wrap';d.f.innerHTML=`<piece class="${d.pc.role} ${d.pc.color}"></piece>`;el.append(d.f)}el.classList.add('dragging');try{el.setPointerCapture(e.pointerId)}catch{}}
      move(e.clientX,e.clientY)},{passive:true});
    on('pointerup',e=>{if(!d||e.pointerId!=d.id)return;if(!d.on){if(S.set.input=='drag')cg.selectSquare(null);d=null;return}move(e.clientX,e.clientY);const{k,t,pc}=d;clear(t&&pc.color==st.turnColor);cg.selectSquare(null);if(!t)return;
      if(pc.color!=st.turnColor){st.premovable.dests=undefined;const w=st.selectable.enabled;st.selectable.enabled=true;cg.selectSquare(k);cg.selectSquare(t);st.selectable.enabled=w;return}
      const an=st.animation.enabled;st.animation.enabled=false;cg.move(k,t);st.animation.enabled=an;this.dragged=1;this.after(k,t)});
    on('pointercancel',()=>{clear();cg.selectSquare(null)})}
  spot(sq,cls,delay=0,txt=''){const i=document.createElement('i');i.className=cls;let x=sq.charCodeAt(0)-97,y=8-sq[1];if(this.orient=='black'){x=7-x;y=7-y}i.style.cssText=`left:${x*12.5}%;top:${y*12.5}%;animation-delay:${delay|0}ms`;i.dataset.sq=sq;if(txt)i.innerHTML=`<b>${txt}</b>`;this.fx.append(i);return i}
  glow(){if(!calm()){this.el.classList.remove('won');void this.el.offsetWidth;this.el.classList.add('won')}}
  badge(sq,q,sym){if(sym)this.spot(sq,'badge b-'+q,speed(),sym).classList.toggle('edge',(this.orient=='white'?sq[0]=='h':sq[0]=='a'))}
  arrows(a,force){this.cg.setAutoShapes(force||S.set.arrows?a:a.filter(x=>!x.dest))}
  // Arrow mode: ungli ya mouse se teer kheenchna, pieces nahi hilte
  pen(on){this.ov?.remove();this.ov=null;if(!on){this.cg.setShapes([]);return}
    const o=this.ov=document.createElement('div');o.className='pen';this.el.append(o);let a=null;const at=e=>{const r=o.getBoundingClientRect();let x=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);if(x<0||y<0||x>7||y>7)return null;if(this.orient=='black'){x=7-x;y=7-y}return'abcdefgh'[x]+(8-y)};
    const mk=(a,b)=>a==b?{orig:a,brush:'yellow'}:{orig:a,dest:b,brush:'yellow'},cur=()=>this.cg.state.drawable.shapes;let saved=[];
    o.onpointerdown=e=>{e.preventDefault();a=at(e);saved=[...cur()];try{o.setPointerCapture(e.pointerId)}catch{}};o.onpointermove=e=>{const b=a&&at(e);if(b)this.cg.setShapes([...saved,mk(a,b)])};
    o.onpointerup=e=>{const b=a&&at(e);if(b){const n=mk(a,b),h=saved.filter(s=>!(s.orig==n.orig&&s.dest==n.dest));this.cg.setShapes(h.length<saved.length?h:[...saved,n])}a=null};o.onpointercancel=()=>{a=null;this.cg.setShapes(saved)}}
  flip(c){this.stopDrag?.();this.cg.set({orientation:c||(this.cg.state.orientation=='white'?'black':'white')});this.wipe()}
  get orient(){return this.cg.state.orientation}
  async after(a,b){const c=this.c,p=c.get(a);let pr;
    if(p?.type=='p'&&/[18]/.test(b[1])){pr=S.set.autoq?'q':await this.promo(p.color);if(!pr)return this.set(c,{who:this.who})}
    this.o.onMove?.({from:a,to:b,promotion:pr})}
  promo(col){return new Promise(r=>{const d=document.createElement('div');d.className='promo';const NM={queen:'Queen',rook:'Rook',bishop:'Bishop',knight:'Knight'};d.innerHTML=`<div class="pbox" role="group" aria-label="${T('Pawn kya bane?','Promote to')}"><b>${T('Pawn kya bane?','Promote to')}</b>${Object.keys(NM).map(k=>`<button aria-label="${NM[k]}" data-k="${k=='knight'?'n':k[0]}"><piece class="${k} ${color(col)}"></piece><span>${NM[k]}</span></button>`).join('')}</div>`;
    d.onclick=e=>{const k=e.target.closest('button')?.dataset.k;d.remove();r(k)};this.el.append(d);d.querySelector('button').focus()})}
}
export const arrow=(u,b='green')=>({orig:u.slice(0,2),dest:u.slice(2,4),brush:b});
export const ring=(s,b='yellow')=>({orig:s,brush:b});
export function mini(el,fen,flip,last){const c=new Chess(fen);const b=new Board(el,{viewOnly:true,coords:false,flip});b.set(c,{last});return b}
const V={p:1,n:3,b:3,r:5,q:9};
export function captured(c){const n={w:{p:8,n:2,b:2,r:2,q:1},b:{p:8,n:2,b:2,r:2,q:1}};let d=0;for(const r of c.board())for(const p of r)if(p&&p.type!='k'){n[p.color][p.type]--;d+=(p.color=='w'?1:-1)*V[p.type]}
const s=x=>Object.keys(RN).filter(k=>k!='k').sort((a,b)=>V[a]-V[b]).map(k=>`<piece class="${color(x)} ${RN[k]}"></piece>`.repeat(Math.max(0,n[x][k]))).join('');return{w:s('b')+(d>0?`<i>+${d}</i>`:''),b:s('w')+(d<0?`<i>+${-d}</i>`:'')}}

// Halki tasveer: poora board nahi, sirf HTML (list ke cards ke liye)
const RN={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
export function thumb(fen,flip){const c=new Chess(fen);let h='';for(const r of c.board())for(const p of r)if(p){let x=p.square.charCodeAt(0)-97,y=8-p.square[1];if(flip){x=7-x;y=7-y}h+=`<piece class="${color(p.color)} ${RN[p.type]}" style="left:${x*12.5}%;top:${y*12.5}%"></piece>`}return`<span class="thumb cg-wrap" aria-hidden="true"><cg-board>${h}</cg-board></span>`}
export function after(moves){const c=new Chess();for(const m of moves.split(' '))c.move(m);return c.fen()}
