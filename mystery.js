// Only offer a card when its clues are still backed by this lesson.
// These are conversation starters. No attempt or assessment records are created.
const mysteries = [
  ['frog','개구리',/메뚜기→개구리.*애벌레→개구리/u,
    '메뚜기와 애벌레를 둘 다 먹는 나는 누구게?',
    '두 화살표가 같은 곳에서 만나. 메뚜기 → ○○○, 애벌레 → ○○○.',
    '메뚜기와 애벌레에서 출발한 두 화살표가 개구리에게 모여.',
    '왜 화살표가 두 개나 필요해?'],
  ['hopper','메뚜기',/풀→메뚜기→개구리(?!.*애벌레→개구리)/u,
    '풀을 먹고 개구리에게 먹혀. 이 사슬에서 나는 누구게?',
    '풀 → ○○○ → 개구리. 가운데 세 글자를 찾아봐.',
    '풀에서 메뚜기로, 메뚜기에서 개구리로 화살표가 이어져.',
    '화살표를 거꾸로 그리면 어떻게 돼?'],
  ['sun','햇빛',/햇빛.*비생물/u,
    '나는 숲을 환하게 비춰. 생물이 아닌 나는 뭘까?',
    '물이나 흙과 같은 비생물 요소야. 해가 뜨면 볼 수 있어.',
    '햇빛은 살아 있지 않지만 생물에게 영향을 주는 비생물 요소야.',
    '숲의 생물과 비생물은 어떻게 달라?',['햇살','태양빛','해']],
  ['tree','나무',/숲의?나무를베/u,
    '사람들이 숲에서 나를 베면 환경이 달라져. 나는 뭘까?',
    '숲에 뿌리를 내리고 자라. 두 글자야.',
    '숲의 나무를 베면 그곳에 사는 생물에게 어떤 영향이 있을지 살펴봐야 해.',
    '나무를 베면 무엇을 살펴봐야 해?'],
  ['bottle','일회용품',/일회용품줄이기/u,
    '한 번 쓰고 버리는 나를 줄이면 생태계를 지킬 수 있어. 나는 뭘까?',
    '한 번이라는 뜻의 ‘일회’로 시작하는 네 글자야.',
    '일회용품을 줄이는 건 생태계를 지키는 실천 방법이야.',
    '학교에서 또 뭘 실천할 수 있어?',['일회용','1회용품','일회용물건']],
  ['net','먹이그물',/먹이그물은여러먹이사슬/u,
    '여러 먹이 사슬이 얽히자 내가 생겼어. 내 이름은?',
    '여러 줄이 얽혀 있어. 먹이 ○○!',
    '한 줄인 먹이 사슬이 여러 갈래로 얽히면 먹이그물이 돼.',
    '먹이 사슬 두 개를 어떻게 이을까?',['그물']],
  ['water','물',/물.*비생물.*연못/u,
    '연못에서 수련을 띄우는 비생물 요소야. 나는 뭘까?',
    '연못을 채우고 있어. 한 글자야.',
    '물은 비생물 요소야. 연못에 함께 있는 수련과 개구리는 생물이지.',
    '물과 수련은 무엇이 달라?',['연못물']],
  ['snake','뱀',/개구리→뱀/u,
    '이 사슬에서 개구리를 먹는 나는 누구게?',
    '개구리 → ○. 사슬의 끝에 있고 한 글자야.',
    '개구리에서 뱀으로 향하는 화살표는 뱀이 개구리를 먹는다는 뜻이야.',
    '개구리는 무엇을 먹어?'],
  ['grass','풀',/풀→메뚜기/u,
    '나는 이 사슬의 맨 앞에 있어. 메뚜기가 나를 먹어. 나는 뭘까?',
    '○ → 메뚜기. 메뚜기로 오는 화살표의 출발점을 찾아봐.',
    '메뚜기가 풀을 먹으니까 풀에서 메뚜기로 화살표를 그려.',
    '메뚜기 다음에는 누가 와?'],
  ['trash','쓰레기',/쓰레기를?바르게버리기|연못주변의쓰레기/u,
    '다 쓰고 버리는 나, 연못에 두고 가면 안 돼. 나는 뭘까?',
    '정해진 곳에 분리해서 버려. ‘쓰’로 시작해.',
    '쓰레기를 어디에 버리는지는 주변 환경에 영향을 줘.',
    '주변 환경을 어떻게 지킬 수 있어?'],
  ['arrow','화살표',/화살표는먹히는쪽에서먹는쪽/u,
    '나는 먹히는 쪽에서 먹는 쪽을 가리켜. 나는 뭘까?',
    '생물 사이에 그리는 이 표시의 이름이야. →',
    '화살표를 그릴 때는 먹히는 쪽에서 출발해서 먹는 쪽으로 가.',
    '화살표를 따라가면 무엇을 알 수 있어?']
].map(([kind,answer,needs,clue,hint,why,next,also=[]])=>({kind,answer,needs,clue,hint,why,next,also}));

const clean=text=>String(text||'').normalize('NFKC').replace(/\s/gu,'');
export function lessonMysteries(lesson){
  if(!lesson)return [];
  return mysteries.filter(m=>[lesson.examples,lesson.keySentence].some(s=>m.needs.test(clean(s))));
}

// Match a short guess, including common Korean sentence endings. Other questions,
// negation and explanations stay on the ordinary, guarded Solar conversation path.
export function readGuess(card,text){
  if(!card)return null;
  const s=clean(text).replace(/[~!?.,ᄏᄒ♡…ᅲᅮ]+$/gu,'').replace(/^초록아[,!]?/u,'');
  if(/^(?:수수께끼)?(?:힌트|단서)(?:를|한번|하나|만|더|좀)*(?:줘요?|주세요|줄래요?|줄수있어(?:요)?|부탁해요?)?$|^(?:나|저)?(?:잘)?(?:몰라요?|모르겠어(?:요)?|어려워요?)$/u.test(s))return {action:'hint'};
  if(/^(?:정답|답)(?:(?:은|이|을)?(?:뭐야|알려줘|보기|보여줘))?$/u.test(s))return {action:'reveal'};
  const core=s.replace(/^(?:(?:음|아마|아|혹시|그럼|정답은?|답은|내생각엔|내생각에는|나는|난|내가보기엔|초록아|분명|바로|이건|너는|넌|그건|이거는|저는|전|진짜|내답은))+/u,'');
  const candidates=[...new Set([...mysteries.flatMap(m=>[m.answer,...m.also]),'애벌레','수련','흙','버섯','먹이사슬','생물','비생물','새','환경','서식지','생태계','생물요소'])].sort((a,b)=>b.length-a.length);
  const ending=/^(?:이?야|이?다|이?요|예요|이에요|인가요?|일까요?|이?겠지|이?지|이?죠|(?:(?:인|일)(?:것|거))?(?:같아요?|같은데요?)|이?라고생각해요?|아닐까요?|[이가]?맞(?:아요?|죠|지|나요)|입니다|일듯|일거야|일지도)?$/u;
  const guess=candidates.find(word=>core.startsWith(word)&&ending.test(core.slice(word.length)));
  if(!guess)return null;
  return {action:'guess',guess,found:guess===card.answer||card.also.includes(guess)};
}

// This drafts an editable question. It never sends a request or records activity.
const starters={
  frog:'개구리 카드 한 장으로 먹이 두 개를 어떻게 보여 줄까?',
  net:'먹이 사슬 한 줄로는 왜 부족할까?',
  hopper:'풀과 개구리 사이에는 누가 있을까?',
  snake:'개구리에서 뱀으로 왜 화살표를 그어?',
  grass:'풀에서 메뚜기로 그린 화살표는 무슨 뜻이야?',
  arrow:'화살표를 반대로 그리면 뭐가 달라져?',
  sun:'햇빛이 생물에게 영향을 주는데 왜 비생물이야?',
  water:'연못의 물과 수련은 어떻게 달라?',
  tree:'숲의 나무를 베면 무엇부터 살펴볼까?',
  trash:'연못 주변의 쓰레기와 환경은 어떤 관계가 있어?',
  bottle:'일회용품 줄이기 말고 또 뭘 할 수 있어?'
};
export function questionDrafts(lesson){
  const cards=lessonMysteries(lesson);
  const ideas=cards.map(card=>starters[card.kind]).filter(Boolean);
  if(!/연못/u.test(lesson?.examples||'')){
    const wrong=ideas.indexOf(starters.trash);
    if(wrong!==-1)ideas[wrong]='쓰레기를 바르게 버리는 것도 생태계를 지키는 일이야?';
  }
  return [...new Set([...ideas,'오늘 배울 내용을 예로 들어 줄래?','오늘 첫 활동은 어떻게 시작해?'])];
}
