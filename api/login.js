import {route,send,body,same,setSession,db,ip} from '../lib/server.js';
const MAX=8,WINDOW=15*60e3;let idx;
export default route(['POST'],async(req,res)=>{
  const {username,password}=await body(req);const t=(await db()).collection('attempts');
  idx??=t.createIndex({at:1},{expireAfterSeconds:WINDOW/1000}).catch(()=>{idx=null});await idx;
  const who=ip(req),since={who,at:{$gt:new Date(Date.now()-WINDOW)}};
  if(await t.countDocuments(since)>=MAX)return send(res,429,{error:'wait'});
  const u=same(username??'',process.env.APP_USERNAME),p=same(password??'',process.env.APP_PASSWORD);
  if(!(u&&p)){await t.insertOne({who,at:new Date()});return send(res,401,{error:'wrong'})}
  await t.deleteMany({who});setSession(req,res);send(res,200,{ok:true})});
