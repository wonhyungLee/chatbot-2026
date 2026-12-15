import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('./app.js',import.meta.url),'utf8');
function extract(start,end) {
  const first=app.indexOf(start), last=app.indexOf(end,first);
  assert.ok(first>=0 && last>first);
  return app.slice(first,last);
}
function setup(){
  const callbacks={}, replies=[];
  let updates=0;
  const node = () => ({
    dataset:{}, classList:{add(){},contains(){return false;}},
    append(){}, addEventListener(name,callback){callbacks[name]=callback;}
  });
  const teacher={
    demoPresentationSessionId:'demo1',demoLiveActive:true,demoPresentationSelectedStudent:1,
    demoPresentationConnected:{1:{a:{at:Date.now(),embedded:true}}},
    demoLiveStudents:{1:{state:'viewing',nudge:{id:'notice',message:'함께해요',status:'pending',targetClientId:'a'}}},
    studentState:{today:3},
    sendDemoToStudent(number,type,data){replies.push({number,type,...data});},
    saveDemoPresentationState(){},refreshDemoStudentControls(){},renderClassroomList(){updates++;},
    persistPresentationState(){updates++;}
  };
  runInNewContext(extract('function receiveDemoPresentationMessage(','function ensureDemoPresentation('),teacher);
  const deliver = data => teacher.receiveDemoPresentationMessage({data:{sessionId:'demo1',studentNumber:1,...data}});
  const student={
    document:{createElement:node,querySelector:node},SPROUT_REACTION_SVG:()=>'',scrollChatToLatest(){},
    demoStudentChannel:{postMessage:deliver},demoStudentSessionId:'demo1',demoStudentNumber:1,
    demoStudentClientId:'a',finishNudgeReaction(){}
  };
  runInNewContext(extract('function showNudgeInChat(','function setQuizSproutReaction('),student);
  return {teacher,student,callbacks,deliver,replies,count:()=>updates};
}

test('지정된 시연 창에서 확인했어요를 누르면 한 번만 확인 완료로 전환된다',async()=>{
  const {teacher,student,callbacks,deliver,count}=setup();
  const note=teacher.demoLiveStudents[1].nudge;
  for(const extra of [{clientId:'b'},{clientId:'a',sessionId:'other'},{clientId:'a',studentNumber:2},{clientId:'a',nudgeId:'old'},{}]){
    deliver({type:'student-ack',nudgeId:'notice',...extra});
    assert.equal(note.status,'pending');
  }
  student.showNudgeInChat(note.message,{demo:true,nudgeId:note.id});
  await callbacks.click();
  assert.equal(note.status,'acknowledged');
  assert.ok(note.ackedAt>0);
  deliver({type:'student-ack',clientId:'a',nudgeId:note.id});
  assert.equal(count(),1);
});

test('같은 학생의 다른 창으로 안내가 새지 않고, 기존 창을 닫은 뒤에는 새 창이 이어받는다',()=>{
  const {teacher,deliver,replies,count}=setup();
  deliver({type:'student-ready',clientId:'b'});
  assert.equal(replies.at(-1).nudge,null);
  const before=count();
  deliver({type:'student-heartbeat',clientId:'a'});
  assert.equal(count(),before);
  deliver({type:'student-closed',clientId:'a'});
  deliver({type:'student-ready',clientId:'b'});
  assert.equal(replies.at(-1).nudge.id,'notice');
  assert.equal(replies.at(-1).targetClientId,'b');
  deliver({type:'student-ack',nudgeId:'notice',clientId:'b'});
  assert.equal(teacher.demoLiveStudents[1].nudge.status,'acknowledged');
});

test('이전 탭에 저장된 예시 순서를 바로잡고 나중에 푼 퀴즈와 원본은 보존한다',()=>{
  const ctx={};
  runInNewContext(extract('const DEMO_ATTEMPT_SEEDS=','const DEMO_ATTEMPTS=')+
    extract('function restoreDemoAttempts(','function demoRows('),ctx);
  const records=[[1,0],[1,1],[2,2],[2,0],[3,0],[3,1]].map(([lesson,choiceIndex],i)=>({
    lesson,choiceIndex,at:new Date(1000000-i*60000).toISOString()
  }));
  const extra={lesson:2,choiceIndex:1,at:new Date(2000000).toISOString()};
  const restored=ctx.restoreDemoAttempts(2,[...records,extra]);
  assert.ok(records[2].at>records[3].at);
  assert.ok(restored[2].at<restored[3].at);
  assert.equal(restored.at(-1),extra);
  assert.deepEqual(ctx.restoreDemoAttempts(2,restored),restored);
});

test('기존 시연 주소도 나란히 시연을 열고 개인 링크가 있으면 개인 화면을 우선한다',()=>{
  function route(suffix) {
    const location=new URL('https://example.test/'+suffix);
    const history={replaceState(state,title,url){location.href=url;}};
    const demo=runInNewContext(extract('const entryHash =','let lessons =')+'isolatedDemo',
      {window:{location},history,URL,URLSearchParams});
    return [demo,location.search,location.hash];
  }
  assert.deepEqual(route('?today=3&demo=stage'),[true,'?today=3&demo=split','']);
  assert.deepEqual(route('?demo=split'),[true,'?demo=split','']);
  assert.deepEqual(route('?demo=stage#token=example'),[false,'?demo=stage','#token=example']);
  assert.deepEqual(route(''),[false,'','']);
  assert.deepEqual(route('?tour=1'),[false,'?tour=1','']);
  assert.deepEqual(route('?today=3&demo=split'),[true,'?today=3&demo=split','']);
  const template=readFileSync(new URL('./index.html',import.meta.url),'utf8');
  assert.doesNotMatch(app+template,/발표 모드|발표 대본|3분 시연 순서|3분 체험|visit-link|visit\.(js|css)|stage-entry|stage\.js/);
});

test('교사 안내는 선택한 학생의 도움과 주의 확인에 반응하고 연습과 본 퀴즈를 구분한다',()=>{
  const tip=runInNewContext(extract('const demoActivityTips =','function refreshDemoTeachingTip(')+'demoTeachingTip');
  const rows=[true,true,true,false,null,null].map(c=>({latest:c===null?null:{correct:c}}));
  const hint=(state,selected=2)=>tip(true,true,state,2,selected,rows);
  assert.match(tip(false,true,{}),/실제 학급/);
  assert.match(hint({activity:'practice'}),/결과가 바뀌지/);
  assert.match(hint({activity:'correct'}),/4명 중 3명 정답\(75%\)/);
  assert.match(hint({activity:'correct'},3),/2차시를 고르세요/);
  assert.match(hint({activity:'chat',nudge:{status:'pending'}}),/학생 확인 완료/);
  assert.match(hint({activity:'chat',help:{status:'requested'}}),/도움 완료/);
  assert.match(hint({activity:'solar'}),/원문/);
  assert.doesNotMatch(hint({activity:'incorrect'}),/1번|2번|3번/);
});

test('나란히 시연의 교사 안내는 선택 학생의 연결된 화면에서 보낸 활동만 반영한다',()=>{
  const {teacher,deliver}=setup();
  let notices=0;
  teacher.demoActivityTips=new Map([['practice','연습']]);
  teacher.refreshDemoTeachingTip=()=>notices++;
  const progress={type:'demo-progress',step:'practice',clientId:'a'};
  deliver({...progress,clientId:'b'});
  deliver({...progress,step:'unexpected'});
  teacher.demoPresentationSelectedStudent=3;
  deliver(progress);
  teacher.demoPresentationSelectedStudent=1;
  assert.equal(notices,0);
  deliver(progress);
  assert.equal(notices,1);
  assert.equal(teacher.demoLiveStudents[1].activity,'practice');
  teacher.demoLiveActive=false;
  deliver(progress);
  assert.equal(notices,1);
});

test('시연 학생이 돌아오면 해당 학생의 도움 요청과 완료 상태만 새 창에 이어진다',async()=>{
  const {teacher,deliver,replies}=setup();
  const help=teacher.demoLiveStudents[1].help={status:'requested',reason:'teacher',clientId:'a'};
  const ready={type:'student-ready',clientId:'b',embedded:true};
  deliver(ready);
  assert.equal(replies.at(-1).helpStatus,null);
  assert.equal(help.clientId,'a');
  deliver({type:'student-closed',clientId:'a'});
  deliver(ready);
  assert.equal(replies.at(-1).helpStatus,'requested');
  assert.equal(help.clientId,'b');
  deliver({...ready,studentNumber:2,clientId:'other'});
  assert.equal(replies.at(-1).helpStatus,null);
  teacher.activeClassRef='demo';
  runInNewContext(extract('async function completeStudentHelp(','function openClassDialog('),teacher);
  await teacher.completeStudentHelp(1,{});
  assert.equal(replies.at(-1).type,'demo-help-complete');
  assert.equal(replies.at(-1).targetClientId,'b');
  deliver({type:'student-closed',clientId:'b'});
  deliver({...ready,clientId:'c'});
  assert.equal(replies.at(-1).helpStatus,'completed');
});

test('다시 풀기는 기존 문제만 교체하며 중복 클릭과 종료된 풀이를 무시한다',()=>{
  const state={quizLessonIndex:0,quizWaitingRetry:true,linkedAnswerInFlight:false};
  let drawn=0,removed=0;
  state.renderQuizQuestion=()=>drawn++;
  runInNewContext(extract('function retryQuiz(','function renderQuizQuestion('),state);
  const bubble={
    isConnected:true,
    closest(selector){
      assert.equal(selector,'.message-row');
      return {remove(){bubble.isConnected=false;removed++;}};
    }
  };
  const retry={disabled:false,remove(){this.removed=true;}};
  state.linkedAnswerInFlight=true;
  state.retryQuiz(bubble,retry);
  assert.equal(removed,0);
  state.linkedAnswerInFlight=false;
  state.retryQuiz(bubble,retry);
  state.retryQuiz(bubble,retry);
  assert.equal(retry.removed,true);
  assert.equal(drawn,1);
  assert.equal(removed,1);
  assert.equal(state.quizWaitingRetry,false);
  bubble.isConnected=true;
  state.quizLessonIndex=null;
  state.retryQuiz(bubble,retry);
  assert.equal(drawn,1);
});

test('시연 안전 요청은 현재 가상 학생과 현재 시연에서만 확인하고 일반 도움과 구분한다',async()=>{
  const {teacher,deliver,replies}=setup();
  const notice={dataset:{},children:[],replaceChildren(){this.children=[];},append(node){this.children.push(node);}};
  Object.assign(teacher,{
    demoChat:{startedAt:123},demoPresentationClientFor:()=> 'a',newDemoSessionId:()=> 'request',
    document:{getElementById:()=>notice,createElement:()=>({isConnected:true})}
  });
  const request={type:'demo-safety',clientId:'a',startedAt:123};
  deliver({...request,clientId:'b'});
  deliver({...request,startedAt:122});
  assert.equal(replies.length,0);
  deliver(request);
  assert.equal(replies[0].type,'demo-safety-result');
  assert.equal(replies[0].targetClientId,'a');
  assert.equal(replies[0].safety.status,'requested');
  deliver({type:'demo-help',clientId:'a',reason:'alone'});
  assert.equal(teacher.demoLiveStudents[1].safety.status,'requested');
  runInNewContext(extract('function demoLiveState(','function liveNudgePending(')+
    extract('function renderSafetyRequests(','function renderClassroomList('),teacher);
  teacher.renderSafetyRequests([{number:1}],true);
  assert.match(notice.children[0].textContent,/시연/);
  await notice.children[1].onclick();
  assert.equal(replies.at(-1).targetClientId,'a');
  assert.equal(replies.at(-1).safety.status,'seen');
});
