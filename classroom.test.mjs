import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesQuiz, searchStudent, sortStudents, reviewRows, filterBar } from './classroom.js';

const rows=[
  {number:5,status:'supplement',followup:true},
  {number:4,status:'not-attempted'},
  {number:1,status:'supplement',alias:'솔방울'},
  {number:3,status:'first-correct',helpRequested:true},
  {number:6,status:'hint-success'},
  {number:2,status:'supplement'}
];
const numbers=items=>items.map(row=>row.number);

test('보충 확인을 마친 학생은 확인 완료 목록에만 남고 다음 확인 순서에서 빠진다',()=>{
  assert.deepEqual(reviewRows(rows),[1,2]);
  assert.deepEqual(numbers(rows.filter(r=>matchesQuiz(r,'reviewed'))),[5]);
  const after=rows.map(r=>r.number===1?{...r,followup:true}:r);
  assert.deepEqual(reviewRows(after),[2]);
  assert.equal(after.filter(r=>matchesQuiz(r,'all')).length,rows.length);
  const updated=after.map(r=>r.number===1?{...r,status:'hint-success'}:r);
  assert.deepEqual(numbers(updated.filter(r=>matchesQuiz(r,'reviewed'))),[5]);
});

test('검색은 01번과 1을 같은 번호로 읽고 별칭의 공백이나 대소문자는 무시한다',()=>{
  for(const input of ['1','01','001 번','０１','솔 방울']){
    assert.deepEqual(numbers(rows.filter(r=>searchStudent(r,input))),[1]);
  }
  assert.equal(searchStudent({number:11},'1'),false);
  assert.equal(searchStudent({number:10,alias:'Green A'},'greenA'),true);
  assert.equal(searchStudent({number:10},' '),true);
});

test('도움 요청과 미확인 보충을 우선하되 시연 학생 고정과 번호순 선택을 지원한다',()=>{
  assert.deepEqual(numbers(sortStudents(rows,'priority')),[3,1,2,4,6,5]);
  assert.deepEqual(numbers(sortStudents(rows,'priority',4)),[4,3,1,2,6,5]);
  assert.deepEqual(numbers(sortStudents(rows,'number')),[1,2,3,4,5,6]);
  assert.deepEqual(numbers(rows),[5,4,1,3,6,2]);
});

test('성취도 필터에 표시하는 수와 해당 목록의 수가 같으며 빈 학급도 표시한다',()=>{
  const html=filterBar(rows,'supplement');
  assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);
  assert.match(html,/aria-pressed="true" data-status-filter="supplement"[^>]*--slice:33%/);
  const entries=[...html.matchAll(/data-status-filter="([^"]+)"[^>]*><i aria-hidden="true"><\/i><span>(\d+)<\/span>/g)];
  assert.equal(entries.length,6);
  for(const [,key,count] of entries){
    assert.equal(Number(count),rows.filter(r=>matchesQuiz(r,key)).length);
  }
  assert.doesNotMatch(filterBar([],'all'),/NaN|Infinity|data-status-filter="reviewed"/);
  assert.match(filterBar([],'reviewed'),/aria-pressed="true" data-status-filter="reviewed"/);
});
