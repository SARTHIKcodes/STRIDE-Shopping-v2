import { createHash } from 'node:crypto';
import { departmentFor } from '../src/discovery/catalog.js';
const currencies={IN:'INR',US:'USD',GB:'GBP',DE:'EUR'};
const cache=new Map(),counts=new Map(),pending=new Map();
const httpUrl=value=>{try{const u=new URL(value);return u.protocol==='https:'||u.protocol==='http:'?u.href:null;}catch{return null;}};
const number=value=>value!==null&&value!==undefined&&value!==''&&Number.isFinite(Number(value))?Number(value):null;
export function normalizeListing(row,country,query){
 const name=String(row.title||'').trim();if(!name)return null;
 const source=String(row.source||'Google Shopping');const link=httpUrl(row.link)||httpUrl(row.product_link)||'https://www.google.com/search?tbm=shop&q='+encodeURIComponent(name+' '+source)+'&gl='+country.toLowerCase();
 const id=createHash('sha256').update([name,source,link,row.price].join('|')).digest('hex').slice(0,20);
 const price=number(row.extracted_price);const raw=String(row.price||'');
 const actual=/₹|\bINR\b|\bRs\.?/i.test(raw)?'INR':/£|\bGBP\b/.test(raw)?'GBP':/€|\bEUR\b/.test(raw)?'EUR':/\$|\bUSD\b/.test(raw)?'USD':null;
 return {id:'web-'+id,kind:'web',name,brand:typeof row.brand==='string'?row.brand:'',department:departmentFor(name)!=='other'?departmentFor(name):departmentFor(query),price:actual===currencies[country]&&price!==null&&price>=0?price:null,currency:currencies[country],priceLabel:raw||null,rating:number(row.rating),reviewCount:number(row.reviews),source,link,image:httpUrl(row.thumbnail),description:String(row.snippet||''),fetchedAt:new Date().toISOString()};
}
export function discoveryMiddleware(apiKey){
 return async(req,res,next)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname!=='/api/discovery/search')return next();
 const respond=(status,items=[],message='')=>{res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify({status,items,message}));};
 if(req.method!=='GET'){res.statusCode=405;return respond('error',[],'GET only');}
 const q=(url.searchParams.get('q')||'').trim().slice(0,180);const country=Object.hasOwn(currencies,url.searchParams.get('country'))?url.searchParams.get('country'):'IN';
 if(!q)return respond('idle');
 if(!apiKey)return respond('unconfigured',[],'Live provider not configured. Local catalog and marketplace links are available.');
 const k=country+'|'+q.toLowerCase();const now=Date.now();const saved=cache.get(k);if(saved&&now-saved.time<300000)return respond('live',saved.items);
 const ip=req.socket.remoteAddress||'local';const recent=(counts.get(ip)||[]).filter(t=>now-t<60000);
 if(recent.length>=12)return respond('error',[],'Search limit reached. Try again in a minute.');
 if(counts.size>1000)counts.clear();counts.set(ip,[...recent,now]);
 try{
  if(!pending.has(k))pending.set(k,(async()=>{const endpoint=new URL('https://serpapi.com/search.json');endpoint.search=new URLSearchParams({engine:'google_shopping',q,gl:country.toLowerCase(),hl:'en',api_key:apiKey});const response=await fetch(endpoint,{signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error('Provider unavailable');const data=await response.json();if(data.error)throw Error('Provider error');const unique=new Map((data.shopping_results||[]).slice(0,36).map(row=>normalizeListing(row,country,q)).filter(Boolean).map(p=>[p.id,p]));const items=[...unique.values()];if(cache.size>=200)cache.delete(cache.keys().next().value);cache.set(k,{time:Date.now(),items});return items;})().finally(()=>pending.delete(k)));
  return respond('live',await pending.get(k));
 }catch{return respond('error',[],'Live provider failed or timed out. Try again or use marketplace links.');}
 };
}
