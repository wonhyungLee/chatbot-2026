import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { DEFAULT_LESSONS, quizLessonFor, isCustomLesson } from './default-lessons.js';
import { lessonMysteries, hasFoodWeb } from './mystery.js';
import { sourceDraft } from './lesson-draft.js';
import { sequenceLabel } from './plan-material.js';
import { cleanLessons } from './server.mjs';

const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
function block(begin,end){
  const a=app.indexOf(begin), b=app.indexOf(end,a);
  assert.ok(a>=0 && b>a,begin);
  return app.slice(a,b);
}

const fraction={
  subject:'수학',title:'분수의 덧셈',standalone:true,
  goal:'분모가 같은 분수의 덧셈을 설명해요.',
  keySentence:'분모가 같으면 분자끼리 더해요.',
  examples:'예를 들어 1/5과 2/5의 합은 3/5예요.',
  firstActivity:'종이를 다섯 칸으로 나눠요.',activity:'색칠한 조각을 합쳐요.',
  misconceptions:'교사용 메모',
  assessment:{question:'1/5 + 2/5 = ?',options:['2/5','3/5','3/10'],answer:1}
};
const food=/먹이|메뚜기|생물|생태계|개구리/u;

function student(today=3){
  const ctx={lessons:structuredClone(DEFAULT_LESSONS),studentState:{today,last:0},linkedSessionInfo:null,
    DEFAULT_LESSONS,quizLessonFor,isCustomLesson,sequenceLabel,lessonMysteries,hasFoodWeb,sourceDraft,
    isDemoStudentWindow:true,summaryCursor:null,quizLessonIndex:null,previousExplanation:null};
  runInNewContext(
    block('function currentGaps()', 'function persistSession(')+
    block('function studentMysteries()', 'function suggestionIcon(')+
    block('function conversationTask(', 'function conversationSuggestions(')+
    block('function lessonPayload()', 'function isClearlyOffTopic(')+
    block('const LOCAL_PRACTICE_EXAMPLES=', 'async function startAdaptivePractice('),ctx);
  return ctx;
}

test('어느 차시에 수학을 넣어도 독립 수업의 퀴즈·복습·활동이 같은 자료를 가리킨다',()=>{
  for(let n=1;n<=5;n++){
    const ctx=student(n);
    ctx.lessons[n-1]=structuredClone(fraction);
    assert.equal(ctx.chooseQuizLesson(),n-1);
    assert.equal(ctx.currentGaps().length,0);
    assert.equal(ctx.conversationTask('summary','지난 수업은?').lesson,n);
    assert.equal(ctx.webActivityAvailable(),false);
    assert.deepEqual(Array.from(ctx.initialSuggestions(),s=>s.intent),['concept','goal','quiz','activity-preview']);
    assert.equal(ctx.classifyLocalIntent('수학 문제 내 줘'),'quiz');
    assert.doesNotMatch(JSON.stringify(ctx.localPracticeFor(ctx.lessons[n-1],n)),food);
  }
});

test('수학 수업의 질문 자료와 오프라인 검색은 차시 번호를 보존하고 다른 교과와 정답을 제외한다',()=>{
  const ctx=student();
  ctx.lessons[2]=structuredClone(fraction);
  const payload=ctx.lessonPayload();
  assert.equal(payload.length,5);
  assert.doesNotMatch(JSON.stringify(payload),food);
  assert.doesNotMatch(JSON.stringify(payload),/교사용 메모|assessment|3\/10/);
  const cleaned=cleanLessons(payload);
  assert.equal(cleaned.length,1);
  assert.equal(cleaned[0].index,3);
  assert.equal(cleaned[0].title,fraction.title);
  assert.equal(ctx.localSearch('먹이사슬').length,0);
  assert.equal(ctx.localSearch('분모가').at(0).lessonIndex,3);
});

test('독립 수업 앞뒤의 같은 단원에서만 이전 차시를 복습하고 기본 예시 퀴즈는 유지한다',()=>{
  const ctx=student(3);
  assert.equal(ctx.studentMysteries()[0].kind,'frog');
  assert.equal(ctx.webActivityAvailable(),true);
  assert.equal(ctx.chooseQuizLesson(),1);
  assert.match(ctx.localPracticeFor(ctx.lessons[1],2).question,/애벌레/);
  ctx.lessons[2]=structuredClone(fraction);
  ctx.studentState.today=4;
  assert.equal(ctx.chooseQuizLesson(),3);
  assert.equal(ctx.currentGaps().length,0);
  ctx.studentState.today=5;
  assert.deepEqual(Array.from(ctx.currentGaps(),g=>g.index),[4]);
  assert.equal(ctx.chooseQuizLesson(),3);
  assert.equal(ctx.conversationTask('summary','복습').lesson,4);
  assert.doesNotMatch(JSON.stringify(ctx.lessonPayload()),/분모|분수/);
});

test('교사가 같은 차시의 내용을 교체하면 이전 대화와 미응답 퀴즈를 한 번만 비운다',()=>{
  const ctx=student();
  const labels={};
  let clears=0;
  Object.assign(ctx,{
    document:{querySelector(selector){return labels[selector]??={
      replaceChildren(){if(selector==='#chatMessages')clears++;},classList:{remove(){}},close(){}
    };}},
    clearThinking(){},resetTopic(){ctx.quizLessonIndex=null;},diagnosticFlow:{index:1},
    renderSelects(){},garden:{select(){}},demoStudentNumber:1,linkedSessionToken:null
  });
  runInNewContext(block('function updateLessonLabels()', 'const garden=')+
    block("let visibleLessonContent=", 'function reportDemoActivity('),ctx);
  ctx.renderStudent();
  assert.equal(labels['#chatLessonNumber'].textContent,'과학 3차시');
  assert.equal(ctx.studentQuizLabel(ctx.chooseQuizLesson()),'2차시 복습 퀴즈');
  ctx.quizLessonIndex=1;
  ctx.renderStudent();
  assert.equal(clears,0);
  ctx.lessons[2]=structuredClone(fraction);
  ctx.renderStudent();
  ctx.renderStudent();
  assert.equal(clears,1);
  assert.equal(ctx.quizLessonIndex,null);
  assert.equal(ctx.diagnosticFlow,null);
  assert.equal(labels['#startLessonLabel'].textContent,fraction.title);
  assert.doesNotMatch(labels['#askSolarExample'].title,food);
  assert.equal(labels['#chatLessonTitle'].textContent,fraction.title);
  assert.equal(labels['#chatLessonNumber'].textContent,'수학 3차시');
  assert.equal(ctx.studentQuizLabel(ctx.chooseQuizLesson()),'3차시 퀴즈');
  ctx.lessons[4]={...fraction,plan:{sequence:8}};
  ctx.studentState.today=5;
  ctx.renderStudent();
  assert.equal(labels['#startScreen .start-speech'].textContent,'오늘 수업 · 수학 8차시');
  assert.equal(ctx.studentQuizLabel(ctx.chooseQuizLesson()),'8차시 퀴즈');
});

test('개인 링크의 퀴즈 제출은 열었을 때의 버전을 전송하고 바뀐 자료에는 응답을 표시하지 않는다',async()=>{
  const ctx=student();
  let payload;
  const bubble={isConnected:true,querySelectorAll:()=>[],append(...nodes){this.nodes=nodes;}};
  Object.assign(ctx,{
    quizLessonIndex:2,linkedAnswerInFlight:false,linkedAttemptId:'attempt',linkedSessionToken:'fixture',
    linkedSessionInfo:{quizLesson:3,quizVersion:'distribution-a'},
    document:{querySelector:()=>null,createElement:()=>({addEventListener(){}})},
    scrollChatToLatest(){},
    async fetch(path,{body}){
      assert.equal(path,'/api/student/answer');
      payload=JSON.parse(body);
      return Response.json({error:'수업이 바뀌었어요.'},{status:409});
    }
  });
  ctx.lessons[2]=structuredClone(fraction);
  runInNewContext(block('async function gradeQuiz(', 'const LOCAL_PRACTICE_EXAMPLES='),ctx);
  await ctx.gradeQuiz(1,bubble);
  assert.equal(payload.lesson,3);
  assert.equal(payload.quizVersion,'distribution-a');
  assert.equal(bubble.nodes[1].textContent,'지금 수업 열기');
  assert.equal(ctx.linkedAnswerInFlight,false);
});

test('수업 중 AI를 멈춰도 활동 버튼은 실제 교과를 따른다',()=>{
  const ctx=student(3);
  runInNewContext(block('const actionLabels =','function setSuggestions('),ctx);
  const item={intent:'activity'};
  assert.equal(ctx.actionLabel(item),'먹이그물 잇기');
  ctx.lessons[2]=structuredClone(fraction);
  assert.equal(ctx.actionLabel(item),'수업 활동');
  assert.doesNotMatch(ctx.demoExampleQuestion(),food);
});
