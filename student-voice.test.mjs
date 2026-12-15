import test from 'node:test';
import assert from 'node:assert/strict';
import {studentVoice} from './student-voice.js';
import {DEFAULT_LESSONS} from './default-lessons.js';

test('초록이 말투를 바꾸어도 교사 원문과 따옴표 속 예문, 명사, 수식은 그대로 남는다',()=>{
  const original=structuredClone(DEFAULT_LESSONS);
  for(const lesson of DEFAULT_LESSONS){
    const {question,hint,explanation}=lesson.assessment;
    for(const field of [lesson.keySentence,lesson.activity,lesson.firstActivity,lesson.goal,lesson.examples,question,hint,explanation]){
      const text=studentVoice(field);
      assert.doesNotMatch(text,/(요|니다)[.!?]/);
      assert.equal(studentVoice(text),text);
    }
  }
  assert.deepEqual(DEFAULT_LESSONS,original);
  assert.equal(studentVoice('카드를 골라요. 방향을 바꿔요. 화살표로 나타내요.'),'카드를 골라. 방향을 바꿔. 화살표로 나타내.');
  assert.equal(studentVoice('“안녕하세요!”라는 말을 살펴봐요. 1/5 + 2/5 = 3/5예요.'),'“안녕하세요!”라는 말을 살펴봐. 1/5 + 2/5 = 3/5야.');
  assert.equal(studentVoice('동요. 필요. 교재의 ‘해요.’와 "해요."를 찾아보세요.'),'동요. 필요. 교재의 ‘해요.’와 "해요."를 찾아봐.');
  assert.equal(studentVoice('먹이그물입니다. 예를 들어 볼까요?'),'먹이그물이야. 예를 들어 볼까?');
});
