import { MARKETS } from '../data/markets.mjs';

const profiles = {
  USD:[100,[0,49,90,99]], GBP:[100,[0,49,90,99]], EUR:[100,[0,49,90,99]],
  CAD:[100,[0,49,90,99]], AUD:[100,[0,49,90,99]], CNY:[100,[0,80,90,99]],
  JPY:[100,[0,50,80,99]], KRW:[1000,[0,500,900,990]]
};

export function compare(base, target, price) {
  if (!Object.hasOwn(MARKETS,base) || !Object.hasOwn(MARKETS,target) ||
      !Number.isFinite(price) || price <= 0 || price > 100000) return null;
  const [a,b]=[MARKETS[base],MARKETS[target]];
  const ppp=price*b.ppp/a.ppp, fx=price*b.fx/a.fx;
  const [unit,endings]=profiles[b.currency];
  const scale=['JPY','KRW'].includes(b.currency)?1:100;
  const raw=ppp*scale;
  const stride=unit*10**Math.max(0,Math.floor(Math.log10(raw/unit))-1);
  const bin=Math.floor(raw/stride);
  const points=[];
  for(let k=Math.max(0,bin-2);k<=bin+2;k++){
    for(const end of endings){
      const n=k*stride+Math.round(end*stride/unit);
      if(n>0)points.push(n);
    }
  }
  const closest=[...new Set(points)].sort((x,y)=>Math.abs(x-raw)-Math.abs(y-raw)||x-y);
  return {ppp,fx,currency:b.currency,
    prices:closest.slice(0,3).sort((x,y)=>x-y).map(value=>({
      value:value/scale,
      nearest:value===closest[0],
      delta:(value-raw)/raw
    }))
  };
}
