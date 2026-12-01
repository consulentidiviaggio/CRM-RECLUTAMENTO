(function(root){
 'use strict';
 const prices=[349,299,249];
 function summarize(entries,{operatorCode=null,from='',to='',goal=9000}={}){
  const buckets=Object.fromEntries(prices.map(price=>[price,{count:0,amount:0}]));
  const seen=new Set();
  for(const entry of entries){
   if(!entry.id||seen.has(entry.id))continue;seen.add(entry.id);
   if(entry.cancelled||!prices.includes(entry.amount)||!['ST','FB'].includes(entry.operatorCode))continue;
   if(operatorCode&&entry.operatorCode!==operatorCode)continue;
   if(from&&entry.date<from||to&&entry.date>to)continue;
   buckets[entry.amount].count++;buckets[entry.amount].amount+=entry.amount;
  }
  const count=Object.values(buckets).reduce((s,b)=>s+b.count,0),amount=Object.values(buckets).reduce((s,b)=>s+b.amount,0);
  return {buckets,count,amount,remaining:Math.max(0,goal-amount),progress:Math.min(100,amount/goal*100)};
 }
 const api={prices,summarize};if(typeof module!=='undefined')module.exports=api;else root.RECRUITMENT_GOAL=api;
})(globalThis);
