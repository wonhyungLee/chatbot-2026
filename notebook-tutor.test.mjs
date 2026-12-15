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

test('학생의 짧은 방향 대답과 조사 없는 설명도 같은 메모로 기록한다',()=>{
  const previous='메뚜기랑 개구리 카드를 놓았어. 화살표를 어느 쪽으로 그려야 해?';
  for(const text of ['개구리한테','개구리 쪽이요','개구리 쪽으로요','개구리 쪽으로 그리면 돼','개구리가 메뚜기 먹어','개구리가 먹잖아'])
    assert.equal(teach(text,{previous}).note,'메뚜기 → 개구리',text);
  const first=teach('개구리 쪽이요',{previous});
  const reason=teach('먹는 쪽으로',{previous:first.reply,notes:[first.note]});
  assert.match(reason.note,/먹히는 생물 → 먹는 생물/);
  assert.equal(teach('개구리한테',{previous:reason.reply,notes:[first.note,reason.note]}).note,'애벌레 → 개구리');
  assert.equal(teach('개구리한테').note,'');
});

test('두 먹이를 한 번에 설명하면 두 연결을 남기고 기존 메모와 겹친 내용은 뺀다',()=>{
  const previous='개구리 카드 한 장에 메뚜기랑 애벌레를 어떻게 연결해?';
  for(const text of ['메뚜기랑 애벌레에서 개구리로','메뚜기랑 애벌레가 개구리한테 먹혀','개구리는 메뚜기랑 애벌레 먹어',
    '개구리는 메뚜기도 먹고 애벌레도 먹어','개구리 먹이는 메뚜기랑 애벌레야']){
    const first=teach(text,{previous});
    assert.equal(first.note,'메뚜기 → 개구리 / 애벌레 → 개구리',text);
    const next=teach(text,{previous,notes:['메뚜기 → 개구리']});
    assert.equal(next.note,'애벌레 → 개구리',text);
    assert.match(next.reply,/두 화살표/);
    assert.equal(teach(text,{previous,notes:[first.note]}).note,'');
  }
  assert.equal(teach('둘 다 개구리한테',{previous}).note,'메뚜기 → 개구리 / 애벌레 → 개구리');
  assert.equal(teach('애벌레도 개구리가 먹어').note,'애벌레 → 개구리');
});

test('줄어든다는 말은 뱀의 먹이를 물은 직후에만 기록하고 개체 수 변화는 예상으로 구분한다',()=>{
  const previous='개구리가 사라지면 뱀의 먹이는 어떻게 달라질까?';
  for(const text of ['줄어들어','줄어듦','줄어요','줄어','먹을 게 적어져']){
    const first=teach(text,{previous});
    assert.match(first.note,/먹이 한 가지를 잃음/,text);
    assert.match(teach('늘어나',{previous:first.reply,notes:[first.note]}).note,/예상.*메뚜기/);
  }
  assert.equal(teach('줄어들어',{previous:'분모를 어떻게 할까?'}).note,'');
  assert.equal(teach('다 없어져',{previous}).note,'');
});

test('기본 수업의 생물 구분, 환경 변화, 실천을 구어체로 설명해도 한 줄씩 남긴다',()=>{
  const first=teach('생태계는 생물과 비생물로 이루어져 있어',{lesson:DEFAULT_LESSONS[0]});
  assert.match(first.note,/생물 요소와 비생물 요소/);
  assert.match(teach('나무',{lesson:DEFAULT_LESSONS[0],previous:first.reply}).note,/생물 요소의 예 · 나무/);
  for(const [slot,text,expected] of [
    [1,'생물은 살아 있고 비생물은 안 살아 있는 거야',/생명 활동/],
    [1,'물은 살아 있지 않아',/비생물.*물/],
    [4,'나무를 베면 새가 살 곳이 줄어들어',/나무.*→ 새가 살 곳이 줄어듦/],
    [4,'환경이 바뀌면 생물도 영향을 받아',/환경이 바뀜 → 생물도 영향을 받음/],
    [4,'숲에 쓰레기를 버리면 동물이 아파',/쓰레기.*→ 동물이 아플 수 있음/],
    [5,'쓰레기를 아무 데나 버리지 않아',/아무 데나 버리지 않기/],
    [5,'쓰레기를 주워요',/줍기/],
    [5,'쓰레기를 쓰레기통에 버려',/쓰레기통/],
    [5,'일회용품을 안 써',/일회용품 사용 줄이기/],
    [5,'텀블러를 써',/텀블러 사용/],
    [5,'물 아껴쓰기',/물 절약/]
  ]){
    const {note,reply}=teach(text,{lesson:DEFAULT_LESSONS[slot-1]});
    assert.match(note,expected,text);
    assert.ok(note.length<=48&&!sameMemo(note,text));
    assert.match(reply,/\?$/);
  }
});

test('분수의 덧셈과 주장·근거를 문맥에 맞춰 이어 쓰고 한국어 분수식도 검산한다',()=>{
  const math={title:'분모가 같은 분수의 덧셈'};
  const first=teach('분모는 그대로',{lesson:math});
  assert.match(first.note,/분모 유지/);
  assert.match(teach('분자끼리',{lesson:math,previous:first.reply}).note,/분자끼리 더하기/);
  assert.match(teach('분자만 더하면 돼',{lesson:math}).note,/분자끼리/);
  assert.equal(teach('5분의 1 더하기 5분의 2는 5분의 3이야',{lesson:math}).note,'덧셈 · 1/5 + 2/5 = 3/5');
  assert.equal(teach('5분의 1 더하기 5분의 2는 10분의 3이야',{lesson:math}).clarify,true);
  const language={title:'주장과 근거 구분하기'};
  const claim=teach('글쓴이의 생각',{lesson:language});
  assert.match(claim.note,/주장/);
  assert.match(teach('이유',{lesson:language,previous:claim.reply}).note,/근거/);
  assert.match(teach('주장에는 근거가 필요해',{lesson:language}).note,/주장을 뒷받침/);
});

test('명백한 오개념만 재확인 대상으로 표시하고 미분류 발화, 질문, 잡담은 비워 둔다',()=>{
  for(const text of ['물은 생물이야','개구리가 뱀을 먹어','화살표가 먹히는 쪽으로 향한다','분모끼리 더한다','삼각형은 변이 네 개인 도형이야','근거는 글쓴이의 생각이야']){
    const result=teach(text);
    assert.equal(result.note,'',text);
    assert.equal(result.clarify,true,text);
  }
  for(const text of ['개구리가 메뚜기를 먹나','개구리가 메뚜기를 먹는 거 맞나','분리수거가 뭐야','그 말은 모르겠어','안녕 잘 부탁해','분리수거 안 해','개구리인 것 같아','개구리가 메뚜기를 먹는지 모르겠어']){
    const result=teach(text);
    assert.equal(result.note,'',text);
    assert.equal(result.clarify,undefined,text);
  }
});

test('방향을 되물어도 두 카드 이름을 이어 받고, 부정한 연결과 중복된 원리는 적지 않는다',()=>{
  const prompt='메뚜기랑 개구리 카드를 놓았어. 화살표를 어느 쪽으로 그려야 해?';
  const unclear=teach('이쪽으로',{previous:prompt});
  assert.equal(unclear.note,'');
  assert.equal(teach('개구리 쪽으로요',{previous:unclear.reply}).note,'메뚜기 → 개구리');
  assert.equal(teach('개구리가 메뚜기를 먹지 못해').note,'');
  const notes=['메뚜기 → 개구리','애벌레 → 개구리'];
  const reply=teach('개구리가 메뚜기랑 애벌레를 먹어서',{notes,previous:'두 화살표가 왜 개구리 쪽으로 모일까?'});
  assert.match(reply.note,/두 먹이사슬이 만나는 곳/);
  assert.equal(teach('개구리가 애벌레도 먹어',{notes}).note,'');
});

test('여러 생물을 한꺼번에 분류하면 예를 묶고, 서로 다른 분류가 섞이면 다시 묻는다',()=>{
  const lesson=DEFAULT_LESSONS[0];
  assert.equal(teach('물, 공기, 햇빛은 비생물 요소야',{lesson}).note,'비생물 요소의 예 · 물, 공기, 햇빛');
  assert.equal(teach('나무와 버섯은 생물이지',{lesson}).note,'생물 요소의 예 · 나무, 버섯');
  assert.equal(teach('물과 나무는 생물이야',{lesson}).clarify,true);
  const notes=['메뚜기 → 개구리','애벌레 → 개구리'];
  assert.match(teach('둘 다 먹어',{notes,previous:'두 화살표가 왜 개구리 쪽으로 모일까?'}).note,/두 먹이사슬/);
  assert.equal(teach('둘 다 먹어',{notes}).note,'');
});
