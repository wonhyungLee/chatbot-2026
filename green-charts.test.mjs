import test from 'node:test';
import assert from 'node:assert/strict';
import './green-charts.js';

const { summarize, attemptInfo } = globalThis.GreenCharts;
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
