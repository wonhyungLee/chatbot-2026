import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePlan, preparePlans, removePlanFrom } from './plan-rules.js';
import { localPlanStore, removePlan, savePlans } from './plan-store.mjs';

const math={subject:'수학',sequence:21,title:'분수의 덧셈'};
const onDay={date:'2028-02-29',period:3};
const quiz={question:'1/5 + 2/5 = ?',options:['1/5','3/5','2/5'],answer:1};

test('시간표에 배정하기 전에도 5차시를 넘어 교과 계획을 만들고 번호를 유지한 채 날짜를 바꾼다',async()=>{
  const archive=localPlanStore({});
  const series=Array.from({length:18},(_,i)=>({...math,sequence:i+1,title:(i+1)+'차시'}));
  const saved=await savePlans(archive,series);
  assert.equal(new Set(saved.map(plan=>plan.id)).size,18);
  const first=saved[17];
  assert.equal(first.date,'');
  assert.equal(first.period,null);
  assert.equal(first.assessment,null);
  const [scheduled]=await savePlans(archive,[{...first,...onDay,assessment:quiz}]);
  assert.equal(scheduled.id,first.id);
  assert.equal(scheduled.revision,2);
  assert.equal(scheduled.sequence,18);
  const summary=archive.planList({indexOnly:true}).find(row=>row.id===scheduled.id);
  assert.equal(summary.title,scheduled.title);
  assert.equal('assessment' in summary,false);
  assert.equal('activity' in summary,false);
  const [moved]=await savePlans(archive,[{...scheduled,date:'2028-03-01',period:7}]);
  assert.equal(moved.revision,3);
  assert.equal(archive.planList().length,18);
  assert.deepEqual(archive.planById(first.id),moved);
  const [undated]=await savePlans(archive,[{...moved,date:'',period:null}]);
  assert.equal(undated.date,'');
  assert.equal(undated.period,null);
  assert.equal(undated.assessment.answer,1);
});

test('다른 교과의 같은 차시와 다른 날의 같은 교시는 허용하고 동일 교시·교과 차시 중복을 막는다',async()=>{
  const archive=localPlanStore({});
  const [one,two]=await savePlans(archive,[{...math,...onDay},{...math,...onDay,subject:'국어',date:'2028-03-01'}]);
  const before=archive.planList();
  for(const batch of [
    [{...math,...onDay,subject:'영어'}],
    [math],
    [{...one,date:two.date}],
    [{...math,sequence:100},{...math,sequence:100}],
    [{...math,sequence:101},{...one,title:'다시 저장'},one],
    [{...math,sequence:102},{...one,revision:one.revision+1}]
  ]){
    await assert.rejects(savePlans(archive,batch),{status:409});
    assert.deepEqual(archive.planList(),before);
  }
  await assert.rejects(savePlans(archive,[{...one,period:4},{...two,period:0}]),{status:400});
  assert.deepEqual(archive.planList(),before);
});

test('여러 교시와 교과 차시를 한 번에 맞바꿀 때 최종 시간표로 검증한다',async()=>{
  const archive=localPlanStore({});
  const [a,b]=await savePlans(archive,[{...math,...onDay},{...math,...onDay,period:4,sequence:22}]);
  const changed=await savePlans(archive,[{...a,period:b.period,sequence:b.sequence},
    {...b,period:a.period,sequence:a.sequence}]);
  assert.deepEqual(changed.map(p=>[p.id,p.period,p.sequence,p.revision]),[[a.id,4,22,2],[b.id,3,21,2]]);
  assert.deepEqual(archive.planList(),changed);
});

test('동시에 저장해도 이전 버전으로 덮어쓰거나 지울 수 없고 학급별로 분리한다',async()=>{
  const record={};
  const one=localPlanStore(record),two=localPlanStore(record),other=localPlanStore({});
  const [first]=await savePlans(one,[math]);
  const [ok,conflict]=await Promise.allSettled([savePlans(one,[{...first,title:'수정'}]),savePlans(two,[first])]);
  assert.equal(ok.status,'fulfilled');
  assert.equal(conflict.reason.status,409);
  assert.equal(two.planById(first.id).title,'수정');
  await assert.rejects(removePlan(two,first.id,first.revision),{status:409});
  assert.equal(other.planById(first.id),undefined);
  await assert.rejects(savePlans(other,[first]),{status:404});
  await assert.rejects(removePlan(other,first.id,first.revision),{status:404});
  await savePlans(other,[math]);
  await removePlan(one,first.id,2);
  assert.deepEqual(two.planList(),[]);
  await assert.rejects(removePlan(two,first.id,2),{status:404});
  assert.equal(other.planList().length,1);
});

test('학생 자료와 임의 일시는 버리고 실제 수업 시작 정보는 수정 후에도 유지한다',async()=>{
  const archive=localPlanStore({});
  const now=1733702400000;
  const [one]=preparePlans([],[{...math,updatedAt:1,lastStartedAt:1,roster:'private',
    assessment:{...quiz,token:'private'}}],now);
  assert.equal(one.updatedAt,now);
  assert.equal(one.lastStartedAt,null);
  assert.doesNotMatch(JSON.stringify(one),/private/);
  archive.planSave([{...one,lastStartedAt:now+1000}]);
  const [edit]=await savePlans(archive,[{...one,lastStartedAt:2}]);
  edit.assessment.options[0]='임시 변경';
  const copy=archive.planById(one.id);
  assert.equal(copy.lastStartedAt,now+1000);
  assert.deepEqual(copy.assessment.options,quiz.options);
  copy.assessment.options[1]='임시 변경';
  assert.deepEqual(archive.planById(one.id).assessment.options,quiz.options);
  assert.deepEqual(removePlanFrom([edit],edit.id,edit.revision),[]);
});

test('올바른 날짜와 교시, 차시, 퀴즈를 요구하고 불완전한 값으로 수업을 만들지 않는다',()=>{
  assert.equal(normalizePlan({...math,...onDay,title:'  덧셈  '}).title,'덧셈');
  const partial=[{answer:-1},{answer:'1'},{answer:3},{options:['하나']},{options:['보기',' 보기 ']},
    {options:['','둘']},{question:''},{question:'가'.repeat(401)}];
  const invalid=[{title:''},{title:'가'.repeat(81)},{sequence:0},{sequence:10000},{sequence:'3'},
    {subject:'영어 외'},{goal:[]},{keySentence:'a\0b'},{period:1},{period:13,date:onDay.date},
    {date:onDay.date},{date:'2026-02-29',period:1},{date:'2028-02-30',period:4},
    {date:'2028-2-01',period:2},{id:'bad',revision:1},{revision:1},{assessment:{}},
    ...partial.map(fields=>({assessment:{...quiz,...fields}}))];
  for(const fields of invalid)assert.throws(()=>normalizePlan({...math,...fields}),{status:400});
  for(const entries of [[],null,Array(101).fill(math),[null]])assert.throws(()=>preparePlans([],entries),{status:400});
});
