(function(root){
 'use strict';
 let context=null,current=[],unseen=[],ready=false,busy=false;
 const $=id=>document.getElementById(id);
 function render(){
  $('newContactNotice').hidden=!unseen.length;
  $('newContactCount').textContent='Fabbié, nuovi contatti!';
  $('markContactsSeen').disabled=busy||!ready;

 }
 async function refresh(ctx,contacts){
  if(ctx.profile.operatorCode!=='FB'){ $('newContactNotice').hidden=true;return; }
  context=ctx;current=contacts;ready=false;
  const ref=ctx.db.collection('users').doc(ctx.profile.uid).collection('notificationState').doc('contacts');
  try {
   const ids=contacts.map(c=>c.id);
   const data=await ctx.db.runTransaction(async tx=>{
    const snap=await tx.get(ref);
    if(snap.exists)return snap.data();
    const initial={seenIds:ids,operatorCode:ctx.profile.operatorCode,updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
    tx.set(ref,initial);return initial;
   });
   if(context.profile.uid!==ctx.profile.uid)return;
   const seen=new Set(data.seenIds||[]);unseen=contacts.filter(c=>!seen.has(c.id));ready=true;render();
   $('newContactStatus').textContent='';
  }catch(error){
   unseen=[];render();$('newContactNotice').hidden=false;$('newContactCount').textContent='Avviso non disponibile';
   $('newContactStatus').textContent=error.message+'. Pubblica la regola Firebase per le notifiche.';
  }
 }
 async function markSeen(){
  if(!ready||busy||!context)return;
  const ctx=context,ids=current.map(c=>c.id);busy=true;render();
  try {
   const ref=ctx.db.collection('users').doc(ctx.profile.uid).collection('notificationState').doc('contacts');
   await ctx.db.runTransaction(async tx=>{const snap=await tx.get(ref);const seenIds=[...new Set([...(snap.data()?.seenIds||[]),...ids])];tx.set(ref,{seenIds,operatorCode:ctx.profile.operatorCode,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});});
   unseen=[];ctx.toast('Nuovi contatti segnati come visti ✓');
  }catch(error){ctx.toast(error.message,true);}
  finally{busy=false;render();}
 }
 root.CRM_CONTACT_NOTIFICATIONS={refresh,init(){ $('markContactsSeen').onclick=markSeen; }};
})(window);
