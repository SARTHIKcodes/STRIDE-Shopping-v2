import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {discoverySuggestions,matchingRecords,localRecord,departmentFor,marketplaceLinks} from '../src/discovery/catalog.js';
import {costPerUse,similarity,comparableLowest,parseDiscovery,applyDiscoveryFilters} from '../src/discovery/engine.js';
import {normalizeListing,discoveryMiddleware} from '../server/discovery.mjs';
import {SEED_PRODUCTS} from '../src/data/catalog.js';
test('ASUS ROG laptop matches two unpriced guide suggestions',()=>{const rows=matchingRecords('asus rog laptop',discoverySuggestions);assert.equal(rows.length,2);assert.ok(rows.every(r=>r.kind==='guide'&&r.price==null));});
test('unknown exact product is not fabricated',()=>assert.equal(matchingRecords('iphone 18',discoverySuggestions).length,0));
test('Nike shoe matches original footwear despite category synonyms',()=>assert.ok(matchingRecords('Nike shoe',SEED_PRODUCTS.map(p=>localRecord(p))).length>=2));
test('department classification',()=>{assert.equal(departmentFor('ASUS ROG laptop'),'laptops');assert.equal(departmentFor('iPhone 18'),'phones');assert.equal(departmentFor('Nike shoe'),'footwear');});
test('budget and context',()=>{const a=parseDiscovery('ASUS ROG laptop under ₹1,00,000');assert.equal(a.query,'ASUS ROG laptop');assert.equal(a.max,100000);const b=parseDiscovery('cheaper',a);assert.equal(b.query,a.query);assert.equal(b.max,a.max);assert.equal(b.sort,'price');});
test('budget excludes unknown price and mismatched currency',()=>{const r=[{price:null,currency:'INR'},{price:10,currency:'USD'},{price:20,currency:'INR'},{price:200,currency:'INR'}];assert.deepEqual(applyDiscoveryFilters(r,{max:100,currency:'INR'}),[r[2]]);});
test('cost per wear math and validation',()=>{assert.equal(costPerUse(2000,100,200,200),20);assert.equal(costPerUse(2000,0),null);assert.equal(costPerUse('',100),null);assert.equal(costPerUse(20,5,0,25),null);});
test('similarity ranks same department above unrelated item',()=>{const [a,b]=matchingRecords('ASUS ROG laptop',discoverySuggestions);assert.equal(similarity(a,a).score,100);assert.ok(similarity(a,b).score>similarity(a,discoverySuggestions.find(p=>p.department==='pets')).score);});
test('comparison lowest respects currency and missing values',()=>{assert.equal(comparableLowest([{price:20,currency:'INR'},{price:10,currency:'INR'},{price:null}]),10);assert.equal(comparableLowest([{price:20,currency:'INR'},{price:10,currency:'USD'}]),null);});
test('marketplace links encode arbitrary search',()=>assert.ok(marketplaceLinks('ASUS ROG & laptop','IN').every(p=>p.url.includes('%26'))));
test('provider normalization preserves unknown prices and rejects malicious URLs',()=>{const r=normalizeListing({title:'Test notebook',price:'₹20,000',extracted_price:20000,source:'Test Seller',link:'javascript:alert(1)',thumbnail:'javascript:alert(2)'},'IN','laptop');assert.equal(r.price,20000);assert.equal(r.image,null);assert.match(r.link,/^https:\/\/www.google.com/);assert.equal(normalizeListing({title:'Test notebook',price:'$20',extracted_price:20},'IN','laptop').price,null);});
test('no key returns explicit unconfigured status, never fake results',async()=>{const server=createServer((req,res)=>discoveryMiddleware('')(req,res,()=>res.end('missing')));await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));try{const r=await fetch('http://127.0.0.1:'+server.address().port+'/api/discovery/search?q=iphone%2018');const data=await r.json();assert.equal(data.status,'unconfigured');assert.deepEqual(data.items,[]);}finally{server.close();}});
test('configured provider request, normalization and cache using mocked transport',async()=>{
 const saved=globalThis.fetch;let calls=0;globalThis.fetch=async url=>{calls++;assert.equal(url.hostname,'serpapi.com');assert.equal(url.searchParams.get('engine'),'google_shopping');assert.equal(url.searchParams.get('api_key'),'test-key');assert.equal(url.searchParams.get('q'),'sample laptop');return {ok:true,json:async()=>({shopping_results:[{title:'Sample laptop',source:'Mock Seller',price:'₹50,000',extracted_price:50000,link:'https://example.com/item'}]})};};
 const middleware=discoveryMiddleware('test-key');const run=()=>new Promise(resolve=>middleware({url:'/api/discovery/search?q=sample+laptop&country=IN',method:'GET',socket:{remoteAddress:'mock'}},{setHeader(){},end(s){resolve(JSON.parse(s));}},()=>{}));
 try{const a=await run(),b=await run();assert.equal(a.status,'live');assert.equal(a.items[0].price,50000);assert.equal(a.items[0].kind,'web');assert.deepEqual(a,b);assert.equal(calls,1);}finally{globalThis.fetch=saved;}
});
