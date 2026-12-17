import { STORES, COVERAGE } from '../data/storefronts.mjs';
import { compareStorefronts, minorDigits } from './storefront-model.mjs';
const $=id=>document.getElementById(id);
const sorted=Object.entries(STORES).sort((a,b)=>a[1][0].localeCompare(b[1][0],'en'));
for(const id of ['base','target']){
  for(const [key,[name,currency]] of sorted){
    const option=document.createElement('option');option.value=key;
    option.textContent=name+' · '+currency;
    $(id).append(option);
  }
}
$('base').value='USA';$('target').value='GBR';
const fmt=(amount,code)=>new Intl.NumberFormat('en',{style:'currency',currency:code,currencyDisplay:'narrowSymbol'}).format(amount);
function render(){
  const base=$('base').value,target=$('target').value;
  const s=$('price').value.trim().replace(',','.');
  const [,baseCurrency]=STORES[base];
  const frac=s.split('.')[1]?.length??0;
  $('base-currency').textContent=baseCurrency;
  const amount=/^(\d+(\.\d+)?|\.\d+)$/.test(s)&&frac<=minorDigits(baseCurrency)?Number(s):NaN;
  const calculation=compareStorefronts(base,target,amount);
  $('validation').hidden=!!calculation;
  $('result').hidden=!calculation;
  $('price').setAttribute('aria-invalid',String(!calculation));
  if(!calculation){$('validation').textContent='Enter a positive '+baseCurrency+' amount, using up to '+minorDigits(baseCurrency)+' decimal places.';return;}
  const {reference,fx,currency,basis,missing,prices}=calculation;
  $('ref-kind').textContent=basis==='ppp'?'PURCHASING POWER':'EXCHANGE RATE ONLY';
  $('reference').textContent=fmt(reference,currency)+' '+currency;
  $('fx').textContent=basis==='ppp'?fmt(fx,currency):'Same as shown';
  $('coverage-note').textContent=basis==='ppp'?'Reference currency; not a store quote.':'Household PPP unavailable: '+missing.map(key=>STORES[key][0]).join(', ')+'.';
  const percent=new Intl.NumberFormat('en',{style:'percent',maximumFractionDigits:1,signDisplay:'exceptZero'});
  $('points').replaceChildren(...prices.map(row=>{
    const item=document.createElement('li');if(row.nearest)item.className='nearest';
    const price=document.createElement('b'), note=document.createElement('span');
    price.textContent=fmt(row.value,currency);note.textContent=row.nearest?'Closest to reference':percent.format(row.delta)+' vs. reference';
    item.append(price,note);return item;
  }));
}
document.querySelector('#method details p')?.append(' Calculation year: '+COVERAGE.year+'.');
for(const id of ['base','price','target'])$(id).addEventListener('input',render);
render();
