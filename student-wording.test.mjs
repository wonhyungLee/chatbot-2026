import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {DEFAULT_LESSONS,quizLessonFor} from './default-lessons.js';
import {sequenceLabel} from './plan-material.js';

const source=readFileSync(new URL('./app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
function block(start,end){
  const a=source.indexOf(start), b=source.indexOf(end,a+start.length);
  assert.ok(a>=0 && b>a,start);
  return source.slice(a,b);
}

function setup(){
  const studentState={today:4,last:2,quizPassed:true,joined:true,reflection:'설명하기',helpNote:'어려운 점'};
  const nodes={},saved=[];
  function find(id){
    return nodes[id]??={
      value:'',addEventListener(type,fn){this[type]=fn;},
      close(){this.open=false;},showModal(){this.open=true;},
      replaceChildren(){this.cleared=true;}
    };
  }
  const ctx={
    lessons:structuredClone(DEFAULT_LESSONS),studentState,sequenceLabel,quizLessonFor,
    document:{querySelector:find},window:{confirm:()=>false},
    garden:{reset(){}},clearThinking(){},resetTopic(){},showToast(){},
    enterChat(){ctx.opened=true;},persistSession(){saved.push({...studentState});},
    chatInput:{value:'작성 중',dispatchEvent(){},focus(){}},Event,
    escapeHTML:x=>x,renderStudent(){ctx.renderSelects();},diagnosticFlow:{},summaryCursor:1
  };
  runInNewContext(block('function currentGaps()', 'function chooseQuizLesson(')+
    block('function renderSelects()', 'function foodDiagram(')+
    block('function lessonSelection()', "document.querySelector('#suggestedQuestions').addEventListener")+
    block("document.querySelector('#openLessonDialog').addEventListener","document.querySelector('#openTeacher').addEventListener"),ctx);
  return {ctx,find,studentState,saved};
}

test('수업 선택을 취소하면 대화, 메모와 기존 수업이 그대로 남는다',()=>{
  const {find,studentState,saved}=setup();
  const initial={...studentState};
  find('#openLessonDialog').click();
  assert.equal(find('#applyLessonChange').disabled,true);
  assert.match(find('#lessonDialogNote').textContent,/3차시 복습 퀴즈/);
  find('#todayLesson').value='1';
  find('#todayLesson').change();
  assert.equal(find('#lastLesson').value,'0');
  assert.match(find('#lessonDialogNote').textContent,/1차시 퀴즈/);
  assert.equal(find('#applyLessonChange').disabled,false);
  find('#lessonDialog').close();
  assert.deepEqual(studentState,initial);
  assert.equal(saved.length,0);
  assert.ok(!find('#chatMessages').cleared);
  find('#openLessonDialog').click();
  assert.equal(find('#todayLesson').value,'4');
  assert.equal(find('#lastLesson').value,'2');
});

test('적용하기를 누른 뒤에만 두 수업 선택을 저장하고 새 대화를 연다',()=>{
  const {ctx,find,studentState,saved}=setup();
  find('#openLessonDialog').click();
  find('#todayLesson').value='5';
  find('#todayLesson').change();
  find('#lastLesson').value='3';
  find('#lastLesson').change();
  assert.equal(saved.length,0);
  assert.equal(studentState.last,2);
  find('#applyLessonChange').click();
  assert.equal(studentState.today,5);
  assert.equal(studentState.last,3);
  assert.equal(saved.length,1);
  assert.equal(find('#lessonDialog').open,false);
  assert.equal(ctx.opened,true);
  assert.equal(ctx.diagnosticFlow,null);
  assert.equal(find('#chatMessages').cleared,true);
  assert.equal(saved[0].helpNote,'');
});

test('새 대화는 확인을 받아 대화를 비우고 선택한 차시는 유지한다',()=>{
  const {ctx,find,studentState,saved}=setup();
  find('#newStart').click();
  assert.equal(studentState.reflection,'설명하기');
  assert.equal(ctx.chatInput.value,'작성 중');
  assert.equal(saved.length,0);
  ctx.window.confirm=()=>true;
  find('#newStart').click();
  assert.equal(saved.length,1);
  assert.equal(ctx.chatInput.value,'');
  assert.equal(ctx.opened,true);
  assert.equal(saved[0].reflection,'');
  assert.equal(saved[0].today,4);
  assert.equal(saved[0].last,2);
});

test('학생에게 보이는 활동과 공유 범위를 구체적으로 표시한다',()=>{
  const labels=runInNewContext(block('const actionLabels =','function actionLabel(')+'actionLabels');
  assert.equal(labels.diagnostic,'복습 점검');
  assert.equal(labels.join,'오늘 할 일');
  assert.equal(labels.concept,'핵심 정리');
  assert.equal(labels['resume-practice'],'연습 문제');
  assert.match(html,/id="startChatButton"[^>]*>대화하기/);
  assert.match(html,/id="chatShareDialog"[\s\S]*?최근 6쌍/);
  assert.match(source,/연습 문제 · 퀴즈 점수는 그대로야/);
  assert.match(source,/수업 질문만/);
  assert.match(source,/AI 일시정지/);
});
