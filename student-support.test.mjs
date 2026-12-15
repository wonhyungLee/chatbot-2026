import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {supportSignal,supportMessage} from './coaching.js';

const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
const helpers=app.slice(app.indexOf('function supportSession('),app.indexOf('const safetyChoice='));
const onQuestion=app.slice(app.indexOf('async function onQuestion('),app.indexOf('if (questionInFlight) return;',app.indexOf('async function onQuestion(')))+'}';

function student(overrides={}){
  const requests=[],demo=[],messages=[],timers=[],avatar={};
  const context={
    supportSignal,supportMessage,
    isDemoStudentWindow:false,linkedSessionToken:'link',liveJoined:true,currentLinkedLiveId:'52',
    chatOpen:true,questionInFlight:false,markChatInteracted(){},leaveMystery(){},setSuggestions(){},scrollChatToLatest(){},
    garden:{face:mood=>mood},
    document:{querySelector:key=>key==='.chat-avatar'?avatar:null,
      createElement:()=>({isConnected:true,setAttribute(){}})},
    addMessage(text,role,{sproutMood}){
      const message={text,role,sproutMood};
      messages.push(message);
      return {classList:{add(){}},append(note,button){Object.assign(message,{note,button});}};
    },
    setTimeout(fn){timers.push(fn);},
    linkedLiveRequest(action,data){
      requests.push([action,{...data}]);
      return {active:true,safety:{id:'new',status:'requested'}};
    },
    requestStudentHelp(reason){requests.push(['help',reason]);return true;},
    demoStudentChannel:{postMessage:data=>demo.push(data)},
    demoStudentActive:true,demoStudentPolicy:{startedAt:9},
    demoStudentClientId:'tab',demoStudentSessionId:'demo',demoStudentNumber:1,
    ...overrides
  };
  runInNewContext(helpers+onQuestion,context);
  return {context,requests,demo,messages,timers,avatar};
}

test('도움을 청하면 따뜻하게 답하고 학생이 직접 누른 경우에만 일반 도움을 요청한다',async()=>{
  for(const text of ['도와 줘!','나 좀 도와줘','도와주세요','도움이 필요해','선생님 도와주세요','도와줘ㅠㅠ','도움'])assert.equal(supportSignal(text),'help');
  for(const text of ['나를 살려 줘','나를 때렸어','죽고 싶어','친구가 날 괴롭혀','나 지금 위험해','무서워요 도와주세요'])assert.equal(supportSignal(text),'safety');
  for(const text of ['수학 문제 푸는 걸 도와줘','도움닫기란 뭐야?','먹이사슬을 알려 줘'])assert.equal(supportSignal(text),null);
  const {context,requests,messages,avatar}=student();
  await context.onQuestion('도와줘');
  assert.deepEqual(requests,[]);
  assert.equal(avatar.innerHTML,'comfort');
  const [message]=messages;
  assert.equal(message.sproutMood,'comfort');
  assert.equal(message.role,'bot');
  assert.match(message.note.textContent,/눌러야.*번호/);
  await message.button.onclick();
  assert.deepEqual(requests,[['help','teacher']]);
});

test('원문을 남기지 않고 안전 요청과 교사 확인을 분리하며 이전 요청의 확인은 무시한다',async()=>{
  const {context,requests,messages,timers}=student();
  await context.onQuestion('살려줘 010-1234-5678');
  assert.equal(messages.length,1);
  const [{text,button,note}]=messages;
  assert.doesNotMatch(text,/살려줘|010|퀴즈/);
  assert.match(text,/기다리지 말고/);
  assert.deepEqual(requests,[]);
  const pending=button.onclick();
  context.updateSafetyReceipt({id:'old',status:'seen'});
  assert.doesNotMatch(note.textContent,/확인했어/);
  await pending;
  assert.deepEqual(requests,[['safety',{startedAt:52}]]);
  assert.match(note.textContent,/아직 확인 전/);
  context.updateSafetyReceipt({id:'old',status:'seen'});
  assert.match(note.textContent,/아직 확인 전/);
  context.updateSafetyReceipt({id:'new',status:'seen'});
  context.updateSafetyReceipt({id:'new',status:'requested'});
  timers[0]();
  assert.match(note.textContent,/요청을 확인했어/);
});

test('체험·미참여·수업 교체·응답 실패에서 실제 전달을 약속하지 않는다',async()=>{
  for(const options of [{linkedSessionToken:null},{liveJoined:false}]){
    const {context,messages,requests}=student(options);
    await context.onQuestion('살려줘');
    assert.equal(messages[0].button,undefined);
    assert.match(messages[0].note.textContent,/보내지 않/);
    assert.deepEqual(requests,[]);
  }
  const {context,messages,requests}=student({linkedLiveRequest(){throw Error('offline');}});
  await context.onQuestion('살려줘');
  const [{button,note}]=messages;
  await button.onclick();
  assert.match(note.textContent,/전달 여부를 확인할 수 없어/);
  assert.equal(button.disabled,false);
  context.currentLinkedLiveId='53';
  await button.onclick();
  assert.match(note.textContent,/바뀌어 보내지 않/);
  assert.deepEqual(requests,[]);
});

test('시연은 시연 창으로만 신호를 보내며 실제 교사에게 전달되지 않음을 명시한다',async()=>{
  const {context,requests,messages,demo,timers}=student({isDemoStudentWindow:true});
  await context.onQuestion('살려줘');
  const [{button,note}]=messages;
  assert.match(note.textContent,/실제 선생님께는 보내지 않아/);
  await button.onclick();
  assert.deepEqual(requests,[]);
  assert.equal(demo.length,1);
  assert.deepEqual({...demo[0]},{type:'demo-safety',studentNumber:1,clientId:'tab',sessionId:'demo',startedAt:9});
  timers[0]();
  assert.match(note.textContent,/시연 연결을 확인할 수 없어/);
  context.updateSafetyReceipt({status:'requested',id:'demo'},true);
  assert.match(note.textContent,/시연 교사 화면에 표시됐어.*실제 선생님께는 보내지 않았어/);
});

test('대화와 학생 상세 창에서도 같은 안전 요청을 확인할 수 있고 닫으면 명단에 돌려놓는다',()=>{
  const helpers=app.slice(app.indexOf('function keepSafetyRequestsVisible('),app.indexOf('function renderClassroomList('));
  const notice={replaceWith(slot){this.slot=slot;},remove(){this.removed=true;}};
  const slot={isConnected:true,replaceWith(node){this.returned=node;}};
  const dialog={
    contains:()=>false,
    firstElementChild:{after(node){dialog.notice=node;}},
    addEventListener(type,callback){this[type]=callback;}
  };
  const context={document:{getElementById:()=>notice,createComment:()=>slot}};
  runInNewContext(helpers,context);
  context.keepSafetyRequestsVisible(dialog);
  assert.equal(notice.slot,slot);
  assert.equal(dialog.notice,notice);
  dialog.close();
  assert.equal(slot.returned,notice);
  context.keepSafetyRequestsVisible(dialog);
  slot.isConnected=false;
  dialog.close();
  assert.equal(notice.removed,true);
});

test('학생이 도움 메뉴에서 안전 확인을 선택하면 진행 중인 답변으로 안내가 밀리지 않는다',()=>{
  let interrupted=false;
  const {context,messages}=student({questionInFlight:true,resetTopic(){interrupted=true;}});
  context.showStudentSupport('safety');
  assert.equal(interrupted,true);
  assert.equal(messages[0].button.textContent,'선생님께 지금 도움 요청');
});
