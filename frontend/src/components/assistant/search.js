import { COUNTRIES, formatPrice } from '../../lib/currency.js';
const categories = [['running-shoes', /\b(running shoes?|runners?|jogging shoes?)\b/i], ['sneakers', /\b(sneakers?|trainers?)\b/i], ['jackets', /\b(jackets?|coats?|anoraks?)\b/i], ['t-shirts', /\b(t[ -]?shirts?|tees?|tops?)\b/i], ['jeans', /\b(jeans?|denim)\b/i], ['suits', /\bsuits?\b/i], ['bags', /\b(bags?|backpacks?|duffels?)\b/i], ['glasses', /\b(glasses|sunglasses|eyewear)\b/i], ['footwear', /\b(shoes?|footwear)\b/i]];
const norm = x => String(x ?? '').toLowerCase();
const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const has = (q,x) => new RegExp(`\\b${esc(x)}\\b`, 'i').test(q);
export function variants(p, f = {}) {
 return (p.colors || []).flatMap(c => (p.sizes || []).filter(s => (!f.color || norm(c.name) === norm(f.color)) && (!f.size || norm(s) === norm(f.size)) && Number(p.stockByVariant?.[`${c.name}-${s}`]) > 0).map(s => ({color:c.name,size:s,image:c.image})));
}
export function searchCatalog(query, products, previous = {}, country = 'IN') {
 const q = norm(query).trim(); const cfg = COUNTRIES[country] || COUNTRIES.IN;
 if (/^(hi|hello|hey|help|thanks|thank you)[!. ]*$/.test(q)) return {text:'I can find products by category, brand, color, size and budget. Try “black sneakers under ₹5,000”.',items:[],filters:previous};
 if (/\b(order status|track (my )?order|refund|return policy|payment|compare|outfit|weather|delivery|shipping|waterproof|comfortable|comfort|gym|workout|best for|recommend.*for)\b/.test(q)) return {text:'I currently support catalog filters, not order support, product comparisons or suitability advice. Try a category, brand, color, size or budget.',items:[],filters:previous};
 const category = categories.find(([,r])=>r.test(q))?.[0];
 const brand = [...new Set(products.map(p=>p.brand).filter(Boolean))].find(x=>has(q,norm(x)));
 const color = [...new Set(products.flatMap(p=>(p.colors||[]).map(c=>c.name)).filter(Boolean))].find(x=>has(q,norm(x)));
 const size = q.match(/\buk\s*(\d{1,2})\b/i)?.[1]; const apparel = q.match(/\bsize\s+(xxl|xl|xs|s|m|l)\b/i)?.[1];
 const budget = q.match(/(?:under|below|up to|within|max(?:imum)?|budget(?: of)?|less than)\s*(₹|rs\.?|inr|\$|£|€)?\s*(\d[\d,]*(?:\.\d+)?)(k)?\b/i);
 const sort = /\b(cheap(?:est|er)?|lowest price)\b/.test(q)?'price':/\b(top rated|highest rated|best rated)\b/.test(q)?'rating':undefined;
 const reset = /\b(start over|reset|all products|show everything)\b/.test(q);
 const nameMatch = products.find(p=>p.name && has(q,norm(p.name)));
 if (!category&&!brand&&!color&&!size&&!apparel&&!budget&&!sort&&!reset&&!nameMatch) return {text:'I did not recognize a supported filter. Try “Nike sneakers”, “size UK 8”, “under ₹4,000” or “cheapest”.',items:[],filters:previous};
 const f = reset || (category && category!==previous.category && !/\b(same|instead|also)\b/.test(q)) || nameMatch ? {} : {...previous};
 if(category) f.category=category; if(brand) f.brand=brand; if(color) f.color=color; if(size||apparel) f.size=size?`UK ${size}`:apparel.toUpperCase(); if(sort) f.sort=sort; if(nameMatch) f.name=nameMatch.name;
 if(budget){const symbol=budget[1]; const rate= !symbol?cfg.rate: /₹|rs|inr/i.test(symbol)?1:symbol==='$'?COUNTRIES.US.rate:symbol==='£'?COUNTRIES.GB.rate:COUNTRIES.DE.rate; f.max=Number(budget[2].replaceAll(',',''))*(budget[3]?1000:1)/rate;}
 const matches=products.filter(p=>p._id && p.price!=null && Number.isFinite(Number(p.price)) && (!f.category || (f.category==='footwear'?['sneakers','running-shoes'].includes(p.category):p.category===f.category)) && (!f.brand||norm(p.brand)===norm(f.brand)) && (!f.name||p.name===f.name) && (!f.color||(p.colors||[]).some(c=>norm(c.name)===norm(f.color))) && (!f.size||(p.sizes||[]).some(s=>norm(s)===norm(f.size))) && (f.max==null||Number(p.price)<=f.max) && (!(f.color||f.size)||variants(p,f).length));
 matches.sort((a,b)=>f.sort==='price'?a.price-b.price:(Number(b.rating)||0)-(Number(a.rating)||0));
 const summary=[f.brand,f.category?.replaceAll('-',' '),f.color,f.size,f.name,f.max!=null?`up to ${formatPrice(f.max,country)}`:null].filter(Boolean).join(' · ');
 return {filters:f,items:matches.slice(0,6).map(p=>p._id),text:matches.length?`Found ${matches.length} matching catalog product${matches.length===1?'':'s'}${summary?` (${summary})`:''}. Showing up to 6, sorted by ${f.sort==='price'?'lowest price':'rating'}.`:`No matching products${summary?` (${summary})`:''}. Try a higher budget or start over.`};
}
