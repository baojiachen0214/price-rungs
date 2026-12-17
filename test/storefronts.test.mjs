import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STORES,BILLING_FX,COVERAGE} from '../data/storefronts.mjs';
import {compareStorefronts,minorDigits} from '../src/storefront-model.mjs';
import {REGISTER} from '../data/research-register.mjs';

test('complete dated roster and input row counts',()=>{
 assert.equal(Object.keys(STORES).length,175);
 assert.equal(Object.keys(BILLING_FX).length,43);
 assert.equal(COVERAGE.storefronts_with_household_reference,147);
 assert.equal(COVERAGE.storefronts_without_household_reference.length,28);
 assert.equal(Object.values(COVERAGE.input_rows).reduce((a,b)=>a+b,0),1538);
 for(const key of ['CHN','HKG','MAC','TWN','NER','NGA','XKX']) assert.ok(STORES[key]);
 assert.notEqual(STORES.NER[0],STORES.NGA[0]);
 assert.equal(STORES.XKS,undefined);
 assert.ok(REGISTER.length>=25);
});

test('every storefront has valid nominal output and three discrete choices',()=>{
 for(const [key,[,currency,ppp]] of Object.entries(STORES)){
   const r=compareStorefronts('USA',key,9.99);
   assert.ok(r.fx>0);assert.equal(r.currency,currency);
   assert.equal(r.ppp===null,ppp===null);
   assert.equal(r.prices.length,3);assert.equal(r.prices.filter(x=>x.nearest).length,1);
   const scale=10**minorDigits(currency);
   for(const [i,row] of r.prices.entries()){
     assert.ok(row.value>0);
     assert.ok(i===0||r.prices[i-1].value<row.value);
     assert.ok(Math.abs(Math.round(row.value*scale)-row.value*scale)<1e-6);
   }
 }
});

test('WDI economy units never get relabeled as reference billing currency',()=>{
 assert.equal(STORES.ALB[1],'USD');
 const r=compareStorefronts('USA','ALB',10);
 assert.equal(r.fx,10);
 if(r.ppp!==null)assert.ok(r.ppp>0&&r.ppp<20);
 assert.equal(compareStorefronts('USA','CHN',9.99).ppp.toFixed(2),'34.56');
});

test('Taiwan FX fallback, missing source PPP, no fabricated PPP',()=>{
 const r=compareStorefronts('USA','TWN',10);
 assert.equal(r.fx,311.66);
 assert.equal(r.ppp,null);
 assert.equal(r.basis,'fx');
 assert.deepEqual(r.missing,['TWN']);
 assert.equal(compareStorefronts('TWN','USA',311.66).fx,10);
 assert.equal(compareStorefronts('HKG','HKG',99).fx,99);
});

test('larger denomination and invalid values',()=>{
 assert.ok(compareStorefronts('VNM','USA',250000).fx>9);
 for(const p of [0,-1,Infinity,1e9+1])assert.equal(compareStorefronts('USA','CHN',p),null);
 assert.equal(compareStorefronts('toString','CHN',10),null);
});
