import {createServer,request as httpRequest} from 'node:http';
import {request as httpsRequest} from 'node:https';
import {createReadStream,existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {discoveryMiddleware} from './discovery.mjs';
for(const path of ['.env.local','.env'])if(existsSync(path))process.loadEnvFile(path);
const root=resolve('dist');
if(!existsSync(resolve(root,'index.html'))){console.error('Build the frontend first: npm run build');process.exit(1);}
const discovery=discoveryMiddleware(process.env.SERPAPI_KEY);
const backend=process.env.COMMERCE_API_ORIGIN?new URL(process.env.COMMERCE_API_ORIGIN):null;
if(backend&&!['http:','https:'].includes(backend.protocol))throw Error('Invalid commerce backend origin');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'};
function remainder(req,res){
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/api/')){
  if(!backend){res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Commerce backend not configured'}));}
  const target=new URL(url.pathname+url.search,backend.origin);
  const proxy=(target.protocol==='https:'?httpsRequest:httpRequest)(target,{method:req.method,headers:{...req.headers,host:target.host}},up=>{res.writeHead(up.statusCode||502,up.headers);up.pipe(res);});
  proxy.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end('Commerce backend unavailable');});req.pipe(proxy);return;
 }
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
 let path;try{path=resolve(root,'.'+decodeURIComponent(url.pathname));}catch{res.writeHead(400);return res.end();}
 if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403);return res.end();}
 if(!existsSync(path)||!statSync(path).isFile()){
  if(url.pathname.startsWith('/assets/')){res.writeHead(404);return res.end();}
  path=resolve(root,'index.html');
 }
 res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':url.pathname.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-cache','X-Content-Type-Options':'nosniff'});
 if(req.method==='HEAD')return res.end();createReadStream(path).pipe(res);
}
const port=Number(process.env.PORT)||4173;createServer((req,res)=>discovery(req,res,()=>remainder(req,res))).listen(port,'0.0.0.0',()=>console.log('STRIDE running on port '+port));
