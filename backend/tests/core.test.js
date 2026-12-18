import test from 'node:test';
import assert from 'node:assert/strict';
import {quoteTotal} from '../src/payments.js';
import {normalizeListing} from '../src/discovery.js';
import {safeImage} from '../src/util.js';
test('authoritative checkout math in paise',()=>{assert.deepEqual(quoteTotal(100000,15,'standard'),{subtotal:100000,discount:15000,shipping:14900,total:99900});assert.equal(quoteTotal(449900,0,'standard').shipping,0);assert.equal(quoteTotal(449900,15,'express').shipping,34900);});
test('images reject unsafe types',()=>{assert.throws(()=>safeImage('javascript:alert(1)'));assert.throws(()=>safeImage('data:image/svg+xml;base64,abc'));assert.equal(safeImage('/shoes.jpg'),'/shoes.jpg');});
test('external listing preserves unknown prices and blocks javascript',()=>{const p=normalizeListing({title:'Asus ROG Laptop',price:'₹40,000',extracted_price:40000,link:'javascript:alert(1)'},'IN','laptop');assert.equal(p.price,40000);assert.match(p.link,/^https:\/\/www.google.com/);assert.equal(normalizeListing({title:'Laptop',price:'$500',extracted_price:500},'IN','laptop').price,null);});
