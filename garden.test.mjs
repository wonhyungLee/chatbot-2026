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
