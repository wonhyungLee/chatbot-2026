import test from 'node:test';
import assert from 'node:assert/strict';
import {classReview,exampleReview,stepFor} from './walkthrough.js';
import {readFileSync} from 'node:fs';
test('예시 수업은 한국 날짜와 주말을 고려하고 응답에만 해설을 돌려준다',async()=>{
  const demo=exampleReview(Date.parse('2026-12-13T16:00:00Z'));
  const {history,subjects}=await demo.list();
  assert.equal(history[0].date,'2026-12-11');
  assert.equal(subjects.length,3);
  const rows=await demo.list(0,{date:'2026-12-11',subject:'수학'});
  assert.equal(rows.history.length,1);
  const item=await demo.read(rows.history[0].id);
  assert.equal('solution' in item||'explanation' in item,false);
  assert.ok((await demo.answer(item.id,1)).hint);
  assert.ok((await demo.answer(item.id,2)).explanation);
  assert.equal((await demo.list(0,{date:'2026-12-11',subject:'국어'})).history.length,0);
});
test('학생 복습은 개인 링크만 사용하고 실시간 퀴즈로 보내지 않는다',async()=>{
  const calls=[];
  const service=classReview('test-token',async (url,options)=>{
    assert.equal(url,'/api/student/review');
    assert.equal(options.method,'POST');assert.equal(options.cache,'no-store');
    calls.push(JSON.parse(options.body));return Response.json({});
  });
  await service.list(20,{date:'2026-12-10',subject:'과학',token:'other'});
  await service.read('row1');await service.answer('row1',0);
  assert.deepEqual(calls,[{offset:20,date:'2026-12-10',subject:'과학',token:'test-token'},
    {id:'row1',token:'test-token'},{id:'row1',choiceIndex:0,token:'test-token'}]);
  const closed=classReview('expired',async()=>Response.json({error:'만료'},{status:403}));
  await assert.rejects(closed.list(),/만료/);
});
test('둘러보기는 실제 행동으로 진행하고 일반 수업에서는 교과에 맞게 안내한다',()=>{
  assert.equal(stepFor(false,true).target,'#liveToggle');
  assert.equal(stepFor(true,true,'start').child,'#startCatchup');
  assert.match(stepFor(true,true,'catchup').tip,/오늘 수업으로/);
  assert.equal(stepFor(true,true,'chat').child,'#openCatchup');
  assert.match(stepFor(true,true,'returned').child,/quiz/);
  assert.match(stepFor(true,true,'correct').tip,/학생/);
  assert.equal(stepFor(true,true,'word'),null);
  const app=readFileSync(new URL('app.js',import.meta.url),'utf8');
  assert.match(app,/!isCustomLesson\(materials\[today-1\],today\)&&lessonMysteries/);
  assert.match(app,/followUp\(ref,material\)/);
  assert.match(app,/sequenceLabel\(selectedLesson,lessonNumber-1\)/);
  assert.match(app,/selectedLesson.plan\|\|lessonDiffers/);
});
