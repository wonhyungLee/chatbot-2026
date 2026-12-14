import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_LESSONS } from './default-lessons.js';
import { handleRequest, resetRateLimitsForTests, setClassStorePathForTests } from './server.mjs';

const math = {
  subject:'수학', standalone:true, title:'분모가 같은 분수의 덧셈',
  curriculum:'분수의 덧셈과 뺄셈', goal:'분모가 같은 분수를 더할 수 있어요.',
  keySentence:'분모가 같을 때는 분모를 그대로 두고 분자끼리 더해요.',
  examples:'1/5 + 2/5 = 3/5', firstActivity:'종이를 다섯 칸으로 나눠요.',
  activity:'색칠한 칸을 합쳐서 나타내요.', reversePrompt:'분모도 더해야 할까요?',
  assessment:{question:'1/5 + 2/5는?', options:['3/10','3/5'], answer:1, hint:'칸의 크기를 살펴봐요.',explanation:'다섯 칸 중 세 칸이에요.'}
};
function materials(lesson=math){
  const items=structuredClone(DEFAULT_LESSONS);
  items[2]=structuredClone(lesson);
  return items;
}
async function request(url,{method='GET',key,body,status=200}={}){
  const headers=key?{'x-class-key':key}:{};
  const req={url:'/api'+url,method,headers,socket:{remoteAddress:'127.0.0.1'},
    async *[Symbol.asyncIterator](){yield JSON.stringify(body??{});}};
  let code,reply;
  await handleRequest(req,{
    writeHead(value,headers){code=value;assert.equal(headers['cache-control'],'no-store');},
    end(data){reply=JSON.parse(data);}
  });
  assert.equal(code,status,`${method} ${url} ${JSON.stringify(reply?.error)}`);
  return reply;
}
async function classroom(t){
  const folder=await mkdtemp(join(tmpdir(),'choroki-lessons-'));
  const file=join(folder,'classes.json');
  setClassStorePathForTests(file);
  resetRateLimitsForTests();
  t.after(async()=>{setClassStorePathForTests(null);await rm(folder,{recursive:true,force:true});});
  const create=()=>request('/classes',{method:'POST',body:{today:3,count:1},status:201});
  const {classId,managementKey,students:[{token}]}=await create();
  const teacher=(path,options)=>request('/classes/'+classId+path,{key:managementKey,...options});
  const student=(path,body,status)=>request('/student/'+path,{method:'POST',body:{token,...body},status});
  const apply=(lessons,status)=>teacher('/materials',{method:'POST',body:{lessons},status});
  const start=(extras,status=201)=>teacher('/live/start',{method:'POST',body:{lesson:3,...extras},status});
  const end=()=>teacher('/live/end',{method:'POST'});
  return {file,create,classId,managementKey,token,teacher,student,apply,start,end};
}

test('수업을 실제 시작할 때만 기록하고, 같은 날 같은 차시를 다시 써도 각각의 교안을 유지한다',async t=>{
  const {file,teacher,student,apply,start,end}=await classroom(t);
  let now=Date.parse('2026-12-14T00:00:00Z');
  t.mock.method(Date,'now',()=>now);
  const lessons=materials();
  lessons[2].privateMemo='원문에 없는 정보';
  const {at}=await apply(lessons);
  await start({lesson:2},409);
  await start({materialsAppliedAt:null},409);
  assert.deepEqual((await teacher('/history')).history,[]);
  const first=await start({materialsAppliedAt:at});
  await start({},409);
  const poll=await student('live',{action:'poll'});
  assert.equal(poll.materialsAppliedAt,at);
  await apply(DEFAULT_LESSONS,409);
  assert.equal((await student('session')).materialsAppliedAt,at);
  const {history:[entry]}=await teacher('/history');
  assert.deepEqual(entry,{id:entry.id,title:math.title,subject:'수학',lesson:3,startedAt:first.startedAt});
  await end();
  await end();
  now+=10*60_000;
  await apply(DEFAULT_LESSONS);
  await start();
  await end();
  setClassStorePathForTests(file);
  const {history}=await teacher('/history');
  assert.equal(history.length,2);
  assert.notEqual(history[0].id,history[1].id);
  assert.equal(history[0].subject,'과학');
  assert.equal(history[0].startedAt,now);
  assert.deepEqual(history[1],entry);
  const saved=await teacher('/history/'+entry.id);
  for(const [field,value] of Object.entries(math))assert.deepEqual(saved.material[field],value,field);
  assert.doesNotMatch(JSON.stringify(saved),/먹이|생태계|privateMemo|participants|token|number|attempts|liveSessions/);
  assert.equal((await teacher('/history/'+history[0].id)).material.keySentence,DEFAULT_LESSONS[2].keySentence);
});

test('자동 종료된 기본 수업은 목표와 활동을 보존하며 교사 관리 키와 학급별로 격리한다',async t=>{
  const {file,create,classId,managementKey,token,teacher,student,start,end}=await classroom(t);
  const other=await create();
  let now=Date.parse('2026-12-14T05:30:00Z');
  t.mock.method(Date,'now',()=>now);
  const live=await start({materialsAppliedAt:null});
  await student('live',{action:'join',share:true});
  await student('live',{action:'help',reason:'teacher'});
  now=live.expiresAt;
  assert.deepEqual(await teacher('/live'),{active:false});
  const {history:[entry]}=await teacher('/history');
  const path='/history/'+entry.id;
  assert.deepEqual((await teacher(path)).material,DEFAULT_LESSONS[2]);
  for(const key of [null,token,other.managementKey]){
    await teacher('/history',{key,status:403});
    await teacher(path,{key,status:403});
  }
  await request('/classes/'+other.classId+path,{key:other.managementKey,status:404});
  await teacher('/history/__proto__',{status:404});
  for(const payload of [await student('session'),await teacher('/roster?lesson=2')]){
    assert.ok(!JSON.stringify(payload).includes(entry.id));
    assert.equal(Object.hasOwn(payload,'history'),false);
  }
  const snapshot=JSON.stringify((await teacher(path)));
  for(const secret of [classId,managementKey,token,'participants','guardCounts','help','attempts'])assert.ok(!snapshot.includes(secret));
  await start();
  await end();
  assert.equal((await teacher('/history')).history.length,2);
  await teacher('',{method:'DELETE'});
  assert.ok(!(await readFile(file,'utf8')).includes(entry.id));
  await teacher(path,{status:403});
});

test('독립 수학 수업은 오늘 퀴즈를 채점하고 복습에 이전 과학 예시를 섞지 않는다',async t=>{
  const {teacher,student,apply}=await classroom(t);
  const key=process.env.UPSTAGE_API_KEY;
  delete process.env.UPSTAGE_API_KEY;
  t.after(()=>{if(key!==undefined)process.env.UPSTAGE_API_KEY=key;});
  await apply(materials());
  const session=await student('session');
  assert.equal(session.quizLesson,3);
  assert.equal((await teacher('/roster?lesson=3')).quizLesson,3);
  assert.equal(session.quiz.question,math.assessment.question);
  assert.equal(session.lessons[2].standalone,true);
  assert.equal(session.lessons[2].subject,'수학');
  assert.equal(Object.hasOwn(session.lessons[2].assessment,'answer'),false);
  const attempt={lesson:3,quizVersion:session.quizVersion,choiceIndex:0};
  await student('diagnostic',{lesson:2,choiceIndex:0},403);
  await student('answer',{...attempt,lesson:2,attemptId:'older_lesson_answer'},409);
  assert.equal((await student('answer',{...attempt,attemptId:'math_wrong_answer'})).correct,false);
  const practice=await student('practice',{...attempt,action:'create'});
  assert.match(practice.source,/분모/);
  assert.doesNotMatch(JSON.stringify(practice),/먹이|생태계|개구리|메뚜기/);
  assert.equal((await student('answer',{...attempt,choiceIndex:1,attemptId:'math_right_answer'})).correct,true);
  assert.equal((await teacher('/roster?lesson=3')).students[0].status,'hint-success');
  const reply=await request('/answer',{method:'POST',body:{question:'분모가 같을 때는 어떻게 해요?',lessons:[math]}});
  assert.match(reply.answer,/분모/);
  assert.doesNotMatch(JSON.stringify(reply),/먹이|생태계/);
});

test('같은 차시의 문제 교체 시 열린 퀴즈를 거부하고 기존 퀴즈를 다시 적용하면 당시 성취 상태를 복구한다',async t=>{
  const {file,teacher,student,apply}=await classroom(t);
  const before=materials();
  await apply(before);
  const {quizVersion}=await student('session');
  const roster=async()=>(await teacher('/roster?lesson=3')).students[0];
  const attempt={lesson:3,quizVersion,choiceIndex:1,attemptId:'original_answer'};
  await student('answer',attempt);
  await teacher('/students/1/followup',{method:'PATCH',body:{lesson:3,followup:true}});
  const initial=await roster();
  assert.equal(initial.status,'first-correct');
  assert.equal(initial.followup,true);
  before[2].activity='세 칸을 색칠해요.';
  await apply(before);
  assert.deepEqual(await roster(),initial);
  const changed=structuredClone(before);
  changed[2].assessment.options.reverse();
  changed[2].assessment.answer=0;
  await apply(changed);
  setClassStorePathForTests(file);
  assert.equal((await roster()).followup,false);
  assert.equal((await roster()).attemptCount,0);
  await student('answer',attempt,409);
  const version=(await student('session')).quizVersion;
  assert.notEqual(version,quizVersion);
  const result=await student('answer',{...attempt,quizVersion:version});
  assert.equal(result.correct,false);
  assert.equal((await roster()).status,'supplement');
  await apply(before);
  assert.deepEqual(await roster(),initial);
  await apply(changed);
  assert.equal((await roster()).status,'supplement');
  assert.equal((await roster()).attemptCount,1);
  assert.deepEqual((await teacher('/history')).history,[]);
});
