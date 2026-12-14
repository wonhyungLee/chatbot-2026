import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_LESSONS } from './default-lessons.js';
import { handleRequest, setClassStorePathForTests, resetRateLimitsForTests } from './server.mjs';

async function request(path,body,status=200,method='POST',key){
  const req={url:'/api/'+path,method,headers:key?{'x-class-key':key}:{},socket:{remoteAddress:'127.0.0.1'},
    async *[Symbol.asyncIterator](){yield JSON.stringify(body);}};
  let code,reply,cache;
  await handleRequest(req,{
    writeHead(value,headers){code=value;cache=headers['cache-control'];},
    end(data){reply=JSON.parse(data);}
  });
  assert.equal(code,status,`${method} ${path}: ${reply?.error||code}`);
  assert.equal(cache,'no-store');
  return reply;
}
async function setup(t){
  const dir=await mkdtemp(join(tmpdir(),'choroki-garden-'));
  const file=join(dir,'classes.json');
  setClassStorePathForTests(file);
  resetRateLimitsForTests();
  t.after(async()=>{setClassStorePathForTests(null);await rm(dir,{recursive:true,force:true});});
  const {classId,managementKey,students}=await request('classes',{count:2,today:3},201);
  const token=students[0].token;
  const teacher=(path,body,method='POST')=>request('classes/'+classId+'/'+path,body,200,method,managementKey);
  const session=(arg=token,status)=>request('student/session',{token:arg},status);
  const update=(params,status)=>request('student/garden',{token,...params},status);
  const {quizVersion}=await session();
  const earn=(task,extra,status)=>update({action:'earn',task,today:3,quizVersion,...extra},status);
  const wear=(category,id,status)=>update({action:'wear',category,id},status);
  return {teacher,session,earn,wear,update,token,other:students[1].token,file,managementKey,quizVersion};
}

test('개인 링크로만 꾸미기 요청을 받고 잠긴 장식과 임의 점수·날짜·개인 정보는 거부한다',async t=>{
  const {wear,earn,session,update,managementKey,file}=await setup(t);
  const initial=(await session()).garden;
  assert.equal(initial.total,0);
  await earn('quiz',{token:managementKey},403);
  await earn('quiz',{token:''},403);
  await earn('quiz',{quizVersion:undefined},400);
  await earn('login',{},400);
  await earn('ask',{day:'2099-01-01'},400);
  await earn('ask',{text:'보내지 않을 답변'},400);
  await earn('explain',{total:30},400);
  await update({action:'set',garden:{total:30}},400);
  await update({action:'wear',category:'head',id:'crown',total:30},400);
  await wear('head','crown',400);
  await wear('color','flower',400);
  await wear('__proto__','x',400);
  await wear('head',['bow'],400);
  await request('student/garden',null,400);
  assert.deepEqual((await session()).garden,initial);
  assert.doesNotMatch(await readFile(file,'utf8'),/보내지 않을 답변|crown|garden/);
});

test('꾸민 모습과 잎새가 재접속·링크 교체 후에도 유지되고 교사와 다른 학생에게 노출되지 않는다',async t=>{
  const {teacher,session,wear,earn,other,file,token}=await setup(t);
  const initial=(await session(other)).garden;
  await wear('color','mint');
  await wear('face','freckles');
  await wear('outfit','scarf',400);
  const repeats=await Promise.all(Array.from({length:5},()=>earn('ask')));
  for(const result of repeats)assert.equal(result.garden.total,1);
  await wear('outfit','scarf');
  const {garden}=await wear('head','flower');
  assert.deepEqual(garden.look,{color:'mint',face:'freckles',outfit:'scarf',head:'flower'});
  assert.deepEqual(await wear('head','flower'),{garden});
  setClassStorePathForTests(file);
  assert.deepEqual((await session()).garden,garden);
  const {token:newToken}=await teacher('students/1/link',{});
  await session(token,403);
  await earn('ask',{},403);
  assert.deepEqual((await session(newToken)).garden,garden);
  assert.deepEqual((await session(other)).garden,initial);
  const roster=await teacher('roster?lesson=2',{},'GET');
  assert.doesNotMatch(JSON.stringify(roster),/garden|scarf|freckles/);
  assert.equal(roster.students[0].attemptCount,0);
  const raw=await readFile(file,'utf8');
  for(const secret of [token,newToken,other])assert.equal(raw.includes(secret),false);
});

test('같은 활동은 한국 날짜와 수업별 한 번만 적립하고 교안 변경 전 요청은 막는다',async t=>{
  let now=Date.parse('2026-12-14T14:59:59Z');
  t.mock.method(Date,'now',()=>now);
  const {teacher,session,earn,wear,quizVersion}=await setup(t);
  await earn('ask');
  await teacher('today',{today:4},'PATCH');
  await earn('ask',{},409);
  assert.equal((await earn('ask',{today:4})).garden.total,2);
  await teacher('today',{today:3},'PATCH');
  assert.equal((await earn('ask')).garden.total,2);
  const lessons=structuredClone(DEFAULT_LESSONS);
  lessons[2].standalone=true;
  lessons[2].title='도형의 넓이';
  lessons[2].subject='수학';
  await teacher('materials',{lessons});
  const {quizVersion:newVersion}=await session();
  assert.notEqual(newVersion,quizVersion);
  await earn('ask',{},409);
  const revision={quizVersion:newVersion};
  const {garden}=await earn('ask',revision);
  assert.equal(garden.day,'2026-12-14');
  assert.equal(garden.total,3);
  await wear('face','round');
  now+=1000;
  const {garden:tomorrow}=await earn('ask',revision);
  assert.equal(tomorrow.day,'2026-12-15');
  assert.deepEqual(tomorrow.done,{['3-'+newVersion]:['ask']});
  assert.equal(tomorrow.look.face,'round');
  assert.equal(tomorrow.total,4);
  for(const task of ['quiz','explore','review','explain']){
    const response=await earn(task,revision);
    assert.deepEqual(await earn(task,revision),response);
  }
  assert.equal((await session()).garden.total,8);
});
