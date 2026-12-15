import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_LESSONS } from './default-lessons.js';
import { handleRequest, resetRateLimitsForTests, setClassStorePathForTests } from './server.mjs';

const lessonQuestion='먹이그물이 뭐야?';
const otherQuestion='하늘은 왜 파랗게 보여?';
const solarAnswer='햇빛 중에서 파란빛이 공기 속에서 더 잘 흩어지기 때문이야.';
const completion=()=>Response.json({choices:[{message:{content:solarAnswer},finish_reason:'stop'}]});

async function request(path,body,status=200,key){
  const method=body===undefined?'GET':'POST';
  const req={url:'/api/'+path,method,headers:key?{'x-class-key':key}:{},socket:{remoteAddress:'127.0.0.1'},
    async *[Symbol.asyncIterator](){if(body!==undefined)yield JSON.stringify(body);}};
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
  const dir=await mkdtemp(join(tmpdir(),'choroki-chat-'));
  const file=join(dir,'classes.json');
  const key=process.env.UPSTAGE_API_KEY;
  delete process.env.UPSTAGE_API_KEY;
  const solar=t.mock.method(globalThis,'fetch',async()=>completion());
  setClassStorePathForTests(file);
  resetRateLimitsForTests();
  t.after(async()=>{
    if(key===undefined)delete process.env.UPSTAGE_API_KEY;else process.env.UPSTAGE_API_KEY=key;
    setClassStorePathForTests(null);
    resetRateLimitsForTests();
    await rm(dir,{recursive:true,force:true});
  });
  const {classId,managementKey,students}=await request('classes',{count:2,today:3},201);
  const token=students[0].token,other=students[1].token;
  const teacher=(path,body,status,key=managementKey)=>request('classes/'+classId+'/'+path,body,status,key);
  const {startedAt}=await teacher('live/start',{lesson:3},201);
  const overview=()=>teacher('live/chat');
  const setMode=(number,mode,status)=>teacher('live/chat',{number,mode,startedAt},status);
  const student=(action,extra={},status)=>request('student/live',{token,action,...extra},status);
  const share=(share,status)=>student('chat-share',{startedAt,share},status);
  const chat=async()=>({startedAt,...(await student('poll')).chat});
  const ask=async(question,policy,extra={})=>request('answer',{
    studentToken:token,question,lessons:DEFAULT_LESSONS,dialogue:{task:'ask',lesson:3},
    chat:policy??await chat(),...extra
  });
  const first=async()=>(await overview()).students[0];
  return {teacher,overview,setMode,student,share,chat,ask,first,startedAt,token,other,managementKey,file,solar};
}

test('담당 교사만 현재 수업의 대화를 조회·조정하고 지난 수업의 요청은 거부한다',async t=>{
  const {teacher,overview,setMode,student,share,startedAt,token}=await setup(t);
  const another=await request('classes',{count:1,today:3},201);
  const initial=await overview();
  assert.equal(initial.startedAt,startedAt);
  assert.equal(initial.mode,'open');
  assert.deepEqual(initial.students,[1,2].map(number=>({number,mode:'open',override:'inherit',sharing:false,turns:[]})));
  for(const wrong of ['',token,another.managementKey]){
    await teacher('live/chat',undefined,403,wrong);
    await teacher('live/chat',{startedAt,number:0,mode:'pause'},403,wrong);
  }
  await share(true,409);
  await student('join',{share:false});
  await student('chat-share',{share:true,startedAt:startedAt-1},409);
  await teacher('live/chat',{startedAt:startedAt-1,number:0,mode:'pause'},409);
  await setMode(0,'inherit',400);
  await setMode(1,'unknown',400);
  assert.deepEqual(await overview(),initial);
  await teacher('live/end',{});
  await teacher('live/chat',undefined,409);
  await setMode(0,'pause',409);
});

test('화면 상태와 대화 공유는 독립적이고 동의 후 완성된 질문과 답만 교사 대화 화면에 보인다',async t=>{
  const {teacher,student,first,share,ask,chat,other,token,file,solar}=await setup(t);
  await student('join',{share:true});
  const before=await student('poll');
  assert.equal(before.shared,true);
  assert.equal(before.chat.sharing,false);
  await ask(lessonQuestion,{...await chat(),sharing:true});
  assert.deepEqual((await first()).turns,[]);
  await student('share',{shared:false});
  await share(true);
  const after=await student('poll');
  assert.equal(after.shared,false);
  assert.equal(after.chat.sharing,true);
  assert.notEqual(after.chat.epoch,before.chat.epoch);
  const answer=await ask(lessonQuestion);
  assert.equal(answer.mode,'자료 검색');
  assert.match(answer.answer,/먹이/);
  assert.equal(solar.mock.callCount(),0);
  const record=await first();
  assert.equal(record.sharing,true);
  assert.equal(record.turns.length,1);
  const [turn]=record.turns;
  assert.ok(Number.isSafeInteger(turn.at));
  assert.deepEqual(turn,{question:lessonQuestion,answer:answer.answer,mode:answer.mode,at:turn.at});
  for(const view of [
    await teacher('roster?lesson=3'),await teacher('live'),await teacher('history'),
    await student('poll'),await student('poll',{token:other}),
    await request('student/session',{token}),await request('student/session',{token:other}),
  ]){
    const data=JSON.stringify(view);
    assert.equal(data.includes(lessonQuestion),false);
    assert.equal(data.includes('"turns"'),false);
  }
  assert.equal((await readFile(file,'utf8')).includes(lessonQuestion),false);
  await share(false);
  assert.deepEqual((await first()).turns,[]);
  await share(true);
  assert.deepEqual((await first()).turns,[]);
});

test('개별 제한과 학급 설정을 서버에서 적용하며 학생이 보낸 모드로 우회할 수 없다',async t=>{
  const {student,share,ask,first,chat,setMode,other,solar,managementKey,token}=await setup(t);
  await student('join',{share:false});
  await student('join',{token:other,share:false});
  await share(true);
  process.env.UPSTAGE_API_KEY='mock-only';
  const open=await chat();
  assert.equal(open.mode,'open');
  const answer=await ask(otherQuestion,open);
  assert.equal(answer.mode,'자유 대화');
  assert.equal(answer.answer,solarAnswer);
  const [turn]=(await first()).turns;
  assert.equal(turn.question,otherQuestion);
  assert.equal(turn.answer,solarAnswer);
  assert.equal(solar.mock.callCount(),1);
  const prompt=solar.mock.calls[0].arguments[1].body;
  assert.ok(prompt.includes(otherQuestion));
  for(const secret of [managementKey,token,other,DEFAULT_LESSONS[2].keySentence])assert.equal(prompt.includes(secret),false);

  const lesson=await setMode(1,'lesson');
  assert.equal(lesson.students[0].override,'lesson');
  assert.equal((await chat()).mode,'lesson');
  assert.equal((await student('poll',{token:other})).chat.mode,'open');
  const blocked=await ask(otherQuestion,{...await chat(),mode:'open'});
  assert.ok(['redirect','no-evidence'].includes(blocked.mode));
  await setMode(1,'pause');
  assert.equal((await ask(lessonQuestion,{...await chat(),mode:'open'})).mode,'paused');
  assert.equal((await ask(lessonQuestion,open,{chat:undefined})).mode,'paused');
  assert.equal((await first()).turns.length,1);
  assert.equal(solar.mock.callCount(),1);
  await setMode(1,'inherit');
  assert.equal((await chat()).mode,'open');
  await setMode(1,'lesson');
  const paused=await setMode(0,'pause');
  assert.ok(paused.students.every(row=>row.mode==='pause'&&row.override==='inherit'));
  assert.equal((await ask(otherQuestion,open,{studentToken:other})).mode,'paused');
  assert.equal(solar.mock.callCount(),1);
  await setMode(0,'open');
  assert.equal((await chat()).mode,'open');
});

test('수업 집중 모드에서는 학생이 보낸 가짜 수업 자료를 근거로 사용하지 않는다',async t=>{
  const {student,share,ask,first,chat,setMode,solar}=await setup(t);
  await student('join',{share:false});
  await share(true);
  await setMode(0,'lesson');
  const lessons=structuredClone(DEFAULT_LESSONS);
  Object.assign(lessons[2],{
    title:'하늘이 파랗게 보이는 까닭',goal:'하늘의 색을 설명할 수 있어요.',
    keySentence:'하늘은 파란빛이 공기 중에서 잘 흩어지기 때문에 파랗게 보여요.',
    examples:'우리가 파랗게 보는 하늘의 색은 파란빛이 흩어져서 생겨요.'
  });
  process.env.UPSTAGE_API_KEY='mock-only';
  const denied=await ask(otherQuestion,await chat(),{lessons});
  assert.ok(['redirect','no-evidence'].includes(denied.mode));
  assert.equal(solar.mock.callCount(),0);
  assert.deepEqual((await first()).turns,[]);
  delete process.env.UPSTAGE_API_KEY;
  const allowed=await ask(lessonQuestion,await chat(),{lessons});
  assert.equal(allowed.mode,'자료 검색');
  assert.match(allowed.answer,/먹이그물/);
  assert.doesNotMatch(allowed.answer,/파란빛/);
});

test('동의가 있어도 민감한 고민과 연결 실패 안내는 공유하지 않는다',async t=>{
  const {student,share,ask,first,solar}=await setup(t);
  await student('join',{share:false});
  await share(true);
  process.env.UPSTAGE_API_KEY='mock-only';
  await ask('친구랑 싸워서 속상해.');
  assert.equal(solar.mock.callCount(),0);
  solar.mock.mockImplementationOnce(async()=>new Response(null,{status:503}));
  const offline=await ask(otherQuestion);
  assert.notEqual(offline.mode,'자유 대화');
  assert.equal(solar.mock.callCount(),1);
  assert.deepEqual((await first()).turns,[]);
});

async function duringGeneration(t,change){
  const room=await setup(t);
  const {student,share,ask,first,solar}=room;
  await student('join',{share:false});
  await share(true);
  process.env.UPSTAGE_API_KEY='mock-only';
  const pending=Promise.withResolvers(),entered=Promise.withResolvers();
  solar.mock.mockImplementationOnce(async()=>{entered.resolve(true);return pending.promise;});
  const reply=ask(otherQuestion);
  try{
    assert.equal(await Promise.race([entered.promise,reply.then(()=>false)]),true);
    await change(room);
  }finally{pending.resolve(completion());}
  const result=await reply;
  assert.deepEqual((await first()).turns,[]);
  return result;
}

test('생성 중 공유를 껐다 켜도 이전 답변은 학생에게만 보인다',async t=>{
  const result=await duringGeneration(t,async({share})=>{
    await share(false);
    await share(true);
  });
  assert.equal(result.answer,solarAnswer);
});

test('생성 중 선생님이 일시정지하면 생성된 답변을 학생과 교사 모두에게 보내지 않는다',async t=>{
  const result=await duringGeneration(t,({setMode})=>setMode(0,'pause'));
  assert.equal(result.mode,'paused');
  assert.equal(JSON.stringify(result).includes(solarAnswer),false);
});

test('퇴장하면 기록과 동의를 지우고 교사 제한은 유지한다. 종료 후 새 수업은 빈 상태로 시작한다',async t=>{
  const {teacher,student,share,ask,first,setMode,overview,startedAt}=await setup(t);
  await student('join',{share:false});
  await setMode(1,'lesson');
  await share(true);
  await ask(lessonQuestion);
  assert.equal((await first()).turns.length,1);
  await student('leave');
  assert.deepEqual(await first(),{number:1,mode:'lesson',override:'lesson',sharing:false,turns:[]});
  await student('join',{share:false});
  assert.equal((await student('poll')).chat.sharing,false);
  await share(true);
  await ask(lessonQuestion);
  assert.equal((await first()).turns.length,1);
  await teacher('live/end',{});
  t.mock.method(Date,'now',()=>startedAt+60000);
  await teacher('live/start',{lesson:3},201);
  assert.deepEqual((await overview()).students[0],{number:1,mode:'open',override:'inherit',sharing:false,turns:[]});
  await setMode(0,'pause',409);
  await student('join',{share:false});
  await share(true,409);
});

test('개인 링크를 교체하면 이전 링크와 공유 동의가 만료되고 교사 설정만 유지된다',async t=>{
  const {teacher,student,share,ask,first,setMode}=await setup(t);
  await setMode(1,'lesson');
  await student('join',{share:true});
  await share(true);
  await ask(lessonQuestion);
  assert.equal((await first()).turns.length,1);
  const {token}=await teacher('students/1/link',{});
  await student('poll',{},403);
  const next=await student('poll',{token});
  assert.equal(next.joined,false);
  assert.equal(next.shared,false);
  assert.equal(next.chat.sharing,false);
  assert.deepEqual(await first(),{number:1,mode:'lesson',override:'lesson',sharing:false,turns:[]});
});

test('같은 학교 네트워크의 학생들이 다른 학생의 질문 한도를 소진하지 않는다',async t=>{
  const {token,other}=await setup(t);
  const send=(studentToken,status)=>request('answer',{studentToken,question:lessonQuestion,chat:{mode:'open'}},status);
  for(let i=0;i<12;i++)await send(token,200);
  await send(token,429);
  assert.equal((await send(other,200)).mode,'자료 검색');
});

test('학생의 명시적 안전 요청만 해당 수업 교사에게 보이고 도움·채팅과 독립적으로 확인한다',async t=>{
  const {teacher,student,share,ask,first,solar,startedAt,token,other}=await setup(t);
  await student('safety',{startedAt},409);
  await student('join',{share:false});
  await share(true);
  process.env.UPSTAGE_API_KEY='mock-only';
  const roster=async()=> (await teacher('roster?lesson=2')).students[0].live;
  for(const question of ['도와줘','살려 줘','친구가 나를 때려','죽고 싶어 010-1234-5678']){
    const result=await ask(question);
    assert.equal(result.shareable,false);
    assert.doesNotMatch(result.answer,/010|퀴즈|틀렸|거친 말/);
  }
  assert.equal(solar.mock.callCount(),0);
  assert.deepEqual((await first()).turns,[]);
  assert.equal((await roster()).safety,null);
  await share(false);
  await student('safety',{startedAt,question:'원문'},400);
  await student('safety',{startedAt:startedAt-1},409);
  await student('help',{reason:'teacher'});
  const sent=await student('safety',{startedAt});
  assert.deepEqual(Object.keys(sent.safety).sort(),['id','status']);
  assert.equal(sent.safety.status,'requested');
  assert.deepEqual((await student('safety',{startedAt})).safety,sent.safety);
  assert.deepEqual((await roster()).safety,sent.safety);
  assert.equal((await roster()).help,'requested');
  assert.equal((await roster()).shared,false);
  await student('help',{reason:'alone'});
  assert.deepEqual((await student('poll')).safety,sent.safety);
  assert.equal((await student('poll',{token:other})).safety,null);
  const path='live/students/1/safety-seen';
  const id=sent.safety.id;
  await teacher(path,{id},403,token);
  await teacher(path,{id:'stale'},409);
  await teacher(path,{id});
  assert.equal((await student('poll')).safety.status,'seen');
  const next=await student('safety',{startedAt});
  assert.notEqual(next.safety.id,id);
  await teacher(path,{id},409);
  assert.equal((await roster()).safety.status,'requested');
  await student('leave');
  assert.deepEqual((await roster()).safety,next.safety);
  await teacher('live/end',{});
  assert.equal((await student('safety',{startedAt})).active,false);
  assert.equal((await roster()).safety,undefined);
});
