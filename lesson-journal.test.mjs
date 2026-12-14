import test from 'node:test';
import assert from 'node:assert/strict';
import {indexJournal, filterJournal, journalMonth} from './lesson-journal.js';

const entry=(id, iso, title, subject='수학')=>({id, startedAt:Date.parse(iso), lesson:3, title, subject});
const raw=[
  entry('a','2026-12-31T14:59:59Z','분수의 나눗셈'),
  entry('b','2026-12-31T15:00:00Z','주장과 근거','국어'),
  entry('c','2027-01-01T02:00:00Z','분수의 나눗셈'),
  entry('d','2027-01-01T02:00:00Z','분수의 나눗셈'),
];
const rows=indexJournal(raw);

test('같은 차시를 다시 진행해도 전부 한국 시간으로 모아 보여 준다',()=>{
  assert.deepEqual(rows.map(r=>r.id),['c','d','b','a']);
  assert.equal(rows[2].day,'2027-01-01');
  assert.equal(rows[2].time,'00:00');
  assert.equal(rows[3].day,'2026-12-31');
  assert.equal(rows[3].time,'23:59');
  assert.equal(raw[0].day,undefined);
  assert.equal(journalMonth('2027-01',rows).counts[0],3);
  assert.equal(journalMonth('2026-12',rows).counts[30],1);
});

test('교과와 제목을 여러 달에 걸쳐 검색하고 날짜를 좁혀 본다',()=>{
  assert.equal(filterJournal(rows,'수학 분수의나눗셈').length,3);
  assert.equal(filterJournal(rows,'수학','2027-01-01').length,2);
  assert.equal(filterJournal(rows,'국어','2026-12').length,0);
  assert.equal(filterJournal(rows,'','2027-01').length,3);
  assert.equal(filterJournal(rows,'국어 근거')[0].id,'b');
});

test('달력은 연말과 윤년에도 시작 요일과 말일을 맞춘다',()=>{
  assert.equal(journalMonth('2027-01',rows,-1).key,'2026-12');
  assert.equal(journalMonth('2026-12',rows,1).weekday,5);
  assert.equal(journalMonth('2028-03',rows,-1).counts.length,29);
  assert.equal(journalMonth('2027-02',[]).counts.length,28);
});
