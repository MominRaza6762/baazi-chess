// Laptop par chalane ke liye: npm install, phir npm run dev
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const T={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',png:'image/png',wasm:'application/wasm',wav:'audio/wav',woff2:'font/woff2',webmanifest:'application/manifest+json'},root=path.resolve(import.meta.dirname,'public'),port=+process.env.PORT||3000;
http.createServer(async(req,res)=>{const p=decodeURIComponent(new URL(req.url,'http://x').pathname);
  const a=/^\/api\/(login|logout|state)$/.exec(p);if(a)return(await import(`./api/${a[1]}.js`)).default(req,res);
  const f=path.join(root,p=='/'?'index.html':p);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.statusCode=404;return res.end('404')}
  res.setHeader('Content-Type',T[path.extname(f).slice(1)]||'application/octet-stream');res.setHeader('Cache-Control','no-cache');fs.createReadStream(f).pipe(res)}).listen(port,()=>console.log(`http://localhost:${port}`));
