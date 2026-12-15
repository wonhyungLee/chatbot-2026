import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {studentVoice} from './student-voice.js';
import {sequenceLabel} from './plan-material.js';
import {DEFAULT_LESSONS,isCustomLesson,quizLessonFor} from './default-lessons.js';
import {hasFoodWeb} from './mystery.js';
import {exampleReview} from './walkthrough.js';

const source=readFileSync(new URL('./app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
function block(start,end){
  const from=source.indexOf(start),to=source.indexOf(end,from);
  assert.ok(from>=0&&to>from,start);
  return source.slice(from,to);
}

// The dialog itself is covered by catchup.test.mjs. Exercise its callers here.
function setup(){
  const events=[],nodes={};
  function find(selector){
    return nodes[selector]??={
      children:[],dataset:{},value:'',
      addEventListener(type,fn){this[type]=fn;},
      replaceChildren(...items){this.children=items;},
      focus(){ctx.focus=selector;},querySelector:find
    };
  }
  for(const id of ['startCatchup','openCatchup','reviewInvite','startNotebook','openNotebook']){
    find('#'+id).hidden=new RegExp('id="'+id+'"[^>]* hidden').test(html);
  }
  find('#reviewReturn').content={firstElementChild:{cloneNode:()=>find('panel')}};
  find('.return-activity').dataset.intent=html.match(/class="return-activity" data-intent="([^"]+)"/)[1];
  const ctx={
    document:{getElementById:id=>find('#'+id),querySelector(selector){
      if(selector.startsWith('#chatMessages '))return ctx.quiz;
      return find(selector);
    }},
    studentState:{today:3},lessons:structuredClone(DEFAULT_LESSONS),isCustomLesson,hasFoodWeb,
    linkedSessionInfo:null,quizLessonFor,sequenceLabel,studentVoice,
    isDemoStudentWindow:false,linkedSessionToken:null,reviewProgress:new Map(),
    chatState:{mode:'open'},chatOpen:false,chatInput:find('#studentQuestion'),questionInFlight:false,
    enterChat(){ctx.chatOpen=true;events.push('chat');},reportDemoActivity:step=>events.push(step),
    exampleReview,classReview:token=>({token}),
    openCatchup(options){ctx.review=options;return find('dialog');}
  };
  runInNewContext(block('function chooseQuizLesson()', 'function persistSession(')+
    block('function webActivityAvailable()', 'function reviewSuggestion()')+
    block('function shortText(', 'function removePositivePrefix(')+
    block('function setReviewAvailable(', 'if(guidedVisit)'),ctx);
  return {ctx,find,events};
}

test('개인 링크 확인 전에는 두 복습 입구를 막고 확인 후에는 학급 수업만 연다',()=>{
  const {ctx,find}=setup();
  for(const id of ['#startCatchup','#openCatchup']){
    assert.equal(find(id).hidden,true);
    find(id).click();
    assert.equal(ctx.review,undefined);
  }
  assert.ok(find('#startNotebook').hidden&&find('#openNotebook').hidden);
  ctx.linkedSessionToken='student';
  ctx.setReviewAvailable(true);
  assert.ok(!find('#startNotebook').hidden&&!find('#openNotebook').hidden);
  find('#openCatchup').click();
  assert.equal(ctx.review.token,'student');
  assert.equal(ctx.review.progress,ctx.reviewProgress);
  ctx.setReviewAvailable(false);
  assert.ok(find('#startCatchup').hidden&&find('#openCatchup').hidden&&find('#reviewInvite').hidden);
});

test('닫기는 원래 화면으로 돌아가고 단순 복귀는 완료 표시 없이 대화를 연다',()=>{
  const {ctx,find,events}=setup();
  ctx.setReviewAvailable(true);
  find('#startCatchup').click();
  assert.equal(ctx.review.demo,true);
  find('dialog').close();
  assert.deepEqual(events,['catchup','start']);
  find('#startCatchup').click();
  ctx.review.onReturn();
  find('dialog').close();
  assert.deepEqual(events.slice(-3),['catchup','chat','returned']);
  assert.equal(find('#suggestedQuestions').children.length,0);
  find('#openCatchup').click();
  find('dialog').close();
  assert.equal(events.at(-1),'chat');
});

test('복습 후 오늘의 교안에서 첫 활동을 가져오고 과학 예시에서만 먹이그물을 연다',()=>{
  for(const intent of ['activity','clue-hunt']){
    const {ctx,find}=setup();
    if(intent==='clue-hunt')ctx.lessons[2]={plan:{sequence:7},standalone:true,subject:'수학',title:'분수',firstActivity:'종이를 반으로 접어요.'};
    ctx.setReviewAvailable(true);
    find('#startCatchup').click();
    ctx.review.onReturn({title:'주장과 근거'});
    assert.equal(find('#suggestedQuestions').children[0],find('panel'));
    assert.match(find('.return-done').textContent,/주장과 근거/);
    assert.equal(find('h2').textContent,ctx.lessons[2].title);
    assert.equal(find('.return-task').textContent,studentVoice(ctx.lessons[2].firstActivity));
    assert.doesNotMatch(find('.return-task').textContent,/요[.?!]/);
    assert.equal(find('.return-activity').dataset.intent,intent);
    assert.equal(find('[data-intent="quiz"]').textContent,intent==='activity'?'2차시 복습 퀴즈':'7차시 퀴즈');
  }
});

test('복습 중 바뀐 학생, 교체된 같은 차시, 종료된 시연에는 이전 결과를 보내지 않는다',()=>{
  for(const change of ['student','lesson','end']){
    const {ctx,find,events}=setup();
    ctx.setReviewAvailable(true);
    ctx.isDemoStudentWindow=change==='end';
    ctx.demoStudentActive=true;
    find('#startCatchup').click();
    if(change==='student')ctx.linkedSessionToken='other';
    if(change==='lesson')ctx.lessons[2]={...ctx.lessons[2]};
    if(change==='end')ctx.demoStudentActive=false;
    ctx.review.onReturn({title:'이전 수업'});
    find('dialog').close();
    assert.deepEqual(events,['catchup']);
    assert.equal(ctx.chatOpen,false);
  }
});

test('작성 중인 질문과 풀던 퀴즈를 복습 완료 카드로 덮어쓰지 않는다',()=>{
  for(const state of ['draft','quiz','pause','pending']){
    const {ctx,find}=setup();
    ctx.setReviewAvailable(true);
    ctx.chatOpen=true;
    if(state==='draft')ctx.chatInput.value='내 질문';
    if(state==='quiz'){
      ctx.quiz=find('option');
      find('#chatMessages').children.push(ctx.quiz);
    }
    if(state==='pause')ctx.chatState.mode='pause';
    if(state==='pending')ctx.questionInFlight=true;
    const nav=find('#suggestedQuestions');
    nav.replaceChildren(find('original'));
    find('#openCatchup').click();
    ctx.review.onReturn({title:'수업'});
    assert.equal(nav.children[0],find('original'));
    if(state==='draft')assert.equal(ctx.chatInput.value,'내 질문');
    if(state==='quiz')assert.equal(ctx.focus,'option');
  }
});
