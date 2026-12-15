import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { DEFAULT_LESSONS, quizLessonFor } from './default-lessons.js';
import { blankLesson, prepareMaterial, lessonDiffers, makeSnapshot, sourceSubject, quizSummary } from './lesson-store.js';

test('기존 수학 초안에 남아 있는 기본 과학 제목과 활동만 정리하고 교사 작성 내용과 저장 원본은 보존한다',()=>{
  const keySentence='직사각형의 넓이는 가로와 세로의 길이를 곱해 구해요.';
  const legacy={...DEFAULT_LESSONS[2],keySentence,draftSources:[keySentence],goal:'넓이 구하기',firstActivity:'책상의 길이를 재요.'};
  delete legacy.subject;
  const fixed=prepareMaterial(legacy,2);
  assert.equal(fixed.title,'직사각형의 넓이');
  assert.equal(fixed.subject,'수학');
  assert.equal(fixed.examples,'');
  assert.equal(fixed.activity,'');
  assert.equal(fixed.curriculum,'');
  assert.equal(fixed.firstActivity,legacy.firstActivity);
  assert.equal(fixed.goal,legacy.goal);
  assert.equal(legacy.title,DEFAULT_LESSONS[2].title);
  assert.equal(prepareMaterial({...legacy,title:'내 책상의 넓이'},2).title,'내 책상의 넓이');
  assert.equal(sourceSubject('과목: 영어\n수학 기호의 영어 표현'),'영어');
});

test('같은 시각에 여러 수업을 저장하고 차시를 덮어써도 원래 교안과 퀴즈는 그대로 남는다',()=>{
  const now=Date.now();
  const copy=structuredClone(DEFAULT_LESSONS[2]);
  const first=makeSnapshot('saved',copy,3,now);
  copy.title='다른 제목';copy.assessment.options[0]='다른 보기';
  const second=makeSnapshot('saved',copy,3,now);
  assert.notEqual(first.id,second.id);
  assert.notEqual(first.title,second.title);
  assert.equal(first.material.assessment.options[0],DEFAULT_LESSONS[2].assessment.options[0]);
  assert.equal(lessonDiffers(first.material,copy),true);
  assert.equal(lessonDiffers(first.material,{...first.material,index:3,standalone:false,studentLanguage:''}),false);
  assert.throws(()=>makeSnapshot('class',copy,3));
});

test('새 교안과 기록에서 불러오는 수업은 기본 5차시 어디에 놓아도 독립적으로 복습한다',()=>{
  for(let n=1;n<=5;n++){
    const lessons=structuredClone(DEFAULT_LESSONS);
    assert.equal(quizLessonFor(lessons,n),Math.max(1,n-1));
    lessons[n-1]=blankLesson('수학');
    assert.doesNotMatch(JSON.stringify(lessons[n-1]),/먹이|생물|과학/);
    assert.equal(quizLessonFor(lessons,n),n);
    if(n<5)assert.equal(quizLessonFor(lessons,n+1),n+1);
  }
});

test('시연과 학급은 실제 해당 수업의 본 퀴즈만 한 명씩 세며 개인 정보와 다른 차시를 남기지 않는다',()=>{
  const live={lesson:3,id:'unique-run'};
  const answer=(choiceIndex,extra={})=>({run:live.id,lesson:2,choiceIndex,correct:choiceIndex===0,...extra});
  const students=[
    {alias:'개인 이름',attempts:[answer(1,{run:'previous'}),answer(0),answer(2,{practice:true})]},
    {attempts:[answer(1),answer(2),answer(0)]},
    {attempts:[answer(1),answer(2)]},
    {attempts:[answer(0,{run:undefined}),answer(1,{diagnostic:true}),answer(1,{lesson:3})]}
  ];
  const {title,assessment}=DEFAULT_LESSONS[1];
  const result=quizSummary(DEFAULT_LESSONS,students,live);
  assert.deepEqual(result,{quizTitle:title,quizQuestion:assessment.question,
    answered:3,firstCorrect:1,retryCorrect:1,needs:1,topWrong:{text:assessment.options[1],count:2}});
  assert.equal(quizSummary(DEFAULT_LESSONS,students,{...live,id:'next-run'}).answered,0);
});

test('새 시연은 예시 답을 비우고, 종료 직전 풀이와 재시작 이후 풀이를 따로 기록한다',async()=>{
  const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
  const excerpt=(from,to)=>app.slice(app.indexOf(from),app.indexOf(to,app.indexOf(from)));
  const saved=new Map();
  const ctx={
    lessons:DEFAULT_LESSONS,quizLessonFor,quizSummary,
    DEMO_ATTEMPTS:{1:[{lesson:2,correct:true}],2:[{lesson:2,correct:true}]},
    demoFollowups:{'1:2':true},demoLiveActive:false,demoChat:{startedAt:0},
    demoPresentationConnected:{},demoPresentationChannel:null,demoPresentationSessionId:'sample',
    studentState:{today:3},activeClassRef:'demo',currentTeacherPanel:'classroom',classroomRoster:null,
    document:{querySelector(){return null;}},newDemoSessionId:()=>crypto.randomUUID(),
    demoPresentationClientFor:()=> 'current',demoQuizId:()=>'',selectedRosterLesson:()=>2,demoRows:()=>[],
    ensureDemoPresentation(){},saveDemoPresentationState(){},persistPresentationState(){},
    renderClassroomList(){},renderLiveControl(){},refreshDemoStudentControls(){},
    async recordLocal(scope,material,lesson,run,result){saved.set(run.id,result);},
    async saveDemoSummary(run,result){saved.set(run.id,result);}
  };
  runInNewContext(
    excerpt('let journalSource =','const plannerView=')+
    excerpt('function receiveDemoPresentationMessage(','function ensureDemoPresentation(')+
    excerpt('function endDemoPresentation(','function ensureDemoStudentChannel(')+
    'this.pending=()=>pendingArchive;',ctx);
  const send=(startedAt,choiceIndex)=>ctx.receiveDemoPresentationMessage({data:{
    type:'demo-quiz-answer',sessionId:'sample',studentNumber:1,clientId:'current',startedAt,lesson:2,choiceIndex}});
  ctx.startDemoPresentation();
  const first=ctx.demoChat.startedAt;
  assert.equal(Object.values(ctx.DEMO_ATTEMPTS).flat().length,0);
  assert.deepEqual(ctx.demoFollowups,{});
  send(first,1);send(first,0);
  const firstWrites=ctx.pending();
  ctx.endDemoPresentation();
  ctx.startDemoPresentation();
  send(first,0);
  assert.equal(ctx.DEMO_ATTEMPTS[1].length,0);
  send(ctx.demoChat.startedAt,1);
  await Promise.all([firstWrites,ctx.pending()]);
  assert.equal(saved.size,2);
  assert.deepEqual([...saved.values()].map(r=>[r.answered,r.retryCorrect,r.needs]),[[1,1,0],[1,0,1]]);
});
