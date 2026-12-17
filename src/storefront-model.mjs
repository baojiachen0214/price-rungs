import { STORES, BILLING_FX } from '../data/storefronts.mjs';

export function minorDigits(currency) {
  return new Intl.NumberFormat('en', {style:'currency',currency}).resolvedOptions().maximumFractionDigits;
}

function candidates(reference, currency) {
  const decimals=minorDigits(currency);
  const unit=10**decimals;
  const raw=reference*unit;
  const large=['VND','IDR','KRW','COP'].includes(currency);
  const step=10**Math.max(Math.log10(unit),large ? 3 + decimals:0,Math.floor(Math.log10(raw))-1);
  const endings=decimals===0||step>=unit*10?[0,.5,.9,.99]:[0,.49,.9,.99];
  const center=Math.floor(raw/step);
  const set=new Set();
  for(let n=Math.max(0,center-2);n<=center+2;n++){
    for(const ending of endings){
      const value=n*step+Math.round(ending*step);
      if(value>0&&Number.isSafeInteger(value))set.add(value);
    }
  }
  const ranked=[...set].sort((a,b)=>Math.abs(a-raw)-Math.abs(b-raw)||a-b);
  return ranked.slice(0,3).sort((a,b)=>a-b).map(n=>({value:n/unit,nearest:n===ranked[0],delta:(n-raw)/raw}));
}

export function compareStorefronts(base,target,price) {
  if(!Object.hasOwn(STORES,base)||!Object.hasOwn(STORES,target)||!Number.isFinite(price)||price<=0||price>1e9)return null;
  const [,baseCurrency,basePpp]=STORES[base];
  const [,currency,targetPpp]=STORES[target];
  const fx=(price/BILLING_FX[baseCurrency])*BILLING_FX[currency];
  const ppp=basePpp!==null&&targetPpp!==null ? fx*targetPpp/basePpp : null;
  const reference=ppp??fx;
  return {fx,ppp,currency,baseCurrency,reference,basis:ppp!==null?'ppp':'fx',
    missing:[...new Set([basePpp===null?base:null,targetPpp===null?target:null].filter(Boolean))],
    prices:candidates(reference,currency)};
}
