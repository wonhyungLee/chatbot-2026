import test from 'node:test';
import assert from 'node:assert/strict';
import './green-charts.js';

const { summarize, attemptInfo, choiceStats } = globalThis.GreenCharts;
const lessons = Array.from({ length: 5 }, (_, index) => ({ id: index + 1, title: `차시 ${index + 1}` }));

test('차트 집계는 5차시 본 퀴즈만 첫 답·최근 답으로 구분한다', () => {
  const students = [
    { id: 1, help: 'help', attempts: [{ lesson: 2, correct: false, at: '2026-01-01T00:00:00Z' }, { lesson: 2, correct: true, at: '2026-01-01T00:01:00Z' }, { lesson: 2, correct: true, practice: true }, { lesson: 3, correct: false, diagnostic: true }] },
    { id: 2, help: 'unsure', attempts: [{ lesson: 2, correct: true }] },
    { id: 3, help: '', attempts: [{ lesson: 2, correct: false }] },
    { id: 4, help: '', attempts: [] },
  ];
  const summary = summarize({ lessons, students, selected: 2 });
  assert.equal(summary.results.length, 5);
  assert.deepEqual(summary.focus.counts, [1, 1, 1, 1]);
  assert.equal(summary.focus.improved, 1);
  assert.equal(summary.focus.answered, 3);
  assert.equal(summary.results[0].answered, 0);
  assert.equal(summary.results[2].answered, 0);
  assert.equal(summary.help.length, 2);
  assert.equal(summary.concern.lesson.id, 2);
  assert.equal(attemptInfo(students[0], lessons[1]).n, 2);
});

test('도움 완료는 요청 수에 남지 않으며 한 번 풀이만으로 재도전 변화라 하지 않는다', () => {
  const summary = summarize({
    lessons,
    selected: 2,
    students: [
      { id: 1, help: 'ok', attempts: [{ lesson: 2, correct: false }] },
      { id: 2, help: '', attempts: [{ lesson: 2, correct: true }] },
    ],
  });
  assert.equal(summary.help.length, 0);
  assert.equal(summary.focus.improved, 0);
  assert.equal(summary.focus.counts[1], 0);
});

test('시연 2차시 집계는 응답 4명 중 정답 2명이고 재도전 최신 보기를 쓴다', () => {
  const assessment = { question: '화살표 방향은?', options: ['먹히는 쪽에서 먹는 쪽', '먹는 쪽에서 먹히는 쪽', '서식지 쪽'], answer: 0 };
  const students = [
    { id: 1, attempts: [{ lesson: 2, choiceIndex: 1, correct: false, at: '2026-01-01T00:00:00Z' }] },
    { id: 2, attempts: [{ lesson: 2, choiceIndex: 0, correct: true, at: '2026-01-01T00:02:00Z' }, { lesson: 2, choiceIndex: 2, correct: false, at: '2026-01-01T00:01:00Z' }] },
    { id: 3, attempts: [{ lesson: 2, choiceIndex: 0, correct: true, at: '2026-01-01T00:03:00Z' }] },
    { id: 4, attempts: [] },
    { id: 5, attempts: [{ lesson: 2, choiceIndex: 1, correct: false, at: '2026-01-01T00:04:00Z' }, { lesson: 2, choiceIndex: 2, correct: false, at: '2026-01-01T00:05:00Z' }] },
    { id: 6, attempts: [] },
  ];
  const summary = summarize({ lessons: [{ id: 2, title: '먹이 관계', assessment }], students, selected: 2 });
  assert.equal(summary.focus.answered, 4);
  assert.equal(summary.focus.correct, 2);
  assert.equal(summary.focus.correct / summary.focus.answered, 0.5);
  assert.deepEqual(summary.focus.counts, [1, 1, 2, 2]);
  assert.equal(summary.focus.rows.find(row => row.student.id === 2).latestChoice, 0);
  const distribution = choiceStats(summary.focus);
  assert.deepEqual(distribution.counts, [2, 1, 1]);
  assert.deepEqual(distribution.wrong, [1, 2]);
  assert.equal(distribution.unknown, 0);
  const before=JSON.stringify(students);choiceStats(summary.focus);assert.equal(JSON.stringify(students),before);
});

test('보기 분포는 선택 누락·기록과 답 불일치를 unknown으로, 빈 자료는 안전하게 건너뛴다', () => {
  const lesson = { id: 2, title: '먹이 관계', assessment: { question: '방향?', options: ['A', 'B', 'C'], answer: 0 } };
  const summary = summarize({ lessons: [lesson], selected: 2, students: [
    { id: 1, attempts: [{ lesson: 2, choiceIndex: 0, correct: true, at: '2026-01-01T00:00:00Z' }] },
    { id: 2, attempts: [{ lesson: 2, choiceIndex: 2, correct: true, at: '2026-01-01T00:01:00Z' }] },
    { id: 3, attempts: [{ lesson: 2, correct: false, practice: true }] },
    { id: 4, attempts: [{ lesson: 2, choiceIndex: 1, correct: false, diagnostic: true }] },
  ] });
  const result = choiceStats(summary.focus);
  assert.deepEqual(result.counts, [1, 0, 0]);
  assert.equal(result.unknown, 1);
  assert.equal(choiceStats({ lesson: { assessment: { options: [] } }, rows: [] }), null);
  assert.equal(choiceStats(null), null);
});

test('같은 시각의 본 퀴즈는 입력 순서를 유지하고 연습·진단은 최근 선택에서 제외한다', () => {
  const student = { id: 7, attempts: [
    { lesson: 2, choiceIndex: 1, correct: false, at: '2026-01-01T00:00:00Z' },
    { lesson: 2, choiceIndex: 0, correct: true, at: '2026-01-01T00:00:00Z' },
    { lesson: 2, choiceIndex: 2, correct: false, practice: true, at: '2026-01-01T00:01:00Z' },
    { lesson: 2, choiceIndex: 2, correct: false, diagnostic: true, at: '2026-01-01T00:02:00Z' },
  ] };
  const result = attemptInfo(student, { id: 2, title: '먹이 관계' });
  assert.equal(result.n, 2);
  assert.equal(result.first, false);
  assert.equal(result.last, true);
  assert.equal(result.latestChoice, 0);
  assert.equal(result.improved, true);
});

test('정답 뒤 오답을 선택하면 최신 결과는 보충 대상이고 연습 문제는 집계하지 않는다',()=>{
  const student = {attempts:[
    {lesson:2,at:'2026-01-01T00:00:00Z',correct:true,choiceIndex:0},
    {lesson:2,at:'2026-01-01T00:00:01Z',correct:false,choiceIndex:1},
    {lesson:2,at:'2026-01-01T00:00:02Z',correct:true,choiceIndex:0,practice:true}
  ]};
  const result = attemptInfo(student,{id:2});
  assert.equal(result.category,2);
  assert.equal(result.latestChoice,1);
  assert.equal(result.n,2);
});

test('보충 확인은 차시별 추천에서만 빼고 퀴즈 결과와 도움 요청은 보존한다',()=>{
  const students=Array.from({length:30},(_,i)=>({
    id:i+1,help:i===29?'unsure':'',reviewedLessons:i>=24?[2]:[],
    attempts:[{lesson:2,correct:i<20},{lesson:3,correct:i!==29}]
  }));
  const report=()=>summarize({lessons,students,selected:2});
  const result=report();
  assert.deepEqual(result.focus.counts,[20,0,10,0]);
  assert.deepEqual(result.focus.needs.map(r=>r.student.id),[21,22,23,24]);
  assert.deepEqual(result.results[2].needs.map(r=>r.student.id),[30]);
  assert.deepEqual(result.help.map(s=>s.id),[30]);
  students[29].reviewedLessons=[];
  assert.equal(report().focus.needs.length,5);
  students[29].attempts.push({lesson:2,correct:true});
  assert.equal(report().focus.improved,1);
  assert.equal(report().focus.needs.length,4);
});
