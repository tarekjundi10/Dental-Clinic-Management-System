'use strict';
const Clinic = (() => {
  const teeth = [[18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28],
                 [48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38]]
  const pad = n => String(n).padStart(2,'0')
  function day(date = new Date(), offset=0){
    const d = typeof date === 'string' ? new Date(date+'T12:00') : new Date(date)
    d.setDate(d.getDate()+offset)
    return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
  }
  const clock = m => pad(Math.floor(m/60))+':'+pad(m%60)
  const digits = s => s.replace(/\D/g,'')
  const validDate = d => /^\d{4}-\d\d-\d\d$/.test(d) && day(d) === d
  function patientError(p,list){
    if(p.name.trim().length<2) return 'Enter the patient’s name.'
    if(!/^[+()\d -]+$/.test(p.phone)||!/^(\d{7,15})$/.test(digits(p.phone)))return 'Use a phone number with 7 to 15 digits.'
    if(list.some(o=>o.id!==p.id && digits(o.phone)===digits(p.phone)))return 'That phone number is already registered. Search the directory first.'
    if(!validDate(p.dob)||p.dob>day())return 'Enter a valid birth date.'
  }
  function conflict(v,visits){
    if(!validDate(v.date)||!Number.isInteger(v.start)||v.start%15!==0||v.start<480||![30,45,60,75,90].includes(v.duration)||v.start+v.duration>1080) return 'Choose a 15-minute start time between 08:00 and 18:00, including the full visit.'
    const hit=visits.find(a=>a.id!==v.id && a.date===v.date && a.status!=='Cancelled' &&
      (a.doctor===v.doctor || a.patient===v.patient) && v.start<a.start+a.duration && a.start<v.start+v.duration)
    if(hit)return `This ${hit.doctor===v.doctor?'dentist':'patient'} already has a visit from ${clock(hit.start)} to ${clock(hit.start+hit.duration)}. Choose another slot.`
  }
  function seed(){
    const names=['Leyla Aras','Emre Aydın','Selin Kaya','Omar Malik','Nora Demir','Ali Deniz','Mina Aksoy','Jon Bell','Lara Taş','Zeynep Can','Adam Ali','Cem Acar','Sofia Santos','Kerem Deniz','Amira Kılıç','Eva Green','Ayla Öztürk','Arda Bulut']
    const doctors=['Dr. Elif Yılmaz','Dr. Can Erdem','Dr. Asya Çelik']
    const patients=names.map((name,i)=>({id:'P'+(1041+i),name,phone:'+1 202 555 01'+pad(i),dob:(1980+i*7%26)+'-'+pad(i%12+1)+'-'+pad(i%26+1)}))
    const services=['Check-up','Cleaning','Filling','Consultation','Crown fitting','Follow-up']
    const visits=[]
    for(let d=-3;d<=5;d++){
      const times=[[480,570,645,810,960],[510,615,765,855,1005],[480,585,690,825,930]]
      times.forEach((starts,doctor)=>starts.forEach((start,j)=>{
        let i=j*3+doctor
        if(d && (i+d)%4===0)return
        visits.push({id:'V'+visits.length,patient:patients[(i+d+18)%18].id,doctor,date:day(undefined,d),start,duration:[60,45,75,45,60][(i+5)%5],service:services[(i+doctor*2)%6],status:d<0||(!d && i<2)?'Completed':!d&&i===2?'Arrived':'Booked'})
      }))
    }
    const records=patients.slice(0,12).map((p,i)=>({patient:p.id,tooth:[16,23,24,45,36,37][i%6],doctor:i%3,date:day(undefined,-14-i),service:'Filling',notes:'Routine visit. Follow-up booked.'}))
    for(const [tooth,condition,service] of [[11,'Healthy','Check-up'],[24,'Requires treatment','Consultation'],[26,'Planned','Crown fitting'],[36,'Completed','Filling'],[48,'Missing','Check-up']]){
      records.push({patient:patients[0].id,tooth,doctor:0,date:day(undefined,-21),service,notes:'['+condition+'] Fictional chart entry.'})
    }
    return {doctors,patients,services,visits,records}
  }
  function available(candidate,visits,from=480,step=15){
    const times=[]
    for(let start=Math.max(480,Math.ceil(from/step)*step);start<1080;start+=step)
      if(!conflict({...candidate,start},visits))times.push(start)
    return times
  }
  function shiftDate(date,view,dir){
    if(view!=='Month')return day(date,dir*(view==='Week'?7:1))
    const d=new Date(date+'T12:00')
    d.setDate(1);d.setMonth(d.getMonth()+dir)
    return day(d)
  }

  return {available,shiftDate,day,clock,teeth,seed,patientError,conflict,digits}
})()
if(typeof module!=='undefined')module.exports=Clinic
