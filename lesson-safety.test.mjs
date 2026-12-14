import test from 'node:test';
import assert from 'node:assert/strict';
import { safeFoodReply, unsupportedFoodQuestion } from './lesson-safety.mjs';

const lesson = '풀 → 메뚜기 → 개구리 → 뱀과 풀 → 애벌레 → 개구리를 연결해요. 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.';

test('근거에 없는 포식자를 꾸며 내거나 자료의 빈칸을 추측으로 채우지 않는다', () => {
  for (const text of ['뱀은 독수리나 매 같은 새한테 먹혀. 교재에는 뱀을 먹는 생물이 직접 안 나와서, 먹이 사슬 끝은 보통 큰 새나 다른 큰 동물이 먹는다고 보면 돼.',
    '뱀은 보통 큰 새한테 먹혀.', '뱀은 큰 매에게 먹힌단다.', '뱀을 잡아먹는 독수리가 있어.']) {
    assert.equal(safeFoodReply(text, lesson), false, text);
  }
  for (const text of ['먹이사슬로 새 질문을 만들어 볼까?', '먹이그물 문제를 매번 풀어 볼까?',
    '새로운 먹이 관계를 찾아 봐.', '독수리가 뱀을 먹는지는 자료에 없어.', '고래를 먹는 게 아니야.']) {
    assert.equal(safeFoodReply(text, lesson), true, text);
  }
});

test('먹이사슬 양 끝의 근거 밖 질문과 실제로 답할 수 있는 질문을 구분한다', () => {
  for (const q of ['뱀은 누가 먹어?', '뱀을 먹는 생물은?', '풀은 무얼 먹어?', '누가 뱀을 먹을까?', '뱀은 누구한테 먹혀?', '뱀도 먹힐까?']) {
    assert.equal(unsupportedFoodQuestion(q, lesson), true, q);
  }
  for (const q of ['뱀은 무엇을 먹어?', '메뚜기는 뭘 먹을까?', '개구리도 먹힐까?', '풀은 누가 먹어?', '뱀이 왜 끝이야?', '먹이사슬이 뭐야?']) {
    assert.equal(unsupportedFoodQuestion(q, lesson), false, q);
  }
  assert.equal(unsupportedFoodQuestion('뱀은 누가 먹어?', '먹이사슬을 알아보자.'), false);
});

test('화살표를 뒤집거나 먹이사슬 중간의 생물을 건너뛸 수 없다', () => {
  for (const text of ['개구리 → 메뚜기 방향으로 그려.', '풀 -> 메뚜기 -> 뱀', '개구리 ← 뱀', '풀 ⇒ 개구리',
    '개구리에서 애벌레 쪽으로 그리면 돼.', '먹는 쪽에서 먹히는 쪽으로 향해.', '먹는 생물 → 먹히는 생물',
    '개구리가 메뚜기와 애벌레를 가리켜.', '메뚜기가 개구리와 뱀을 가리켜.']) {
    assert.equal(safeFoodReply(text, lesson), false, text);
  }
});

test('근거가 없는 생물이나 뒤집힌 섭식 관계를 문장으로 단정하지 않는다', () => {
  for (const text of ['개구리는 고래를 먹어.', '개구리가 뱀을 잡아먹어.', '뱀은 개구리와 메뚜기를 먹어.',
    '개구리가 메뚜기에게 먹혀.', '개구리를 애벌레가 먹는다는 뜻이야.', '개구리는 애벌레의 먹이야.', '개구리의 먹이는 고래야.']) {
    assert.equal(safeFoodReply(text, lesson), false, text);
  }
});

test('같은 관계의 다양한 표현과 오개념을 바로잡는 문장을 허용한다', () => {
  for (const text of [lesson, '풀→메뚜기→개구리→뱀', '개구리 ← 애벌레', '개구리는 메뚜기와 애벌레를 모두 먹어.',
    '뱀에게 먹히는 개구리는 애벌레도 먹어.', '메뚜기는 개구리의 먹이야.', '개구리의 먹이는 애벌레야.',
    '개구리는 두 가지 먹이를 먹어. 한 줄만 그리면 다른 하나가 빠져.', '풀에서 메뚜기로, 메뚜기에서 개구리로 이어져.',
    '개구리 → 메뚜기가 아니라 메뚜기 → 개구리야.', '먹는 쪽에서 먹히는 쪽으로 가는 게 아니야. 그 반대야.',
    '개구리는 고래를 먹지 않아.', '나무와 햇빛은 모두 생태계의 요소야.',
    '개구리는 하나지만 두 화살표가 개구리를 가리켜.', '메뚜기와 애벌레가 각각 개구리를 가리켜.']) {
    assert.equal(safeFoodReply(text, lesson), true, text);
  }
  assert.equal(safeFoodReply('메뚜기 → 개구리 방향이야.', '개구리가 메뚜기를 먹어.'), true);
  assert.equal(safeFoodReply('개구리 → 메뚜기 방향이야.', '개구리가 메뚜기를 먹어.'), false);
});
