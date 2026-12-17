import { STORES, COVERAGE } from '../data/storefronts.mjs';
import { REGISTER } from '../data/research-register.mjs?v=20261217-latam';
const $=id=>document.getElementById(id);
const sum=Object.values(COVERAGE.input_rows).reduce((a,b)=>a+b,0);
$('total-stores').textContent=COVERAGE.storefronts;
$('total-ppp').textContent=COVERAGE.storefronts_with_household_reference;
$('total-input').textContent=sum.toLocaleString('en');
const option=label=>{const element=document.createElement('option');element.value=label;element.textContent=label;return element;};
for(const label of new Set(REGISTER.map(row=>row[0])))$('lane').append(option(label));
function td(value){const cell=document.createElement('td');cell.textContent=value;return cell;}
function showSources(){
 const q=$('filter').value.toLowerCase().trim(), lane=$('lane').value;
 const filtered=REGISTER.filter(row=>(!lane||row[0]===lane)&&row.join(' ').toLowerCase().includes(q));
 $('count').textContent=filtered.length+' source entries';
 $('sources').replaceChildren(...filtered.map(([group,name,date,raw,count,scope,url,extraUrl,extraLabel])=>{
   const row=document.createElement('tr'), cell=td('');
   const tag=document.createElement('small'), link=document.createElement('a');
   tag.textContent=group;link.href=url;link.textContent=name;
   cell.append(tag,link);
    if(extraUrl){const extra=document.createElement('a');extra.href=extraUrl;extra.textContent=extraLabel;cell.append(document.createElement('br'),extra);}
    row.append(cell,td(date),td(raw),td(count),td(scope));return row;
 }));
}
const sorted=Object.entries(STORES).sort((a,b)=>a[1][0].localeCompare(b[1][0],'en'));
function showStores(){
 const q=$('store-filter').value.toLowerCase().trim();
 $('stores').replaceChildren(...sorted.filter(([code,[name,currency]])=>(code+' '+name+' '+currency).toLowerCase().includes(q)).map(([code,[name,currency,ppp]])=>{
   const tr=document.createElement('tr');tr.append(td(name+' ('+code+')'),td(currency),td('Available'),td(ppp===null?'Unavailable':'Available'));return tr;
 }));
}
$('filter').addEventListener('input',showSources);$('lane').addEventListener('change',showSources);$('store-filter').addEventListener('input',showStores);
showSources();showStores();
