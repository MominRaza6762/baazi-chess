import {Chess,uci,toUci} from './board.js';
import {win,neg} from './engine.js';
import {T} from './store.js';
const V={p:1,n:3,b:3,r:5,q:9,k:0};
export const N={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
export const Q={brilliant:['!!','Brilliant!'],best:['★','Best move'],excellent:['',T(`Bohot achha`,`Excellent`)],good:['',T(`Achha move`,`Good move`)],book:['','Book move'],inaccuracy:['?!',T(`Thori si chook`,`Inaccuracy`)],mistake:['?',T(`Ghalti`,`Mistake`)],blunder:['??','Blunder']};
let book=null,names=null;
export async function loadBook(){if(book)return;try{const o=await(await fetch('data/openings.json')).json();const b=new Set,n=new Map,x=new Map;
  for(const[l,e,t]of o){n.set(l,[e,t]);const m=l.split(' ');for(let i=0;i<m.length;i++){const k=m.slice(0,i).join(' ');b.add(m.slice(0,i+1).join(' '));if(!x.has(k))x.set(k,new Map);x.get(k).set(m[i],(x.get(k).get(m[i])||0)+1)}}book=b;names=n;next=x}catch{}}
let next=null;
export const isBook=s=>!!book?.has(s.join(' '));
export const bookNext=s=>next?.get(s.join(' '));
export function opening(s){if(!names)return null;for(let i=Math.min(s.length,36);i>0;i--){const n=names.get(s.slice(0,i).join(' '));if(n)return n}return null}
const mat=(c,x)=>{let s=0;for(const r of c.board())for(const p of r)if(p)s+=(p.color==x?1:-1)*V[p.type];return s};
// before: move se pehle ka analysis (chalne wale ke hisaab se). after: move ke baad (opponent ke hisaab se)
export function judge(fen,mv,before,after,hist){
  const c=new Chess(fen),me=c.turn(),m=c.move(mv),b0=before.lines[0],a0=after.lines[0];
  // khela hua move pehli search mein bhi tha to usi search ka score lein: dono number ek hi gehrai ke hote hain
  const inl=before.lines.find(l=>l.pv[0]==toUci(m));const wb=win(b0),wa=inl&&!after.over&&!after.deep?(win(inl)+100-win(a0))/2:100-win(a0),loss=Math.max(0,wb-wa),best=b0?.pv[0],isBest=best==toUci(m)||c.isCheckmate();
  let q=loss<2?'excellent':loss<5?'good':loss<10?'inaccuracy':loss<20?'mistake':'blunder';
  if(isBest)q='best';else if(hist&&loss<8&&isBook(hist))q='book';
  if((isBest||loss<1.5)&&wb<92&&wa>45&&!c.isGameOver()&&sac(c,m,me))q='brilliant';
  if(isBest&&hist&&isBook(hist)&&q!='brilliant')q='book';
  return{q,loss,acc:Math.max(0,Math.min(100,103.1668*Math.exp(-.04354*(isBest?0:loss))-3.1669)),best,san:m.san,score:neg(a0),me,text:explain(fen,m,q,before,after,c,me)}}
function sac(c,m,me){if(m.piece=='p'||V[m.piece]<=V[m.captured||'p'])return false;const op=me=='w'?'b':'w';
  // kya opponent waqai isay sasta kha sakta hai?
  const t=c.moves({verbose:true}).filter(x=>x.to==m.to&&x.captured);if(!t.length)return false;
  const low=Math.min(...t.map(x=>x.piece=='k'?0:V[x.piece]));const def=c.attackers(m.to,me).length;return(!def||low<V[m.piece])&&V[m.piece]-V[m.captured||'p']>=(def?2:3)}
function swing(c,pv,me){const d=new Chess(c.fen()),s=mat(d,me);let last=s,quiet=0,first=null;for(const u of pv.slice(0,7)){let x;try{x=d.move(uci(u))}catch{break}if(x.captured||x.promotion){quiet=0;first??=x}else quiet++;last=mat(d,me);if(quiet>=2)break}return{n:last-s,first}}
function forks(c,m){const a=[];const s=c.get(m.to);if(!s)return a;for(const r of c.board())for(const p of r)if(p&&p.color!=s.color&&c.attackers(p.square,s.color).includes(m.to)){if(p.type=='k'||V[p.type]>V[s.type]||(V[p.type]>=3&&!c.attackers(p.square,p.color).length))a.push(N[p.type])}return a}
function why(fen,u){const c=new Chess(fen);let m;try{m=c.move(uci(u))}catch{return''}
  if(c.isCheckmate())return T(`yeh seedha mate hai`,`it is checkmate`);if(m.isKingsideCastle?.()||m.isQueensideCastle?.())return T(`king mehfooz hota hai aur rook khel mein aata hai`,`the king gets safe and the rook joins the game`);
  const f=forks(c,m);if(f.length>1)return T(`${f.slice(0,2).join(' aur ')} par ek saath hamla (fork)`,`it attacks the ${f.slice(0,2).join(' and ')} at once (fork)`);
  if(m.captured){const d=c.attackers(m.to,c.turn()).length;return d?T(`${N[m.captured]} ko capture karta hai`,`it captures the ${N[m.captured]}`):T(`free ${N[m.captured]} mil jata hai`,`it wins a free ${N[m.captured]}`)}
  if(m.promotion)return T(`pawn queen ban jata hai`,`the pawn promotes`);if(c.inCheck())return T(`check ke saath pehal aap ke haath mein rehti hai`,`the check keeps the initiative`);
  if('nb'.includes(m.piece)&&/[18]/.test(m.from[1]))return T(`${N[m.piece]} ko khel mein lata hai`,`it develops the ${N[m.piece]}`);
  if(m.piece=='p'&&'de'.includes(m.to[0])&&'45'.includes(m.to[1]))return T(`center par qabza karta hai`,`it takes space in the center`);
  if(m.piece=='r')return T(`rook ko zyada kaam wali jagah deta hai`,`it puts the rook on a more active square`);if(m.piece=='k')return T(`king ko behtar khane par le jata hai`,`it improves the king`);return''}
export const reason=why;
function explain(fen,m,q,before,after,c,me){
  if(c.isCheckmate())return T(`Checkmate! Game khatam.`,`Checkmate! Game over.`);if(c.isStalemate())return T(`Stalemate: opponent ke paas koi legal move nahi, is liye game draw. Jeet rahe hon to us ke liye ek move zaroor chhorein.`,`Stalemate: the opponent has no legal move, so it is a draw. When winning, always leave them a move.`);
  const b=before.lines[0],a=after.lines[0],bad=['inaccuracy','mistake','blunder'].includes(q);let bs='';if(b?.pv[0])try{bs=new Chess(fen).move(uci(b.pv[0])).san}catch{}
  const bw=b?.pv[0]?why(fen,b.pv[0]):'';const better=bs&&bs!=m.san?T(` Behtar tha ${bs}${bw?`: ${bw}`:''}.`,` Better was ${bs}${bw?`: ${bw}`:''}.`):'';
  if(bad){let r='';if(a?.pv[0])try{const d=new Chess(c.fen()),x=d.move(uci(a.pv[0]));const sw=swing(c,a.pv,me),f=forks(d,x);
      if(a.mate>0)r=a.mate==1?T(`Ab opponent ${x.san} se agle hi move mein mate kar deta hai.`,`Now the opponent mates next move with ${x.san}.`):T(`Ab opponent ${a.mate} moves mein mate kar sakta hai, ${x.san} se shuru.`,`Now the opponent can force mate in ${a.mate}, starting with ${x.san}.`);
      else if(b?.mate>0)r=T(`Aap ke paas ${b.mate} move ka mate tha, woh nikal gaya.`,`You had a mate in ${b.mate} and it slipped away.`);
      else if(sw.n<=-1&&x.captured)r=c.attackers(x.to,me).length?T(`${x.san} ke baad exchange mein aap ko nuqsan hota hai (${-sw.n} point).`,`After ${x.san} you lose the exchange (${-sw.n} points).`):T(`Aap ka ${N[x.captured]} ${x.to} par be-sahara hai: ${x.san} se free mein chala jata hai.`,`Your ${N[x.captured]} on ${x.to} is undefended: ${x.san} takes it for free.`);
      else if(sw.n<=-1&&f.length>1)r=T(`${x.san} fork hai: ${f.slice(0,2).join(' aur ')} par ek saath hamla.`,`${x.san} is a fork, hitting the ${f.slice(0,2).join(' and ')} at once.`);
      else if(sw.n<=-1)r=T(`${x.san} ke baad aap ${-sw.n} point ka material kho dete hain.`,`After ${x.san} you lose ${-sw.n} points of material.`);
      else{const g=swing(new Chess(fen),b.pv,me);if(g.n>=2)r=T(`Is se nuqsan nahi hua, lekin ${g.n} point jeetne ka mauqa nikal gaya.`,`Nothing was lost, but you missed a chance to win ${g.n} points.`);
        else if(m.piece=='q'&&+fen.split(' ')[5]<7)r=T(`Queen jaldi bahar aa gayi. Opponent usay bhagate hue apne pieces nikaal lega.`,`The queen came out early. The opponent will chase it while developing.`);
        else r=T(`Opponent ka achha jawab ${x.san} hai, aur us ki position aasan ho jati hai.`,`The opponent has the strong reply ${x.san}, which makes their game easier.`)}}catch{}
    return r+better}
  if(q=='brilliant')return T(`Aap ne material qurbaan kiya aur engine bhi maanta hai ke yeh sahi hai. Zabardast.`,`You sacrificed material and the engine agrees it works. Superb.`);
  const w=why(fen,toUci(m));const k=w?w[0].toUpperCase()+w.slice(1)+'.':'';
  if(q=='book')return T(`Opening theory ka jana mana move. `,`A known opening theory move. `)+k;
  if(q=='best')return k||T(`Engine ki pehli pasand bhi yahi hai.`,`This is the engine\u2019s first choice too.`);
  return(k||T(`Position mazboot rehti hai.`,`The position stays solid.`))+(bs&&bs!=m.san&&q=='good'?T(` ${bs} thora aur behtar tha.`,` ${bs} was slightly better.`):'')}
