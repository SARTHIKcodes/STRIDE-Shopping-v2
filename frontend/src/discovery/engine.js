import { tokens, departmentFor } from './catalog.js';
export function money(value,currency='INR'){if(value==null||!Number.isFinite(Number(value)))return 'Not available'; try{return new Intl.NumberFormat('en-IN',{style:'currency',currency,maximumFractionDigits:2}).format(value);}catch{return String(value)+' '+currency;}}
export function costPerUse(price,uses,care=0,resale=0){const nums=[price,uses,care,resale].map(Number);if(nums.some(n=>!Number.isFinite(n))||price==null||price===''||nums[0]<0||nums[1]<=0||nums[2]<0||nums[3]<0||nums[3]>nums[0]+nums[2])return null;return (nums[0]+nums[2]-nums[3])/nums[1];}
export function similarity(a,b){
 if(a.id===b.id)return {score:100,reasons:['Selected product']};
 const A=new Set(tokens([a.name,a.description,a.category].join(' '))),B=new Set(tokens([b.name,b.description,b.category].join(' ')));
 const shared=[...A].filter(x=>B.has(x)),union=new Set([...A,...B]).size;
 const dept=a.department&&a.department!=='other'&&a.department===b.department,brand=a.brand&&b.brand&&a.brand.toLowerCase()===b.brand.toLowerCase();
 const price=a.currency===b.currency&&a.price!=null&&b.price!=null&&Math.max(a.price,b.price)>0?Math.min(a.price,b.price)/Math.max(a.price,b.price):0;
 const score=Math.round((dept?45:0)+(brand?15:0)+(union?30*shared.length/union:0)+10*price);
 const reasons=[dept?'Same department':null,brand?'Same brand':null,shared.length?'Shared terms: '+shared.slice(0,4).join(', '):null,price>=0.8?'Similar price':null].filter(Boolean);
 return {score,reasons:reasons.length?reasons:['Few shared attributes']};
}
export function comparableLowest(items){const valid=items.filter(p=>p.price!=null&&Number.isFinite(p.price));if(valid.length<2||new Set(valid.map(p=>p.currency)).size!==1)return null;return Math.min(...valid.map(p=>p.price));}
export function parseDiscovery(input,previous={}){
 const q=input.trim(); const reset=/^(reset|start over|clear filters|all products)[.!]?$/i.test(q);
 if(reset)return {query:'',max:null,sort:'relevance',reset:true};
 const budget=q.match(/\b(?:under|below|within|up to|less than|budget(?: of)?)\s*(₹|rs\.?|inr|\$|£|€)?\s*(\d[\d,]*(?:\.\d+)?)(\s*k)?\b/i);
 const max=budget?Number(budget[2].replaceAll(',',''))*(budget[3]?1000:1):null;
 const symbol=budget?.[1];const currency=symbol?/₹|rs|inr/i.test(symbol)?'INR':symbol==='$'?'USD':symbol==='£'?'GBP':'EUR':null;
 const sort=/\b(cheapest|cheaper|lowest price)\b/i.test(q)?'price':/\b(top rated|highest rated|best rated)\b/i.test(q)?'rating':null;
 const cleaned=q.replace(budget?.[0]||'\0','').replace(/\b(cheapest|cheaper|lowest price|top rated|highest rated|best rated|show me|find me|find|search for|search|please|recommend|i want|i need|looking for|compare|similar to|same|instead)\b/gi,'').trim().replace(/^[-,\s]+|[-,\s]+$/g,'');
 const follow=!cleaned||/^(and|but)\b/i.test(cleaned);
 return {query:follow?(previous.query||''):cleaned,max:budget?max:follow?previous.max??null:null,currency:budget?currency:follow?previous.currency||null:null,sort:sort||(follow?previous.sort:'relevance')||'relevance',department:departmentFor(follow?previous.query:cleaned)};
}
export function applyDiscoveryFilters(items,{max=null,currency=null,sort='relevance'}={}){
 let list=items.filter(p=>max==null||(p.price!=null&&(!currency||currency===p.currency)&&Number(p.price)<=max));
 if(sort==='price')list.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
 if(sort==='rating')list.sort((a,b)=>(b.rating??-1)-(a.rating??-1));
 return list;
}
