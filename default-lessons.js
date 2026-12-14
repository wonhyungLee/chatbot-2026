export const DEFAULT_LESSONS = [
  {
    subject: '과학', title: '생태계의 구성',
    curriculum: '2022 개정 초등 3~4학년군 과학 「생물과 환경」을 바탕으로 재구성한 예시 · [4과14-01]',
    goal: '생태계를 이루는 생물 요소와 비생물 요소를 구분하고, 서로 어떤 영향을 주는지 설명할 수 있어요.',
    keySentence: '생태계는 생물과 그 생물이 살아가는 주변 환경이 서로 영향을 주고받는 곳이에요.',
    examples: '숲에서는 나무, 새, 버섯 같은 생물과 햇빛, 물, 흙 같은 비생물 요소를 찾아볼 수 있어요. 연못에서도 물과 수련, 개구리 등을 살펴볼 수 있어요.',
    activity: '학교 주변이나 그림 속 장소를 관찰하고 생물 요소와 비생물 요소를 두 칸으로 나누어 기록해요.',
    firstActivity: '주변 그림에서 살아 있는 것과 살아 있지 않은 것을 한 가지씩 찾아 짝과 말해요.',
    assessment: { question: '연못의 생태계에서 비생물 요소는 무엇일까요?', options: ['개구리', '물', '수련'], answer: 1, hint: '살아 있지 않지만 생물이 살아가는 데 영향을 주는 것을 생각해 봐요.', explanation: '물이 비생물 요소예요. 개구리와 수련은 살아 있는 생물 요소랍니다.' }
  },
  {
    subject: '과학', title: '먹이 관계',
    curriculum: '2022 개정 초등 3~4학년군 과학 「생물과 환경」을 바탕으로 재구성한 예시',
    goal: '생물 사이의 먹고 먹히는 관계를 먹이 사슬과 먹이 그물로 나타낼 수 있어요.',
    keySentence: '먹이 사슬은 생물의 먹고 먹히는 관계를 한 줄로 연결한 것이고, 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.',
    examples: '먹이 사슬은 먹고 먹히는 관계를 한 줄로 연결해요. 풀 → 메뚜기 → 개구리 → 뱀처럼 화살표는 먹히는 쪽에서 먹는 쪽으로만 그려요.',
    activity: '생물 그림 카드를 먹고 먹히는 관계에 맞게 놓고, 화살표가 가리키는 방향을 친구에게 설명해요.',
    firstActivity: '풀, 메뚜기, 개구리, 뱀 그림 카드를 순서대로 놓고 화살표가 향하는 쪽을 손가락으로 따라가요.',
    assessment: { question: '풀 → 메뚜기 → 개구리에서 화살표는 어떤 방향을 나타낼까요?', options: ['먹히는 쪽에서 먹는 쪽', '생물이 도망가는 쪽', '생물이 사는 장소 쪽'], answer: 0, hint: '화살표 앞의 생물은 누구에게 먹힐까요?', explanation: '맞아요. 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.' }
  },
  {
    subject: '과학', title: '먹이그물로 연결하기',
    curriculum: '2022 개정 초등 3~4학년군 과학 「생물과 환경」을 바탕으로 재구성한 예시 · [4과14-02]',
    goal: '여러 먹이 사슬을 연결해 먹이그물로 나타내고, 화살표가 먹히는 쪽에서 먹는 쪽으로 향함을 설명할 수 있어요.',
    keySentence: '먹이사슬은 한 줄로 이어지지만, 먹이그물은 여러 먹이사슬이 서로 얽혀 있어요. 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.',
    examples: '풀 → 메뚜기 → 개구리 → 뱀과 풀 → 애벌레 → 개구리를 연결해요. 개구리는 메뚜기와 애벌레를 먹는 생물로 두 사슬에 함께 나타나요.',
    activity: '풀 → 메뚜기 → 개구리 → 뱀 사슬 옆에 풀 → 애벌레 사슬을 놓아요. 애벌레에서 개구리로 화살표를 이어 두 사슬을 먹이그물로 만들어요.',
    firstActivity: '풀 → 메뚜기 → 개구리 → 뱀과 풀 → 애벌레 사슬을 살펴보고, 이어지는 먹이 관계를 생각해요.',
    assessment: { question: '풀 → 애벌레 → 개구리에서 애벌레 다음 화살표는 어디로 향할까요?', options: ['개구리 쪽', '풀 쪽', '뱀 쪽'], answer: 0, hint: '애벌레를 먹는 생물을 생각해 보고, 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.', explanation: '애벌레에서 개구리 쪽으로 향해요. 먹이그물에서는 개구리가 메뚜기와 애벌레처럼 서로 다른 먹이를 먹을 수 있어요.' }
  },
  {
    subject: '과학', title: '환경 변화와 생물',
    curriculum: '2022 개정 초등 3~4학년군 과학 「생물과 환경」을 바탕으로 재구성한 예시',
    goal: '사람의 활동에 따른 환경 변화 사례를 살펴보고, 생물에게 미칠 수 있는 영향을 설명할 수 있어요.',
    keySentence: '사람의 활동에 따라 환경이 달라질 수 있고, 그 변화는 생물의 생활에 영향을 줄 수 있어요.',
    examples: '연못 주변의 쓰레기, 숲의 나무를 베는 활동처럼 사람의 활동으로 환경이 달라질 수 있어요. 어떤 생물에게 어떤 영향이 있을지는 장소와 상황에 따라 살펴봐야 해요.',
    activity: '사람의 활동이 담긴 사례 자료를 살펴보고, 환경에서 달라진 점과 생물에게 미칠 수 있는 영향을 근거와 함께 이야기해요.',
    firstActivity: '사례 그림에서 사람의 활동과 달라진 환경을 찾아 각각 표시해요.',
    assessment: { question: '사람이 숲의 나무를 베는 활동을 할 때 어떤 점을 살펴보면 좋을까요?', options: ['숲 환경과 그곳 생물에게 미칠 수 있는 영향', '먹이 사슬 화살표의 색', '생물 이름의 글자 수'], answer: 0, hint: '사람의 활동으로 달라지는 환경과 그곳에 사는 생물을 함께 생각해 봐요.', explanation: '나무를 베면 숲 환경이 달라질 수 있어요. 어떤 생물에게 어떤 영향이 있는지는 사례 자료를 근거로 살펴봐야 해요.' }
  },
  {
    subject: '과학', title: '생태계 지키기',
    curriculum: '2022 개정 초등 3~4학년군 과학 「생물과 환경」을 바탕으로 재구성한 예시 · [4과14-03]',
    goal: '생태계를 보전하는 방법을 자료를 바탕으로 토의하고, 내가 실천할 일을 정할 수 있어요.',
    keySentence: '생태계를 보전하는 방법은 여러 가지가 있으며, 근거를 살펴 토의하고 실천할 일을 정할 수 있어요.',
    examples: '쓰레기를 바르게 버리기, 일회용품 줄이기, 생물의 서식지를 아끼기 등이 실천 방법의 예예요. 상황에 따라 어떤 방법이 알맞은지 자료를 보고 이야기해요.',
    activity: '생태계 보전 방법 자료를 읽고, 도움이 되는 까닭과 실천할 때 생각할 점을 함께 토의해요.',
    firstActivity: '생태계를 지키는 행동 그림을 보고, 우리 반이나 집에서 해 볼 수 있는 일을 하나 골라 이유를 말해요.',
    assessment: { question: '생태계 보전 방법을 정할 때 먼저 하면 좋은 일은 무엇일까요?', options: ['자료의 근거를 살펴보고 함께 토의하기', '이유 없이 한 가지 방법만 정하기', '생물의 생활 환경은 살펴보지 않기'], answer: 0, hint: '여러 방법과 그 까닭을 살펴보고 알맞은 실천을 정해요.', explanation: '자료의 근거를 살펴 함께 토의한 뒤, 내가 실천할 수 있는 일을 정해요.' }
  }
];

// The built-in five-part unit reviews the previous lesson. A standalone class
// or a boundary between unrelated lessons must never borrow that quiz.
export function isCustomLesson(material, number) {
  if (!material) return false;
  return material.standalone === true || Boolean(material.subject && material.subject !== '과학')
    || material.keySentence !== DEFAULT_LESSONS[number - 1]?.keySentence;
}

export function quizLessonFor(materials, today) {
  if (today <= 1) return 1;
  const current = materials?.[today - 1], previous = materials?.[today - 2];
  if (current?.standalone || previous?.standalone
      || current?.subject !== previous?.subject
      || isCustomLesson(current, today) !== isCustomLesson(previous, today - 1)) return today;
  return today - 1;
}
