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
    const names=['Leyla Aras','Emre Aydın','Selin Kaya','Omar Malik','Nora Demir','Ali Deniz','Mina Aksoy','Jon Bell','Lara Taş','Zeynep Can','Adam Ali','Cem Acar','Sofia Santos','Kerem Deniz','Amira Kılıç','Eva Green','Ayla Öztürk','Arda Bulut','Ada Tan','Ozan Tekin','Jade Parker','Burak Öz','Hana Nasser','Efe Çetin','Talia West','Lina Mansour','Derya Akın','Leo Morris','Ezgi Polat','Eren Uslu','Melis Yavuz','Rana Omar','Dina Ray','Eva Lopez','Bora Kara','Sami Salem','Maya Kim','Aslı Şen','Darin Noor','Levent Koç','Nadia Abbas','Elif Gür','Iris Brown','Yusuf Alp','Ekin Su','Lucy Martin','Nina Park','Aras Özkan']
    const doctors=['Dr. Elif Yılmaz','Dr. Can Erdem','Dr. Asya Çelik']
    const patients=names.map((name,i)=>({id:'P'+(1041+i),name,phone:'+1 202 555 01'+pad(i),dob:(1980+i*7%26)+'-'+pad(i%12+1)+'-'+pad(i%26+1)}))
    const services=['Check-up','Cleaning','Filling','Consultation','Crown fitting','Follow-up']
    const visits=[],records=[],missed=[]
    // Repeatable cases keep the walkthrough reliable across rehearsal resets.
    const notes=[
      ['Healthy','No changes since the previous examination.'],
      ['Completed','Cleaning completed. Reviewed home care.'],
      ['Filling','Composite filling placed. Bite checked.'],
      ['Requires treatment','Reviewed the worn restoration. Discuss options at the next visit.'],
      ['Planned','Digital impression taken. Return for the final fitting.'],
      ['Completed','Patient reports no discomfort since the last visit.']
    ]
    function entry(patient,tooth,doctor,date,service,condition,note,follow){
      records.push({id:'T'+records.length,patient,tooth,doctor,date,service,
        notes:'['+condition+(follow?' / '+follow:'')+'] '+note})
    }
    // Distribute history over different teeth while keeping today's roster stable.
    let state=1729
    const draw=n=>{state=state*16807%2147483647;return state%n}
    const charts=patients.map((p,index)=>teeth.flat().filter(t=>index||![11,16,24,26,36,48].includes(t)))
    const variants=[
      'Previous findings reviewed. No new concerns recorded.',
      'Polishing completed. Reviewed brushing technique.',
      'Repaired the chipped edge and checked the contact.',
      'Discussed treatment options and arranged a review.',
      'Shade selected. Check the fit at the return visit.',
      'Previous restoration reviewed. No adjustment needed.'
    ]
    const times=[[480,570,645,810,960],[510,615,765,855,1005],[480,585,690,825,930]]
    for(let d=-28;d<=14;d++){
      const date=day(undefined,d)
      times.forEach((starts,doctor)=>starts.forEach((start,j)=>{
        const i=j*3+doctor
        if(d && (i+Math.abs(d)*3)%7<Math.abs(d)%4)return
        const p=patients[(i+7*d+48*10)%48]
        const status=d<0?(i===12&&d%3===0?'Cancelled':'Completed'):d>0?'Booked':
          ['Completed','Cancelled','Completed','Completed','Arrived','Arrived','Cancelled'][i]||'Booked'
        const id='V'+visits.length
        if(!d&&i===1)missed.push(id)
        const s=d?draw(services.length):(i*5+doctor*2)%6
        visits.push({id,patient:p.id,doctor,date,start,duration:[60,45,60,45,30][(i+5)%5],service:services[s],status})
        if(status==='Completed'){
          const choices=charts[patients.indexOf(p)]
          const [t]=choices.splice(draw(choices.length),1)
          const note=draw(2)?variants[s]:notes[s][1]
          entry(p.id,t,doctor,date,services[s],notes[s][0],note,s===3||s===4?day(date,30):'')
        }
      }))
    }
    const cases=[
      [11,0,'Healthy','Enamel intact at the routine examination.'],
      [24,3,'Requires treatment','Review the existing restoration at the next appointment.'],
      [26,4,'Planned','Crown fitting planned after the review.'],
      [36,2,'Completed','Restoration complete. Contact checked.'],
      [48,0,'Missing','Previous extraction recorded in the chart.'],
      [16,2,'Filling','Replaced an older filling. Review at the next visit.']
    ]
    for(const [tooth,s,condition,note] of cases){
      entry(patients[0].id,tooth,0,day(undefined,-1),services[s],condition,note,[16,26].includes(tooth)?day(undefined,7):'')
    }
    return {doctors,patients,services,visits,records,missed,seedDate:day()}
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
