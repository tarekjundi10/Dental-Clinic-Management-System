'use strict';
const Operations=(()=>{
  const C=typeof module!=='undefined'?require('./clinic.js'):Clinic
  const idOk=id=>typeof id==='string'&&/^[A-Za-z0-9-]{1,64}$/.test(id)
  const validDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&C.day(d)===d
  const equal=(a,b)=>a&&b&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k])
  const fail=message=>{throw new Error(message)}
  const checkOriginal=(current,expected)=>{
    if(expected?!equal(current,expected):!!current)fail('The record changed in another session. Refresh and try again.')
  }
  const visitStatus=['Booked','Arrived','Completed','Cancelled']
  function plan(data,operation,role){
    if(!['Dentist','Receptionist'].includes(role))fail('You do not have clinic access.')
    const item={...operation.item}
    if(!idOk(item.id))fail('Invalid record ID.')
    let collection,property,existing
    if(operation.type==='patient'){
      collection='patients';property='patients';existing=data.patients.find(p=>p.id===item.id)
      checkOriginal(existing,operation.expected)
      if(typeof item.name!=='string'||item.name.length>65||typeof item.phone!=='string'||item.phone.length>24||!validDate(item.dob))fail('Check the patient details.')
      item.name=item.name.trim()
      const error=C.patientError(item,data.patients);if(error)fail(error)
    }else if(operation.type==='appointment'){
      collection='appointments';property='visits';existing=data.visits.find(v=>v.id===item.id)
      checkOriginal(existing,operation.expected)
      if(!data.patients.some(p=>p.id===item.patient)||!Number.isInteger(item.doctor)||item.doctor<0||item.doctor>=data.doctors.length||!data.services.includes(item.service)||!visitStatus.includes(item.status))fail('Check the appointment details.')
      if(existing){
        const from=existing.status,to=item.status
        if(!['Booked','Arrived'].includes(from)||!(to===from||to==='Cancelled'||from==='Booked'&&to==='Arrived'||from==='Arrived'&&to==='Completed'))fail('This appointment status cannot be changed.')
        if(to!==from&&!['id','patient','doctor','date','start','duration','service'].every(k=>existing[k]===item[k]))fail('Change the appointment details before changing its status.')
      }else if(item.status!=='Booked')fail('New appointments must be booked first.')
      const error=C.conflict(item,data.visits);if(item.status!=='Cancelled'&&error)fail(error)
    }else if(operation.type==='treatment'){
      if(role!=='Dentist')fail('Only dentists can record treatments.')
      collection='treatments';property='records';existing=data.records.find(r=>r.id===item.id)
      if(existing)fail('This treatment already exists.')
      if(!data.patients.some(p=>p.id===item.patient)||!C.teeth.flat().includes(item.tooth)||!Number.isInteger(item.doctor)||item.doctor<0||item.doctor>=data.doctors.length||!data.services.includes(item.service)||!validDate(item.date)||item.date>C.day()||typeof item.notes!=='string'||item.notes.length>500)fail('Check the treatment details.')
    }else fail('Unknown operation.')
    return {collection,property,id:item.id,item,create:!existing}
  }
  function apply(data,change){
    const next={...data,[change.property]:[...data[change.property]]}
    const list=next[change.property],index=list.findIndex(item=>item.id===change.id)
    if(index>=0)list[index]=change.item;else list.unshift(change.item)
    return next
  }
  return {plan,apply}
})()
if(typeof module!=='undefined')module.exports=Operations
