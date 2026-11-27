(() => {
  'use strict';
  const operators = {
    stefano: {name:'Stefano', phone:'393202932994'},
    fabio: {name:'Fabio', phone:'393917296568'}
  };
  const key = new URLSearchParams(location.search).get('ref')?.toLowerCase();
  const operator = operators[key] || operators.stefano;
  document.getElementById('contact-name').textContent = 'Scrivi a '+operator.name+' su WhatsApp';
  document.querySelectorAll('[data-wa]').forEach(link => {
    const text = 'Ho visionato la pagina Bootcamp Recap, vorrei avere ulteriori info prima di procedere.';
    link.href = 'https://wa.me/'+operator.phone+'?text='+encodeURIComponent(text);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });
})();

(async () => {
 const amount=document.getElementById('promo-amount'),timer=document.getElementById('promo-countdown'),label=document.getElementById('promo-expiration'),cta=document.querySelector('.activate');
 try {
  const id=new URLSearchParams(location.search).get('bootcamp');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(id||'')) throw Error('Bootcamp non specificato: richiedi il link al tuo operatore.');
  const response=await fetch('https://firestore.googleapis.com/v1/projects/crm-reclutamento/databases/(default)/documents/publicBootcampRecaps/'+encodeURIComponent(id),{cache:'no-store'});
  if(!response.ok) throw Error('Promo non disponibile: contatta il tuo operatore.');
  const {fields:f}=await response.json();
  const price=Number(f.amount?.doubleValue ?? f.amount?.integerValue),deadline=Date.parse(f.expiresAt?.stringValue);
  if(!Number.isFinite(price)||!Number.isFinite(deadline)) throw Error('Configurazione Promo incompleta.');
  amount.textContent=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}).format(price);
  label.textContent='Attivati entro il '+new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',dateStyle:'long',timeStyle:'short'}).format(new Date(deadline));
  function tick(){const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));cta.hidden=!remaining;if(!remaining){timer.textContent='Promo Bootcamp terminata';return;}timer.textContent=Math.floor(remaining/86400)+' giorni · '+String(Math.floor(remaining%86400/3600)).padStart(2,'0')+' ore · '+String(Math.floor(remaining%3600/60)).padStart(2,'0')+' min · '+String(remaining%60).padStart(2,'0')+' sec';}
  tick();setInterval(tick,1000);document.addEventListener('visibilitychange',tick);
 }catch(error){label.textContent=error.message;timer.textContent='';cta.hidden=true;}
})();
