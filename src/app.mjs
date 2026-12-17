import { MARKETS,YEAR } from '../data/markets.mjs';
import { compare } from './model.mjs';
const $=id=>document.getElementById(id);
for(const id of ['base','target']){
  const el=$(id);
  for(const [key,market] of Object.entries(MARKETS)){
    const option=document.createElement('option');
    option.value=key;
    option.textContent=market.name;
    el.append(option);
  }
}
$('base').value='USA';
$('target').value='GBR';
const fmt=(amount,code)=>new Intl.NumberFormat('en',{style:'currency',currency:code,currencyDisplay:'narrowSymbol'}).format(amount);
function render(){
  const base=$('base').value, target=$('target').value;
  const input=$('price').value.trim();
  $('base-currency').textContent=MARKETS[base].currency;
  const result=/^(\d+([.,]\d{1,2})?|[.,]\d{1,2})$/.test(input)?compare(base,target,Number(input.replace(',','.'))):null;
  $('validation').hidden=!!result;
  $('result').hidden=!result;
  $('price').setAttribute('aria-invalid',String(!result));
  if(!result){$('validation').textContent='Enter a base price greater than zero and no more than 100,000.';return;}
  const {ppp,fx,currency,prices}=result;
  $('reference').textContent=fmt(ppp,currency)+' '+currency;
  $('fx').textContent=fmt(fx,currency);
  const percent=new Intl.NumberFormat('en',{style:'percent',maximumFractionDigits:1,signDisplay:'exceptZero'});
  $('points').replaceChildren(...prices.map(row=>{
    const item=document.createElement('li');
    if(row.nearest)item.className='nearest';
    const price=document.createElement('b'), note=document.createElement('span');
    price.textContent=fmt(row.value,currency);
    note.textContent=row.nearest?'Closest to reference':percent.format(row.delta)+' vs. reference';
    item.append(price,note);
    return item;
  }));
}
$('method').querySelector('p').append(' Snapshot year: '+YEAR+'.');
for(const id of ['base','price','target'])$(id).addEventListener('input',render);
render();
