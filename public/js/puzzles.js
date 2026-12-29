import {S,T,save,elo,mark,day,daynum} from './store.js';
import {Chess,uci,toUci,arrow,ring,snd,sndMove,color,sanLine,confetti} from './board.js';
import {$,stage,page,actions,btn,ic,link,say,toast,esc} from './ui.js';
import {TACTICS,PLANETHEMES as TH} from './content.js';
import {go,win,evalPos} from './engine.js';
import {reason} from './coach.js';
import {dialog} from './look.js';
const mem={};
export const LV=60,PER=20,lvRate=n=>400+(n-1)*40;
export function bucket(r){r=Math.max(400,Math.min(3100,Math.floor(r/100)*100));return mem[r]??=fetch(`data/p/${r}.json`).then(x=>{if(!x.ok)throw 0;return x.json()}).catch(e=>{delete mem[r];throw new Error(T(`Puzzles load nahi hue. Internet check karein.`,`Puzzles did not load. Check your internet.`))})}
export async function pick(r,theme,avoid={}){
  for(const d of[0,-100,100,-200,200,300,-300,400,-400,600,-500]){const x=r+d;if(x<400||x>=3200)continue;const b=(await bucket(x)).filter(p=>(!theme||(' '+p[4]+' ').includes(' '+theme+' '))&&!S.pz.solved[p[0]]&&!avoid[p[0]]&&Math.abs(p[3]-r)<700);if(b.length)return b[Math.random()*b.length|0]}
  const b=(await bucket(r));return b[Math.random()*b.length|0]}
// Mushkil ka chunao: auto = apni rating ke mutabiq, warna sirf is had ke puzzles
export const DIF=[['auto','Auto',0,0,T('Meri rating','My rating')],['easy',T('Aasan','Easy'),400,1000,'400 - 1000'],['medium',T('Darmiyana','Medium'),1000,1500,'1000 - 1500'],['hard',T('Mushkil','Hard'),1500,2000,'1500 - 2000'],['vhard',T('Bohot mushkil','Very hard'),2000,2500,'2000 - 2500'],['master','Master',2500,3200,'2500+']];
const dif=()=>DIF.find(d=>d[0]==S.set.pzd)||DIF[0];
const difs=()=>`<div class="dif">${DIF.map(([k,t,,,r],i)=>`<button data-dif="${k}" aria-pressed="${dif()[0]==k}"><i aria-hidden="true">${i?[1,2,3,4,5].map(n=>`<u class="${n<=i?'f':''}" style="height:${3+n*2.7}px"></u>`).join(''):ic('target')}</i>${t}<span class="num">${r}</span></button>`).join('')}</div>`;
const setDif=k=>{S.set.pzd=k;save()};
export async function pickDif(theme,seen={}){const[k,,lo,hi]=dif();if(k=='auto')return pick(S.rate.puzzle+(theme?0:Math.random()*160-80|0),theme,seen);
  const bs=[];for(let r=lo;r<hi;r+=100)bs.push(r);bs.sort(()=>Math.random()-.5);
  for(const pass of[0,1])for(const r of bs){const b=(await bucket(r)).filter(p=>(!theme||(' '+p[4]+' ').includes(' '+theme+' '))&&(pass||!S.pz.solved[p[0]]&&!seen[p[0]]));if(b.length)return b[Math.random()*b.length|0]}
  toast(T('Is mushkil par yeh theme nahi mila, qareebi puzzle diya hai.','No puzzle of this theme at that level, so here is a close one.'));return pick((lo+hi)/2|0,theme,seen)}
export async function level(n){const lo=lvRate(n),b=(await bucket(lo)).filter(p=>p[3]>=lo&&p[3]<lo+40);const st=Math.max(1,Math.floor(b.length/PER));const o=[];for(let i=0;i<PER&&i*st<b.length;i++)o.push(b[i*st]);return o}
export async function dailyPz(){const n=daynum(),r=1000+(n*7%5)*100,b=await bucket(r);return b[(n*7919)%b.length]}
const tnames=p=>p[4].split(' ').filter(t=>TH[t]&&!['opening','middlegame','endgame'].includes(t)).map(t=>TH[t]);
// Aik puzzle chalana. done(ok, helped) sirf ek dafa bulaya jata hai.
export function run(st,p,{done,onEnd,quick,note}={}){
  const mv=p[2].split(' '),c=new Chess(p[1]),me=c.turn()=='w'?'b':'w';let i=0,failed=false,ended=false,dead=false,lock=true,first=null;const b=st.b;b.flip(color(me));$('#ev')?.classList.toggle('f',me=='b');
  b.set(c,{});const status=(h,t,k)=>{const e=$('#pz-say');if(e)e.innerHTML=say(h,t,k)};
  const ask=()=>status(`<span class="kg"><piece class="king ${color(me)}"></piece></span>${me=='w'?T(`White ki baari`,`White to move`):T(`Black ki baari`,`Black to move`)}`,note||T(`Sab se achha move dhoondein.`,`Find the best move.`));
  const once=(ok)=>{if(first===null){first=ok;done?.(ok)}};
  const opp=()=>{lock=true;setTimeout(()=>{if(dead)return;const m=c.move(uci(mv[i++]));sndMove(m);b.set(c,{who:color(me),last:m});lock=false},quick?260:480)};
  ask();opp();
  const finish=()=>{ended=true;b.set(c,{last:c.history({verbose:true}).at(-1)});onEnd?.(!failed)};
  b.o.onMove=async m=>{if(lock||ended)return;const u=m.from+m.to+(m.promotion||''),want=mv[i];const t=new Chess(c.fen());const x=t.move(m);
    if(u==want||t.isCheckmate()){c.move(m);sndMove(x);i++;if(i>=mv.length||t.isCheckmate()){once(true);snd('ok');finish();b.badge(m.to,'best','✓');b.glow()}else{b.set(c,{last:x,squares:new Map([[m.to,'ok']])});if(!quick)status(T(`Sahi!`,`Correct!`),T(`Aage jari rakhein.`,`Keep going.`),'good');opp()}}
    else{failed=true;once(false);snd('no');b.set(t,{last:x,squares:new Map([[m.to,'no']])});b.badge(m.to,'blunder','✕');if(quick){ended=true;return onEnd?.(false)}
      status(T(`Yeh nahi`,`Not this one`),T(`${x.san} se kaam nahi banta. Checks, captures aur dhamkiyan dobara dekhein.`,`${x.san} does not work. Look again at checks, captures and threats.`),'bad');lock=true;
      setTimeout(()=>{if(dead||ended)return;b.set(c,{who:color(me),last:c.history({verbose:true}).at(-1)});lock=false},900)}};
  return{hint(){if(ended||lock)return;failed=true;once(false);b.arrows([ring(mv[i].slice(0,2))]);const t=TACTICS.find(t=>(' '+p[4]+' ').includes(' '+t.k+' '));status(T(`Ishara`,`Hint`),`${T('Gol nishan wala piece hilana hai.','Move the circled piece.')}${t?` ${t.spot[0]}`:''}`)},
    solve(){if(ended)return;failed=true;once(false);lock=true;const step=()=>{if(dead)return;if(i>=mv.length)return finish();const m=c.move(uci(mv[i++]));sndMove(m);b.set(c,{last:m});setTimeout(step,850)};step()},
    explain(){const k=new Chess(p[1]);k.move(uci(mv[0]));const L=sanLine(k.fen(),mv.slice(1),12);const th=tnames(p);const t=TACTICS.find(t=>(' '+p[4]+' ').includes(' '+t.k+' '));const w=reason(k.fen(),mv[1]);return`<b>${L.join(' ')}</b><br>${w?`${L[0]}: ${w}. `:''}${t?t.what:''}${th.length?`<div class="row" style="margin-top:9px;gap:6px">${th.slice(0,5).map(x=>`<span class="tag">${x}</span>`).join('')}</div>`:''}`},
    fen:()=>c.fen(),kill(){dead=true;b.o.onMove=null}}}
const note=(p,ok)=>{S.pz.n++;if(ok){S.pz.ok++;S.pz.solved[p[0]]=1}mark('p')};
// Lagataar puzzles (rated, theme, level, lesson)
export function trainer({title,back,next,rated,head,onResult,onStop,dif:hasDif}){
  const st=stage({title,back});let r,p,dead=false,seq=0,ses=[],run0=0;
  st.pb.innerHTML='<div id="pz-head"></div><div id="pz-say"></div>';
  const H=x=>$('#pz-head').innerHTML=(head?head(p):`<div class="phd"><div><div class="big num">${S.rate.puzzle}</div><span class="mut sm">${T(`Aap ki puzzle rating`,`Your puzzle rating`)}</span></div><div class="ends">${hasDif?`<button class="tag" data-a="dif" aria-label="${T('Mushkil badlein','Change difficulty')}">${ic('tune')}${dif()[1]}</button>`:''}<span class="tag num">${ic('target')}Puzzle ${p[3]}</span>${run0>1?`<span class="tag num hot">${ic('flame')}${run0}</span>`:''}</div></div>${ses.length?`<div class="dots">${ses.slice(-14).map(x=>`<i class="${x?'y':'n'}"></i>`).join('')}</div>`:''}`);
  async function load(){r?.kill();const me=++seq;st.pf.innerHTML='';try{p=await next()}catch(e){$('#pz-say').innerHTML=say(T(`Masla`,`Problem`),esc(e.message),'bad')+'<br>'+btn('n',T(`Dobara koshish`,`Try again`),'p');return}
    if(dead||me!=seq)return;if(!p){onStop?.(st);return}
    H();let diff=0;st.pf.innerHTML=btn('h',T(`Ishara`,`Hint`))+btn('s',T(`Hal dikhao`,`Show solution`));
    r=run(st,p,{done(ok){ses.push(ok);run0=ok?run0+1:0;note(p,ok);if(rated)diff=elo('puzzle',p[3],ok?1:0,24);save();onResult?.(p,ok)},
      onEnd(ok){H();$('#pz-say').innerHTML=say(ok?T(`Hal ho gaya!`,`Solved!`):T(`Is se seekhein`,`Learn from this`),(rated?`<span class="num">Rating ${diff>=0?'+':''}${diff}</span><br>`:'')+r.explain(),ok?'good':'warn');st.pf.innerHTML=btn('a','Analyse')+btn('n',T(`Agla puzzle`,`Next puzzle`),'p');$('[data-a=n]').focus({preventScroll:true})}})}
  actions(st.pb,{n:load,dif(){const d=dialog(`<div class="row sp"><h2>${T('Puzzles kitne mushkil hon?','How hard should puzzles be?')}</h2><button class="btn ic" data-x aria-label="${T('Band karein','Close')}">${ic('close')}</button></div>${difs()}`);d.addEventListener('click',e=>{const b=e.target.closest('[data-dif]');if(!b)return;const n=b.dataset.dif!=dif()[0];setDif(b.dataset.dif);d.close();if(n)load()})}});actions(st.pf,{h:()=>r.hint(),s:()=>r.solve(),n:load,a:()=>{const f=new Chess(p[1]);f.move(uci(p[2].split(' ')[0]));sessionFen(f.fen())}});load();
  return()=>{dead=true;r?.kill();st.b.destroy()}}
export const jump={};export const sessionFen=f=>{jump.fen=f;location.hash='analysis'};
export function hub(){
  const solved=Object.keys(S.pz.solved).length,cur=curLv();const acc=S.pz.n?Math.round(S.pz.ok/S.pz.n*100):0;
  const C=(h,i,t,v,d,hue)=>`<a class="card pz" href="#${h}" style="--h:${hue}"><span class="ico">${ic(i)}</span><span class="grow"><b>${t}</b><span class="mut sm">${d}</span></span><strong class="num">${v}</strong></a>`;
  const G=[['star',T('Mate karna','Checkmates'),/mate/],['sword','Tactics',/^(hanging|fork|pin|skewer|discovered|double|deflection|attraction|capturing|trapped|sacrifice|intermezzo|promotion|quiet|defensive|xray|zugzwang|interference|clearance|advancedpawn)/],['target',T('Hamla aur marhalay','Attack and phases'),/^(exposed|kingside|queenside|opening$|middlegame|endgame$)/],['crown','Endgame',/.+endgame$/]];
  page(`<div class="row sp"><h1>Puzzles</h1><span class="mut num">${T(`${solved} hal kiye, ${acc}% sahi`,`${solved} solved, ${acc}% correct`)}</span></div>
  <a class="prate" href="#rated"><span><span class="sm">${T('Aap ki puzzle rating','Your puzzle rating')}</span><b class="num">${S.rate.puzzle}</b></span><span class="btn p">${ic('play')}${T('Hal karein','Solve')}</span></a>
  <section class="col"><h2 class="hi">${ic('tune')}${T('Puzzles kitne mushkil hon?','How hard should puzzles be?')}</h2>${difs()}</section>
  <div class="grid pzg">${C('levels','steps','Levels',`${cur}/${LV}`,T(`Har level mein ${PER} puzzles, qadam ba qadam mushkil.`,`${PER} puzzles per level, getting harder step by step.`),150)}${C('daily','cal',T(`Aaj ka puzzle`,`Daily puzzle`),S.daily[day()]===undefined?T(`Naya`,`New`):S.daily[day()]?ic('check'):ic('close'),T(`Roz ek khaas puzzle.`,`One special puzzle every day.`),40)}${C('rush','bolt','Puzzle Rush',Math.max(...Object.values(S.rush)),T('Waqt ke khilaf, teen ghaltiyon tak','Against the clock, three mistakes allowed'),12)}${C('mistakes','retry',T(`Meri ghaltiyan`,`My mistakes`),S.mist.length,T(`Aap ki apni games se bane puzzles.`,`Puzzles made from your own games.`),280)}</div>
  ${G.map(([i,t,re])=>`<section class="col"><h2 class="hi">${ic(i)}${t}</h2><div class="chips">${Object.entries(TH).filter(([k])=>re.test(k)).map(([k,t])=>`<a href="#theme-${k}">${t}</a>`).join('')}</div></section>`).join('')}`);
  $('.dif').onclick=e=>{const b=e.target.closest('[data-dif]');if(!b)return;setDif(b.dataset.dif);snd('move');document.querySelectorAll('.dif button').forEach(x=>x.setAttribute('aria-pressed',x==b))}}
export const lvDone=n=>Object.values(S.lv[n]||{}).filter(x=>x).length;
const start=()=>Math.max(1,Math.min(LV,Math.floor((S.rate.puzzle-600)/40)+1));
export function curLv(){let n=1;while(n<LV&&lvDone(n)>=14)n++;return Math.max(n,1)}
const open=n=>n<=Math.max(curLv(),start())||lvDone(n)>0;
export function levels(){const c=curLv();page(`<div class="col"><h1>Puzzle levels</h1><p class="mut">${T(`20 mein se 14 sahi karein to agla level khulta hai. Rated puzzles mein rating barhne se bhi upar wale levels khul jate hain.`,`Get 14 of 20 right to unlock the next level. Raising your puzzle rating unlocks higher levels too.`)}</p></div><div class="lv">${Array.from({length:LV},(_,i)=>{const n=i+1,d=lvDone(n),o=open(n);return`<a href="#${o?'level-'+n:'levels'}" class="${d>=14?'done':n==c?'now':o?'':'lock'}" ${o?'':'aria-disabled="true"'}><b class="num">${n}</b><span class="sm mut num">${o?d?d+'/20':lvRate(n):ic('lock')}</span></a>`}).join('')}</div>`)}
export function levelView(n){n=Math.max(1,Math.min(LV,n));if(!open(n)){location.hash='levels';return}let L,i=-1;
  return trainer({title:`Level ${n}`,back:'levels',async next(){L??=await level(n);const s=S.lv[n]||{};
      if(i<0){i=L.findIndex(p=>s[p[0]]===undefined);if(i<0)i=0;}else i++;return i<L.length?L[i]:null},
    head(p){const s=S.lv[n]||{};return`<div class="row sp" style="margin-bottom:10px"><b class="num">${i+1} / ${L.length}</b><span class="tag num">Puzzle ${p[3]}</span></div><div class="dots">${L.map((q,j)=>`<i class="${s[q[0]]===1?'y':s[q[0]]===0?'n':''} ${j==i?'c':''}"></i>`).join('')}</div>`},
    onResult(p,ok){const s=S.lv[n]??={};s[p[0]]=Math.max(s[p[0]]||0,ok?1:0);save()},
    onStop(st){const d=lvDone(n),w=d>=14;if(w){snd('win');confetti()}$('#pz-head').innerHTML=`<div class="big num">${d}/20</div>`;$('#pz-say').innerHTML=say(w?T(`Level paar!`,`Level cleared!`):T(`Thora aur`,`Almost there`),w?T(`Agla level khul gaya.`,`The next level is open.`):T(`14 sahi chahiye. Ghalat walay dobara karein.`,`You need 14 correct. Retry the ones you missed.`),w?'good':'warn');st.pf.innerHTML=(w&&n<LV?`<a class="btn p" href="#level-${n+1}">Level ${n+1}</a>`:'<button class="btn p" data-a="r">'+T(`Ghalat dobara`,`Retry missed`)+'</button>')+link('levels','steps',T(`Saare levels`,`All levels`));
      const f=st.pf.onclick;st.pf.onclick=e=>{if(e.target.closest('[data-a=r]')){const s=S.lv[n];for(const k in s)if(!s[k])delete s[k];save();dispatchEvent(new Event('hashchange'))}else f(e)}}})}
export const ratedView=()=>trainer({title:'Rated puzzles',back:'puzzles',rated:1,dif:1,next:()=>pickDif()});
export const themeView=k=>TH[k]?trainer({title:TH[k],back:'puzzles',rated:1,dif:1,next:()=>pickDif(k)}):(location.hash='puzzles');
export function dailyView(){let done=0;return trainer({title:T(`Aaj ka puzzle`,`Daily puzzle`),back:'puzzles',next:async()=>done++?null:dailyPz(),head:p=>`<div class="row sp"><b>${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long'})}</b><span class="tag num">Puzzle ${p[3]}</span></div>`,
  onResult(p,ok){S.daily[day()]??=ok?1:0;save()},onStop(st){$('#pz-say').innerHTML=say(T(`Kal phir!`,`See you tomorrow!`),T(`Aaj ka khaas puzzle ho gaya. Mazeed practice jari rakhein.`,`Today\u2019s puzzle is done. Keep practising.`),'good');st.pf.innerHTML='<a class="btn p" href="#rated">Rated puzzles</a>'}})}
export function mistakesView(){if(!S.mist.length){page(`<h1>${T(`Meri ghaltiyan`,`My mistakes`)}</h1><div class="card col"><p>${T(`Abhi khali hai. Bot ke saath game khelein aur Game Review chalayein: aap ki har bari ghalti yahan puzzle ban jayegi.`,`Empty for now. Play a bot and run Game Review: every big mistake becomes a puzzle here.`)}</p><div><a class="btn p" href="#play">${T(`Game khelein`,`Play a game`)}</a></div></div>`);return}
  const st=stage({title:T(`Meri ghaltiyan`,`My mistakes`),back:'puzzles'});let dead=0,i=0;st.pb.innerHTML='<div id="mh"></div><div id="pz-say"></div>';let m,c,lock;
  const load=()=>{if(!S.mist.length){location.hash='puzzles';return mistakesView()}i%=S.mist.length;m=S.mist[i];c=new Chess(m.fen);lock=false;const w=color(c.turn());st.b.flip(w);$('#ev').classList.toggle('f',w=='black');st.b.set(c,{who:w});$('#mh').innerHTML=`<div class="row sp"><b class="num">${i+1} / ${S.mist.length}</b><span class="tag">${esc(m.vs)}</span></div>`;
    $('#pz-say').innerHTML=say(w=='white'?T(`White ki baari`,`White to move`):T(`Black ki baari`,`Black to move`),T(`Game mein aap ne ${esc(m.san)} khela tha. Is se behtar kya hai?`,`You played ${esc(m.san)} in the game. What is better?`));st.pf.innerHTML=btn('s',T(`Hal dikhao`,`Show solution`))+btn('n',T(`Agla`,`Next`))};
  st.b.o.onMove=async mv=>{if(lock)return;lock=true;const t=new Chess(c.fen()),x=t.move(mv);sndMove(x);st.b.set(t,{last:x});let ok=toUci(x)==m.best||t.isCheckmate();
    if(!ok){$('#pz-say').innerHTML=say('',T(`Engine check kar raha hai…`,`The engine is checking…`));try{const a=await go(c.fen(),{movetime:900}),z=await evalPos(t,{movetime:900});ok=win(a.lines[0])-(100-win(z.lines[0]))<4}catch{}}if(dead)return;mark('p');
    if(ok){snd('ok');S.mist.splice(S.mist.indexOf(m),1);save();$('#pz-say').innerHTML=say(T(`Ab sahi!`,`Right this time!`),`${x.san}${reason(c.fen(),toUci(x))?': '+reason(c.fen(),toUci(x)):''}${T(`. Yeh ghalti list se hat gayi.`,`. This mistake is off your list.`)}`,'good');st.pf.innerHTML=btn('n',T(`Agla`,`Next`),'p')}
    else{snd('no');$('#pz-say').innerHTML=say(T(`Abhi nahi`,`Not yet`),T(`Dobara koshish karein.`,`Try again.`),'bad');setTimeout(()=>{if(!dead){st.b.set(c,{who:color(c.turn())});lock=false}},900)}};
  actions(st.pf,{n(){if(!lock)i++;load()},s(){lock=true;st.b.set(c,{shapes:[arrow(m.best)]});const s=sanLine(m.fen,[m.best])[0];const w=reason(m.fen,m.best);$('#pz-say').innerHTML=say(s,w?w[0].toUpperCase()+w.slice(1)+'.':T(`Engine ki pehli pasand.`,`The engine\u2019s first choice.`),'warn');lock=false;i++}});load();return()=>{dead=1;st.b.destroy()}}
export function rushView(){let dead=0,tm,r;
  const menu=()=>{page(`<div class="col"><h1>Puzzle Rush</h1><p class="mut">${T(`Aasan se shuru, har sahi jawab ke baad thora mushkil. Teen ghaltiyon par khatam.`,`Starts easy and gets harder with every correct answer. Three mistakes end the run.`)}</p></div><div class="grid">${[['3',T(`3 minute`,`3 minutes`)],['5',T(`5 minute`,`5 minutes`)],['s','Survival']].map(([k,t])=>`<button class="card" data-a="go" data-k="${k}"><h2>${t}</h2><p class="big num" style="margin:10px 0 4px">${S.rush[k]}</p><p class="mut sm">${T(`Aap ka best`,`Your best`)}</p></button>`).join('')}</div>`);actions($('.page'),{go:b=>play(b.dataset.k)})};
  async function play(k){const st=stage({title:'Puzzle Rush',back:'puzzles'});let sc=0,bad=0,over=0,res=[],end=0,seen={};
    const H=()=>{const l=Math.max(0,Math.ceil((end-Date.now())/1000));$('#rh').innerHTML=`<div class="row sp"><span class="big num">${sc}</span>${k=='s'?'':`<span class="clk num ${l<15?'low':''}">${l/60|0}:${String(l%60).padStart(2,'0')}</span>`}</div><div class="dots" style="margin-top:14px">${res.map(x=>`<i class="${x?'y':'n'}"></i>`).join('')}</div><p class="sm mut" style="margin-top:10px">${T(`Ghaltiyan ${bad} / 3`,`Mistakes ${bad} / 3`)}</p>`};
    const fin=()=>{if(over)return;over=1;clearInterval(tm);r?.kill();const best=sc>S.rush[k];if(best)S.rush[k]=sc;save();snd(best?'win':'end');if(best)confetti();H();$('#pz-say').innerHTML=say(best?T(`Naya record!`,`New record!`):T(`Khatam`,`Finished`),T(`${sc} puzzles hal kiye. Best: ${S.rush[k]}.`,`${sc} puzzles solved. Best: ${S.rush[k]}.`),best?'good':'');st.pf.innerHTML=btn('again',T(`Dobara`,`Again`),'p')+btn('menu',T(`Mode badlein`,`Change mode`))};
    st.pb.innerHTML='<div id="rh"></div><div id="pz-say"></div>';if(k!='s'){end=Date.now()+k*6e4;tm=setInterval(()=>{if(Date.now()>=end)fin();else H()},250)}H();
    const nx=async()=>{if(over||dead)return;let p;try{p=await pick(Math.min(3000,450+sc*42),null,seen)}catch(e){toast(e.message);return fin()}if(over||dead)return;seen[p[0]]=1;r=run(st,p,{quick:1,done(ok){res.push(ok);ok?sc++:bad++;note(p,ok);save();H()},onEnd(){setTimeout(()=>{if(over||dead)return;bad>=3?fin():nx()},450)}})};
    actions(st.pf,{again(){st.b.destroy();play(k)},menu(){st.b.destroy();menu()}});nx()}
  menu();return()=>{dead=1;clearInterval(tm);r?.kill()}}
