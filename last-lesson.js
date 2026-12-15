import { subjects } from './lesson-store.js';

// Read whole requests only. A lesson reference in a question about a concept,
// a classmate, or an incident must leave the question available to other handlers.
const greeting = /^(?:초록아|초록이야|초록이|선생님|혹시|그럼|그러면|근데|있잖아|우리(?:는|가)?|우린|나는|내가|나|제가|저는){1,3}/u;
const when = /^(그보다전|그이전|그전|지지난번?|저저번|전전|어제|지난번?|저번|이전|직전|바로전|전)/u;
const earlier = /^(?:그|지지난|저저번|전전)/u;
const unit = /^(?:수업시간|수업|시간|차시)/u;
const ordinal = /^제?([1-9]\d?)차시/u;
const particle = /^(?:에대해서|에대해|에서는|에서|에는|엔|에|은|는|을|를|이(?!야기)|가(?!르쳐)|의|때|만)/u;
const topic = /^(?:(?:공부|학습|수업)?(?:했던|한)|배웠던|배운)?(?:수업내용|학습내용|공부내용|핵심내용|중요한내용|내용|주제|제목|핵심|활동|수업|공부|것|거|게|걸)/u;
const modifier = /^(?:다시한번|다시|한번더|한번|좀|간단히|간단하게|짧게|한줄로|한줄|쉽게){1,3}/u;
const question = /^(?:뭐|무엇)(?:야|지|니|예요|였어|였지|였니|였나요|였더라|였을까|이야|이지|인가요|더라|였나)?요?$/u;
const what = /^(?:뭐뭐|뭐를|뭘|뭐|무엇을?|어떤|무슨)(?:(?:내용|공부|수업|활동|주제|것|걸)(?:을|를|로)?)?/u;
const learned = /^(?:배웠|했|공부했|학습했|알아봤|햇|배웟)(?:었)?(?:어|지|니|나|냐|더라|는지|을까|던가|는데|습니까)?요?$/u;
const review = /^(?:요약|정리|복습|설명|말|알려|보여|가르쳐|얘기|이야기|떠올려|정리해서알려|요약해서알려)(?:해|하자|하기|하고싶어|할래|해볼래|해보자|부탁해|(?:해|시켜)?(?:줘|주라|줄래|주세요|줄수있어|줄수있나))?요?$/u;
const memory = /^(?:잘?(?:기억이?|생각이?)잘?안(?:나|나서|나는데|납니다)|잘?모르겠어|까먹었어|잊어버렸어|기억나|기억해|기억하지|잘?(?:떠올리|기억하)지못(?:해|하겠어|하겠는데)|잘?안떠올라)요?$/u;

function asksForRecall(rest) {
  let tail = rest.replace(particle, '');
  if (!tail) return true;
  tail = tail.replace(/^(?:우리(?:는|가)?|우린|나는|내가|나|제가|저는)/u, '')
    .replace(/^(?:결석했는데|못왔는데|빠졌는데|못들었는데)/u, '')
    .replace(modifier, '');
  if (topic.test(tail)) {
    tail = tail.replace(topic, '').replace(particle, '');
    if (!tail) return true;
    tail = tail.replace(modifier, '');
  }
  if (question.test(tail) || review.test(tail) || memory.test(tail)) return true;
  const start = tail.match(what);
  if (!start) return false;
  const action = tail.slice(start[0].length);
  if (learned.test(action) || /^(?:이야|이지|였어|였지|이었어|이었지)요?$/u.test(action)) return true;
  const followup = action.match(/^(.+?는지)(.+)$/u);
  if (!followup || !(learned.test(followup[1]) || /^(?:이었|였)는지$/u.test(followup[1]))) return false;
  const request = followup[2].replace(modifier, '');
  return review.test(request) || memory.test(request);
}

export function recallIntent(text) {
  if (typeof text !== 'string' || text.length > 280) return null;
  let rest = text.normalize('NFKC').replace(/[\s,]/gu, '').replace(/[.!?~]+$/u, '').replace(greeting, '');
  // Only an explicit school subject narrows the search. Do not infer one from keywords.
  let subject;
  function readSubject() {
    if (subject) return;
    const after = rest.replace(/^(?:에는|는|엔|에)/u,'');
    subject = subjects.find(name => after.startsWith(name));
    if (subject) rest = after.slice(subject.length);
  }
  readSubject();
  const time = rest.match(when)?.[0];
  if (time) rest = rest.slice(time.length);
  readSubject();
  const index = rest.match(ordinal)?.[1];
  if (index) {
    rest = rest.replace(ordinal, '');
    readSubject();
  }
  const lesson = rest.match(unit)?.[0];
  if (!index) {
    if (!time) return null;
    if (!lesson && !subject && /^(?:지난|전|이전|직전|바로전)$/u.test(time)
        && !/^(?:에|에는)?(?:배운|배웠던|공부한|공부했던)/u.test(rest)) return null;
    if (!lesson && !subject && !rest && !/[?？]\s*$/u.test(text)) return null;
  }
  if (lesson) {
    rest = rest.slice(lesson.length);
    readSubject();
  }
  if (!asksForRecall(rest)) return null;
  const intent = index
    ? {kind:'number', number:Number(index)}
    : {kind:earlier.test(time) ? 'earlier' : 'last'};
  if (subject) intent.subject = subject;
  if (time === '어제') intent.yesterday = true;
  return intent;
}
