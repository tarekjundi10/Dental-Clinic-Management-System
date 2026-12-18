const test=require('node:test')
const assert=require('node:assert/strict')
const Clinic=require('../web/clinic.js')
const {plan,apply}=require('../web/operations.js')
const data=Clinic.seed()
const patient={id:'P-NEW',name:'Fictional Patient',phone:'+1 202 555 0199',dob:'2001-10-10'}
const future=Clinic.day(undefined,20)
const appointment={id:'NEW-APPT',patient:patient.id,doctor:0,date:future,start:600,duration:60,service:'Check-up',status:'Booked'}
const addPatient={type:'patient',item:patient,expected:null}
const withPatient=apply(data,plan(data,addPatient,'Receptionist'))
const book={type:'appointment',item:appointment,expected:null}
const withVisit=apply(withPatient,plan(withPatient,book,'Dentist'))

test('add patient writes a separate collection document without modifying original state',()=>{
  assert.equal(plan(data,addPatient,'Receptionist').collection,'patients')
  assert.equal(withPatient.patients.length,data.patients.length+1)
  assert.equal(data.patients.some(p=>p.id===patient.id),false)
})
test('a stale edit cannot overwrite changes',()=>assert.throws(()=>plan(withPatient,{type:'patient',item:{...patient,name:'Changed'},expected:{...patient,name:'Old'}},'Dentist'),/changed/))
test('duplicate phone rejected in shared mutation plan',()=>assert.throws(()=>plan(withPatient,{type:'patient',item:{...patient,id:'P-OTHER'}},'Dentist'),/registered/))
test('booking checks latest schedule and rejects overlapping doctor or patient',()=>{
  assert.throws(()=>plan(withVisit,{type:'appointment',item:{...appointment,id:'SECOND',start:615}},'Receptionist'),/already has a visit/)
  assert.throws(()=>plan(withPatient,{type:'appointment',item:{...appointment,patient:'P-MISSING'}},'Receptionist'),/details/)
})
test('valid visit transitions preserve original appointment fields',()=>{
  const arrived={...appointment,status:'Arrived'}
  const result=plan(withVisit,{type:'appointment',item:arrived,expected:appointment},'Receptionist')
  assert.equal(result.item.status,'Arrived')
  assert.throws(()=>plan(withVisit,{type:'appointment',item:{...appointment,status:'Completed'},expected:appointment},'Dentist'),/status/)
  assert.throws(()=>plan(withVisit,{type:'appointment',item:{...arrived,start:615},expected:appointment},'Dentist'),/details before/)
  assert.equal(plan(withVisit,{type:'appointment',item:{...appointment,status:'Cancelled'},expected:appointment},'Receptionist').item.status,'Cancelled')
})
test('only dentists can append treatment records',()=>{
  const treatment={type:'treatment',item:{id:'T-NEW',patient:patient.id,doctor:0,tooth:26,date:Clinic.day(),service:'Filling',notes:'Fictional notes'}}
  assert.throws(()=>plan(withPatient,treatment,'Receptionist'),/Only dentists/)
  const change=plan(withPatient,treatment,'Dentist')
  assert.equal(change.collection,'treatments')
  assert.throws(()=>plan(apply(withPatient,change),treatment,'Dentist'),/already exists/)
})
test('unassigned role cannot write to the clinic',()=>assert.throws(()=>plan(data,addPatient,'Admin'),/access/))
