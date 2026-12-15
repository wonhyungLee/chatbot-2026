import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {DEFAULT_LESSONS,quizLessonFor} from './default-lessons.js';
import {workingLesson,sequenceLabel,planMaterial} from './plan-material.js';

const source=readFileSync(new URL('./app.js',import.meta.url),'utf8');
function block(start,end){
  const from=source.indexOf(start),to=source.indexOf(end,from);
  assert.ok(from>=0&&to>from,start);
  return source.slice(from,to);
}
const plan=sequence=>planMaterial({id:'math'+sequence,subject:'수학',title:'분수 '+sequence,sequence});

test('시연과 실제 학급의 교사 화면은 같은 계획의 차시·제목을 쓰고 새 학급에 작업 번호를 넘기지 않는다',()=>{
  const lessons=structuredClone(DEFAULT_LESSONS),original=structuredClone(lessons);
  const ctx={lessons,workingLesson,sequenceLabel,studentState:{today:workingLesson},
    activeClassRef:'demo',demoLayer:{previous:3,material:plan(8)}};
  runInNewContext(block('function demoMaterials()', 'const plannerView=')+
    block('function newClassToday()', 'function openClassDialog(')+
    block('function teacherCurrentLesson()', 'function renderTeacherPanel(')+
    block('function resultLessonLabel(', 'function selectedRosterLesson('),ctx);
  const label=()=>ctx.resultLessonLabel(ctx.teacherCurrentLesson(),workingLesson-1,workingLesson,workingLesson);
  assert.equal(label(),'8차시 · 분수 8');
  assert.equal(ctx.newClassToday(),3);
  ctx.classroomRoster={materials:ctx.demoMaterials()};
  ctx.activeClassRef='actual';
  ctx.demoLayer=null;
  assert.equal(label(),'8차시 · 분수 8');
  assert.equal(ctx.newClassToday(),1);
  ctx.studentState.today=3;
  assert.equal(ctx.newClassToday(),3);
  assert.equal(ctx.resultLessonLabel(lessons[1],1,3,quizLessonFor(lessons,3)),'2차시 복습 · '+lessons[1].title);
  assert.deepEqual(lessons,original);
});

test('시연 학생 창이 종료 알림을 놓쳐도 다음 계획의 제목과 차시로 바뀐다',()=>{
  const ctx={isDemoStudentWindow:true,demoStudentChannel:null,isDemoStudentEmbedded:true,
    demoStudentSessionId:'demo',demoStudentNumber:1,demoStudentActive:true,demoStudentPolicy:{startedAt:1},
    lessons:structuredClone(DEFAULT_LESSONS),studentState:{today:workingLesson},workingLesson,sequenceLabel,
    BroadcastChannel:class {addEventListener(_,fn){this.deliver=fn;}postMessage(){}},
    window:{BroadcastChannel:true,addEventListener(){}},setInterval(){},setTimeout(){},
    DEFAULT_LESSONS,structuredClone,demoChannelName:id=>id,newDemoSessionId:()=>'client',
    safeParse:()=>null,localStorage:{getItem(){}},STORAGE_KEY:'lessons',
    applyDemoStudentPolicy(message){ctx.demoStudentPolicy=message;},renderStudent(){},setLiveInvite(){},
    updateStudentHelpPanel(){},setDemoStudentStage(text){ctx.stage=text;}};
  ctx.lessons[workingLesson-1]=plan(7);
  runInNewContext(block('function ensureDemoStudentChannel()', 'function setDemoStudentStage('),ctx);
  ctx.ensureDemoStudentChannel();
  ctx.demoStudentChannel.deliver({data:{type:'session-state',sessionId:'demo',lesson:workingLesson,planned:plan(8),startedAt:2}});
  assert.equal(ctx.lessons[workingLesson-1].title,'분수 8');
  assert.match(ctx.stage,/8차시/);
});

test('개인 링크는 실시간 수업이 없어도 차시 또는 교안 버전이 달라질 때만 다시 불러온다',async()=>{
  const calls=[];
  const ctx={linkedSessionToken:'student',linkedSessionInfo:{today:3,materialsAppliedAt:null},
    livePollVersion:0,document:{visibilityState:'visible',querySelector:()=>({classList:{add(){}}})},
    linkedLiveRequest:async()=>ctx.reply,stopLinkedLivePolling(){},loadLinkedStudent(token){calls.push(token);},
    currentLinkedLiveId:null,applyStudentChat(){},setLiveInvite(){},updateStudentHelpPanel(){}};
  runInNewContext(block('async function pollLinkedLive()', 'function startLinkedLivePolling('),ctx);
  for(const [reply,count] of [[{},0],[{lesson:3},0],[{lesson:4},1],[{lesson:3,materialsAppliedAt:123},2]]){
    ctx.reply={active:false,...reply};
    await ctx.pollLinkedLive();
    assert.equal(calls.length,count);
  }
  assert.deepEqual(calls,['student','student']);
});
