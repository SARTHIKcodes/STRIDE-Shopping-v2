import { useEffect, useRef, useState } from 'react';
import { Sparkles, X, Send, RotateCcw, Eye } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useProductStore } from '../../stores/useProductStore';
import { useCartStore } from '../../stores/useCartStore';
import { useStorefrontStore } from '../../stores/useStorefrontStore';
import { COUNTRIES, convertPrice, formatPrice } from '../../lib/currency';
import { searchCatalog, variants } from './search';
import { departmentFor, discoverySuggestions, localRecord, marketplaceLinks, matchingRecords } from '../../discovery/catalog';
import { applyDiscoveryFilters, parseDiscovery } from '../../discovery/engine';
import { webProducts } from '../../discovery/api';
import { useDiscoveryStore } from '../../discovery/useDiscoveryStore';
import { CompareButton, CostCalculator, DiscoveryCard, outline } from '../../discovery/ShoppingTools';
const prompts=['ASUS ROG laptop','Nike shoes under ₹5,000','iPhone','Compare running shoes','Cost per wear'];
function Result({product:p,filters,country,close}) {
 const options=variants(p,filters); const [choice,setChoice]=useState(''); const [busy,setBusy]=useState(false); const [status,setStatus]=useState('');
 const add=useCartStore(s=>s.addToCart); const openQuickView=useDiscoveryStore(s=>s.openQuickView); const selected=options.find(v=>JSON.stringify([v.color,v.size])===choice);
 const record=localRecord(p,country,convertPrice);
 return <article className="rounded-lg border border-gray-200 bg-white p-3 text-[#0D1012]">
 <div className="flex gap-3"><img className="h-20 w-20 rounded object-cover bg-gray-100" src={selected?.image||options[0]?.image||p.colors?.[0]?.image||p.image||'/shoes.jpg'} alt={p.name} onError={e=>{if(!e.currentTarget.src.endsWith('/shoes.jpg'))e.currentTarget.src='/shoes.jpg';}}/><div className="min-w-0"><p className="text-xs text-gray-500">{p.brand}</p><Link onClick={close} to={`/product/${encodeURIComponent(p._id)}`} className="font-bold text-sm hover:underline">{p.name}</Link><p className="text-sm font-semibold">{formatPrice(p.price,country)}</p><p className="text-xs text-gray-500">{p.rating?`Rating: ${p.rating}/5`:'Not rated'}</p></div></div>
 <div className="mt-2 flex flex-wrap gap-2"><button type="button" onClick={()=>openQuickView(record)} className={outline}><Eye size={14}/> Quick View</button><Link onClick={close} to={`/product/${encodeURIComponent(p._id)}`} className="rounded border px-3 py-2 text-xs font-bold">View product</Link>{options.length>0&&<><select aria-label={`Choose variant for ${p.name}`} value={choice} onChange={e=>{setChoice(e.target.value);setStatus('');}} className="min-w-0 max-w-full rounded border px-2 text-xs"><option value="">Choose color / size</option>{options.map(v=><option key={JSON.stringify([v.color,v.size])} value={JSON.stringify([v.color,v.size])}>{v.color} / {v.size}</option>)}</select><button disabled={!selected||busy} onClick={async()=>{setBusy(true);try{const ok=await add(p,{color:selected.color,size:selected.size,quantity:1});setStatus(ok?'Added to cart.':'Could not add to cart.');}catch{setStatus('Could not add to cart.');}finally{setBusy(false);}}} className="rounded bg-[#0D1012] text-white px-3 py-2 text-xs font-bold disabled:opacity-40">{busy?'Adding…':'Add to cart'}</button></>}</div>
 {!options.length&&<p className="mt-2 text-xs text-gray-500">No confirmed in-stock variants. View product for details.</p>}<div className="mt-2"><CompareButton p={record} /></div><p role="status" className="text-xs mt-1">{status}</p></article>;
}
export default function ShoppingAssistant(){
 const [open,setOpen]=useState(false),[input,setInput]=useState(''),[messages,setMessages]=useState([]),[filters,setFilters]=useState({}),[context,setContext]=useState({}),[busy,setBusy]=useState(false);
 const products=useProductStore(s=>s.products),fetchProducts=useProductStore(s=>s.fetchAllProducts),country=useStorefrontStore(s=>s.country),drawer=useCartStore(s=>s.isDrawerOpen);
 const remember=useDiscoveryStore(s=>s.remember),compareCount=useDiscoveryStore(s=>s.comparison.length),quickViewOpen=useDiscoveryStore(s=>Boolean(s.quickViewItem));
 const location=useLocation(),bottom=useRef(null),launcher=useRef(null),field=useRef(null),controller=useRef(null),generation=useRef(0),pending=useRef(false);
 const currency=COUNTRIES[country]?.currency||'INR';
 useEffect(()=>{if(open){fetchProducts();field.current?.focus();}},[open,fetchProducts]);
 useEffect(()=>{if(open)bottom.current?.scrollIntoView({block:'nearest'});},[messages,busy,open]);
 useEffect(()=>{if(open&&drawer)setOpen(false);},[drawer,open]);
 useEffect(()=>{setOpen(false);},[location.pathname]);
 useEffect(()=>()=>controller.current?.abort(),[]);
 const close=()=>{setOpen(false);requestAnimationFrame(()=>launcher.current?.focus());};
 const reset=()=>{generation.current++;controller.current?.abort();pending.current=false;setBusy(false);setMessages([]);setFilters({});setContext({});setInput('');field.current?.focus();};
 const send=async(raw)=>{
  const q=raw.trim().slice(0,180);if(!q||pending.current)return;
  if(/^(start over|reset|clear filters)[.!]?$/i.test(q)){reset();return;}
  setInput('');
  if(/^(hi|hey|hello|help|thanks|thank you)[!. ]*$/i.test(q)){setMessages(m=>[...m,{q,text:'Ask for a product, category, brand or budget. I can also help you compare products and estimate cost per wear.'}]);return;}
  if(/\b(cost per (wear|use)|cost-per-wear)\b/i.test(q)){setMessages(m=>[...m,{q,text:'Estimate cost per wear or use with the calculator. Enter the price and expected number of uses.',calculator:true}]);return;}
  if(/^(compare|compare selected|comparison|show comparison)[.!]?$/i.test(q)){setMessages(m=>[...m,{q,text:'Choose Compare on any product card, then open the comparison matrix. You can compare up to four products.',tools:true}]);return;}
  if(/\b(order status|track (my )?order|refund|payment|return policy)\b/i.test(q)){setMessages(m=>[...m,{q,text:'I can help with product discovery, but cannot verify orders, refunds or payments. Use your STRIDE account for existing orders.'}]);return;}
  const current=generation.current;pending.current=true;setBusy(true);controller.current?.abort();const ctl=new AbortController();controller.current=ctl;
  const parsed=parseDiscovery(q,context);
  const variantFollow=/^(?:and |but )?(?:(?:size\s+)?uk\s*\d{1,2}|size\s+(?:xs|s|m|l|xl|xxl)|black|white|red|blue|green|yellow)(?:\s+(?:instead|please))?[.!]?$/i.test(q)&&!!context.query;
  const priceFollow=!!context.query&&!parsed.query.trim() || !!context.query&&parsed.query===context.query;
  const follow=variantFollow||priceFollow;
  const query=variantFollow?context.query+' '+q.replace(/\b(?:same|instead|but|and|please)\b/gi,'').trim():parsed.query;
  const inferred=departmentFor(query);
  const isLocal=['footwear','fashion','accessories'].includes(inferred)||(inferred==='other'&&/\b(nike|adidas|puma)\b/i.test(query));
  const old=searchCatalog(q,products,follow?filters:{},country);
  const next={...parsed,query,max:variantFollow?context.max??null:parsed.max,currency:variantFollow?context.currency:parsed.currency};setContext(next);setFilters(isLocal?old.filters:{});
  const local=products.map(p=>localRecord(p,country,convertPrice));
  const localStrict=matchingRecords(query,local);
  const wantsVariant=Boolean(old.filters?.color||old.filters?.size);
  const localIds=isLocal&&(follow||wantsVariant||!localStrict.length&&/^(nike|adidas|puma|footwear|shoes?|sneakers?|running shoes?|jackets?|tees?|jeans?|suits?|bags?|glasses)$/i.test(query))?old.items:localStrict.map(p=>p.localId);
  const fitting=local.filter(p=>localIds.includes(p.localId));
  const guides=matchingRecords(query,discoverySuggestions);
  let remote={status:'idle',items:[]};try{if(query)remote=await webProducts(query,country,ctl.signal);}catch{/* reset or cancellation */}
  if(ctl.signal.aborted||current!==generation.current)return;
  const list=applyDiscoveryFilters([...fitting,...remote.items,...guides],{...next,currency:next.currency||currency}).slice(0,8);
  remember(list);
  const localItems=list.filter(p=>p.kind==='local').map(p=>p.localId),other=list.filter(p=>p.kind!=='local');
  const status=remote.status==='live'?'External listings are seller-reported.':remote.status==='unconfigured'?'Live search is not configured; suggestions are not confirmed listings.':remote.status==='error'?'Live search unavailable; marketplace links are still available.':'';
  const text=list.length?`Found ${list.length} result(s) from the available catalog and discovery sources.${next.max!=null?' Budget filter applied; products without known prices are excluded.':''} ${status}`:`No matching product with the available data and filters. ${status} Try another search or open a marketplace.`;
  setMessages(m=>[...m,{q,text,items:localItems,other,filters:isLocal?old.filters:{},query,tools:/\b(compare|similar)\b/i.test(q)}]);pending.current=false;setBusy(false);
 };
 if(location.pathname==='/secret-dashboard'||drawer)return null;
 return <div className="fixed bottom-4 right-4 z-[45] sm:bottom-6 sm:right-6" onKeyDown={e=>{if(e.key==='Escape'&&open&&!quickViewOpen)close();}}>
 {open?<section aria-label="STRIDE shopping assistant" className="flex flex-col w-[calc(100vw-2rem)] sm:w-[440px] h-[min(700px,calc(100dvh-2rem))] rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden">
 <header className="flex items-center gap-3 bg-[#0D1012] text-white p-4"><Sparkles size={22}/><div className="flex-1"><h2 className="font-bold tracking-wide">STRIDE AI</h2><p className="text-xs text-gray-300">Product discovery & shopping tools</p></div><button aria-label="Reset conversation" title="Reset conversation" onClick={reset}><RotateCcw size={19}/></button><button aria-label="Close assistant" onClick={close}><X size={22}/></button></header>
 <div className="p-2 border-b flex gap-2 flex-wrap"><Link to="/discover" onClick={close} className={outline}>Discover</Link><Link to="/compare" onClick={close} className={outline}>Compare ({compareCount})</Link><Link to="/shopping-tools" onClick={close} className={outline}>Shopping tools</Link></div>
 <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3 text-sm" role="log" aria-live="polite"><div className="bg-gray-100 rounded-xl p-3">Search laptops, phones, fashion and more. Ask for a product or budget, compare the results, or calculate cost per use.</div>
 {!messages.length&&<div className="flex flex-wrap gap-2">{prompts.map(q=><button key={q} disabled={busy} onClick={()=>send(q)} className="rounded-full border border-gray-300 px-3 py-2 text-xs hover:bg-gray-100">{q}</button>)}</div>}
 {messages.map((m,i)=><div key={i} className="space-y-2"><p className="ml-auto w-fit max-w-[90%] break-words rounded-xl bg-[#0D1012] text-white p-3">{m.q}</p><p className="bg-gray-100 rounded-xl p-3">{m.text}</p>{m.items?.map(id=>{const p=products.find(p=>p._id===id);return p?<Result key={id} product={p} filters={m.filters} country={country} close={close}/>:null;})}{m.other?.map(p=><DiscoveryCard key={p.id} p={p} country={country} compact/>)}{m.calculator&&<CostCalculator currency={currency}/>}{m.tools&&<Link to="/compare" onClick={close} className={outline}>Open comparison matrix</Link>}{m.query&&<><Link to={'/discover?q='+encodeURIComponent(m.query)} onClick={close} className="block font-semibold text-[#007DB5]">Explore all results & similarity map →</Link><div className="flex flex-wrap gap-2">{marketplaceLinks(m.query,country).map(s=><a className={outline} key={s.name} href={s.url} target="_blank" rel="noopener noreferrer">{s.name} ↗</a>)}</div></>}</div>)}{busy&&<p className="bg-gray-100 rounded-xl p-3" role="status">Searching available product sources…</p>}<div ref={bottom}/></div>
 <form className="border-t p-3 flex gap-2" onSubmit={e=>{e.preventDefault();send(input);}}><input ref={field} aria-label="Shopping question" maxLength={180} value={input} onChange={e=>setInput(e.target.value)} placeholder="Search any product…" className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm"/><button aria-label="Send question" disabled={!input.trim()||busy} className="rounded-lg bg-[#0D1012] text-white p-3 disabled:opacity-40"><Send size={18}/></button></form><p className="px-3 pb-3 text-[10px] text-gray-500">Rule-based assistant · External products are not STRIDE inventory</p></section>:<button ref={launcher} onClick={()=>setOpen(true)} aria-label="Open STRIDE shopping assistant" className="flex items-center gap-2 rounded-full bg-[#0D1012] text-white px-5 py-3 shadow-xl font-bold text-sm"><Sparkles size={20}/> STRIDE AI</button>}</div>;
}
