(function(root){
 'use strict';
 const core=root.RECRUITMENT_GOAL, euro=value=>new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(value);
 const start='2026-12-01',end='2026-12-31',goal=9000;
 let context=null,rows=[],pending=null,busy=false,unsubscribe=null,subscribedUid=null;
 const $=id=>document.getElementById(id);
 function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());}
 function render(){
  const total=core.summarize(rows,{from:start,to:end,goal}),own=core.summarize(rows,{from:start,to:end,operatorCode:context.profile.operatorCode,goal});
  $('recruitmentTotals').textContent=total.count+' consulenti · '+euro(total.amount)+' / '+euro(goal);
  $('recruitmentRemaining').textContent=total.remaining?'Mancano '+euro(total.remaining)+' al goal comune':'Goal raggiunto!';
  $('recruitmentOwn').textContent='Il tuo contributo: '+own.count+' consulenti · '+euro(own.amount);
  $('recruitmentProgress').value=total.amount;
  for(const price of core.prices){$('recruitmentCount'+price).textContent=total.buckets[price].count+' consulenti';$('recruitmentAmount'+price).textContent=euro(total.buckets[price].amount);}
  const list=$('recruitmentHistory');list.replaceChildren();
  const entries=rows.filter(r=>r.date>=start&&r.date<=end).sort((a,b)=>b.date.localeCompare(a.date)||((b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0)));
  for(const entry of entries){
   const item=document.createElement('li'),text=document.createElement('span');text.textContent=entry.date.split('-').reverse().join('/')+' · '+(entry.operatorCode==='ST'?'Stefano':'Fabio')+' · '+euro(entry.amount)+(entry.cancelled?' · annullata':'');item.append(text);
   if(entry.operatorCode===context.profile.operatorCode){const button=document.createElement('button');button.type='button';button.textContent=entry.cancelled?'Ripristina':'Annulla';button.disabled=busy;button.onclick=()=>toggle(entry);item.append(button);}
   list.append(item);
  }
  if(!entries.length)list.textContent='Nessuna attivazione registrata per dicembre.';
  document.querySelectorAll('[data-recruitment-price]').forEach(b=>b.disabled=busy);
 }
 async function refresh(ctx){
  context=ctx;busy=true;
  document.querySelectorAll('[data-recruitment-price]').forEach(b=>b.disabled=true);
  $('recruitmentNotice').textContent='Caricamento contatore…';
  try {const snap=await context.db.collection('recruitmentActivations').where('period','==','2026-12').get();rows=snap.docs.map(d=>({...d.data(),id:d.id}));$('recruitmentNotice').textContent='';busy=false;render();
   if(subscribedUid!==ctx.profile.uid){
    unsubscribe?.();subscribedUid=ctx.profile.uid;
    unsubscribe=context.db.collection('recruitmentActivations').where('period','==','2026-12').onSnapshot(snapshot=>{rows=snapshot.docs.map(d=>({...d.data(),id:d.id}));render();},error=>{$('recruitmentNotice').textContent='Aggiornamento in tempo reale non disponibile: '+error.message;unsubscribe?.();unsubscribe=null;subscribedUid=null;});
   }
  }
  catch(error){busy=false;$('recruitmentNotice').textContent='Contatore non disponibile: '+error.message+'. Verifica la nuova regola Firebase.';}
 }
 async function add(amount){
  if(busy||!context)return;
  const date=$('recruitmentDate').value;
  if(!/^2026-12-\d{2}$/.test(date)||date<start||date>end)return context.toast('Scegli una data di dicembre 2026',true);
  if(pending&&(pending.data.amount!==amount||pending.data.date!==date))return context.toast('Riprova prima la registrazione precedente con la stessa cifra e data',true);
  if(!pending&&!confirm('Registrare 1 nuovo consulente a '+euro(amount)+' in data '+date.split('-').reverse().join('/')+'?'))return;
  if(!pending)pending={ref:context.db.collection('recruitmentActivations').doc(),data:{period:'2026-12',date,amount,operatorCode:context.profile.operatorCode,by:context.profile.uid,cancelled:false,createdAt:firebase.firestore.FieldValue.serverTimestamp()}};
  busy=true;render();
  try {
   const attempt=pending;
   await context.db.runTransaction(async tx=>{const snap=await tx.get(attempt.ref);if(!snap.exists)tx.set(attempt.ref,attempt.data);});
   pending=null;await refresh(context);context.toast('Attivazione registrata ✓');
  }catch(error){busy=false;render();$('recruitmentNotice').textContent='Registrazione da verificare: '+error.message+'. Riprova lo stesso importo e data: la registrazione non verrà duplicata.';}
 }
 async function toggle(entry){
  if(busy)return;
  if(!confirm((entry.cancelled?'Ripristinare':'Annullare')+' questa attivazione da '+euro(entry.amount)+'?'))return;
  busy=true;render();
  try {await context.db.collection('recruitmentActivations').doc(entry.id).update({cancelled:!entry.cancelled});await refresh(context);}
  catch(error){busy=false;render();context.toast(error.message,true);}
 }
 function init(){
  $('recruitmentDate').value=today()>=start&&today()<=end?today():start;
  document.querySelectorAll('[data-recruitment-price]').forEach(b=>b.onclick=()=>add(Number(b.dataset.recruitmentPrice)));
  $('refreshRecruitment').onclick=()=>context&&refresh(context);
 }
 root.CRM_RECRUITMENT_GOAL={init,refresh};
})(window);
