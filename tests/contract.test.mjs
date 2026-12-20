import test from 'node:test';
import assert from 'node:assert/strict';
import {actors as a,start,hash} from '../web/engine.mjs';
const x=hash('first'),y=hash('next'),zero='0x'+'0'.repeat(64);
const deny=async (vm,error,...args)=>{
 const n=vm.history.length;
 await assert.rejects(vm.send(...args),{message:error});
 assert.equal(vm.history.length,n);
};
test('StudioToken rejects overspending and preserves supply across event replay',async()=>{
 const v=await start('flow-scope');
 await deny(v,'ERC20InsufficientBalance',2,'transfer',a[1],1);
 await deny(v,'ERC20InsufficientAllowance',1,'transferFrom',a[0],a[1],1);
 for(let i=0;i<30;i++)await v.send(i%5,'transfer',a[(i+1)%5],100-i);
 let sum=0n;
 for(const addr of a){
  const actual=await v.read('balanceOf',addr);
  const replay=v.history.reduce((n,{args:[f,t,q]})=>n+(t===addr?q:0n)-(f===addr?q:0n),0n);
  assert.equal(replay,actual);sum+=actual;
 }
 assert.equal(sum,10000n);
});
