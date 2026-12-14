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
    document:{createElement:node,querySelector:node},SPROUT_REACTION_SVG:'',scrollChatToLatest(){},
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
