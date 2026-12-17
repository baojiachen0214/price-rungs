import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compare} from '../src/model.mjs';
import {MARKETS,YEAR} from '../data/markets.mjs';
test('snapshot and base identity',()=>{
 assert.equal(YEAR,2025);
 for(const key of Object.keys(MARKETS)){
   const result=compare(key,key,9.99);
   assert.ok(Math.abs(result.ppp-9.99)<1e-10);
   assert.ok(Math.abs(result.fx-9.99)<1e-10);
 }
});
test('USA to China uses two independent WDI references',()=>{
 const r=compare('USA','CHN',9.99);
 assert.equal(r.currency,'CNY');
 assert.equal(r.ppp.toFixed(2),'34.56');
 assert.equal(r.fx.toFixed(2),'71.83');
});
test('the displayed points are unique, sorted, and select the nearest',()=>{
 for(const market of Object.keys(MARKETS)){
  for(const amount of [.01,9.99,10.24,120,100000]){
   const {prices}=compare('USA',market,amount);
   assert.equal(prices.length,3);
   assert.ok(prices.every((x,i)=>i===0||prices[i-1].value<x.value));
   const closest=prices.filter(x=>x.nearest);
   assert.equal(closest.length,1);
   assert.ok(prices.every(x=>Math.abs(closest[0].delta)<=Math.abs(x.delta)+1e-12));
   if(['JPN','KOR'].includes(market))assert.ok(prices.every(x=>Number.isInteger(x.value)));
  }
 }
});
test('rejects invalid markets and prices',()=>{
 for(const price of [0,-1,Infinity,NaN,100001])assert.equal(compare('USA','CHN',price),null);
 assert.equal(compare('constructor','CHN',1),null);
});
