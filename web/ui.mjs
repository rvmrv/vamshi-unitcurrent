import {start,actors,hash,keccak256} from './engine.mjs';
const key=document.body.dataset.key;
const $=id=>document.getElementById(id);
const panel=$('panel'),status=$('status');
const names=['Reserve','Design','Engineering','Research','Operations'];
const select=(id,label,items,selected=0)=>'<label>'+label+'<select id="'+id+'">'+items.map((n,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
const btn=(id,label,secondary=false)=>'<button id="'+id+'" '+(secondary?'class="light"':'')+'>'+label+'</button>';
const field=(label,value)=>'<div class="metric"><small>'+label+'</small><strong>'+value+'</strong></div>';
const bar=(label,n,max)=>'<div class="line"><b>'+label+'</b><b>'+n+'</b></div><progress aria-label="'+label+'" value="'+n+'" max="'+max+'"></progress>';
const text=(id,value)=>{$(id).textContent=value};
const forms={
 'flow-scope':select('filter','Account report',['All accounts',...names])+'<div id="report"></div><div class="row">'+select('from','From',names)+select('to','To',names,1)+'</div><label>Whole units<input id="units" inputmode="numeric" maxlength="5" value="250"></label>'+btn('send','Transfer units')
};
let app,busy=false,activeBatch='';
const show=(...ids)=>{for(const el of panel.querySelectorAll('button'))el.hidden=!ids.includes(el.id)};
function describe(args){return (names[actors.indexOf(args[0])]||'Mint')+' → '+names[actors.indexOf(args[1])]+' · '+args[2]+' UNIT'}
function log(){
 $('download').disabled=!app.history.length;
 const rows=app.history.slice(-25).reverse().map(({name,args,gas},i)=>{
  const div=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');
  b.textContent='#'+(app.history.length-i)+'  '+name+' · '+gas+' gas';
  p.textContent=args.map(x=>{
    const a=actors.indexOf(x);
    if(a>=0)return names[a];
    return String(x).length>18?x.slice(0,8)+'…'+x.slice(-6):x;
  }).join(' / ');
  const detail=document.createElement('p');detail.textContent=describe(args);
  div.append(detail,b,p);return div;
 });
 $('log').replaceChildren(...rows.length?rows:['Contract ready. No events yet.']);
}
async function perform(fn){
 if(busy)return;
 busy=true;panel.inert=true;$('restart').disabled=true;
 status.className='';
 try{const msg=await fn();await render();status.textContent=msg||'Ready to explore.'}
 catch(e){status.className='error';status.textContent='Blocked · '+e.message}
 finally{busy=false;panel.inert=false;$('restart').disabled=false}
}
function bind(id,fn,event='click'){$(id).addEventListener(event,()=>perform(fn))}
const index=id=>Number($(id).value);
async function reset(){
 app=await start(key);
 const {send,read}=app;
 panel.innerHTML='<div id="summary"></div>'+forms[key];
 switch(key){
 case 'flow-scope':
  for(const [a,b,n] of [[0,1,2200],[0,2,2800],[2,3,900],[1,4,450]])await send(a,'transfer',actors[b],n);
  bind('filter',()=>{},'change');
  bind('send',async()=>{
   if(index('from')===index('to'))throw Error('Choose different accounts.');
   if(!/^[1-9][0-9]{0,4}$/.test($('units').value))throw Error('Use positive whole units.');
   await send(index('from'),'transfer',actors[index('to')],BigInt($('units').value));
   return 'Transfer recorded.';
  });
 }
 return 'Local contract ready.';
}
async function render(){
 const {read,history}=app,summary=$('summary');
 log();
 switch(key){
 case 'flow-scope':{
  const balances=actors.map(()=>0n),incoming=balances.slice(),outgoing=balances.slice();
  for(const {args:[from,to,n]} of history){
   const a=actors.indexOf(from),b=actors.indexOf(to);
   balances[b]+=n;
   if(a>=0){balances[a]-=n;outgoing[a]+=n;incoming[b]+=n}
  }
  const supply=await read('totalSupply');
  let ok=supply===balances.reduce((a,b)=>a+b);
  for(const [i,a] of actors.entries())if(await read('balanceOf',a)!==balances[i])ok=false;
  const i=index('filter')-1;
  summary.innerHTML=field(ok?'Ledger reconciled':'Ledger mismatch',supply+' UNIT · '+balances.filter(Boolean).length+' holders');
  $('report').innerHTML=i<0?names.map((n,j)=>bar(n,balances[j],supply)).join('')+'<p>Volume excluding mint · '+incoming.reduce((a,b)=>a+b)+' UNIT</p>':bar(names[i],balances[i],supply)+'<p>In '+incoming[i]+' · Out '+outgoing[i]+' · Excludes mint</p>';
 }
 }
}
bind('restart',reset);
perform(reset);
function download(data){
 const a=document.createElement('a');
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,(_,v)=>typeof v==='bigint'?String(v):v,2)],{type:'application/json'}));
 a.href=url;a.download='vamshi-unitcurrent-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
$('download').onclick=()=>download({project:'UnitCurrent',network:'Local VM',events:app.history.map(e=>({...e,description:describe(e.args)}))});
