import {preparePlans,removePlanFrom} from './plan-rules.js';

// One atomic read/modify/write transaction per local edit, even in two tabs.
// Real classes always use the teacher-authenticated endpoints instead.
let database;
async function demoTransaction(change){
  if(!database)database=new Promise((resolve,reject)=>{
    const open=indexedDB.open('choroki-demo-planner-v1',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('plans',{keyPath:'id'});
    open.onsuccess=()=>resolve(open.result);
    open.onerror=()=>reject(open.error);
  }).catch(error=>{database=null;throw error;});
  const db=await database;
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('plans',change?'readwrite':'readonly');
    const store=tx.objectStore('plans');
    const read=store.getAll();
    let result;
    read.onsuccess=()=>{
      try{result=change?change(read.result,store):read.result;}
      catch(error){reject(error);tx.abort();}
    };
    tx.oncomplete=()=>resolve(result);
    tx.onabort=()=>reject(new Error('이 기기에서 계획을 저장할 수 없어요.'));
  });
}

export function demoPlanner(active){
  return {
    async load(){return {plans:await demoTransaction(),active:active()};},
    async save(input){
      return demoTransaction((existing,store)=>{
        const plans=preparePlans(existing,input);
        for(const row of plans)store.put(row);
        return {plans};
      });
    },
    async remove(id,revision){
      await demoTransaction((existing,store)=>{
        removePlanFrom(existing,id,revision);store.delete(id);
      });
    },
    async mark(plan){
      return demoTransaction((existing,store)=>{
        const row=existing.find(row=>row.id===plan.id);
        if(!row||row.revision!==plan.revision)throw new Error('계획이 바뀌었어요. 새로 불러와 주세요.');
        row.lastStartedAt=Date.now();store.put(row);
        return row;
      });
    },
    async suggest(input,plans){
      const schedule=plans.map(({id,revision,date,period,subject,sequence,title})=>({id,revision,date,period,subject,sequence,title}));
      try{
        const res=await fetch('/api/plan-suggest',{method:'POST',headers:{'content-type':'application/json'},
          body:JSON.stringify({input,plans:schedule})});
        const reply=await res.json();
        if(!res.ok)throw new Error(reply.error||'계획을 다시 확인해 주세요.');
        return reply;
      }catch(error){
        if(!(error instanceof TypeError))throw error;
        const {localSuggestions}=await import('./plan-suggestions.js');
        return {...localSuggestions(input,{plans}),reason:'unavailable'};
      }
    }
  };
}

export function classPlanner(request){
  const post=(path,data)=>request(path,{method:'POST',body:JSON.stringify(data)});
  return {
    load:()=>request('/plans'),
    suggest:input=>post('/plans/suggest',input),
    save:plans=>post('/plans',{plans}),
    remove:(id,revision)=>request('/plans/'+encodeURIComponent(id),{method:'DELETE',body:JSON.stringify({revision})}),
    restore:materialsAppliedAt=>post('/plans/restore',{materialsAppliedAt}),
    start:(row,materialsAppliedAt)=>post('/live/start',{planId:row.id,planRevision:row.revision,materialsAppliedAt})
  };
}

export function schoolDay(date=new Date()){
  return new Date(Number(date)+9*3600_000).toISOString().slice(0,10);
}
export function offsetDay(date,count){
  return new Date(Date.parse(date+'T00:00:00Z')+count*86400000).toISOString().slice(0,10);
}
export function weekOf(date){
  const monday=(new Date(date+'T00:00:00Z').getUTCDay()+6)%7;
  return Array.from({length:7},(_,i)=>offsetDay(date,i-monday));
}
export function byDay(plans,date){
  return plans.filter(p=>p.date===date).sort((a,b)=>a.period-b.period);
}
export function bySubject(plans,subject){
  return plans.filter(p=>p.subject===subject).sort((a,b)=>a.sequence-b.sequence);
}
export function nextPeriod(plans,date){
  const busy=new Set(byDay(plans,date).map(row=>row.period));
  for(let n=1;n<=12;n++)if(!busy.has(n))return n;
  return null;
}
