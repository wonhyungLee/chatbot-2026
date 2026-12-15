import test from 'node:test';
import assert from 'node:assert/strict';
import {teachLocally,sameMemo} from './notebook-tutor.js';
import {DEFAULT_LESSONS} from './default-lessons.js';

const lesson=DEFAULT_LESSONS[2];
const teach=(text,options={})=>teachLocally({text,lesson,...options});

test('문장부호와 공백만 다른 노트는 같고, 수식과 화살표의 뜻과 순서는 보존된다',()=>{
  for(const [a,b] of [['“풀 → 메뚜기!”','풀 -> 메뚜기'],[' 가  나?','가나'],['1/5+2/5=3/5.', '1/5 + 2/5 = 3/5'],['비생물 · 물','비생물, 물']])
    assert.ok(sameMemo(a,b));
  for(const [a,b] of [['개구리 → 뱀','뱀 → 개구리'],['풀 → 메뚜기','풀 ← 메뚜기'],['3/5','35'],['3.5','35'],['1+2','1-2'],['2×3','3×2']])
    assert.ok(!sameMemo(a,b));
});

test('첫 설명에 이어 나오는 생물 이름을 앞 질문에 맞게 풀고 다음 발문으로 넘어간다',()=>{
  const first=teach('개구리가 메뚜기를 먹어!');
  assert.equal(first.note,'메뚜기 → 개구리');
  assert.match(first.reply,/개구리.*다른 생물/);
  const notes=Object.freeze([first.note]);
  const second=teach('애벌레',{previous:first.reply,notes});
  assert.equal(second.note,'애벌레 → 개구리');
  assert.match(second.reply,/왜/);
  assert.equal(teach('애벌레',{notes}).note,'');
  assert.equal(teach('메뚜기는 개구리에게 먹혀.',{notes}).note,'');
  assert.deepEqual(notes,['메뚜기 → 개구리']);
  const revised=teach('뱀이 개구리를 잡아먹어요.',{notes,revising:true});
  assert.equal(revised.note,'개구리 → 뱀');
  assert.match(revised.reply,/다시/);
  const asked=teach('개구리',{previous:'그럼 메뚜기를 누가 먹어?'});
  assert.equal(asked.note,'메뚜기 → 개구리');
});

test('한 문장의 두 먹이, 화살표, 수동형과 긴 설명은 완성된 관계로 바뀐다',()=>{
  const both=teach('초록아, 개구리가 메뚜기와 애벌레를 둘 다 먹는다고 배웠어.');
  assert.equal(both.note,'메뚜기 → 개구리 / 애벌레 → 개구리');
  assert.match(both.reply,/두 화살표/);
  assert.equal(teach('메뚜기를 개구리가 먹는다').note,'메뚜기 → 개구리');
  assert.match(teach('메뚜기 → 개구리').note,/메뚜기를 먹는 개구리/);
  assert.equal(teach('화살표는 먹히는 생물에서 먹는 생물로 향해.').note,'화살표 방향 · 먹히는 생물 → 먹는 생물');
  const web=teach('내가 배운 건 여러 먹이사슬이 얽혀서 먹이그물이 된다는 거야. 그래서 그물이라고 부르는 것 같아.');
  assert.match(web.note,/먹이그물/);
  assert.match(teach('개구리',{previous:web.reply}).note,/만나는 곳.*개구리/);
});

test('잘못된 방향·불확실한 관계·오개념을 노트에 사실로 기록하지 않는다',()=>{
  for(const text of ['개구리 → 메뚜기','개구리가 뱀을 먹어','뱀에서 개구리로 화살표를 그려','화살표는 먹는 쪽에서 먹히는 쪽으로 가','뱀은 풀을 먹어','개구리는 메뚜기를 먹지 않아','개구리가 없어지면 뱀은 무조건 다 죽어','물은 생물이야','분모가 같으면 분모끼리 더해','1/5+2/5=3/10','1÷0=0']){
    const {reply,note}=teach(text);
    assert.equal(note,'',text);
    assert.match(reply,/\?$/,text);
  }
});

test('여러 교과의 정의와 계산에서 한 가지 핵심만 추리고 질문을 덧붙인다',()=>{
  for(const [subject,text,expected] of [
    ['수학','1/5 + 2/5 = 3/5',/덧셈.*3\/5/],
    ['수학','2 곱하기 3은 6이야',/곱셈.*6/],
    ['수학','0.1 + 0.2 = 0.3',/덧셈.*0\.3/],
    ['수학','분모가 같은 분수는 분자끼리 더해요.',/분모.*분자/],
    ['수학','직사각형의 넓이는 가로와 세로를 곱해.',/가로 × 세로/],
    ['수학','삼각형은 변이 세 개인 도형이야.',/삼각형.*세 개/],
    ['국어','주장은 글쓴이가 내세우는 생각이야. 근거는 그 생각을 뒷받침하는 까닭이야.',/주장.*근거/],
    ['사회','민주주의란 국민이 주인인 정치 제도입니다.',/민주주의.*국민/],
    ['영어','apple은 사과를 뜻해요.',/apple.*사과/],
    ['과학','물은 얼면 얼음이 돼.',/물.*얼음/],
    ['과학','햇빛은 비생물이야',/비생물.*햇빛/],
    ['도덕','친구의 의견을 존중해야 해요.',/존중하기/]
  ]){
    const {note,reply}=teach(text,{lesson:{subject}});
    assert.match(note,expected,text);
    assert.ok(note.length<=48&&!sameMemo(text,note),text);
    assert.doesNotMatch(note,/[.…]\s*$|\n/u);
    assert.match(reply,/\?$/u);
    assert.doesNotMatch(reply,/요[.?]|니다[.?]/u);
  }
});

test('인사·질문·애매한 입력·잘라야만 들어가는 문장은 대화로만 이어간다',()=>{
  for(const text of ['', '안녕 초록아', '응', '왜?', '메뚜기', '개구리는 뭘 먹어?', '개구리가 뱀을 먹는 거 맞아?', '몰라', '그냥', '분모가 뭘까?', '그게 정말 그런지 확실하지 않아', '긴 설명 '.repeat(40)+'이야']){
    const {note,reply}=teach(text);
    assert.equal(note,'',text);
    assert.match(reply,/\?$/u);
  }
});

test('첫 발문에 한 단어로 답해도 두 카드의 방향을 적고 까닭은 별도 원리로 정리한다',()=>{
  const previous='오늘은 내가 학생이야! 메뚜기랑 개구리 카드를 놓았어. 화살표를 어느 쪽으로 그려야 해?';
  for(const text of ['개구리 쪽','개구리','개구리 쪽으로','메뚜기에서 개구리 쪽으로','개구리가 메뚜기를 먹기 때문이야']){
    assert.equal(teach(text,{previous}).note,'메뚜기 → 개구리',text);
  }
  assert.equal(teach('메뚜기 쪽',{previous}).note,'');
  const first=teach('개구리',{previous});
  const reason=teach('왜냐하면 개구리가 메뚜기를 먹기 때문이야',{previous:first.reply,notes:[first.note]});
  assert.match(reason.note,/먹히는 생물 → 먹는 생물/);
  assert.equal(teach('개구리',{previous:'직사각형의 넓이를 알려 줄래?'}).note,'');
  assert.equal(teach('개구리',{previous,lesson:{title:'사계절'}}).note,'');
  assert.match(teach('뱀이 먹을 게 줄어들어',{previous:'개구리가 사라지면 뱀은 어떻게 될까? 그 까닭도 알려 줄래?'}).note,/먹이 한 가지/);
  assert.match(teach('둘 다 개구리 쪽으로',{previous:'개구리 카드 한 장에 메뚜기랑 애벌레를 어떻게 연결해?'}).note,/메뚜기 → 개구리.*애벌레 → 개구리/);
});

test('다른 교과의 긴 입력은 완전한 원인과 결과나 정의를 골라 한 줄만 적는다',()=>{
  for(const [text,note] of [
    ['오늘 과학 수업에서 물이 수증기로 변하는 현상을 증발이라고 해. 집 앞 웅덩이가 사라지는 것도 이 때문이야.','증발 · 물이 수증기로 변하는 현상'],
    ['오늘 사회 수업에서 민주주의란 국민이 주인이 되는 정치 제도를 뜻합니다. 우리가 대표를 뽑는 선거도 그 예시야.','민주주의 · 국민이 주인이 되는 정치 제도'],
    ['친구들하고 실험을 해 보면서 새롭게 알게 됐는데 수증기가 차가워지면 작은 물방울로 변해요.','수증기가 차가워짐 → 작은 물방울로 변함'],
    ['어제는 이 부분이 어려웠어. 비가 많이 오면 강물이 불어날 수 있어. 그래서 물이 넘칠 수도 있대.','비가 많이 옴 → 강물이 불어날 수 있음'],
    ['나무가 줄어들면 동물들이 살 곳이 줄어들어요.','나무가 줄어듦 → 동물들이 살 곳이 줄어듦']
  ])assert.equal(teachLocally({text,lesson:{subject:'자유'}}).note,note);
});

test('같은 생물로 모이는 화살표를 짚어 주고 둘 다라는 설명을 두 메모와 연결한다',()=>{
  const first=teach('개구리가 메뚜기를 먹어.');
  const second=teach('애벌레',{previous:'그럼 개구리는 메뚜기 말고 또 뭘 먹어?',notes:[first.note]});
  assert.equal(second.note,'애벌레 → 개구리');
  assert.match(second.reply,/두 화살표가 왜 개구리/);
  const third=teach('둘 다 개구리가 먹으니까 개구리한테 모이는 거야.',{previous:second.reply,notes:[first.note,second.note]});
  assert.equal(third.note,'두 먹이사슬이 만나는 곳 · 개구리');
  assert.match(third.reply,/두 사슬을 이어/);
});
