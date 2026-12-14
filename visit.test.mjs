import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {visitStep,classTotals} from './visit.js';
import {gardenAccount} from './garden.js';
import {DEFAULT_LESSONS} from './default-lessons.js';

test('관람객 QR만 체험을 열고 개인 링크와 교사 시연을 우선 분리한다',()=>{
  const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
  for(const [suffix,expected] of [['?tour=1',true],['?tour=1#token=personal',false],['?demo=split',false],['',false]]){
    const location=new URL('https://example.test/'+suffix);
    const result=runInNewContext(app.slice(app.indexOf('const entryHash ='),app.indexOf('let lessons ='))+'visiting',{window:{location},URLSearchParams,URL});
    assert.equal(result,expected);
  }
});

test('3분 체험은 실제 행동에 맞춰 이동하며 AI 질문은 생략 가능하다',()=>{
  const s={};
  assert.equal(visitStep(s),'start');s.started=true;
  assert.equal(visitStep(s),'enter');s.chat=true;
  assert.equal(visitStep(s),'ask');
  assert.equal(visitStep({...s,busy:true}),'busy');
  assert.equal(visitStep({...s,asked:true}),'quiz');
  assert.equal(visitStep({...s,playing:true}),'answer');
  assert.equal(visitStep({...s,modal:true}),'dialog');
  s.count=1;assert.equal(visitStep(s),'scored');
  s.incorrect=true;assert.equal(visitStep(s),'retry');
  assert.equal(visitStep({...s,practice:true}),'practice');
  assert.equal(visitStep({...s,review:true}),'review');
  assert.equal(visitStep({...s,playing:true}),'answer');
  assert.equal(visitStep({...s,finished:true}),'finish');
});
test('본 퀴즈 최근 응답만 집계하고 미응시와 연습은 제외한다',()=>{
  const row={count:0,correct:undefined};
  assert.equal(classTotals([row]).percent,null);
  const rows=[row,{count:2,correct:false},{count:1,correct:true}];
  assert.deepEqual(classTotals(rows),{count:2,correct:1,percent:50});
  rows[1]={count:3,correct:true};
  assert.deepEqual(classTotals(rows),{count:2,correct:2,percent:100});
});
test('체험용 잎새는 실제 학생과 일반 시연에 저장하지 않는다',()=>{
  const make=()=>gardenAccount({scope:'visitor',today:3,lesson:DEFAULT_LESSONS[2]},()=>{});
  const testPupil=make();testPupil.earn('quiz');
  assert.equal(testPupil.state.total,1);
  assert.equal(make().state.total,0);
});
