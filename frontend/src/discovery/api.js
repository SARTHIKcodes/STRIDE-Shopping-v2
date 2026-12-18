export async function webProducts(query,country='IN',signal){
 if(!query.trim())return {status:'idle',items:[]};
 try {
  const result=await fetch('/api/discovery/search?'+new URLSearchParams({q:query,country}),{signal,headers:{Accept:'application/json'}});
  if(!result.ok)return {status:'error',items:[],message:'Live shopping search is unavailable right now.'};
  const data=await result.json();
  return Array.isArray(data.items)?data:{status:'error',items:[]};
 } catch(e){if(e.name==='AbortError')throw e;return {status:'error',items:[],message:'Live shopping search is unavailable. Use the marketplace links below.'};}
}
