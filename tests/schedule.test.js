const test=require('node:test')
const assert=require('node:assert/strict')
const {available,shiftDate,seed,day}=require('../web/clinic')
const {visits}=seed()
const v={date:day(),doctor:0,patient:'new',duration:30}
test('offers the exact adjacent opening after an occupied visit',()=>assert.equal(available(v,visits,510)[0],540))
test('removes alternatives that conflict with the patient at another chair',()=>{
  const second={...v,id:'other',doctor:2,start:540,status:'Booked'}
  assert(!available(v,[...visits,second],510).includes(540))
})
test('includes last full appointment and no partial appointments',()=>assert.deepEqual(available(v,[],1050),[1050]))
test('ignores the visit being moved',()=>assert.equal(available({...v,id:'same'},[{...v,start:480,id:'same'}])[0],480))
test('steps across December correctly',()=>assert.equal(shiftDate('2026-12-31','Month',1),'2027-01-01'))
test('week navigation crosses leap day',()=>assert.equal(shiftDate('2028-02-25','Week',1),'2028-03-03'))
test('closed days have no suggested openings after hours',()=>assert.deepEqual(available(v,[],1080),[]))
