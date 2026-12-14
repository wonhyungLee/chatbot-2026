import test from 'node:test';
import assert from 'node:assert/strict';
import {learningRequest} from './insights.js';
import {planLearning} from './learning.mjs';
const lessons=Array.from({length:5},(_,i)=>({
  title:'먹이사슬 '+(i+1),keySentence:'화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.',
  goal:'화살표의 방향을 알아봅니다.',examples:'풀 → 메뚜기 → 개구리',activity:'순서대로 잇기',
  assessment:{answer:0},teacherMemo:'내부 메모'
}));
const attempt=(correct,sec=0)=>({lesson:2,correct,at:'2026-01-01T00:00:0'+sec+'Z',choiceIndex:1});
test('가상 학급 30명에서 본 퀴즈와 보충 확인만 세고 수업 자료와 차시별 집계만 보낸다',()=>{
  const students=Array.from({length:30},(_,i)=>({
    name:'가상 별칭',id:i+1,help:'질문 원문',managementKey:'전송 금지',reviewedLessons:i<4?[2]:[],
    attempts:i<6?[attempt(false)]:i<9?[attempt(true,1),attempt(false)]:i<25?[attempt(true)]:
      [{...attempt(true),diagnostic:true},{...attempt(false),practice:true}]
  }));
  const body=learningRequest(lessons,students,3,'class');
  assert.deepEqual(body.results[1],{id:2,first:16,retry:3,needs:6,waiting:5,reviewed:4});
  assert.equal(body.results[2].waiting,30);
  assert.equal(body.lessons.length,3);
  assert.doesNotMatch(JSON.stringify(body),/가상 별칭|전송 금지|내부 메모|질문 원문|assessment|choiceIndex|먹이사슬 4|2026/);
  const plan=planLearning(body,()=>true);
  assert.match(plan.request.messages[1].content,/2차시 퀴즈.*보충 확인 대기 2명/);
});
test('개인 추천은 대상 차시까지의 기록만 보고 이후 차시의 응답으로 추정하지 않는다',()=>{
  const input=selected=>learningRequest(lessons,[{attempts:[attempt(false),attempt(true,1)],name:'가상 이름'}],selected,'portfolio');
  assert.equal(planLearning(input(1),()=>true),null);
  const request=planLearning(input(2),()=>true).request;
  assert.match(request.messages[1].content,/다시 풀어 정답/);
  assert.doesNotMatch(JSON.stringify(request),/가상 이름|먹이사슬 3/);
});
