(function(root){
'use strict';
function italianInstant(date,time){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time)) throw Error('Data o ora non valida');
 const desired=Date.parse(date+'T'+time+':00Z'); let guess=desired;
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 for(let i=0;i<3;i++){const p=Object.fromEntries(fmt.formatToParts(new Date(guess)).map(x=>[x.type,x.value]));const local=Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`);guess+=desired-local;}
 return guess;
}
function deadline(date,time,override){return override?italianInstant(override.slice(0,10),override.slice(11,16)):italianInstant(date,time)+48*3600000;}
root.BOOTCAMP_PROMO={italianInstant,deadline};
})(typeof window!=='undefined'?window:globalThis);
