const K='baazi-v1',KS='baazi-sync';
export const def=()=>({epoch:0,setAt:0,liveAt:0,set:{lang:'ur',theme:'dark',board:'indigo',sound:true,vol:70,vib:true,anim:'normal',arrows:true,dots:true,coords:true,autoq:false,awake:true,pzd:'auto',coach:true,evalbar:true,eng:'normal',input:'both',lift:true,pieces:'cburnett',avatar:'a1',name:''},
 rate:{puzzle:800,bot:800},hist:{puzzle:[],bot:[]},pz:{solved:{},n:0,ok:0},lv:{},rush:{'3':0,'5':0,'s':0},learn:{},days:{},games:[],mist:[],bots:{},live:null,coord:0,daily:{}});
export let S=def();
const deep=(a,b)=>{for(const k in b){if(a[k]&&typeof a[k]=='object'&&!Array.isArray(a[k])&&b[k]&&typeof b[k]=='object'&&!Array.isArray(b[k]))deep(a[k],b[k]);else a[k]=b[k]}return a};
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
{const j=read(K);if(j)S=deep(def(),j)}
// T('Roman Urdu','English')
export const EN=S.set.lang=='en';
export const T=(ur,en)=>EN?en:ur;
document.documentElement.lang=EN?'en':'ur-Latn';
let warned,onsave=()=>{};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{if(!warned){warned=1;dispatchEvent(new CustomEvent('nosave'))}return false}};
export const onSave=f=>onsave=f;
let lset=JSON.stringify(S.set),llive=JSON.stringify(S.live);
export function save(){const a=JSON.stringify(S.set),b=JSON.stringify(S.live);if(a!=lset){S.setAt=Date.now();lset=a}if(b!=llive){S.liveAt=Date.now();llive=b}put(K,S);onsave()}
export function replaceAll(o){if(!o||typeof o!='object'||!o.rate||!o.pz)throw new Error('backup');const st=S.set;S=deep(def(),o);S.set={...st};S.epoch=Date.now();save()}
export function reset(){const st=S.set;S=def();S.set=st;S.epoch=Date.now();save()}
export const wipe=()=>{try{localStorage.removeItem(K);localStorage.removeItem(KS)}catch{}};
export const meta=()=>read(KS)||{};
export const setMeta=m=>put(KS,m);
export function adopt(m){const liveSame=JSON.stringify(m.live)==JSON.stringify(S.live),keep=S.live;const lang=m.set.lang!=S.set.lang;for(const k in m)S[k]=m[k];if(liveSame)S.live=keep;lset=JSON.stringify(S.set);llive=JSON.stringify(S.live);put(K,S);return{live:!liveSame,lang}}
export const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const today=()=>(S.days[day()]??={p:0,g:0,l:0});
export function mark(k){today()[k]++;save()}
export function streak(){const d=new Date();const on=x=>{const t=S.days[day(x)];return t&&(t.p||t.g||t.l)};let n=0;if(!on(d))d.setDate(d.getDate()-1);while(on(d)){n++;d.setDate(d.getDate()-1)}return n}
export function elo(kind,opp,score,k=28){const r=S.rate[kind];const e=1/(1+10**((opp-r)/400));const nr=Math.max(100,Math.round(r+k*(score-e)));S.rate[kind]=nr;S.hist[kind].push([day(),nr,Date.now()]);if(S.hist[kind].length>400)S.hist[kind].splice(0,100);save();return nr-r}
export const daynum=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
