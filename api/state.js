import {route,send,body,authed,db} from '../lib/server.js';
// Ek hi document. rev har save par barhta hai; purane rev se save karne par 409 aur taaza data milta hai.
const out=d=>({rev:d?.rev||0,state:d?JSON.parse(d.state):null,mids:d?.mids||[]});
export default route(['GET','POST'],async(req,res)=>{
  if(!authed(req))return send(res,401,{error:'login'});
  const c=(await db()).collection('state'),_id='main';
  if(req.method=='GET'){const rev=+new URL(req.url,'http://x').searchParams.get('rev');const d=await c.findOne({_id},{projection:{rev:1}});
    if(d&&rev===d.rev)return send(res,200,{rev,same:true});return send(res,200,out(await c.findOne({_id})))}
  const {rev,state,mid}=await body(req);
  if(!Number.isInteger(rev)||typeof mid!='string'||mid.length>64||!state||typeof state!='object'||!state.rate||!state.pz)return send(res,400,{error:'shape'});
  const s=JSON.stringify(state),at=new Date();let ok;
  if(rev===0)ok=await c.insertOne({_id,rev:1,state:s,at,mids:[mid]}).then(()=>true,e=>{if(e.code===11000)return false;throw e});
  else ok=(await c.updateOne({_id,rev},{$set:{state:s,at},$inc:{rev:1},$push:{mids:{$each:[mid],$slice:-30}}})).modifiedCount===1;
  if(ok)return send(res,200,{rev:rev+1});send(res,409,out(await c.findOne({_id})))});
