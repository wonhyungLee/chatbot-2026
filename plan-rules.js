import { subjects } from './lesson-store.js';

// Shared by the teacher's preview, the demo and the authenticated class API.
// A row may be sequenced before it has a day and period.
function fail(status,message){
  throw Object.assign(new Error(message),{status});
}
function text(value,label,max,required=false){
  if(value==null&&!required)return '';
  if(typeof value!=='string'||(required&&!value.trim()))fail(400,label+' 항목을 확인해 주세요.');
  const clean=value.trim();
  if(clean.length>max)fail(400,label+' 항목은 '+max+'자까지 적을 수 있어요.');
  if(clean.includes('\0'))fail(400,label+' 항목에 사용할 수 없는 문자가 있어요.');
  return clean;
}
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const isRow=value=>value&&typeof value==='object'&&!Array.isArray(value);

function validateReference(id,revision){
  if(typeof id!=='string'||!/^[A-Za-z0-9_-]{20,40}$/.test(id)||!integer(revision,1,Number.MAX_SAFE_INTEGER-1))
    fail(400,'저장한 수업의 번호와 버전을 확인해 주세요.');
}
function quiz(raw){
  if(raw==null)return null;
  if(!isRow(raw)||!Array.isArray(raw.options)||!integer(raw.options.length,2,5))
    fail(400,'퀴즈 보기는 2~5개가 필요해요.');
  if(!integer(raw.answer,0,raw.options.length-1))fail(400,'퀴즈 정답을 골라 주세요.');
  const options=Array.from(raw.options,option=>text(option,'퀴즈 보기',240,true));
  if(new Set(options).size!==options.length)fail(400,'퀴즈 보기가 서로 같아요.');
  return {question:text(raw.question,'퀴즈 질문',400,true),options,answer:raw.answer,
    hint:text(raw.hint,'힌트',600),explanation:text(raw.explanation,'풀이',600)};
}
export function normalizePlan(raw){
  if(!isRow(raw))fail(400,'수업 계획을 확인해 주세요.');
  const subject=text(raw.subject,'교과',40,true);
  if(!subjects.includes(subject))fail(400,'교과를 골라 주세요.');
  const {sequence,id,revision}=raw;
  if(!integer(sequence,1,9999))fail(400,'차시는 1~9999 사이로 입력해 주세요.');
  const date=text(raw.date,'날짜',10),period=raw.period??null;
  if(date){
    const stamp=Date.parse(date+'T00:00:00Z');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date.startsWith('0000')||!Number.isFinite(stamp)||
       new Date(stamp).toISOString().slice(0,10)!==date)fail(400,'수업 날짜를 확인해 주세요.');
    if(!integer(period,1,12))fail(400,'교시는 1~12 사이로 입력해 주세요.');
  }else if(period!==null)fail(400,'교시와 날짜를 함께 정해 주세요.');
  const editing=id!=null||revision!=null;
  if(editing)validateReference(id,revision);
  return {...(editing?{id,revision}:{}),date,period,subject,sequence,
    title:text(raw.title,'수업 제목',80,true),goal:text(raw.goal,'목표',1800),
    keySentence:text(raw.keySentence,'핵심 문장',1800),firstActivity:text(raw.firstActivity,'첫 활동',1800),
    activity:text(raw.activity,'활동',1800),assessment:quiz(raw.assessment)};
}

// Check the final state, so swapping periods in a single save is valid.
export function checkConflicts(plans){
  const times=new Set(),sequences=new Set();
  for(const plan of plans){
    if(plan.date){
      const time=plan.date+' '+plan.period+'교시';
      if(times.has(time))fail(409,time+'에 수업이 이미 있어요.');
      times.add(time);
    }
    const key=plan.subject+' '+plan.sequence+'차시';
    if(sequences.has(key))fail(409,key+'가 이미 있어요.');
    sequences.add(key);
  }
  return plans;
}
function verify(current,revision){
  if(!current)fail(404,'수업 계획을 찾지 못했어요.');
  if(current.revision!==revision)fail(409,'수업 계획이 바뀌었어요. 새로 불러와 주세요.');
}
export function preparePlans(existing,inputs,now=Date.now(),newId=()=>crypto.randomUUID()){
  if(!Array.isArray(inputs)||!integer(inputs.length,1,100))fail(400,'한 번에 1~100개 수업을 저장할 수 있어요.');
  const byId=new Map(existing.map(plan=>[plan.id,plan]));
  const changed=new Set();
  const rows=Array.from(inputs,input=>{
    const plan=normalizePlan(input);
    const id=plan.id??newId();
    const old=byId.get(id);
    if(changed.has(id))fail(409,'같은 수업 계획을 두 번 선택했어요.');
    if(plan.id)verify(old,plan.revision);
    else if(old)fail(409,'수업 번호가 겹쳐요. 다시 저장해 주세요.');
    changed.add(id);
    const row={...plan,id,revision:(old?.revision??0)+1,updatedAt:now,lastStartedAt:old?.lastStartedAt??null};
    byId.set(id,row);
    return row;
  });
  checkConflicts(byId.values());
  return rows;
}
export function removePlanFrom(existing,id,revision){
  validateReference(id,revision);
  verify(existing.find(plan=>plan.id===id),revision);
  return existing.filter(plan=>plan.id!==id);
}
