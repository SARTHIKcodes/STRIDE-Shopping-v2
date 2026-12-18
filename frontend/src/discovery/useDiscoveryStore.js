import {create} from 'zustand';
import toast from 'react-hot-toast';
export const useDiscoveryStore=create((set,get)=>({
 comparison:[],recent:[],quickViewItem:null,quickViewHandlers:null,
 toggleCompare:(product)=>{const items=get().comparison;if(items.some(p=>p.id===product.id))set({comparison:items.filter(p=>p.id!==product.id)});else if(items.length>=4)toast.error('Compare up to 4 products. Remove one first.');else {set({comparison:[...items,product]});toast.success('Added to comparison');}},
 removeCompare:id=>set(s=>({comparison:s.comparison.filter(p=>p.id!==id)})),
 clearCompare:()=>set({comparison:[]}),
 openQuickView:(product,handlers=null)=>set({quickViewItem:product,quickViewHandlers:handlers}),
 closeQuickView:()=>set({quickViewItem:null,quickViewHandlers:null}),
 remember:list=>set(s=>({recent:[...new Map([...list,...s.recent.filter(old=>!list.some(p=>p.id===old.id))].map(p=>[p.id,p])).values()].slice(0,100)}))
}));
