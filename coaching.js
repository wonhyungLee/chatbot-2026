// Both the browser and server use the same closed set. No free text, quiz answers,
// lesson uploads or identifying student information belong in a coaching request.
const situations = new Map([
  ['stuck', ['공부하다 막혀서 거칠게 말함', '잘 안 풀리면 답답하지. 거친 말 대신 어디서 막혔는지 같이 짚어 보자.']],
  ['insult', ['초록이를 향한 비난', '그 말은 듣는 사람을 속상하게 할 수 있어. 내 설명에서 아쉬운 점을 말해 줄래?']],
  ['peer', ['친구를 깎아내리는 말', '친구를 놀리면 마음이 다칠 수 있어. “나는 다르게 생각해. 같이 확인해 볼까?”라고 해 보자.']],
  ['vent', ['거친 감탄이나 욕설', '답답한 일이 있니? 거친 말 대신 “나 지금 답답해. 도와줄래?”라고 말해도 돼.']],
  ['self', ['자기 비하', '한 번 틀려도 괜찮아. 너를 나쁘게 말할 필요는 없어. 어려웠던 부분 하나만 같이 보자.']],
  ['hurt', ['도움이 필요한 상황', '그런 말을 들으면 속상하지. 네 잘못이 아니야. 혼자 참지 말고 선생님이나 믿을 만한 어른에게 이야기해 줘.']]
]);
const topics = new Map([
  ['arrows', ['화살표 방향', '먹이사슬에서 화살표는 어느 쪽으로 향해?']],
  ['compare', ['먹이사슬과 먹이그물의 차이', '먹이사슬과 먹이그물은 뭐가 달라?']],
  ['web', ['먹이그물', '먹이그물을 쉽게 설명해 줘.']],
  ['chain', ['먹이사슬', '먹이사슬을 예로 설명해 줘.']],
  ['frog', ['개구리의 먹이', '개구리는 무엇을 먹어?']],
  ['ecosystem', ['생태계', '생태계가 뭔지 쉽게 알려 줘.']],
  ['quiz', ['퀴즈', '퀴즈 내 줘']],
  ['lesson', ['오늘 수업', '오늘은 뭐 해?']]
]);
function compact(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}\p{Cf}\p{M}]/gu,'');
}
function topicOf(s) {
  if (/화살표|방향/u.test(s)) return 'arrows';
  if (s.includes('먹이그물') && s.includes('먹이사슬')) return 'compare';
  if (s.includes('먹이그물')) return 'web';
  if (s.includes('먹이사슬')) return 'chain';
  if (s.includes('개구리')) return 'frog';
  if (/생태계|생물요소/u.test(s)) return 'ecosystem';
  if (/퀴즈|문제|또틀렸/u.test(s)) return 'quiz';
  return '';
}
// Do not misread fixed self-descriptions such as "나는 멍청이야" as a name.
// All other text (including contacts in the same sentence) still gets screened.
export function withoutSelfLabel(text) {
  return text.replace(/(나는|저는)\s*(?:멍청이?|바보)(?:이?야|입니다|인가|인데|같아)/gu, ' ');
}
export function coachingSignal(text, previousTopic='', repeat=false) {
  const s = compact(text);
  const words = s.replace(/씨발아(?:실험|과정|조건|율|에|는|를|가|시키)|시발(?:견|생|표|달|전|굴|명|아)|(?:한|두|세|네|몇|[0-9])개같(?:아|은|네)/gu,' ');
  const rough = [
    /[시씨쉬씹쒸슈][0-9]*[발빨벌](?!점|역|차)|씨팔|쌍놈|개(?:새[끼키꺄기]|색[끼기]|자식|같네|같아|같은|소리)|[병븅][0-9]*[신씬]|등신(?!대)|지랄|존나|졸라(?!매)|좆/u,
    /엿먹어|닥쳐|닥치라고|꺼져(?!가|버린불|있는)|뒤져라|죽어버려|미친(?:놈|년|새끼)|멍청|바보|한심해|또라이|빡대가리|느금마|니애미/u,
    /[ᄉᄊ]ᄇ|ᄇᄉ|ᄌᄅ|ᄁᄌ|(?:너|나|난|초록이)(?:는|진짜|완전|정말|야말로|도)*쓰레기(?:야|네|같)|쓰레기같은(?:너|놈)|fuck|bitch|asshole|shit/u
  ].some(pattern=>pattern.test(words));
  const received = /(?:친구|짝꿍|애들|누가|선배|같은반애|누군가|다른애|걔|아이들)(?:들)?(?:이|가)|나한테|나보고|나더러|나에게|나를|날보고/u.test(s);
  if ((rough || /욕|놀려|놀렸|놀림받/u.test(s)) &&
      ((received && /(?:라|다|이)고|래|라며|놀[려리렸]|불러|했어|말해|했대|욕|대놓고|하더라/u.test(s)) || /욕(?:을)?(?:먹었|들었)|놀림받/u.test(s))) {
    return {kind:'hurt',topic:'lesson',repeat:false};
  }
  if (!rough) return null;
  const direct = topicOf(s);
  let kind='vent';
  if (/(?:나는|난|내가|나진짜|나너무|저는|^나)(?:정말|완전|진짜|너무|왜이렇게|역시|그냥|이런)*(?:바보|멍청|병신|등신|한심|쓰레기)/u.test(s)) kind='self';
  else if (/친구|짝꿍|쟤|걔|옆자리|저애/u.test(s)) kind='peer';
  else if (/틀렸|안돼|안되|모르|헷갈|안풀|어렵|어려|짜증|못하겠|이해가안|힘들/u.test(s)) kind='stuck';
  else if (/너(?!무)|초록|니가|네가|닥쳐|꺼져|바보|멍청|쓰레기야|개새[끼꺄키기]|미친[놈년]|씨발[놈년]|병신|븅신/u.test(s)) kind='insult';
  else if (direct || previousTopic) kind='stuck';
  return {kind,topic:direct || topicOf(compact(previousTopic)) || 'lesson',repeat:repeat===true};
}
export function coachingPlan(signal) {
  if (!situations.has(signal?.kind) || !topics.has(signal?.topic)) return null;
  const [situation, message] = situations.get(signal.kind);
  const [topic, question] = topics.get(signal.topic);
  const local = signal.kind==='hurt' || signal.kind==='self';
  const repeat = signal.repeat===true && !local;
  const answer = repeat ? '잠깐 쉬어 갈까? 마음이 가라앉으면 상대를 탓하지 않고 필요한 도움을 말해 보자.' : message;
  return {local, answer, question, context:{situation,topic,repeat}};
}
