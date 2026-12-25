import {route,send,clearSession} from '../lib/server.js';
export default route(['POST'],async(req,res)=>{clearSession(req,res);send(res,200,{ok:true})});
