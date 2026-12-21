const {test}=require('node:test')
const assert=require('node:assert/strict')
const {seed,teeth,day,patientError}=require('../web/clinic')
const {plan}=require('../web/operations')
const {patients,visits,records,services,missed}=seed()
const today=visits.filter(v=>v.date===day())
test('demo patients have valid, distinct contact details and histories',()=>{
  assert.equal(patients.length,48)
  for(const p of patients){
    assert.equal(patientError(p,patients),undefined)
    assert(records.some(r=>r.patient===p.id))
  }
})
test('today includes every procedure and a waiting, missed, cancelled, booked and completed visit',()=>{
  assert.deepEqual(new Set(today.map(v=>v.service)),new Set(services))
  assert.deepEqual(new Set(today.map(v=>missed.includes(v.id)?'Missed':v.status)),new Set(['Booked','Arrived','Cancelled','Completed','Missed']))
})
test('treatments are valid for dentist entry and use unique ids',()=>{
  const clinic=seed()
  clinic.records=[]
  assert.equal(new Set(records.map(r=>r.id)).size,records.length)
  for(const item of records){
    assert(teeth.flat().includes(item.tooth))
    assert.equal(plan(clinic,{item,type:'treatment'},'Dentist').collection,'treatments')
  }
})
test('all completed visits have a chart entry for the same doctor, procedure and day',()=>{
  for(const v of visits.filter(v=>v.status==='Completed'))
    assert(records.some(r=>['patient','doctor','date','service'].every(k=>r[k]===v[k])))
})
test('reset restores the original patient and appointment data',()=>{
  const local=seed()
  local.patients.pop()
  local.visits.length=0
  assert.deepEqual(seed().patients,patients)
  assert.deepEqual(seed().visits,visits)
})
test('chart examples include all six conditions and a scheduled review',()=>{
  const history=records.filter(r=>r.patient===patients[0].id)
  for(const condition of ['Missing','Completed','Planned','Filling','Healthy','Requires treatment'])
    assert(history.some(r=>r.notes.startsWith('['+condition)))
  assert(history.some(r=>r.notes.includes(day(undefined,7))))
})
