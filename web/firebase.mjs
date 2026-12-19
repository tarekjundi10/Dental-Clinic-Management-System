import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getFirestore,collection,doc,getDocFromServer,getDocsFromServer,onSnapshot,runTransaction} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

// Firebase's browser configuration identifies this project. It contains no service-account credentials.
const response=await fetch('./firebase-config.json',{cache:'no-store'});
if(!response.ok)throw new Error('Firebase web configuration unavailable');
const {apiKey}=await response.json();
if(!apiKey)throw new Error('Firebase browser key missing');
const config={
  apiKey,
  authDomain:'dentalcare-d18da.firebaseapp.com',
  projectId:'dentalcare-d18da',
  storageBucket:'dentalcare-d18da.firebasestorage.app',
  messagingSenderId:'1034894331754',
  appId:'1:1034894331754:web:04e653b902c70a75c7df13'
};
const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app);
const revision=doc(db,'clinic','state');
const roleRef=uid=>doc(db,'staff',uid);
const rows=async name=>(await getDocsFromServer(collection(db,name))).docs.map(s=>({...s.data(),id:s.id}));

export const login=(email,password)=>signInWithEmailAndPassword(auth,email,password);
export const logout=()=>signOut(auth);

// A single revision protects changes by normal application clients against stale concurrent writes.
// All clinic data stays in server collections; do not load localStorage into the cloud.
async function records(role){
  const base=Clinic.seed();
  const [patients,visits,treatments]=await Promise.all([rows('patients'),rows('appointments'),role==='Dentist'?rows('treatments'):Promise.resolve([])]);
  return {doctors:base.doctors,services:base.services,patients,visits,records:treatments};
}
async function ensureState(){
  await runTransaction(db,async tx=>{const snap=await tx.get(revision);if(!snap.exists())tx.set(revision,{version:0});});
}
export async function commit(operation,role,uid){
  if(auth.currentUser?.uid!==uid)throw new Error('Your sign-in has changed. Please sign in again.');
  return runTransaction(db,async tx=>{
    const state=await tx.get(revision);
    if(!state.exists())throw new Error('The clinic workspace has not initialized. Refresh and try again.');
    const current=await records(role);
    const change=Operations.plan(current,operation,role);
    if(auth.currentUser?.uid!==uid)throw new Error('Your sign-in has changed.');
    tx.set(doc(db,change.collection,change.id),change.item);
    tx.update(revision,{version:state.data().version+1});
    return {data:Operations.apply(current,change),version:state.data().version+1};
  });
}

// Role changes are monitored, including revocation. Only the authorized role's collections are read.
export function observe(callback){
  let stopStaff=()=>{},stopRevision=()=>{},generation=0;
  const stopAuth=onAuthStateChanged(auth,user=>{
    stopStaff();stopRevision();const session=++generation;
    if(!user){callback({kind:'signed-out'});return;}
    callback({kind:'loading',user});
    let currentRole='',request=0;
    const fail=error=>{if(session!==generation)return;currentRole='';++request;stopRevision();callback({kind:'error',user,error});};
    stopStaff=onSnapshot(roleRef(user.uid),{includeMetadataChanges:true},async snap=>{
      if(session!==generation||snap.metadata.fromCache)return;
      const role=snap.exists()?snap.data().role:'';
      if(role===currentRole&&role)return;
      stopRevision();++request;currentRole=role;
      if(!['Dentist','Receptionist'].includes(role)){callback({kind:'denied',user});return;}
      callback({kind:'loading',user});
      const attempt=++request;
      try{
        await ensureState();
        if(session!==generation||request!==attempt)return;
        stopRevision=onSnapshot(revision,{includeMetadataChanges:true},async state=>{
          if(state.metadata.fromCache||state.metadata.hasPendingWrites||session!==generation||currentRole!==role)return;
          const load=++request;
          try{
            const data=await records(role);
            const latest=await getDocFromServer(revision);
            if(session!==generation||load!==request)return;
            if(latest.data()?.version!==state.data()?.version)return; // a newer revision event will load it
            callback({kind:'ready',user,role,data,version:latest.data().version});
          }catch(error){if(load===request)fail(error);}
        },fail);
      }catch(error){if(request===attempt)fail(error);}
    },fail);
  },error=>callback({kind:'error',error}));
  return ()=>{++generation;stopStaff();stopRevision();stopAuth();};
}
