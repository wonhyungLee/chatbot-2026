import test from 'node:test';
import assert from 'node:assert/strict';
import { wardrobe, gardenDay, profileState, growProfile, dressProfile } from './garden-profile.js';

const day='2026-12-14';
const lesson='3-initial';

test('첫날부터 8가지 조합을 쓸 수 있고 잎새 30장으로 1,080가지가 모두 열린다',()=>{
  const looks=new Set();
  let free=0,last=0;
  for(const color of wardrobe.color)
    for(const head of wardrobe.head)
      for(const face of wardrobe.face)
        for(const outfit of wardrobe.outfit){
          const total=Math.max(color.at,head.at,face.at,outfit.at);
          const look={color:color.id,head:head.id,face:face.id,outfit:outfit.id};
          let profile=profileState({total});
          for(const [part,id] of Object.entries(look))profile=dressProfile(profile,part,id);
          assert.deepEqual(profile.look,look);
          assert.deepEqual(profileState(profile).look,look);
          if(total===0)free++;
          else {
            const early=profileState({total:total-1,look});
            assert.notDeepEqual(early.look,look);
            for(const [part,id] of Object.entries(look)){
              if(early.look[part]!==id)assert.equal(dressProfile(early,part,id),early);
            }
          }
          looks.add(JSON.stringify(look));
          last=Math.max(last,total);
        }
  assert.equal(free,8);
  assert.equal(looks.size,1080);
  assert.equal(last,30);
});

test('한국 자정에 활동만 초기화하고 누적 잎새와 꾸민 모습은 그대로 이어 간다',()=>{
  const before=gardenDay(Date.parse('2026-12-31T14:59:59.999Z'));
  const after=gardenDay(Date.parse('2026-12-31T15:00:00.000Z'));
  assert.equal(before,'2026-12-31');
  assert.equal(after,'2027-01-01');
  const started=growProfile(profileState(),'quiz',lesson,before);
  const dressed=dressProfile(dressProfile(started,'head','flower'),'outfit','scarf');
  const saved=profileState(JSON.parse(JSON.stringify(growProfile(dressed,'ask',lesson,before))));
  assert.equal(growProfile(saved,'quiz',lesson,before),saved);
  const again=growProfile(saved,'quiz',lesson,after);
  assert.equal(again.total,3);
  assert.equal(again.day,after);
  assert.deepEqual(again.done,{[lesson]:['quiz']});
  assert.deepEqual(again.look,{color:'leaf',head:'flower',face:'none',outfit:'scarf'});
});

test('수업별로 활동마다 한 번만 받고 같은 차시의 교안을 교체해도 기록이 섞이지 않는다',()=>{
  let state=profileState();
  for(const task of ['ask','quiz','explore','review','explain']){
    state=growProfile(state,task,lesson,day);
    assert.equal(growProfile(state,task,lesson,day),state);
  }
  assert.equal(state.total,5);
  state=growProfile(state,'ask','3-new_revision',day);
  state=growProfile(state,'ask','4-initial',day);
  assert.equal(state.total,7);
  assert.equal(growProfile(state,'ask',lesson,day),state);
});

test('알 수 없는 활동이나 차시, 잠긴 장식, 잘못된 저장값을 거른다',()=>{
  const clean=profileState();
  for(const total of [-1,0.5,'30',Infinity])assert.deepEqual(profileState({total}),clean);
  for(const key of ['6-initial','3','__proto__','3-?','3-'+'a'.repeat(99),null])
    assert.equal(growProfile(clean,'ask',key,day),clean);
  assert.equal(growProfile(clean,'spam',lesson,day),clean);
  for(const [part,id] of [['head','crown'],['color','bow'],['__proto__','none'],['face','none']])
    assert.equal(dressProfile(clean,part,id),clean);
  assert.deepEqual(profileState({
    total:1,day,token:'secret',question:'private',answer:2,
    done:{[lesson]:['quiz','bad','quiz'],'1-other':'ask','outside':['quiz']},
    look:{color:'mint',head:'crown',face:'bad',outfit:'scarf',name:'private'}
  }),{total:1,day,done:{[lesson]:['quiz']},look:{color:'mint',head:'none',face:'none',outfit:'scarf'}});
});
