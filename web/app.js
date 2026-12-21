'use strict';
const {day,clock,teeth,seed,patientError,conflict,digits}=Clinic
const $=id=>document.getElementById(id)
let receptionPreview=false
const viewingRole=()=>mode==='cloud'&&receptionPreview?'Receptionist':role
const key='dentalcare.demo.3'
let data=seed(),storage=true,mode='login',cloud,cloudUser=null,cloudVersion=-1,busy=false,revisionSession=0
let loginMessage='',loginError='',agendaFilter='All'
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
function saveDemo(message){
  try{localStorage.setItem(key,JSON.stringify(data));storage=true}catch{storage=false}
  $('modal').close();render();notify(storage?message:'Storage unavailable. Changes last until refresh.')
}
const newPatientId=()=> 'P-'+uid().replace(/-/g,'').slice(0,12).toUpperCase()
function resetNavigation(){agendaFilter='All';tab='Overview';events=[];chartFilter='';procedure='';receptionPreview=false;date=day();page='Overview';person='';tooth=0;filter=-1;view='Calendar'}
function activateDemo(selectedRole){
  ++revisionSession;mode='demo';cloudUser=null;role=selectedRole;cloudVersion=-1
  try{data=JSON.parse(localStorage.getItem(key))||seed();storage=true}catch{data=seed();storage=false}
  resetNavigation();$('modal').close();render()
  if(data.seedDate!==day())notify('Saved demo loaded. Reset under Clinic for a fresh schedule.')
}
function showLogin(){
  loginMessage='';loginError='';++revisionSession;mode='login';cloudUser=null;cloudVersion=-1;data=seed();role='Dentist';resetNavigation();$('modal').close();render()
}
function showLoginScreen(){
  document.body.classList.add('login-view')
  $('sidebar').innerHTML='';$('bar').innerHTML=''
  $('page').innerHTML=`<div class="studio" aria-hidden="true"></div>
  <section class="login-card">
    <div class="login-brand">${icon('tooth')}DentalCare</div>
    <h1>Staff sign in</h1><p>Use your clinic email and password.</p>
    <form id="login-form">
      ${field('Email address','email','','email','autocomplete="username" placeholder="name@clinic.com"')}
      ${field('Password','password','','password','autocomplete="current-password" placeholder="Enter password"')}
      <button type="submit" class="primary login-submit" ${busy?'disabled':''}>${busy?'Signing in…':'Sign in'}${icon('right')}</button>
    </form>
    <p id="login-status" role="status">${esc(loginMessage)}</p><p class="danger" role="alert">${esc(loginError)}</p>
    ${cloudUser?btn('Sign out','logout'):''}
    <section class="examples"><h3>Explore the demo</h3>
      <div>${btn(icon('Schedule')+'Receptionist','localDemo:Receptionist')+btn(icon('tooth')+'Dentist','localDemo:Dentist')}</div>
      <small>Fictional patients. Changes stay in this browser.</small>
    </section>
  </section>`
  $('login-form').onsubmit=async e=>{
    e.preventDefault()
    if(busy||mode!=='login'||e.submitter!==e.target.querySelector('.login-submit'))return
    const f=Object.fromEntries(new FormData(e.target))
    busy=true;loginError='';loginMessage='';render()
    try{
      if(!cloud)cloud=await import('./firebase.mjs')
      await cloud.login(f.email.trim(),f.password)
      if(!cloudSessionStop)cloudSessionStop=cloud.observe(onSession)
    }catch{
      loginError=cloud?'Sign-in failed. Check your credentials and connection.':'Clinic sign-in is unavailable. Check your connection or try the demo.'
    }finally{busy=false;if(mode==='login')render()}
  }
}
let cloudSessionStop
function onSession(state){
      if(mode==='demo')return
      if(state.kind==='ready'){
        const changedSession=mode!=='cloud'||cloudUser?.uid!==state.user.uid||role!==state.role
        if(changedSession){++revisionSession;resetNavigation();$('modal').close()}
        loginMessage='';loginError='';mode='cloud';cloudUser=state.user;role=state.role;cloudVersion=state.version;data=state.data
        if(person&&!patient(person)){person='';tooth=0}render();return
      }
      if(mode==='cloud'||cloudUser?.uid!==state.user?.uid)++revisionSession
      mode='login';data=seed();cloudVersion=-1;cloudUser=state.user??null;$('modal').close()
      loginMessage=state.kind==='loading'?'Loading clinic workspace…':state.kind==='signed-out'?'':''
      loginError=state.kind==='denied'?'Your account is signed in, but has no assigned clinic role. Ask the project administrator.':state.kind==='error'?'Unable to access the cloud workspace. Verify Firestore rules, the staff document, and your internet connection.':''
      render()
}
async function saveOperation(operation,message,after=()=>{}){
  if(busy)return 'A change is already being saved.'
  const session=revisionSession
  busy=true
  try{
    const change=Operations.plan(data,operation,viewingRole())
    if(mode==='cloud'){
      const result=await cloud.commit(operation,role,cloudUser.uid)
      if(session!==revisionSession)return
      if(result.version>=cloudVersion){data=result.data;cloudVersion=result.version}
      logChange(operation);after();$('modal').close();render();notify(message)
    }else if(mode==='demo'){
      data=Operations.apply(data,change);after();logChange(operation);saveDemo(message)
    }
  }catch(error){
    if(session!==revisionSession)return
    const message=error.code?'Could not save to Firebase. Check access and connectivity.':error.message
    if(!$('modal').open)notify(message)
    return message
  }finally{busy=false}
}
function render(){
  if(mode==='login'){showLoginScreen();return}
  document.body.classList.remove('login-view')
  $('sidebar').innerHTML=`<div class="brand">${icon('tooth')}DentalCare</div>
    ${mode==='demo'?btn(icon('down')+role+' demo','profile','identity'):''}
    <nav><small>Workspace</small>${['Overview','Schedule','Patients','Clinic'].map(n=>btn(icon(n)+'<span>'+n+'</span>',n,page===n?'active':'',n)).join('')}</nav>
    <div class="asideBottom">${mode==='demo'?btn('Exit demo','cloudLogin','exitDemo'):''}${btn(icon('left')+'<span>Collapse menu</span>','compact','fold','Toggle sidebar')}<small>${mode==='cloud'?'Cloud workspace':'Demo · 11:30'}</small><p>Fictional patients only</p>
    ${btn(avatar(mode==='cloud'?cloudUser.email||'Staff':role==='Dentist'?data.doctors[0]:'Deniz Aral',0)+`<span>${mode==='cloud'?esc(cloudUser.email||'Staff member'):role==='Dentist'?data.doctors[0]:'Deniz Aral'}<small>${receptionPreview?'Receptionist preview':role}</small></span>`+icon('down'),'profile','account','My profile')}</div>`
  $('bar').innerHTML=`<h1>${person?"Patient record":page}</h1><div class="row">${btn(icon('tooth'),'profile','mobileProfile','Staff profile')}${btn(icon('search')+'Find patient <kbd>Ctrl K</kbd>','search','quiet')+btn(icon('plus')+(page==='Patients'&&!person?'Add patient':'New appointment'),page==='Patients'&&!person?'newPatient':'book','primary')}</div>`
  $('page').innerHTML=(receptionPreview?'<div class="tools" style="margin-bottom:18px"><b>Receptionist preview</b>'+btn('Return to dentist','endPreview')+'</div>':'')+({Schedule:schedule,Patients:directory,Overview:overview,Clinic:clinic})[page]()
  tick()
}
function schedule(){
  const start=day(date,-((new Date(date+'T12:00').getDay()+6)%7))
  const visits=visible().filter(matches), active=visits.filter(v=>v.status!=='Cancelled')
  const cols=data.doctors.map((name,i)=>({name,i})).filter(o=>filter<0||o.i===filter)
  return `<div class="tools"><div class="row">${btn(icon('left'),'prev','square','Previous period')+btn(icon('right'),'next','square','Next period')}
    <label class="month">${nice(date,{month:'long',year:'numeric'})}${icon('down')}<input type="date" aria-label="Jump to date" data-change="date" value="${date}"></label>${btn('Today','today')}</div>
    <div class="row"><select data-change="procedure" aria-label="Filter treatment">${option('','All procedures',procedure)+data.services.map(n=>option(n,n,procedure)).join('')}</select><select data-change="doctor" aria-label="Filter dentist">${option(-1,'All dentists',filter)+doctors(filter)}</select>
    <div class="tabs">${['Calendar','Week','Month','List'].map(n=>btn(n==='Calendar'?'Day':n,n,n===view?'chosen':'')).join('')}</div></div></div>
    ${['Month','Week'].includes(view)?period(start):`<div class="week">${Array.from({length:7},(_,i)=>{let d=day(start,i);return btn(nice(d,{weekday:'short'})+`<b>${+d.slice(-2)}</b>`,'day:'+d,d===date?'selected':d===day()?'today':'')}).join('')}</div>
    <div class="subline"><b>${nice(date,{weekday:'long',day:'numeric',month:'long'})}</b><span>${active.length} appointments</span><div class="legend">${['Booked','Arrived','Completed'].map(s=>`<span class="${s}">${s}</span>`).join('')}</div></div>
    ${view==='List'?listing(visits):`<div class="sheet" style="--n:${cols.length}"><div class="heads"><span>${icon('time')}</span>${cols.map(({name,i})=>`<div>${avatar(name,i)}<div>${name}<small>${['General dentistry','Restorative dentistry','Orthodontics'][i]}</small></div></div>`).join('')}</div>
    <div class="grid"><div class="times">${Array.from({length:10},(_,i)=>`<span>${clock(480+60*i)}</span>`).join('')}</div>
    ${cols.map(({i})=>`<div class="column" data-doctor="${i}">${nowLine()}${Array.from({length:20},(_,k)=>btn('+ Book','slot:'+i+':'+(480+30*k),'slot','Book '+clock(480+30*k)+' with '+data.doctors[i])).join('')}
    ${active.filter(v=>v.doctor===i).map(v=>`<button draggable="${v.status==='Booked'}" class="visit c${i} ${v.status}" style="top:${(v.start-480)*1.6+3}px;height:${v.duration*1.6-6}px" data-do="visit:${v.id}"><b>${esc(patient(v.patient).name)}</b> <span>${clock(v.start)}–${clock(v.start+v.duration)}</span>${v.duration>=45?'<small>'+esc(v.service)+'</small>':''}</button>`).join('')}</div>`).join('')}</div></div>`}`}`
}
function listing(visits){
  return `<div class="sheet">${visits.map(v=>btn(`<b>${clock(v.start)}</b><strong>${esc(patient(v.patient).name)}<small>${esc(v.service)} · ${v.duration} min</small></strong><span>${esc(v.service)}</span><span>${data.doctors[v.doctor]}</span><em class="${v.status}">${statusOf(v)}</em>`+icon('right'),'visit:'+v.id,'line')).join('')||'<p class="empty">No visits on this date.</p>'}</div>`
}
function toothIcon(n){
  const type=n%10
  const outline=type>5?'M3 8Q1 2 7 2L12 3L17 2Q23 2 21 9C20 13 20 22 17 22S15 14 12 14S10 22 7 22S4 12 3 8ZM6 6Q9 8 12 6T18 6':type>3?'M5 8Q4 1 12 3Q20 1 19 8C17 14 16 22 14 22L12 16L10 22C8 22 7 15 5 8ZM9 6L12 7L15 6':type===3?'M6 8L12 2L18 8Q13 23 12 22Q11 23 6 8Z':'M6 4Q12 2 18 4Q19 9 15 12L13 21Q12 23 11 21L9 12Q5 9 6 4Z'
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${outline}"/></svg>`
}
function overview(){
  const all=data.visits.filter(v=>v.date===day()).sort((a,b)=>a.start-b.start)
  const list=all.filter(v=>v.status!=='Cancelled').sort((a,b)=>a.start-b.start)
  const count=status=>list.filter(v=>v.status===status).length
  const arrived=count('Arrived'),done=count('Completed'),booked=count('Booked')
  const queue=list.filter(v=>v.status==='Arrived')
  const load=data.doctors.map((name,i)=>{
    const visits=list.filter(v=>v.doctor===i)
    const minutes=visits.reduce((sum,v)=>sum+v.duration,0)
    const free=Array.from({length:20},(_,k)=>480+k*30).find(m=>m>=minutesNow()&&!visits.some(v=>v.start<m+30&&m<v.start+v.duration))
    return `<article><div class="row">${avatar(name,i)}<div><b>${name}</b><small>${visits.length} visits · ${Math.round(minutes/6)}% booked</small></div></div><div class="meter"><i style="width:${minutes/6}%"></i></div>${free===undefined?'<small>No slots left today</small>':btn('First open slot · '+clock(free)+icon('right'),'free:'+i+':'+free,'free')}</article>`
  }).join('')
  const filters=[['All',all.length],['Booked',booked],['Waiting',arrived],['Completed',done],['Cancelled',all.filter(v=>statusOf(v)==='Cancelled').length]]
  if(mode==='demo')filters.push(['No-show',missedToday()])
  const shown=all.filter(v=>agendaFilter==='All'||statusOf(v)===(agendaFilter==='Waiting'?'Arrived':agendaFilter))
  const title=viewingRole()==='Dentist'?'Clinical overview':'Front desk'
  const queueRow=v=>btn(avatar(patient(v.patient).name,v.doctor)+`<span>${esc(patient(v.patient).name)}<small>${data.doctors[v.doctor]} · ${waitTime(v)}</small></span>`+icon('right'),'visit:'+v.id)
  return `<div class="today"><div><small>${nice(day(),{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</small>
  <h2>${title}</h2></div><div class="row">${btn(icon('Patients')+'Register patient','newPatient')+btn(icon('Schedule')+'Schedule','todayPlan')}</div></div>
  <section class="pulse">${[['Visits today',list.length,'Booked, waiting or complete','Schedule'],['Waiting room',arrived,'Checked in','Patients'],['Completed',done,'Visits finished today','tooth'],['Open slots',openSlots(),'30 minutes each','time']].map(([label,n,hint,symbol])=>`<div>${icon(symbol)}<span>${label}</span><strong>${n}</strong><small>${hint}</small></div>`).join('')}</section>
  <div class="dashboard"><div><section class="agenda sheet"><div class="tools"><h3>Today’s appointments</h3><small>${mode==='demo'?'Demo clock · 11:30':'08:00 – 18:00'}</small></div>
  <div class="filters">${filters.map(([s,n])=>btn(s+' <b>'+n+'</b>','agenda:'+s,agendaFilter===s?'on':'')).join('')}</div>
  ${listing(shown)}</section>${trend()}</div>
  <div class="rail"><div class="waiting"><div class="row">Waiting room <b>${arrived}</b></div>${queue.map(queueRow).join('')||'<p>No patients waiting</p>'}</div>
  ${viewingRole()==='Dentist'?reviews():''}
  <h3>Dentist availability</h3><div class="sheet">${load}</div>${activity()}</div></div>`
}
function reviews(){
  const upcoming=data.records.filter(r=>detail(r).follow>=day()).sort((a,b)=>detail(a).follow.localeCompare(detail(b).follow)).slice(0,3)
  if(!upcoming.length)return ''
  return '<h3>Upcoming reviews</h3><div class="sheet reviews">'+upcoming.map(r=>btn(`<span>${esc(patient(r.patient).name)}<small>Tooth ${r.tooth} · ${esc(r.service)}</small></span><b>${nice(detail(r).follow,{day:'numeric',month:'short'})}</b>`,'review:'+r.patient+':'+r.tooth)).join('')+'</div>'
}
function profilePanel(){
  const identity=mode==='cloud'?cloudUser.email||'Staff member':role==='Dentist'?data.doctors[0]:'Deniz Aral'
  const summary='<div class="profile">'+avatar(identity,0)+'<div style="min-width:0;overflow-wrap:anywhere"><b>'+esc(identity)+'</b><small>'+role+' · '+(mode==='cloud'?'Staff account':'Local demo')+'</small></div></div>'
  if(mode==='demo')return modal('My profile',summary+'<p>Choose a demo role. Only dentists can see the treatment chart.</p><div class="row wrap">'+['Dentist','Receptionist'].map(r=>btn(r,'switch:'+r,role===r?'primary':'')).join('')+'</div><footer>'+btn('Exit demo','cloudLogin')+'</footer>')
  const preview=role==='Dentist'?'<p>Preview reception with your current account. Bookings and patient edits still save to the shared clinic.</p>'+btn(receptionPreview?'Return to dentist':'Preview receptionist view',receptionPreview?'endPreview':'preview','primary'):'<p>You can register patients, manage appointments and check in arrivals.</p>'
  modal('My profile',summary+preview+'<p>To use a separate staff account, sign in with its email and password.</p><footer>'+btn('Switch account','changeAccount')+btn('Sign out','logout','danger')+'</footer>')
}
function changeAccount(){
  modal('Switch account','<p>Enter the other staff account’s credentials. For reception, use the account assigned the Receptionist role.</p>'+field('Email address','email','','email','autocomplete="username"')+field('Password','password','','password','autocomplete="current-password"'),'Sign in',async f=>{
    busy=true
    try{await cloud.login(f.email.trim(),f.password);$('modal').close()}
    catch{return 'Could not sign in. Check the email address and password.'}
    finally{busy=false}
  })
}
function clinic(){
  return `${mode==='cloud'?'<h2>My account</h2><p>'+esc(cloudUser.email||'Staff member')+' · '+role+'</p><h3>Scheduling roster</h3><p>Roster names are fictional. Staff sign-ins are managed separately.</p>':'<h2>Clinic team</h2>'}<div class="sheet">${[...data.doctors,'Deniz Aral','Selma Eren'].map((n,i)=>`<div class="person">${avatar(n,i)}<b>${n}</b>${i<3?'Dentist':'Receptionist'}</div>`).join('')}</div><h3>${mode==='cloud'?'Cloud workspace':'Demo settings'}</h3><p>Clinic hours are 08:00-18:00. ${mode==='demo'?'The demo clock is fixed at 11:30.':'Times use the local clock.'}</p><p>${mode==='cloud'?'Changes sync across authorized devices. Your role is assigned by the project administrator.':(storage?'Records stay in this browser.':'Browser storage unavailable.')+' The role switch simulates access for a demonstration.'} Use fictional data only.</p><div class="row wrap">${mode==='cloud'?btn('My profile','profile','primary')+btn('Switch account','changeAccount'):btn('Switch role','role')+btn('Reset demo data','reset','danger')+btn('Cloud sign in','cloudLogin','primary')}</div>`
}
function results(q=''){
  const matches=data.patients.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())||p.id.toLowerCase().includes(q.toLowerCase())||(digits(q)&&digits(p.phone).includes(digits(q))))
  return matches.map((p,i)=>btn(avatar(p.name,i)+`<strong>${esc(p.name)}</strong><span>${p.id}</span><span>${esc(p.phone)}</span>`+icon('right'),'patient:'+p.id,'person')).join('')||'<p class="empty">No patients found. Check the spelling or add a new patient.</p>'
}
const searchBar=()=>`<label class="search">${icon('search')}<input id="query" placeholder="Search by name, phone or ID" aria-label="Patient search"></label><div class="sheet" id="results">${results()}</div>`
function directory(){
  if(!person)return `<div class="directoryTitle"><h2>Patient directory</h2><small>${data.patients.length} registered patients</small></div>`+searchBar()
  const p=patient(person);if(!p){person='';return searchBar()}
  const history=(viewingRole()==='Dentist'?data.records:[]).filter(r=>r.patient===person).sort((a,b)=>b.date.localeCompare(a.date))
  return `${btn(icon('left')+'All patients','Patients','quiet')}<div class="profile">${avatar(p.name,1)}<div><h2>${esc(p.name)}</h2><small>${p.id} &nbsp; / &nbsp; ${nice(p.dob)} &nbsp; / &nbsp; ${esc(p.phone)}</small></div>${btn('Edit details','editPatient')}</div>${patientTabs(p,history)}`





}
function modal(title,content,label='',onSave){
  const dialog=$('modal')
  dialog.innerHTML=`<div class="tools"><h2 id="modal-title">${title}</h2>${btn(icon('close'),'close','quiet','Close')}</div><form>${content}<div role="alert" id="error"></div>${label?`<footer>${btn('Cancel','close')}<button class="primary">${label}</button></footer>`:''}</form>`
  dialog.querySelector('form').onsubmit=async e=>{
    e.preventDefault()
    if(!onSave||busy)return
    const form=e.target,submit=form.querySelector('footer button:last-child');if(submit)submit.disabled=true
    const error=await onSave(Object.fromEntries(new FormData(form)))
    if(form.isConnected&&dialog.open){$('error').textContent=error||'';if(submit)submit.disabled=false}
  }
  dialog.showModal()
  dialog.querySelector('input,select')?.focus()
}
const field=(label,name,value='',type='text',extra='')=>`<label>${label}<input required name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`
const select=(label,name,options)=>`<label>${label}<select name="${name}" required>${options}</select></label>`
const service=s=>select('Procedure','service',data.services.map(x=>option(x,x,s)).join(''))
function patientForm(p){
  modal(p?'Edit patient':'Add patient',field('Full name','name',p?.name,'text','maxlength="65"')+field('Phone','phone',p?.phone,'tel','maxlength="24"')+field('Date of birth','dob',p?.dob,'date',`max="${day()}"`),'Save patient',f=>{
    f.name=f.name.trim();f.id=p?.id||newPatientId()
    return saveOperation({type:'patient',item:f,expected:p?{...p}:null},'Patient saved',()=>{tab='Overview';person=f.id;tooth=0;page='Patients'})
  })
}
function booking(v,doc,start,moving=false){
  const d=v?.date||(page==='Schedule'?date:day())
  modal(v?'Edit appointment':'New appointment',
    select('Patient','patient',option('','Select a patient','')+data.patients.map(p=>option(p.id,p.name+' · '+p.id,v?.patient||person)).join(''))+
    select('Dentist','doctor',doctors(v?.doctor??doc??Math.max(0,filter)))+service(v?.service)+
    field('Date','date',d,'date')+`<div class="pair">${field('Start time','start',clock(start??v?.start??540),'time','step="900"')+select('Duration','duration',[30,45,60,75,90].map(n=>option(n,n+' min',v?.duration||(start!=null?30:60))).join(''))}</div><section id="suggestions" aria-live="polite"></section>`,
    v?'Save changes':'Book appointment',f=>{
      const [h,m]=f.start.split(':').map(Number)
      const item={...f,start:h*60+m,duration:+f.duration,doctor:+f.doctor,id:v?.id||uid(),status:v?.status||'Booked'}
      return saveOperation({type:'appointment',item,expected:v?{...v}:null},v?'Appointment updated':'Appointment booked',()=>{date=f.date;procedure='';view='Calendar';filter=-1;page='Schedule';person=''})
    })
    const form=$('modal').querySelector('form')
    if(moving)form.elements.doctor.value=doc
    form.oninput=()=>suggest(form,v)
    suggest(form,v)
}
function visit(v){
  modal(esc(patient(v.patient).name),`<p>${nice(v.date)}, ${clock(v.start)}–${clock(v.start+v.duration)}</p><h3>${esc(v.service)} with ${data.doctors[v.doctor]}</h3><p>${esc(statusOf(v))}</p>${btn('Print summary','print','quiet')}${v.status==='Booked'&&past(v)&&mode==='demo'?btn('Mark no-show','missed:'+v.id,'danger'):''}<div class="row wrap">${btn('Patient record','patient:'+v.patient)}${['Booked','Arrived'].includes(v.status)?btn('Reschedule','edit:'+v.id)+btn('Cancel visit','cancel:'+v.id,'danger')+btn(v.status==='Booked'?'Check in':'Complete visit','advance:'+v.id,'primary'):''}</div>`)
}
function treat(){
  modal('Record treatment',select('Tooth','tooth',option('','Select a tooth','')+teeth.flat().map(t=>option(t,t,tooth)).join(''))+service()+
    select('Dentist','doctor',doctors(0))+field('Treatment date','date',day(),'date',`max="${day()}"`)+select('Tooth condition','condition',conditions.map(c=>option(c,c,'Completed')).join(''))+'<label>Follow-up date (optional)<input type="date" name="follow" min="'+day()+'"></label><label>Notes<textarea name="notes" maxlength="435"></textarea></label>','Save treatment',f=>{
      const {condition,follow}=f
      if(follow&&follow<f.date)return 'Follow-up must be on or after the treatment date.'
      delete f.condition;delete f.follow
      f.notes='['+condition+(follow?' / '+follow:'')+'] '+f.notes
      return saveOperation({type:'treatment',item:{...f,id:uid(),tooth:+f.tooth,patient:person,doctor:+f.doctor}},'Treatment saved',()=>{tab='Dental chart';chartFilter='';tooth=+f.tooth})
    })
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-do]');if(!button)return
  const [action,id,val]=button.dataset.do.split(':')
  if(busy)return
  if(action==='localDemo'&&mode==='login'&&['Dentist','Receptionist'].includes(id)){
    cloudSessionStop?.();cloudSessionStop=undefined
    if(cloudUser)cloud.logout().catch(()=>{})
    return activateDemo(id)
  }
  if(action==='cloudLogin'&&mode==='demo')return showLogin()
  if(action==='logout'){
    cloudSessionStop?.();cloudSessionStop=undefined;showLogin()
    return cloud?.logout().catch(()=>{loginError='Could not sign out. Refresh this tab.';render()})
  }
  if(mode==='login')return
  const v=data.visits.find(a=>a.id===id)
  switch(action){
    case 'agenda':agendaFilter=id;break
    case 'review':if(viewingRole()==='Dentist'){page='Patients';person=id;tab='Dental chart';tooth=+val;chartFilter=''}break
    case 'compact':document.body.classList.toggle('compact');return
    case 'pane':tab=id;tooth=0;chartFilter='';break
    case 'condition':chartFilter=chartFilter===id?'':id;break
    case 'pick':{
      const input=$('modal').querySelector('[name=start]')
      input.value=clock(+id);input.dispatchEvent(new Event('input',{bubbles:true}));$('error').textContent='';return
    }
    case 'print':return window.print()
    case 'missed':if(mode==='demo'&&v&&past(v)&&v.status==='Booked')return saveOperation({type:'appointment',item:{...v,status:'Cancelled'},expected:v},'No-show recorded',()=>{data.missed=[...(data.missed||[]),id]});return
    case 'jump':page='Schedule';date=id;filter=-1;procedure='';view='Calendar';break
    case 'profile':return profilePanel()
    case 'changeAccount':if(mode==='cloud')changeAccount();return
    case 'preview':case 'endPreview':
      if(mode!=='cloud'||role!=='Dentist')return
      receptionPreview=action==='preview';tab='Overview';tooth=0;$('modal').close();break
    case 'close':return $('modal').close()
    case 'Overview':case 'Patients':case 'Schedule':case 'Clinic':page=action;person='';tooth=0;break
    case 'prev':case 'next':date=shiftDate(date,view,action==='next'?1:-1);break
    case 'todayPlan':page='Schedule';filter=-1;procedure='';view='Calendar';date=day();break
    case 'free':date=day();filter=-1;render();return booking(null,+id,+val)
    case 'today':date=day();break
    case 'day':date=id;if(['Week','Month'].includes(view))view='Calendar';break
    case 'Week':case 'Month':case 'List':case 'Calendar':view=action;break
    case 'patient':$('modal').close();tab='Overview';chartFilter='';person=id;page='Patients';tooth=0;break
    case 'search':page='Patients';person='';render();$('query').focus();return
    case 'newPatient':return patientForm()
    case 'editPatient':return patientForm(patient(person))
    case 'tooth':tooth=+id===tooth?0:+id;break
    case 'treat':if(viewingRole()==='Dentist')treat();return
    case 'book':return booking()
    case 'slot':return booking(null,+id,+val)
    case 'visit':return visit(v)
    case 'edit':return booking(v)
    case 'advance':if(v){const status=v.status==='Booked'?'Arrived':'Completed';return saveOperation({type:'appointment',item:{...v,status},expected:{...v}},'Visit marked '+status.toLowerCase()).then(error=>{if(error)notify(error)})}return
    case 'cancel':return modal('Cancel this appointment?',`<p>${esc(patient(v.patient).name)}, ${nice(v.date)} at ${clock(v.start)}. This will free the slot.</p>`,'Cancel appointment',()=>saveOperation({type:'appointment',item:{...v,status:'Cancelled'},expected:{...v}},'Appointment cancelled'))
    case 'reset':if(mode==='demo')return modal('Reset demo data?','<p>This replaces your demo edits in this browser with the original fictional records.</p>','Reset demo',()=>{events=[];data=seed();resetNavigation();saveDemo('Demo reset')});return
    case 'role':if(mode==='demo')return modal('Switch demo role','<p>Receptionists manage bookings and registration. Dentists also see charts and treatment history.</p><div class="row">'+['Dentist','Receptionist'].map(r=>btn(r,'switch:'+r,role===r?'primary':'')).join('')+'</div>');return
    case 'switch':if(mode==='demo'&&['Dentist','Receptionist'].includes(id)){tab='Overview';tooth=0;role=id;$('modal').close()}break
  }
  render()
})
document.addEventListener('input',e=>{if(e.target.id==='query')$('results').innerHTML=results(e.target.value.trim())})
document.addEventListener('change',e=>{
  const name=e.target.dataset.change
  if(name==='procedure')procedure=e.target.value;else if(name==='doctor')filter=+e.target.value
  else if(name==='date'&&e.target.value)date=e.target.value
  else return
  render()
})
window.addEventListener('storage',e=>{if(mode==='demo'&&e.key===key&&e.newValue){data=JSON.parse(e.newValue);$('modal').close();person='';render();notify('Updated in another tab. Please check the latest records.')}})
document.addEventListener('keydown',e=>{
  if(((e.key==='/'&&!e.ctrlKey&&!e.metaKey)||(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey)))&&mode!=='login'&&!$('modal').open&&!e.target.closest('input,select,textarea')){
    e.preventDefault()
    document.querySelector('[data-do="search"]').click()
  }
})
let tab='Overview',chartFilter='',procedure='',events=[]
const {available,shiftDate}=Clinic
const minutesNow=()=>mode==='demo'?690:new Date().getHours()*60+new Date().getMinutes()
const past=v=>v.date<day()||v.date===day()&&v.start+v.duration<=minutesNow()
const matches=v=>(filter<0||v.doctor===filter)&&(!procedure||v.service===procedure)
const statusOf=v=>data.missed?.includes(v.id)?'No-show':v.status
const numberToday=status=>data.visits.filter(v=>v.date===day()&&statusOf(v)===status).length
const missedToday=()=>mode==='demo'?numberToday('No-show'):data.visits.filter(v=>v.date===day()&&past(v)&&v.status==='Booked').length
const openSlots=()=>data.doctors.reduce((n,_,doctor)=>n+available({date:day(),doctor,duration:30},data.visits,minutesNow(),30).length,0)
function suggest(form,v){
  const f=Object.fromEntries(new FormData(form))
  if(!f.start||!f.date||!f.patient){$('suggestions').innerHTML='';return}
  const [h,m]=f.start.split(':').map(Number)
  const candidate={...f,id:v?.id,doctor:+f.doctor,duration:+f.duration,start:h*60+m}
  const reason=conflict(candidate,data.visits)
  const later=available(candidate,data.visits,candidate.start+15).slice(0,3)
  $('suggestions').innerHTML=reason?`<div class="clash"><b>${reason}</b><p>${later.length?'Next available times':'Try another day or an earlier time.'}</p>${later.map(t=>btn(clock(t),'pick:'+t)).join('')}</div>`:'<p class="ok">This time is available.</p>'
}
function period(monday){
  const start=view==='Month'?date.slice(0,8)+'01':monday
  const first=day(start,-((new Date(start+'T12:00').getDay()+6)%7))
  const week=view==='Week'
  return '<div class="calendarWrap"><div class="period '+view+'">'+Array.from({length:week?7:42},(_,i)=>{
    const d=day(first,i)
    const list=data.visits.filter(v=>matches(v)&&v.date===d&&v.status!=='Cancelled').sort((a,b)=>a.start-b.start)
    return `<section class="${d===day()?'current':week||d.slice(0,7)===start.slice(0,7)?'':'outside'}">${btn(nice(d,{day:'numeric',weekday:'short'}),'day:'+d)}<small>${list.length} visits</small>${list.slice(0,week?list.length:2).map(v=>btn(clock(v.start)+' '+esc(patient(v.patient).name),'visit:'+v.id,'entry '+v.status)).join('')}${!week&&list.length>2?btn('+'+(list.length-2)+' more','day:'+d):''}</section>`
  }).join('')+'</div></div>'
}
const nowLine=()=>date===day()?'<i class="now"></i>':''
let dragged=null
document.addEventListener('dragstart',e=>{
  const target=e.target.closest('.visit[draggable=true]')
  if(target){dragged=data.visits.find(v=>v.id===target.dataset.do.split(':')[1]);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','appointment')}
})
document.addEventListener('dragend',()=>{dragged=null})
document.addEventListener('dragover',e=>{if(dragged&&e.target.closest('.column'))e.preventDefault()})
document.addEventListener('drop',e=>{
  const col=e.target.closest('.column')
  if(!col||!dragged)return
  e.preventDefault()
  const start=480+15*Math.floor((e.clientY-col.getBoundingClientRect().top)/24)
  booking(dragged,+col.dataset.doctor,start,true);dragged=null
})
function logChange({type,expected,item:v}){
  const label=data.missed?.includes(v.id)?'No-show':type==='patient'?(expected?'Updated details':'Registered'):type==='treatment'?'Recorded treatment':
    expected&&expected.status===v.status?'Moved '+nice(expected.date)+' '+clock(expected.start)+' to '+nice(v.date)+' '+clock(v.start):v.status+' '+clock(v.start)
  events.unshift({id:v.patient||v.id,type,label,at:Date.now(),visit:v.id})
}
function activity(id){
  const latest=events.filter(e=>(!id||e.id===id)&&(e.type!=='treatment'||viewingRole()==='Dentist')).slice(0,id?30:4)
  return '<h3>Session activity</h3><div class="sheet log">'+(latest.map(e=>`<p><b>${esc(patient(e.id)?.name)}</b><small>${esc(e.label)} · ${new Date(e.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small></p>`).join('')||'<p>Changes you make here will appear during this session.</p>')+'</div>'
}
function waitTime(v){
  const event=events.find(e=>e.visit===v.id&&e.label.startsWith('Arrived'))
  return event?`<span data-arrival="${event.at}">0 min</span>`:'Scheduled '+clock(v.start)
}
function trend(){
  const start=day(day(),-((new Date().getDay()+6)%7))
  const days=Array.from({length:7},(_,i)=>day(start,i))
  const counts=days.map(d=>data.visits.filter(v=>v.date===d&&v.status!=='Cancelled').length)
  const next=data.visits.filter(v=>v.date===day()&&v.status==='Booked'&&v.start>=minutesNow()).sort((a,b)=>a.start-b.start)[0]
  return `<section class="sheet trend"><div class="tools"><b>Visits this week</b><small>${counts.reduce((a,b)=>a+b,0)} appointments</small></div><div class="bars">${days.map((d,i)=>btn(`<strong>${counts[i]}</strong><i style="height:${2+58*counts[i]/Math.max(1,...counts)}px"></i>${nice(d,{weekday:'short'})}`,'jump:'+d,d===day()?'focusDay':'')).join('')}</div></section>${next?btn(icon('time')+'Up next at '+clock(next.start)+' · '+esc(patient(next.patient).name)+' · '+esc(next.service),'visit:'+next.id,'reminder'):''}`
}
function tick(){
  const m=minutesNow()
  document.querySelectorAll('.now').forEach(el=>{el.hidden=m<480||m>=1080;el.style.top=((m-480)*1.6)+'px'})
  document.querySelectorAll('[data-arrival]').forEach(el=>el.textContent=Math.floor((Date.now()-Number(el.dataset.arrival))/60000)+' min')
}
setInterval(tick,15000)
const conditions=['Healthy','Requires treatment','Filling','Planned','Completed','Missing']
function detail(r){
  const m=r.notes.match(/^\[([A-Za-z ]+)(?: \/ (\d{4}-\d\d-\d\d))?\] /)
  return m&&conditions.includes(m[1])?{condition:m[1],follow:m[2],notes:r.notes.slice(m[0].length)}:{condition:r.service==='Filling'?'Filling':'Completed',notes:r.notes}
}
function patientTabs(p,history){
  const dentist=viewingRole()==='Dentist'
  const tabs=['Overview','Appointments',...(dentist?['Dental chart','Treatment history','Clinical notes']:[]),'Activity']
  if(!tabs.includes(tab))tab='Overview'
  const visits=data.visits.filter(v=>v.patient===p.id).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start)
  const upcoming=visits.filter(v=>v.status==='Arrived'||(!past(v)&&v.status==='Booked'))
  let out='<div class="ptabs">'+tabs.map(t=>btn(t,'pane:'+t,t===tab?'on':'')).join('')+'</div>'
  const agenda=list=>list.map(v=>`<h4>${nice(v.date)}</h4>${listing([v])}`).join('')||'<p class="empty">No visits here yet.</p>'
  if(tab==='Overview')return out+'<h3>Upcoming visits</h3>'+agenda(upcoming)+activity(p.id)
  if(tab==='Appointments')return out+agenda(visits.slice().reverse())
  if(tab==='Activity')return out+activity(p.id)
  if(!dentist)return out
  out+='<div class="tools"><h3>'+esc(tab)+'</h3>'+btn('Record treatment','treat','primary')+'</div>'
  if(tab==='Dental chart'){
    out+='<div class="sheet chart"><div class="key">'+['Uncharted',...conditions].map((c,i)=>btn(esc(c),'condition:'+c,'cond t'+i+(chartFilter===c?' active':''))).join('')+'</div><div class="arches">'
    out+=teeth.map((row,i)=>`<small>${i?'Lower':'Upper'} jaw</small><div class="arch ${i?'lower':''}">${row.map(n=>{
      const r=history.find(r=>r.tooth===n),c=r?detail(r).condition:'Uncharted'
      return btn(toothIcon(n)+n,'tooth:'+n,'t'+(conditions.indexOf(c)+1)+(n===tooth?' marked':'')+(chartFilter&&chartFilter!==c?' dim':''),'Tooth '+n+' · '+c)
    }).join('')}</div>`).join('')+'</div></div>'
    out+='<h3>'+(tooth?'Tooth '+tooth+' '+btn('Show all','tooth:0','quiet'):'Treatment history')+'</h3>'
  }
  if(tab==='Clinical notes')return out+'<div class="sheet log">'+(history.map(r=>{
    const d=detail(r)
    return `<p><b>${nice(r.date)} · Tooth ${r.tooth}</b><small>${esc(data.doctors[r.doctor])}${d.follow?' · Review '+nice(d.follow):''}</small>${esc(d.notes||'No note recorded.')}</p>`
  }).join('')||'<p>No clinical notes yet.</p>')+'</div>'
  return out+'<div class="sheet">'+(history.filter(r=>!tooth||r.tooth===tooth).map(r=>{
    const d=detail(r)
    return `<div class="record"><span>${nice(r.date)}</span><b>Tooth ${r.tooth}</b><div><strong>${esc(r.service)}${d.condition===r.service?'':' · '+esc(d.condition)}</strong><small>${esc(d.notes)}${d.follow?' / Follow-up '+nice(d.follow):''}</small></div>${esc(data.doctors[r.doctor])}</div>`
  }).join('')||'<p class="empty">No entries yet.</p>')+'</div>'
}

render()
