import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useProductStore} from '../stores/useProductStore';
import {useStorefrontStore} from '../stores/useStorefrontStore';
import {convertPrice} from '../lib/currency';
import {localRecord} from './catalog';
import {CompareButton,CostCalculator,SimilarityMap,outline} from './ShoppingTools';
export default function LocalProductTools({product}){const [mode,setMode]=useState(''),[anchor,setAnchor]=useState(null);const products=useProductStore(s=>s.products);const country=useStorefrontStore(s=>s.country);const p=localRecord(product,country,convertPrice);const items=products.map(x=>localRecord(x,country,convertPrice));return <section className="mt-8 border-t border-[#E5E7EB] pt-6"><h2 className="font-display text-xl uppercase font-extrabold mb-3">Shop smarter</h2><div className="flex flex-wrap gap-2"><CompareButton p={p}/><Link to="/compare" className={outline}>View comparison</Link><button className={outline} onClick={()=>setMode(mode==='cost'?'':'cost')}>Cost per wear / use</button><button className={outline} onClick={()=>{setAnchor(p);setMode(mode==='similar'?'':'similar');}}>Find similar products</button></div>{mode==='cost'&&<div className="mt-4"><CostCalculator key={p.id+'-'+country} product={p} onClose={()=>setMode('')}/></div>}{mode==='similar'&&<div className="mt-4"><SimilarityMap anchor={anchor||p} items={items} country={country} onAnchor={setAnchor}/></div>}</section>;}
