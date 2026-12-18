'use strict';
const {day,clock,teeth,seed,patientError,conflict,digits}=Clinic
const $=id=>document.getElementById(id)
const key='dentalcare.demo.1'
let data,storage=true
try{data=JSON.parse(localStorage.getItem(key))||seed()}catch{data=seed();storage=false}
let date=day(),page='Schedule',filter=-1,person='',tooth=0,role='Dentist',view='Calendar',timer
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const uid=()=>crypto.randomUUID()
const patient=id=>data.patients.find(p=>p.id===id)
const initials=name=>esc(name.replace('Dr. ','').split(' ').map(w=>w[0]).join('').slice(0,2))
const nice=(d,options={day:'numeric',month:'short',year:'numeric'})=>new Date(d+'T12:00').toLocaleDateString('en-GB',options)
const paths={
  tooth:'M12 5C8 2 3 2 3 8c0 3 2 4 2.4 8C6.4 23 9 23 10 17c1-5 3-5 4 0 1 6 3.6 6 4.6-1C19 12 21 11 21 8c0-6-5-6-9-3ZM8 7q2 2 5 1',
  Schedule:'M3 7q0-2 2-2h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2ZM7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
  Patients:'M15 21v-2a6 5 0 0 0-12 0v2M9 4a4 4 0 1 0 .01 0M16 5a3 3 0 0 1 0 6m1 4q5 1 4 6',
  Overview:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  Clinic:'M4 21V5q0-2 2-2h12q2 0 2 2v16M2 21h20M9 21v-6h6v6M9 9h6m-3-3v6',
  search:'M10 3a7 7 0 1 0 .1 0M15 15l6 6',left:'M14 6l-6 6 6 6',right:'M10 6l6 6-6 6',plus:'M12 4v16M4 12h16',close:'M6 6l12 12M6 18L18 6',list:'M4 6h16M4 12h16M4 18h16',down:'M6 9l6 6 6-6',time:'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2'}
const icon=n=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[n]}"/></svg>`
const btn=(label,action,cls='',title='')=>`<button type="button" class="${cls}" data-do="${action}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${label}</button>`
const avatar=(name,i)=>`<span class="avatar c${i%4}">${initials(name)}</span>`
const option=(v,t,sel)=>`<option value="${esc(v)}" ${String(sel)===String(v)?'selected':''}>${esc(t)}</option>`
const doctors=(sel)=>data.doctors.map((n,i)=>option(i,n,sel)).join('')
const visible=()=>data.visits.filter(v=>v.date===date&&(filter<0||v.doctor===filter)).sort((a,b)=>a.start-b.start)
function notify(s){
  $('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',3300)
}
function save(message){
  try{localStorage.setItem(key,JSON.stringify(data));storage=true}catch{storage=false}
  $('modal').close();render();notify(storage?message:'Storage unavailable. Changes last until refresh.')
}
function render(){
  $('sidebar').innerHTML=`<div class="brand">${icon('tooth')}DentalCare</div>
    <nav>${['Overview','Schedule','Patients','Clinic'].map(n=>btn(icon(n)+n,n,page===n?'active':'')).join('')}</nav>
    <div class="asideBottom"><small>Demo workspace</small><p>Fictional patients only</p>
    ${btn(avatar(role==='Dentist'?data.doctors[0]:'Deniz Aral',0)+`<span>${role==='Dentist'?data.doctors[0]:'Deniz Aral'}<small>${role}</small></span>`+icon('down'),'role','account')}</div>`
  $('bar').innerHTML=`<h1>${page}</h1><div class="row">${btn(icon('search')+'Find patient','search','quiet')+btn(icon('plus')+(page==='Patients'&&!person?'Add patient':'New appointment'),page==='Patients'&&!person?'newPatient':'book','primary')}</div>`
  $('page').innerHTML=({Schedule:schedule,Patients:directory,Overview:overview,Clinic:clinic})[page]()
}
function schedule(){
  const start=day(date,-((new Date(date+'T12:00').getDay()+6)%7))
  const visits=visible(), active=visits.filter(v=>v.status!=='Cancelled')
  const cols=data.doctors.map((name,i)=>({name,i})).filter(o=>filter<0||o.i===filter)
  return `<div class="tools"><div class="row">${btn(icon('left'),'prev','square','Previous week')+btn(icon('right'),'next','square','Next week')}
    <label class="month">${nice(date,{month:'long',year:'numeric'})}${icon('down')}<input type="date" aria-label="Jump to date" data-change="date" value="${date}"></label>${btn('Today','today')}</div>
    <div class="row"><select data-change="doctor" aria-label="Filter dentist">${option(-1,'All dentists',filter)+doctors(filter)}</select>
    <div class="tabs">${['Calendar','List'].map(n=>btn(icon(n==='List'?'list':'Schedule'),n,n===view?'chosen':'',n)).join('')}</div></div></div>
    <div class="week">${Array.from({length:7},(_,i)=>{let d=day(start,i);return btn(nice(d,{weekday:'short'})+`<b>${+d.slice(-2)}</b>`,'day:'+d,d===date?'selected':d===day()?'today':'')}).join('')}</div>
    <div class="subline"><b>${nice(date,{weekday:'long',day:'numeric',month:'long'})}</b><span>${active.length} appointments</span><div class="legend">${['Booked','Arrived','Completed'].map(s=>`<span class="${s}">${s}</span>`).join('')}</div></div>
    ${view==='List'?listing(visits):`<div class="sheet" style="--n:${cols.length}"><div class="heads"><span>${icon('time')}</span>${cols.map(({name,i})=>`<div>${avatar(name,i)}<div>${name}<small>${['General dentistry','Restorative dentistry','Orthodontics'][i]}</small></div></div>`).join('')}</div>
    <div class="grid"><div class="times">${Array.from({length:10},(_,i)=>`<span>${clock(480+60*i)}</span>`).join('')}</div>
    ${cols.map(({i})=>`<div class="column">${Array.from({length:20},(_,k)=>btn('+ Book','slot:'+i+':'+(480+30*k),'slot','Book '+clock(480+30*k)+' with '+data.doctors[i])).join('')}
    ${active.filter(v=>v.doctor===i).map(v=>`<button class="visit c${i} ${v.status}" style="top:${(v.start-480)*1.6+3}px;height:${v.duration*1.6-6}px" data-do="visit:${v.id}"><b>${esc(patient(v.patient).name)}</b> <span>${clock(v.start)}–${clock(v.start+v.duration)}</span>${v.duration>=45?'<small>'+esc(v.service)+'</small>':''}</button>`).join('')}</div>`).join('')}</div></div>`}`
}
function listing(visits){
  return `<div class="sheet">${visits.map(v=>btn(`<b>${clock(v.start)}</b><strong>${esc(patient(v.patient).name)}</strong><span>${esc(v.service)}</span><span>${data.doctors[v.doctor]}</span><em class="${v.status}">${v.status}</em>`+icon('right'),'visit:'+v.id,'line')).join('')||'<p class="empty">No visits on this date.</p>'}</div>`
}
function overview(){
  const list=data.visits.filter(v=>v.date===day()&&v.status!=='Cancelled').sort((a,b)=>a.start-b.start)
  return `<h2>${nice(day(),{weekday:'long',month:'long',day:'numeric'})}</h2>
  <div class="metrics">${['Appointments','Arrived','Completed','Patients on file'].map((n,i)=>`<div>${n}<b>${[list.length,list.filter(v=>v.status==='Arrived').length,list.filter(v=>v.status==='Completed').length,data.patients.length][i]}</b></div>`).join('')}</div><h3>Today’s appointments</h3>${listing(list)}`
}
function clinic(){
  return `<h2>Clinic team</h2><div class="sheet">${[...data.doctors,'Deniz Aral','Selma Eren'].map((n,i)=>`<div class="person">${avatar(n,i)}<b>${n}</b>${i<3?'Dentist':'Receptionist'}</div>`).join('')}</div><h3>Demo settings</h3><p>Clinic hours are 08:00–18:00. Dates and times use the browser’s local clock.</p><p>${storage?'Records stay in this browser.':'Browser storage unavailable.'} Use fictional data only. The role switch simulates access for a demonstration.</p><div class="row">${btn('Switch role','role')+btn('Reset demo data','reset','danger')}</div>`
}
function results(q=''){
  const matches=data.patients.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())||p.id.toLowerCase().includes(q.toLowerCase())||(digits(q)&&digits(p.phone).includes(digits(q))))
  return matches.map((p,i)=>btn(avatar(p.name,i)+`<strong>${esc(p.name)}</strong><span>${p.id}</span><span>${esc(p.phone)}</span>`+icon('right'),'patient:'+p.id,'person')).join('')||'<p class="empty">No patients found. Check the spelling or add a new patient.</p>'
}
const searchBar=()=>`<label class="search">${icon('search')}<input id="query" placeholder="Search by name, phone or ID" aria-label="Patient search"></label><div class="sheet" id="results">${results()}</div>`
function directory(){
  if(!person)return searchBar()
  const p=patient(person),history=data.records.filter(r=>r.patient===person).sort((a,b)=>b.date.localeCompare(a.date))
  return `${btn(icon('left')+'All patients','Patients','quiet')}<div class="profile">${avatar(p.name,1)}<div><h2>${esc(p.name)}</h2><small>${p.id} &nbsp; / &nbsp; ${nice(p.dob)} &nbsp; / &nbsp; ${esc(p.phone)}</small></div>${btn('Edit details','editPatient')}</div>
  ${role==='Dentist'?`<div class="sheet chart"><div class="tools"><h3>Dental chart</h3>${btn('Record treatment','treat','primary')}</div>
  ${teeth.map((row,i)=>`<div class="arch ${i?'lower':''}">${row.map(n=>btn(icon('tooth')+n,'tooth:'+n,(n===tooth?'marked ': '')+(history.some(r=>r.tooth===n)?'treated':''),'Tooth '+n)).join('')}</div>`).join('')}
  <small>${tooth?'Selected tooth '+tooth+' &nbsp; '+btn('Show all','tooth:0','quiet'):'Blue teeth have recorded treatments. Select a tooth to filter history.'}</small></div>
  <h3>Treatment history</h3><div class="sheet">${history.filter(r=>!tooth||r.tooth===tooth).map(r=>`<div class="record"><span>${nice(r.date)}</span><b>Tooth ${r.tooth}</b><div><strong>${esc(r.service)}</strong><small>${esc(r.notes)}</small></div>${data.doctors[r.doctor]}</div>`).join('')||'<p class="empty">No treatments recorded yet.</p>'}</div>`:''}
  <h3>Appointments</h3>${data.visits.filter(v=>v.patient===person).sort((a,b)=>b.date.localeCompare(a.date)).map(v=>`<h4>${nice(v.date)}</h4>${listing([v])}`).join('')||'<p>No appointments yet.</p>'}`
}
function modal(title,content,label='',onSave){
  const dialog=$('modal')
  dialog.innerHTML=`<div class="tools"><h2 id="modal-title">${title}</h2>${btn(icon('close'),'close','quiet','Close')}</div><form>${content}<div role="alert" id="error"></div>${label?`<footer>${btn('Cancel','close')}<button class="primary">${label}</button></footer>`:''}</form>`
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    if(onSave)$('error').textContent=onSave(Object.fromEntries(new FormData(e.target)))||''
  }
  dialog.showModal()
  dialog.querySelector('input,select')?.focus()
}
const field=(label,name,value='',type='text',extra='')=>`<label>${label}<input required name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`
const select=(label,name,options)=>`<label>${label}<select name="${name}" required>${options}</select></label>`
const service=s=>select('Procedure','service',data.services.map(x=>option(x,x,s)).join(''))
function patientForm(p){
  modal(p?'Edit patient':'Add patient',field('Full name','name',p?.name,'text','maxlength="65"')+field('Phone','phone',p?.phone,'tel','maxlength="24"')+field('Date of birth','dob',p?.dob,'date',`max="${day()}"`),'Save patient',f=>{
    f.name=f.name.trim();f.id=p?.id||'P'+(1041+data.patients.length)
    const error=patientError(f,data.patients);if(error)return error
    if(p)Object.assign(p,f);else data.patients.unshift(f)
    person=f.id;tooth=0;page='Patients';save('Patient saved')
  })
}
function booking(v,doc,start){
  const d=v?.date||(page==='Schedule'?date:day())
  modal(v?'Edit appointment':'New appointment',
    select('Patient','patient',option('','Select a patient','')+data.patients.map(p=>option(p.id,p.name+' · '+p.id,v?.patient||person)).join(''))+
    select('Dentist','doctor',doctors(v?.doctor??doc??Math.max(0,filter)))+service(v?.service)+
    field('Date','date',d,'date')+`<div class="pair">${field('Start time','start',clock(v?.start??start??540),'time','step="900"')+select('Duration','duration',[30,45,60,75,90].map(n=>option(n,n+' min',v?.duration||60)).join(''))}</div>`,
    v?'Save changes':'Book appointment',f=>{
      const [h,m]=f.start.split(':').map(Number)
      const item={...f,start:h*60+m,duration:+f.duration,doctor:+f.doctor,id:v?.id||uid(),status:v?.status||'Booked'}
      const error=conflict(item,data.visits);if(error)return error
      if(v)Object.assign(v,item);else data.visits.push(item)
      date=f.date;filter=-1;page='Schedule';person='';save(v?'Appointment updated':'Appointment booked')
    })
}
function visit(v){
  modal(esc(patient(v.patient).name),`<p>${nice(v.date)}, ${clock(v.start)}–${clock(v.start+v.duration)}</p><h3>${esc(v.service)} with ${data.doctors[v.doctor]}</h3><p>${v.status}</p><div class="row wrap">${btn('Patient record','patient:'+v.patient)}${['Booked','Arrived'].includes(v.status)?btn('Reschedule','edit:'+v.id)+btn('Cancel visit','cancel:'+v.id,'danger')+btn(v.status==='Booked'?'Check in':'Complete visit','advance:'+v.id,'primary'):''}</div>`)
}
function treat(){
  modal('Record treatment',select('Tooth','tooth',option('','Select a tooth','')+teeth.flat().map(t=>option(t,t,tooth)).join(''))+service()+
    select('Dentist','doctor',doctors(0))+field('Treatment date','date',day(),'date',`max="${day()}"`)+'<label>Notes<textarea name="notes" maxlength="500"></textarea></label>','Save treatment',f=>{
      if(role!=='Dentist'||!teeth.flat().includes(+f.tooth)||f.date>day())return 'Check the treatment details.'
      tooth=+f.tooth;data.records.unshift({...f,tooth,patient:person,doctor:+f.doctor});save('Treatment saved')
    })
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-do]');if(!button)return
  const [action,id,val]=button.dataset.do.split(':')
  const v=data.visits.find(a=>a.id===id)
  switch(action){
    case 'close':return $('modal').close()
    case 'Overview':case 'Patients':case 'Schedule':case 'Clinic':page=action;person='';tooth=0;break
    case 'prev':case 'next':date=day(date,action==='next'?7:-7);break
    case 'today':date=day();break
    case 'day':date=id;break
    case 'List':case 'Calendar':view=action;break
    case 'patient':$('modal').close();person=id;page='Patients';tooth=0;break
    case 'search':page='Patients';person='';render();$('query').focus();return
    case 'newPatient':return patientForm()
    case 'editPatient':return patientForm(patient(person))
    case 'tooth':tooth=+id===tooth?0:+id;break
    case 'treat':if(role==='Dentist')treat();return
    case 'book':return booking()
    case 'slot':return booking(null,+id,+val)
    case 'visit':return visit(v)
    case 'edit':return booking(v)
    case 'advance':v.status=v.status==='Booked'?'Arrived':'Completed';return save('Visit marked '+v.status.toLowerCase())
    case 'cancel':return modal('Cancel this appointment?',`<p>${esc(patient(v.patient).name)}, ${nice(v.date)} at ${clock(v.start)}. This will free the slot.</p>`,'Cancel appointment',()=>{v.status='Cancelled';save('Appointment cancelled')})
    case 'reset':return modal('Reset demo data?','<p>This replaces your demo edits in this browser with the original fictional records.</p>','Reset demo',()=>{data=seed();date=day();filter=-1;view='Calendar';page='Schedule';role='Dentist';save('Demo reset')})
    case 'role':return modal('Switch demo role','<p>Receptionists manage bookings and registration. Dentists also see charts and treatment history.</p><div class="row">'+['Dentist','Receptionist'].map(r=>btn(r,'switch:'+r,role===r?'primary':'')).join('')+'</div>')
    case 'switch':role=id;$('modal').close();break
  }
  render()
})
document.addEventListener('input',e=>{if(e.target.id==='query')$('results').innerHTML=results(e.target.value.trim())})
document.addEventListener('change',e=>{
  const name=e.target.dataset.change
  if(name==='doctor')filter=+e.target.value
  else if(name==='date'&&e.target.value)date=e.target.value
  else return
  render()
})
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){data=JSON.parse(e.newValue);$('modal').close();person='';render();notify('Updated in another tab. Please check the latest records.')}})
render()

