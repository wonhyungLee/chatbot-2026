import { randomUUID } from 'node:crypto';
import { preparePlans, removePlanFrom } from './plan-rules.js';

// Local development uses the same archive interface as the class transaction.
export function localPlanStore(record){
  return {
    planList({indexOnly=false}={}){
      const plans=record.plans||[];
      if(!indexOnly)return structuredClone(plans);
      return plans.map(({id,date,period,subject,sequence,title,revision,lastStartedAt})=>
        ({id,date,period,subject,sequence,title,revision,lastStartedAt}));
    },
    planById(id){return structuredClone(record.plans?.find(plan=>plan.id===id));},
    planSave(plans){
      const byId=new Map((record.plans||[]).map(plan=>[plan.id,plan]));
      for(const plan of plans)byId.set(plan.id,structuredClone(plan));
      record.plans=[...byId.values()];
    },
    planDelete(id){record.plans=(record.plans||[]).filter(plan=>plan.id!==id);}
  };
}

export async function savePlans(archive,inputs){
  // Do not yield between a synchronous local read and write. PostgreSQL
  // already holds the class row lock throughout both operations.
  const rows=archive.planList({indexOnly:true});
  const plans=preparePlans(Array.isArray(rows)?rows:await rows,inputs,Date.now(),randomUUID);
  await archive.planSave(plans);
  return plans;
}
export async function removePlan(archive,id,revision){
  const row=archive.planById(id);
  const current=row instanceof Promise?await row:row;
  removePlanFrom(current?[current]:[],id,revision);
  await archive.planDelete(id);
}
