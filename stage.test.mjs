import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import './green-charts.js';
import {makeSession} from './stage.js';

// Rehearse with the real lesson and six aliases so a content change cannot silently stale the script.
const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
const defs=app.slice(app.indexOf('const DEFAULT_LESSONS'),app.indexOf('const STORAGE_KEY'));
const attempts=app.slice(app.indexOf('const DEMO_ALIASES='),app.indexOf('function restoreDemoAttempts'));
const {seed,lesson}=runInNewContext(defs+attempts+`
  ({seed:Object.entries(DEMO_ATTEMPTS).map(([n,attempts])=>({number:+n,alias:DEMO_ALIASES[n],attempts})),
    lesson:{id:2,...DEFAULT_LESSONS[1]}})`);
const message={sessionId:'rehearsal',clientId:'pupil',studentNumber:1};
const ready={...message,type:'student-ready',embedded:true};
const answer={...message,type:'demo-quiz-answer',lesson:2,choiceIndex:0};
const setup=()=>makeSession(seed,lesson,message.sessionId,globalThis.GreenCharts);

test('발표 대본의 보기는 실제 2차시 예제와 일치하고 연습은 성취도에 넣지 않는다',()=>{
  const {state,stats,receive}=setup();
  assert.equal(lesson.assessment.options[1],'생물이 도망가는 쪽');
  assert.equal(lesson.assessment.options[0],'먹히는 쪽에서 먹는 쪽');
  assert.equal(stats().percent,50);
  assert.deepEqual([...stats().choices],[2,1,1]);
  assert.equal(stats().answered,4);
  assert.equal(stats().needs.length,2);
  receive(ready);
  state.live=true;
  receive({...answer,choiceIndex:1});
  assert.equal(state.step,'wrong');
  for(const step of ['practice','practiced','quiz'])receive({...message,type:'demo-progress',step});
  assert.equal(state.step,'retry');
  assert.equal(stats().percent,50);
  receive(answer);
  assert.equal(state.step,'solved');
  assert.equal(stats().percent,75);
  assert.equal(stats().answered,4);
  assert.deepEqual([...stats().choices],[3,0,1]);
  assert.deepEqual(stats().needs.map(row=>row.student.alias),['도토리']);
  assert.equal(stats().improved,2);
  assert.equal(setup().stats().percent,50);
});

test('발표 모드는 시작 전, 종료 후, 다른 창과 차시의 답, 잘못된 보기와 진단을 무시한다',()=>{
  const {state,stats,receive}=setup();
  receive({...ready,embedded:false});
  assert.equal(state.client,null);
  receive(ready);
  receive(answer);
  assert.equal(stats().percent,50);
  state.live=true;
  for(const change of [{sessionId:'previous'},{studentNumber:5},{clientId:'elsewhere'},{lesson:3},
    {choiceIndex:-1},{choiceIndex:3},{choiceIndex:'0'},{type:'demo-diagnostic'},{practice:true},{diagnostic:true}])
    assert.equal(receive({...answer,...change}),undefined);
  assert.equal(state.attempted,false);
  state.live=false;
  receive(answer);
  assert.equal(stats().percent,50);
});

test('가상 학생의 도움 요청과 주의 확인은 연결된 창의 현재 메시지에만 적용한다',()=>{
  const {state,receive}=setup();
  receive(ready);
  state.live=true;
  receive({...message,type:'demo-help',reason:'confused'});
  assert.equal(state.help,'confused');
  state.nudge='current';
  const ack={...message,type:'student-ack',nudgeId:'current'};
  receive({...ack,nudgeId:'old'});
  receive({...ack,clientId:'elsewhere'});
  assert.equal(state.ack,false);
  receive(ack);
  assert.equal(state.ack,true);
  assert.equal(state.nudge,null);
  receive({...message,type:'student-closed'});
  assert.equal(state.client,null);
  assert.equal(state.help,null);
});
