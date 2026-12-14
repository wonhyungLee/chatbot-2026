import test from 'node:test';
import assert from 'node:assert/strict';
import {studentChat,chatOverview,setChatMode,setChatSharing,addChatTurn,clearChat} from './chat-policy.js';

const liveClass=()=>({startedAt:1700000000000,participants:{1:{joined:true,shared:true}}});
const turn=(live,n,extra={})=>({
  question:'달의 모양은 왜 달라져?',answer:'햇빛을 받아 밝아 보이는 부분이 달라져.',
  mode:'자유 대화',at:live.startedAt+10,epoch:studentChat(live,n).epoch,...extra
});
const overview=live=>chatOverview(live,[1,2]).students;

test('화면 공유와 별개로 대화는 비공개에서 시작하고 읽기만 하면 상태가 생기지 않는다',()=>{
  const live=liveClass();
  assert.deepEqual(studentChat(live,1),{mode:'open',sharing:false,epoch:0});
  assert.equal(addChatTurn(live,1,turn(live,1)),false);
  assert.deepEqual(overview(live)[0],{number:1,mode:'open',override:'inherit',sharing:false,turns:[]});
  assert.equal(live.chat,undefined);
  assert.equal(setChatSharing(live,1,true),true);
  assert.equal(overview(live)[1].sharing,false);
  assert.equal(studentChat(liveClass(),1).sharing,false);
});

test('개인 모드, 전체 일시정지, 전체 적용과 예외 해제를 구분한다',()=>{
  const live=liveClass();
  assert.equal(setChatMode(live,0,'lesson'),true);
  assert.equal(setChatMode(live,1,'open'),true);
  assert.deepEqual(overview(live).map(s=>[s.mode,s.override]),[['open','open'],['lesson','inherit']]);
  assert.ok(setChatMode(live,1,'inherit'));
  assert.equal(studentChat(live,1).mode,'lesson');
  setChatMode(live,2,'pause');
  setChatMode(live,0,'lesson');
  assert.equal(studentChat(live,2).mode,'lesson');
  setChatMode(live,1,'open');
  setChatMode(live,0,'pause');
  assert.equal(setChatMode(live,1,'open'),false);
  assert.equal(setChatMode(live,2,'lesson'),false);
  assert.equal(studentChat(live,3).mode,'pause');
  assert.deepEqual(overview(live).map(s=>s.mode),['pause','pause']);
  setChatMode(live,0,'open');
  assert.deepEqual(overview(live).map(s=>[s.mode,s.override]),[['open','inherit'],['open','inherit']]);
});

test('공유 전·철회 후 응답이 뒤늦게 도착하거나 다시 공유해도 이전 대화가 남지 않는다',()=>{
  const live=liveClass();
  const before=turn(live,1);
  setChatSharing(live,1,true);
  assert.equal(addChatTurn(live,1,before),false);
  const allowed=turn(live,1);
  assert.ok(addChatTurn(live,1,allowed));
  assert.ok(setChatSharing(live,1,true));
  assert.equal(overview(live)[0].turns.length,1);
  setChatSharing(live,1,false);
  assert.equal(addChatTurn(live,1,allowed),false);
  assert.ok(!JSON.stringify(live).includes(allowed.question));
  setChatSharing(live,1,true);
  assert.equal(addChatTurn(live,1,allowed),false);
  assert.deepEqual(overview(live)[0].turns,[]);
  assert.deepEqual(live.participants,{1:{joined:true,shared:true}});
});

test('설정이 바뀌면 생성 중이던 응답을 무효화하고 다른 학생 설정은 유지한다',()=>{
  const live=liveClass();
  setChatSharing(live,1,true);setChatSharing(live,2,true);
  const pending=turn(live,1),other=turn(live,2);
  setChatMode(live,1,'lesson');
  assert.equal(addChatTurn(live,1,pending),false);
  assert.equal(addChatTurn(live,1,turn(live,1)),false);
  assert.ok(addChatTurn(live,1,turn(live,1,{mode:'Solar 답변'})));
  assert.ok(addChatTurn(live,2,other));
  setChatMode(live,1,'open');
  assert.equal(addChatTurn(live,1,pending),false);
  const before=turn(live,2);
  setChatMode(live,0,'pause');
  assert.equal(addChatTurn(live,2,turn(live,2)),false);
  setChatMode(live,0,'open');
  assert.equal(addChatTurn(live,2,before),false);
  assert.deepEqual(overview(live).map(s=>s.turns.length),[1,1]);
});

test('연결을 끊으면 대화가 사라지고 교사가 지정한 제한은 유지된다',()=>{
  const live=liveClass();
  setChatSharing(live,1,true);
  setChatMode(live,1,'lesson');
  const old=turn(live,1,{mode:'자료 검색'});
  assert.ok(addChatTurn(live,1,old));
  clearChat(live,1);
  assert.deepEqual(overview(live)[0],{number:1,mode:'lesson',override:'lesson',sharing:false,turns:[]});
  assert.ok(!JSON.stringify(live).includes(old.answer));
  setChatSharing(live,1,true);
  assert.equal(addChatTurn(live,1,old),false);
});

test('교사 화면은 해당 학생의 최신 여섯 쌍만 복사하고 학생 화면에는 원문이 나타나지 않는다',()=>{
  const live=liveClass();
  setChatSharing(live,1,true);
  for(let i=0;i<9;i++)assert.ok(addChatTurn(live,1,turn(live,1,{
    question:'질문'+i,answer:'답변'+i,token:'private-token',extra:'teacher-secret',at:live.startedAt+i
  })));
  assert.doesNotMatch(JSON.stringify(live),/private-token|teacher-secret|질문2/);
  const restored=JSON.parse(JSON.stringify(live));
  const view=chatOverview(restored,[1]);
  assert.equal(view.startedAt,live.startedAt);
  assert.equal(view.students.length,1);
  assert.deepEqual(view.students[0].turns.map(t=>t.question),[3,4,5,6,7,8].map(n=>'질문'+n));
  assert.doesNotMatch(JSON.stringify(studentChat(restored,1)),/질문|답변|turns/);
  assert.doesNotMatch(JSON.stringify(chatOverview(restored,[2])),/질문|답변/);
  view.students[0].turns[0].question='변경';
  assert.equal(overview(restored)[0].turns[0].question,'질문3');
});

test('잘못된 대상·명령·문장을 차단하며 긴 답변의 길이를 제한한다',()=>{
  const live=liveClass();
  for(const number of [-1,1.5,'1','__proto__',Infinity,null]){
    assert.equal(setChatMode(live,number,'open'),false);
    assert.equal(setChatSharing(live,number,true),false);
    assert.equal(clearChat(live,number),false);
  }
  assert.equal(setChatMode(live,0,'inherit'),false);
  assert.equal(setChatMode(live,1,'remove'),false);
  assert.equal(setChatSharing(live,0,true),false);
  assert.equal(setChatSharing(live,2,'true'),false);
  assert.equal(live.chat,undefined);
  setChatSharing(live,1,true);
  for(const extra of [{mode:'pause'},{question:''},{answer:'\0'},{answer:1},{at:NaN},{epoch:'1'}])
    assert.equal(addChatTurn(live,1,turn(live,1,extra)),false);
  assert.ok(addChatTurn(live,1,turn(live,1,{question:'긴'.repeat(300),answer:'🌱'.repeat(800)})));
  const [saved]=overview(live)[0].turns;
  assert.equal(saved.question.length,280);
  assert.equal(Array.from(saved.answer).length,700);
});
