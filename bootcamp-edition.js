(function(root){
 'use strict';
 function day(value){if(value==null||value==='')return '';if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value))return value;if(value?.toDate)value=value.toDate();const d=new Date(value);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(d):'';}
 function metadata(contact,enrollments,selected){
  const original=day(contact.bootcampDate),dates=new Set(enrollments.filter(e=>e.contactId===contact.id).map(e=>e.bootcampId));
  if(original&&contact.contactType!=='DIRETTO')dates.add(original);
  return {legacyBootcampDate:contact.bootcampDate,editionScoped:dates.size>1||(contact.contactType==='DIRETTO'&&dates.has(selected)),reEnrolled:dates.has(selected)&&(dates.size>1||contact.contactType==='DIRETTO')};
 }
 function events(contact,list){
  if(!contact?.editionScoped||!contact.selectedBootcampId)return list.filter(e=>!e.deleted);
  return list.filter(e=>!e.deleted&&(e.bootcampId?e.bootcampId===contact.selectedBootcampId:day(contact.legacyBootcampDate)===contact.selectedBootcampId));
 }
 const api={day,metadata,events};if(typeof module!=='undefined')module.exports=api;else root.CRM_BOOTCAMP_EDITION=api;
})(globalThis);
