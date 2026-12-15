import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {handleRequest,resetRateLimitsForTests,setClassStorePathForTests} from './server.mjs';
import {DEFAULT_LESSONS} from './default-lessons.js';
import {classReview} from './walkthrough.js';
import {recallSource} from './recall-source.js';

const math={subject:'수학',sequence:8,date:'2026-12-13',period:2,title:'나눗셈과 곱셈',
  goal:'곱셈으로 나눗셈을 확인해요.',keySentence:'몫과 나누는 수를 곱해 확인해요.',
  activity:'바둑돌을 나눠 놓고 확인해 보세요.',
  assessment:{question:'12 ÷ 3은?',options:['4','3','6'],answer:0,hint:'몇 묶음인지 세어 봐요.',explanation:'4와 3을 곱하면 12예요.'}};

async function call(path,{body,key,status=200}={}){
  let response,code;
  await handleRequest({url:'/api/'+path,method:body?'POST':'GET',
    headers:key?{'x-class-key':key}:{},socket:{remoteAddress:'127.0.0.1'},
    async *[Symbol.asyncIterator](){yield JSON.stringify(body);}},{
    writeHead(value,headers){code=value;assert.equal(headers['cache-control'],'no-store');},
    end(data){response=JSON.parse(data);}
  });
  assert.equal(code,status,path+' '+(response.error||''));
  return response;
}

async function setup(t){
  const dir=await mkdtemp(join(tmpdir(),'choroki-review-'));
  const file=join(dir,'class.json');
  const reload=()=>setClassStorePathForTests(file);
  resetRateLimitsForTests();
  reload();
  t.after(async()=>{setClassStorePathForTests(null);await rm(dir,{recursive:true,force:true});});
  const create=()=>call('classes',{body:{count:3,today:3},status:201});
  const {classId,managementKey,students}=await create();
  const teacher=(path,body,status)=>call('classes/'+classId+'/'+path,{key:managementKey,body,status});
  const review=(args={},status)=>call('student/review',{body:{token:students[0].token,...args},status});
  const start=()=>teacher('live/start',{lesson:3},201);
  const end=()=>teacher('live/end',{});
  const answer=(n,lesson,choiceIndex,id)=>call('student/answer',{body:{token:students[n].token,
    lesson,choiceIndex,attemptId:'question-attempt-'+id}});
  return {classId,managementKey,students,file,reload,create,teacher,review,start,end,answer};
}

test('학생의 지난 수업은 실제 수업일 기준이며 개인 링크의 학급에서 종료된 수업만 복습한다',async t=>{
  const {teacher,review,end,create,students,classId,managementKey}=await setup(t);
  const now=Date.parse('2026-12-14T15:05:00.000Z');
  t.mock.method(Date,'now',()=>now);
  const {plans:[plan]}=await teacher('plans',{plans:[math,{...math,period:3,sequence:9,title:'다음 계획'}]});
  const empty={history:[],subjects:[],nextOffset:null};
  assert.deepEqual(await review(),empty);
  await teacher('live/start',{planId:plan.id,planRevision:plan.revision,materialsAppliedAt:null},201);
  const {history:[{id}]}=await teacher('history');
  assert.deepEqual(await review(),empty);
  await review({id},404);
  await end();
  const row={id,date:'2026-12-15',startedAt:now,period:2,sequence:8,subject:'수학',title:math.title};
  const list=await review({date:'2026-12-15',subject:'수학'});
  assert.deepEqual(list,{history:[row],subjects:['수학'],nextOffset:null});
  for(const filter of [{date:math.date},{subject:'국어'}])
    assert.deepEqual(await review(filter),{...empty,subjects:['수학']});
  const {question,options,hint,explanation}=math.assessment;
  const before=await teacher('roster?lesson=5');
  const detail=await review({id});
  assert.deepEqual(detail,{...row,keySentence:math.keySentence,activity:math.activity,quiz:{question,options,hint}});
  for(const field of [plan.id,students[0].token,classId,managementKey,'다음 계획','"answer"','summary','explanation'])
    assert.ok(!JSON.stringify(detail).includes(field));
  assert.deepEqual(await review({id,choiceIndex:2}),{correct:false,hint});
  assert.deepEqual(await review({id,choiceIndex:0}),{correct:true,explanation});
  assert.deepEqual(await teacher('roster?lesson=5'),before);
  const other=await create();
  assert.deepEqual(await review({token:other.students[0].token}),empty);
  await review({id,token:other.students[0].token},404);
  for(const data of [{id,choiceIndex:-1},{id,choiceIndex:3},{id,choiceIndex:'0'},
      {id,classId},{id:'__proto__'},{choiceIndex:0},{date:'2026-02-30'},{offset:-1},{offset:0.5}])
    await review(data,400);
  for(const token of ['',managementKey,other.managementKey])await review({token},403);
  await teacher('students/1/link',{});
  await review({id},403);
});

test('개인 링크의 지난 수업은 진행 중인 계획을 제외하고 종료한 학급 수업만 시간 순으로 거슬러 간다',async t=>{
  const {teacher,start,end,create,students}=await setup(t);
  const request=async(path,{method,body})=>{
    assert.equal(path,'/api/student/review');
    assert.equal(method,'POST');
    const data=await call('student/review',{body:JSON.parse(body)});
    return {ok:true,json:async()=>data};
  };
  const review=classReview(students[0].token,request);
  const recall=(intent={kind:'last'},previous=null)=>recallSource({intent,previous,review});
  assert.equal(await recall(),null);
  await start();
  await end();
  const {plans:[first,next]}=await teacher('plans',{plans:[
    math,{...math,period:3,sequence:9,title:'다음 수학 수업'}
  ]});
  const launch=async plan=>{
    const {materialsAppliedAt}=await teacher('plans');
    return teacher('live/start',{planId:plan.id,planRevision:plan.revision,materialsAppliedAt},201);
  };
  await launch(first);
  await end();
  await launch(next);
  const previous=await recall();
  assert.equal(previous.source,'class');
  assert.equal(previous.subject,'수학');
  assert.equal(previous.sequence,8);
  assert.equal(previous.title,math.title);
  assert.equal(previous.keySentence,math.keySentence);
  assert.equal('quiz' in previous,false);
  assert.equal(await recall({kind:'number',subject:'수학',number:9}),null);
  const other=await create();
  assert.equal(await recallSource({intent:{kind:'last'},review:classReview(other.students[0].token,request)}),null);
  await end();
  assert.equal((await recall()).sequence,9);
  const older=await recall({kind:'earlier'},previous);
  assert.equal(older.subject,'과학');
  assert.equal(older.sequence,3);
  assert.equal(older.title,DEFAULT_LESSONS[2].title);
  assert.equal(await recall({kind:'earlier'},older),null);
});

test('실시간 결과는 시작과 종료 사이의 본 퀴즈만 집계하고 재도전·이중 전송·같은 수업 재시작을 구분한다',async t=>{
  const {file,classId,teacher,start,end,answer,review,reload}=await setup(t);
  const {title,assessment:{question,options,answer:right}}=DEFAULT_LESSONS[1];
  const wrong=(right+1)%options.length;
  const zero={quizTitle:title,quizQuestion:question,answered:0,firstCorrect:0,retryCorrect:0,needs:0,topWrong:null};
  await answer(0,2,wrong,'before');
  await start();
  const {history:[{id}]}=await teacher('history');
  const summary=async key=>(await teacher('history/'+key)).summary;
  assert.deepEqual(await summary(id),zero);
  await answer(0,2,right,'first');
  await answer(0,2,wrong,'first'); // retry with same submission id
  await answer(1,2,wrong,'second');
  await answer(1,2,wrong,'second-again');
  await answer(1,2,right,'second-last');
  await answer(2,2,wrong,'third');
  const actual={...zero,answered:3,firstCorrect:1,retryCorrect:1,needs:1,topWrong:{text:options[wrong],count:2}};
  assert.deepEqual(await summary(id),actual);
  await end();
  await answer(2,2,right,'after');
  await review({id,choiceIndex:0});
  await start();
  const {history:[second]}=await teacher('history');
  assert.deepEqual(await summary(second.id),zero);
  await answer(2,2,right,'new-run');
  await end();
  reload();
  assert.deepEqual(await summary(id),actual);
  assert.deepEqual(await summary(second.id),{...zero,answered:1,firstCorrect:1});
  const db=JSON.parse(await readFile(file,'utf8'));
  const entries=db.classes[classId].lessonHistory;
  assert.doesNotMatch(JSON.stringify(entries),/attemptIdHash|tokenHash|participants|studentNumber|choiceIndex/);
  delete entries[0].summary;
  await writeFile(file,JSON.stringify(db));
  reload();
  assert.equal(await summary(second.id),null);
});

test('자동 종료된 수업은 최신 순으로 20건씩 복습하고 종료 뒤 제출은 이전 수업에 더하지 않는다',async t=>{
  const {start,answer,teacher,review}=await setup(t);
  let now=Date.parse('2026-12-14T15:30:00Z');
  t.mock.method(Date,'now',()=>now);
  for(let i=0;i<21;i++){
    const live=await start();
    now=live.expiresAt;
  }
  const page=await review();
  assert.equal(page.history.length,20);
  assert.equal(page.nextOffset,20);
  const next=await review({offset:page.nextOffset});
  assert.equal(next.history.length,1);
  assert.equal(next.nextOffset,null);
  assert.equal(new Set([...page.history,...next.history].map(r=>r.id)).size,21);
  assert.equal(page.history[0].period,null);
  assert.equal(page.history[0].sequence,3);
  await answer(1,2,0,'expired');
  assert.equal((await teacher('history/'+page.history[0].id)).summary.answered,0);
});
