import {createHash} from 'node:crypto';
import {config} from './config.js';
import {departmentFor} from './discovery-catalog.js';
const currencies={IN:'INR',US:'USD',GB:'GBP',DE:'EUR'};
const httpUrl=value=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:null;}catch{return null;}};
const num=v=>v!=null&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
export function normalizeListing(row,country,query){
 const name=String(row.title||'').trim().slice(0,500);if(!name)return null;
 const source=String(row.source||'Google Shopping').slice(0,200),link=httpUrl(row.link)||httpUrl(row.product_link)||'https://www.google.com/search?tbm=shop&q='+encodeURIComponent(name+' '+source)+'&gl='+country.toLowerCase();
 const id=createHash('sha256').update([name,source,link,row.price].join('|')).digest('hex').slice(0,20);
 const price=num(row.extracted_price),raw=String(row.price||'').slice(0,100);
 const actual=/₹|\bINR\b|\bRs\.?/i.test(raw)?'INR':/£|\bGBP\b/.test(raw)?'GBP':/€|\bEUR\b/.test(raw)?'EUR':/\$|\bUSD\b/.test(raw)?'USD':null;
 return {id:'web-'+id,kind:'web',name,brand:typeof row.brand==='string'?row.brand.slice(0,100):'',department:departmentFor(name)!=='other'?departmentFor(name):departmentFor(query),price:actual===currencies[country]&&price!==null&&price>=0?price:null,currency:currencies[country],priceLabel:raw||null,rating:num(row.rating),reviewCount:num(row.reviews),source,link,image:httpUrl(row.thumbnail),description:String(row.snippet||'').slice(0,1500),fetchedAt:new Date().toISOString()};
}
export function registerDiscovery(app,db,limiter){
 const pending=new Map();
 app.get('/api/discovery/search',limiter,async(req,res)=>{
  const q=String(req.query.q||'').trim().slice(0,180),country=Object.hasOwn(currencies,req.query.country)?req.query.country:'IN';
  const reply=(status,items=[],message='')=>res.json({status,items,message});
  if(!q)return reply('idle');if(!config.serpKey)return reply('unconfigured',[],'Set SERPAPI_KEY in the backend .env.');
  const key=country+'|'+q.toLowerCase().replace(/\s+/g,' '),cached=await db.searchCache.findUnique({where:{key}});
  if(cached&&cached.expiresAt>new Date())return reply('live',cached.results,'Cached result; seller prices may change.');
  try{
   if(!pending.has(key))pending.set(key,(async()=>{
    const month=new Date().toISOString().slice(0,7);
    await db.searchQuota.upsert({where:{month},create:{month,count:0},update:{}});
    const consumed=await db.searchQuota.updateMany({where:{month,count:{lt:config.monthlyLimit}},data:{count:{increment:1}}});
    if(!consumed.count)throw Error('quota');
    const url=new URL('https://serpapi.com/search.json');url.search=new URLSearchParams({engine:'google_shopping',q,gl:country.toLowerCase(),hl:'en',api_key:config.serpKey});
    const response=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error('provider');
    const data=await response.json();if(data.error)throw Error('provider');
    const items=[...new Map((data.shopping_results||[]).slice(0,36).map(r=>normalizeListing(r,country,q)).filter(Boolean).map(p=>[p.id,p])).values()];
    await db.searchCache.upsert({where:{key},create:{key,results:items,expiresAt:new Date(Date.now()+config.cacheHours*3600000)},update:{results:items,fetchedAt:new Date(),expiresAt:new Date(Date.now()+config.cacheHours*3600000)}});
    return items;
   })().finally(()=>pending.delete(key)));
   return reply('live',await pending.get(key));
  }catch(e){return reply('error',[],e.message==='quota'?'Monthly search allowance reached. Use marketplace links.':'Live provider unavailable. Try again later.');}
 });
}
