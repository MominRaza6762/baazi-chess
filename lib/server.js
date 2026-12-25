import {MongoClient} from 'mongodb';
import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
const DAYS=180,E=process.env,NAMES=['APP_USERNAME','APP_PASSWORD','MONGODB_URI'];
const sha=s=>createHash('sha256').update(String(s)).digest();
export const same=(a,b)=>timingSafeEqual(sha(a),sha(b));
// Password ya URI badle to purane saare sessions khud khatam
const key=()=>sha(['baazi-session',E.APP_USERNAME,E.APP_PASSWORD,E.MONGODB_URI].join('\0'));
const sign=x=>createHmac('sha256',key()).update(x).digest('base64url');
export const send=(res,code,body)=>{res.statusCode=code;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(body))};
const secure=req=>(req.headers['x-forwarded-proto']||'').includes('https')?' Secure;':'';
export const setSession=(req,res)=>{const exp=String(Date.now()+DAYS*864e5);res.setHeader('Set-Cookie',`baazi=${exp}.${sign(exp)}; Path=/; HttpOnly;${secure(req)} SameSite=Strict; Max-Age=${DAYS*86400}`)};
export const clearSession=(req,res)=>res.setHeader('Set-Cookie',`baazi=; Path=/; HttpOnly;${secure(req)} SameSite=Strict; Max-Age=0`);
export const authed=req=>{const v=/(?:^|;\s*)baazi=(\d+)\.([\w-]+)/.exec(req.headers.cookie||'');return!!v&&+v[1]>Date.now()&&same(sign(v[1]),v[2])};
export const ip=req=>String(req.headers['x-real-ip']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'?').split(',')[0].trim();
let pool;
export async function db(){pool??=new MongoClient(E.MONGODB_URI,{maxPoolSize:5,serverSelectionTimeoutMS:8000}).connect().catch(e=>{pool=null;throw e});return(await pool).db('baazi')}
export async function body(req){let b=req.body;if(b===undefined){let s='';for await(const c of req){s+=c;if(s.length>4e6)throw new Error('big')}b=s}return typeof b=='string'?JSON.parse(b||'{}'):b||{}}
// Har route ka common hissa: env check, JSON-only POST, aur ghaltiyon ka saaf jawab
export const route=(methods,fn)=>async(req,res)=>{
  const missing=NAMES.filter(n=>!E[n]);if(missing.length)return send(res,503,{error:'env',missing});
  if(!methods.includes(req.method))return send(res,405,{error:'method'});
  if(req.method=='POST'&&!/^application\/json/.test(req.headers['content-type']||''))return send(res,415,{error:'type'});
  try{await fn(req,res)}catch(e){console.error(e);send(res,e instanceof SyntaxError?400:503,{error:e instanceof SyntaxError?'json':'db'})}};
