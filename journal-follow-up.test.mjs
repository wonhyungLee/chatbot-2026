import test from 'node:test';
import assert from 'node:assert/strict';
import {journalFollowUp} from './lesson-journal.js';
import {normalizePlan} from './plan-rules.js';

const material={
  index:5,plan:{id:'previous-plan',sequence:8,period:3,date:'2026-12-15'},
  subject:'수학',title:'같은 분모끼리 더하기',goal:'분자끼리 더해요.',keySentence:'분모는 그대로 둬요.',
  activity:'종이를 접어요.',firstActivity:'분모를 찾아요.',
  assessment:{question:'1/5 + 1/5은?',options:['2/5','2/10'],answer:0,hint:'분모를 보세요.',explanation:'분모가 같아요.'}
};
const summary={quizTitle:material.title,quizQuestion:material.assessment.question,
  answered:5,firstCorrect:3,retryCorrect:1,needs:1,topWrong:{text:'2/10',count:2}};

test('이전 기록과 미응답 수업의 결과를 추측해 계획을 만들지 않는다',()=>{
  for(const data of [null,undefined,{answered:0}])assert.equal(journalFollowUp(material,data),null);
});

test('오답은 비교 활동에만 쓰고 원래 정답과 지난 기록은 그대로 둔다',()=>{
  const original=structuredClone(material);
  const draft=journalFollowUp(material,summary);
  assert.ok(draft.firstActivity.includes('2/10'));
  assert.ok(draft.firstActivity.includes(summary.quizQuestion));
  assert.deepEqual(draft.assessment,material.assessment);
  assert.equal('plan' in draft,false);
  assert.equal('index' in draft,false);
  assert.equal('answered' in draft,false);
  assert.equal(normalizePlan({...draft,sequence:9}).sequence,9);
  draft.assessment.options[0]='새 보기';
  assert.deepEqual(material,original);
});

test('앞 차시를 복습했다면 실제로 푼 문항을 바탕으로 첫 활동을 만든다',()=>{
  const result=journalFollowUp(material,{...summary,quizTitle:'분수의 크기',quizQuestion:'1/3과 1/4 중 어느 쪽이 더 큰가요?',topWrong:{text:'1/4',count:1}});
  assert.match(result.firstActivity,/1\/3과 1\/4/);
  assert.ok(!result.firstActivity.includes(material.assessment.question));
  assert.equal(result.assessment.question,material.assessment.question);
});

test('모두 맞힌 뒤에는 처음에 고른 오답을 반복하지 않고 독립 풀이와 적용을 제안한다',()=>{
  const activity=counts=>journalFollowUp(material,{...summary,topWrong:null,...counts}).firstActivity;
  assert.match(activity({}),/함께 단서/);
  const next=activity({needs:0,retryCorrect:2,topWrong:summary.topWrong});
  assert.match(next,/힌트 없이/);
  assert.ok(!next.includes('2/10'));
  assert.match(activity({firstCorrect:5,needs:0,retryCorrect:0}),/다른 예/);
});
