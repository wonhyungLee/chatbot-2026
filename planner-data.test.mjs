import test from 'node:test';
import assert from 'node:assert/strict';
import {schoolDay,offsetDay,weekOf,byDay,bySubject,nextPeriod,classPlanner} from './planner-data.js';
import {readyToStart,planMaterial,sequenceLabel} from './plan-material.js';
import {indexJournal,filterJournal} from './lesson-journal.js';

test('서울 자정·윤년·연말을 가로질러 시간표를 한 주 단위로 본다',()=>{
  assert.equal(schoolDay(Date.parse('2026-12-31T15:00:00Z')),'2027-01-01');
  assert.equal(offsetDay('2028-02-28',1),'2028-02-29');
  assert.deepEqual(weekOf('2027-01-03'),['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']);
});
test('날짜와 교과는 같은 계획을 각각 교시와 차시 순으로 조회한다',()=>{
  const date='2026-12-17',subject='수학';
  const rows=[{date,period:3,subject,sequence:8},{date,period:1,subject:'국어',sequence:5},{date:'',period:null,subject,sequence:7}];
  assert.equal(nextPeriod(rows,date),2);
  assert.deepEqual(byDay(rows,date),[rows[1],rows[0]]);
  assert.deepEqual(bySubject(rows,subject),[rows[2],rows[0]]);
  assert.equal(nextPeriod(Array.from({length:12},(_,i)=>({date,period:i+1})),date),null);
});
test('계획된 교시와 교과 차시를 실제 진행 날짜에 기록하고 검색한다',()=>{
  const row={id:'lesson',date:'2026-12-17',period:3,subject:'수학',sequence:28,title:'분수',goal:'목표',keySentence:'핵심',activity:'활동'};
  assert.equal(readyToStart(row),false);
  row.assessment={question:'퀴즈',options:['가','나'],answer:0};
  assert.equal(readyToStart(row),true);
  const material=planMaterial(row);
  assert.equal(sequenceLabel(material,4),'28차시');
  assert.equal(material.firstActivity,row.activity);
  assert.ok(material.standalone);
  const rows=indexJournal([{...material,startedAt:Date.parse('2026-12-16T06:00:00Z')}]);
  assert.equal(filterJournal(rows,'수학 28차시 3교시','2026-12-16').length,1);
  assert.equal(filterJournal(rows,'수학','','')[0].plan.date,row.date);
});
test('제안, 선택한 항목의 저장, 수업 시작은 서로 분리된 요청이다',async()=>{
  const calls=[];
  const client=classPlanner((path,options)=>calls.push([path,JSON.parse(options.body)]));
  const row={id:'one',revision:2,title:'분수'};
  await client.suggest({mode:'day'});
  assert.deepEqual(calls,[['/plans/suggest',{mode:'day'}]]);
  await client.save([row]);await client.start(row,null);
  assert.deepEqual(calls.slice(1),[['/plans',{plans:[row]}],['/live/start',{planId:'one',planRevision:2,materialsAppliedAt:null}]]);
});
