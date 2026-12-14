import test from 'node:test';
import assert from 'node:assert/strict';
import { gardenState, growGarden } from './garden.js';
import { sproutArt } from './sprout-art.js';

test('퀴즈는 시도만으로 한 번 성장하고 다시 풀어도 중복 보상이 없다',()=>{
  const fresh=gardenState();
  const after=growGarden(fresh,'quiz');
  assert.equal(after.outfit,'flower');
  assert.deepEqual(after.done,['quiz']);
  assert.equal(growGarden(after,'quiz'),after);
  assert.equal(growGarden(after,'wrong'),after);
  const full=growGarden(growGarden(after,'ask'),'explore');
  assert.deepEqual(full.done,['ask','quiz','explore']);
  assert.equal(full.outfit,'flower');
  assert.equal(gardenState({...full,outfit:'explorer'}).outfit,'explorer');
});

test('숲에는 활동 종류와 선택한 장식만 남고 조작한 값은 버린다',()=>{
  assert.deepEqual(gardenState({student:'private',question:'private',grade:100,done:['ask','ask','spam'],outfit:'explorer'}),
    {done:['ask'],outfit:'none'});
  assert.deepEqual(gardenState({done:'quiz',outfit:'flower'}),gardenState());
});

test('표정과 장식 32가지가 겹쳐도 각각 독립된 그림으로 표시된다',()=>{
  const ids=new Set();
  for(const mood of ['idle','happy','wave','comfort','thinking','stern','shy','curious']){
    for(const outfit of ['none','scarf','flower','explorer']){
      const svg=sproutArt(mood,outfit);
      assert.ok(svg.includes('bud-'+mood));
      assert.ok(svg.includes('aria-hidden="true"'));
      for(const [,id] of svg.matchAll(/ id="([^"]+)"/g)){assert.ok(!ids.has(id));ids.add(id);}
      for(const [,ref] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(svg.includes('id="'+ref+'"'));
    }
  }
  assert.ok(ids.size>=32);
});

import { gardenAccount, localGardenKey } from './garden.js';
import { profileState, growProfile, dressProfile } from './garden-profile.js';

const sample={title:'분수의 덧셈',subject:'수학',assessment:{question:'1/5 + 2/5'}};
function memoryStorage(t,name){
  const existing=Object.getOwnPropertyDescriptor(globalThis,name);
  const values=new Map();
  const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
  Object.defineProperty(globalThis,name,{configurable:true,value:storage});
  t.after(()=>{if(existing)Object.defineProperty(globalThis,name,existing);else delete globalThis[name];});
  return values;
}

test('익명·시연 학생별로 기록을 나누고 수업을 바꿔도 꾸민 모습은 남는다',t=>{
  const guest=memoryStorage(t,'localStorage');
  const demo=memoryStorage(t,'sessionStorage');
  const open=(scope,today=3,lesson=sample)=>gardenAccount({scope,today,lesson},()=>{});
  const first=open('guest');
  first.wear('head','crown');
  assert.equal(first.state.look.head,'none');
  first.earn('quiz');
  first.wear('head','flower');
  first.wear('color','mint');
  const again=open('guest');
  again.earn('quiz');
  assert.equal(again.state.total,1);
  assert.equal(again.state.look.head,'flower');
  const next=open('guest',3,{...sample,title:'소수의 뺄셈'});
  next.earn('quiz');
  assert.equal(next.state.total,2);
  assert.equal(open('guest',5).state.look.color,'mint');
  const one=open('demo-1');
  assert.equal(one.state.total,0);
  one.earn('explore');
  assert.equal(open('demo-1').state.total,1);
  assert.equal(open('demo-2').state.total,0);
  assert.equal(guest.size,1);
  assert.equal(demo.size,1);
  assert.doesNotMatch([...guest.values(),...demo.values()].join(''),/분수|소수|1\/5/);
});

test('이전 탭에 남은 잎새와 선택 소품을 한 번만 옮긴다',t=>{
  memoryStorage(t,'localStorage');
  const old=memoryStorage(t,'sessionStorage');
  old.set('choroki-garden-v1-guest-3',JSON.stringify({done:['quiz'],outfit:'flower'}));
  old.set('choroki-garden-v1-guest-4',JSON.stringify({done:['explore'],outfit:'explorer'}));
  const open=()=>gardenAccount({scope:'guest',today:3,lesson:sample},()=>{});
  const first=open();
  assert.equal(first.state.total,2);
  first.earn('quiz');
  assert.equal(open().state.total,2);
  assert.equal(open().state.look.head,'flower');
  assert.deepEqual(first.state.done[localGardenKey(3,sample)],['quiz']);
});

test('개인 링크에서 빠르게 선택해도 마지막 조합이 남고 저장 실패한 변경만 취소한다',async t=>{
  const requests=[],errors=[];
  const guest=memoryStorage(t,'localStorage');
  const demo=memoryStorage(t,'sessionStorage');
  let saved=profileState();
  const info={quizVersion:'initial',garden:saved};
  t.mock.method(globalThis,'fetch',(path,{body})=>new Promise(resolve=>{
    const event=JSON.parse(body);
    requests.push({path,event,finish(success=true){
      if(success)saved=event.action==='earn'?growProfile(saved,event.task,'3-initial'):
        dressProfile(saved,event.category,event.id);
      resolve({ok:success,json:async()=>({garden:saved})});
    }});
  }));
  const account=gardenAccount({scope:'linked',token:'private',info,today:3,lesson:sample},(_,__,error)=>{
    if(error)errors.push(error);
  });
  account.earn('quiz');
  account.earn('quiz');
  account.wear('head','flower');
  account.wear('color','mint');
  account.wear('head','bow');
  assert.equal(requests.length,1);
  assert.equal(requests[0].path,'/api/student/garden');
  assert.deepEqual(requests[0].event,{action:'earn',token:'private',task:'quiz',quizVersion:'initial',today:3});
  for(let i=0;i<4;i++){
    requests[i].finish(i!==2);
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(account.state.look.head,'bow');
  }
  assert.equal(requests.length,4);
  assert.equal(errors.length,1);
  assert.equal(account.state.look.color,'leaf');
  assert.equal(account.state.total,1);
  assert.deepEqual(info.garden,account.state);
  assert.equal(guest.size+demo.size,0);
});
