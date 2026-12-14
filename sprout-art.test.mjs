import test from 'node:test';
import assert from 'node:assert/strict';
import { sproutArt, swatches } from './sprout-art.js';

const moods=['idle','happy','comfort','thinking','stern','shy','wave','curious'];
const choices={
  color:['leaf','mint','peach','sky','lilac','sunset'],
  head:['none','flower','bow','cap','crown','star'],
  face:['none','round','freckles','heart','star'],
  outfit:['none','scarf','explorer','tie','cape','medal']
};
// Ignore per-avatar SVG paint IDs only when comparing drawings.
function art(mood,look){
  const svg=sproutArt(mood,look);
  const prefix=svg.match(/id="(bud[a-z0-9]+)body"/)[1];
  return svg.replaceAll(prefix,'bud');
}

test('기존 꾸미기 기록은 같은 장식을 보여 준다',()=>{
  for(const mood of moods){
    assert.equal(art(mood,'flower'),art(mood,{head:'flower'}));
    for(const outfit of ['none','scarf','explorer']){
      assert.equal(art(mood,outfit),art(mood,{outfit}));
    }
  }
});

test('모든 표정에서 색과 장식을 각각 바꿀 수 있다',()=>{
  assert.deepEqual(Object.keys(swatches),choices.color);
  for(const mood of moods){
    for(const [key,ids] of Object.entries(choices)){
      const drawings=ids.map(id=>art(mood,{color:'sunset',head:'bow',face:'round',outfit:'medal',[key]:id}));
      assert.equal(new Set(drawings).size,ids.length,mood+' '+key);
    }
    for(const color of choices.color){
      const svg=sproutArt(mood,{color,head:'crown',face:'star',outfit:'cape'});
      assert.ok(svg.includes(swatches[color]));
      for(const [,name] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(svg.includes('id="'+name+'"'));
    }
  }
});

test('알 수 없는 값은 SVG에 삽입하지 않는다',()=>{
  for(const value of ['__proto__','constructor','"><script>bad()</script>',null,{},['sky']]){
    const look=Object.fromEntries(Object.keys(choices).map(key=>[key,value]));
    assert.equal(art(value,look),art('idle',{}));
  }
});
