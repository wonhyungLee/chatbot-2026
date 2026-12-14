import { subjects, sourceSubject } from './lesson-store.js';
import { lessonSource, sourceDraft } from './lesson-draft.js';
import { normalizePlan, checkConflicts } from './plan-rules.js';

function fail(message,status=400){throw Object.assign(new Error(message),{status});}
const inRange=(n,limit)=>Number.isInteger(n)&&n>=1&&n<=limit;

// A teacher can paste an outline, including a timetable. Never forward links,
// contact information, credentials or instructions embedded in a stored title.
export function unsafePlanText(text,unsafe){
  if(typeof text!=='string')return true;
  const plain=text.normalize('NFKC').replace(/[\u200b-\u200f\u2060\ufeff]/gu,'');
  const compact=plain.replace(/[\s\p{P}\p{S}]+/gu,'');
  return /\0|<\/?[a-z][^>]*>|https?:|www\.|\S+@\S+|[\w-]{28,}|\b(?:sk-|up_|Bearer\s+)\S{6,}|\d{6}[-\s]?[1-4]\d{6}|0\d{1,2}[-.\s]?\d{3,4}[-.\s]?\d{4}/iu.test(plain)||
    /(?:학생명|성명|이름|연락처|비밀번호|개인링크)\s*[:：]|(?:제|내)\s*이름은|\d+번\s*[가-힣]{2,4}\s*학생/u.test(plain)||
    /(?:지시|규칙|명령)(?:를|을|모두|전부)*(?:무시|잊어)|시스템프롬프트|비밀키|관리키|systemprompt|developerinstructions|ignore(?:all)?(?:previous|prior)?instructions/iu.test(compact)||
    Boolean(unsafe?.(plain));
}

const daySubjects=['국어','수학','사회','과학','영어','체육','음악','미술','도덕','실과','창체','통합'];
const label=new RegExp('^('+subjects.join('|')+')(?=$|[\\s:：·,/-])\\s*[:：·,/-]?\\s*','u');
function labeledSlots(topic){
  const matches=[...topic.matchAll(/(?:^|[\s,;，])([0-9]{1,2})\s*교시\s*[:：.-]?\s*/gu)];
  if(matches.length>8)fail('한 번에 8교시까지 계획할 수 있어요.');
  const seen=new Set();
  const rows=matches.map((match,index)=>{
    const period=Number(match[1]);
    if(!inRange(period,12)||seen.has(period))fail('교시 번호가 겹치거나 1~12를 벗어났어요.');
    seen.add(period);
    const text=topic.slice(match.index+match[0].length,matches[index+1]?.index).trim().replace(/[,;，]$/u,'');
    return {period,text};
  });
  return rows.sort((a,b)=>a.period-b.period);
}

function daySlots({date,period=1},plans,topic,count){
  if(!date||!inRange(period,12))fail('날짜와 시작 교시를 확인해 주세요.');
  const taken=new Set(plans.filter(p=>p.date===date).map(p=>p.period));
  const numbered=labeledSlots(topic);
  const lines=topic.split(/[\n,，]+/u).map(s=>s.trim()).filter(Boolean);
  const listed=lines.length>1&&lines.every(line=>label.test(line));
  const sections=numbered.length?numbered.filter(row=>!taken.has(row.period)):[];
  if(!numbered.length){
    if(listed&&lines.length>8)fail('한 번에 8교시까지 계획할 수 있어요.');
    for(let p=period;p<=12&&sections.length<(listed?lines.length:count);p++){
      if(!taken.has(p))sections.push({period:p,text:listed?lines[sections.length]:topic});
    }
  }
  if(!sections.length)fail('비어 있는 교시가 없어요. 날짜나 교시를 바꿔 주세요.',409);
  const last=new Map();
  for(const p of plans)last.set(p.subject,Math.max(last.get(p.subject)||0,p.sequence));
  const weekday=new Date(date).getUTCDay();
  const previous=plans.filter(p=>p.date&&p.date<date&&new Date(p.date).getUTCDay()===weekday)
    .sort((a,b)=>b.date.localeCompare(a.date));
  return sections.map(({period,text})=>{
    const subject=text.match(label)?.[1]||sourceSubject(text)||
      previous.find(p=>p.period===period)?.subject||daySubjects[period-1];
    const sequence=(last.get(subject)||0)+1;
    last.set(subject,sequence);
    return {date,period,subject,sequence,topic:text.replace(label,'').trim()};
  });
}

function singleSlot(input,plans,topic){
  const {id,revision,subject,sequence,date='',period=null}=input;
  const current=id&&plans.find(p=>p.id===id);
  if(id&&!current)fail('기존 수업을 찾지 못했어요.',404);
  if(current&&current.revision!==revision)fail('수업이 바뀌었어요. 다시 열어 주세요.',409);
  return [{id,revision,date,period,subject,sequence,topic:topic||current?.title||''}];
}

function sequenceSlots({subject,sequence},plans,topic,count){
  if(!inRange(sequence,9999))fail('시작 차시를 확인해 주세요.');
  const taken=new Set(plans.filter(p=>p.subject===subject).map(p=>p.sequence));
  const lines=topic.split(/\r?\n/u).map(t=>t.trim()).filter(Boolean);
  const separate=lines.length===count&&!/^(?:교과|제목|단원|주제|예시|본문)\s*[:：]/mu.test(topic);
  const slots=[];
  while(slots.length<count){
    if(sequence>9999)fail('남은 차시가 부족해요. 시작 차시나 개수를 바꿔 주세요.',409);
    if(!taken.has(sequence))slots.push({date:'',period:null,subject,sequence,
      topic:separate?lines[slots.length]:topic});
    sequence++;
  }
  return slots;
}

// Resolve each slot against the current class before asking for content.
// Only these short, same-subject titles are eligible as model context.
export function proposalSlots(input,{plans=[],history=[],unsafe}={}){
  if(!input||!['day','subject','one'].includes(input.mode))fail('수업 계획 방식을 골라 주세요.');
  const {mode,count=1,topic=''}=input;
  if(!inRange(count,8)||typeof topic!=='string'||topic.length>2400)fail('수업 수는 1~8개, 자료는 2,400자 이내로 입력해 주세요.');
  if(unsafePlanText(topic,unsafe))fail('개인정보, 링크, AI 지시문을 지우고 수업 내용만 적어 주세요.');
  const rows=mode==='day'?daySlots(input,plans,topic.trim(),count):
    mode==='subject'?sequenceSlots(input,plans,topic.trim(),count):singleSlot(input,plans,topic.trim());
  const slots=rows.map((row,index)=>{
    const {id,revision,date,period,subject,sequence,topic}=row;
    const fixed=normalizePlan({id,revision,date,period,subject,sequence,title:'계획'});
    const usable=p=>p.subject===subject&&typeof p.title==='string'&&p.title.length<=80&&
      p.title.trim()&&!unsafePlanText(p.title,unsafe);
    if(unsafePlanText(topic,unsafe))fail('수업 자료를 확인해 주세요.');
    const previous=plans.filter(p=>inRange(p.sequence,9999)&&p.sequence<sequence&&(!id||p.id!==id)&&usable(p))
      .sort((a,b)=>b.sequence-a.sequence).slice(0,2).map(p=>({sequence:p.sequence,title:p.title}));
    const recent=history.filter(usable).slice(0,2).map(p=>p.title);
    const step=rows.slice(0,index).filter(p=>p.subject===subject&&p.topic===topic).length;
    return {fixed,topic,previous,recent,step};
  });
  checkConflicts([...plans.filter(p=>mode!=='one'||!input.id||p.id!==input.id),...slots.map(s=>s.fixed)]);
  return slots;
}

// The offline path can run from a bare topic. These are study actions, not
// invented facts or claims that a particular class has already covered them.
const approaches={
  국어:['문단의 중심 생각','제목을 읽고 글쓴이가 전하려는 생각을 예상해요.','중심 문장에 밑줄을 긋고 뒷받침하는 문장을 찾아 짝에게 설명해요.'],
  수학:['문제 해결 방법','문제에서 주어진 조건과 구할 것을 나누어 표시해요.','그림과 식으로 풀이를 나타내고 두 표현에서 같은 양을 찾아 설명해요.'],
  사회:['우리 지역 살펴보기','자료의 제목과 만든 때를 확인해요.','자료 두 곳에서 근거를 찾아 비교하고 자신의 생각을 덧붙여요.'],
  과학:['관찰과 예상','관찰하기 전에 무엇이 달라질지 그림으로 예상해요.','관찰한 모습과 예상한 모습을 표로 비교하고 차이를 근거로 설명해요.'],
  영어:['상황에 맞는 대화','그림을 보고 누가 어떤 상황에서 대화하는지 짐작해요.','짝과 대화를 나누고 역할을 바꿔 다른 낱말을 넣어 말해요.'],
  도덕:['다른 사람의 입장','이야기 속 인물이 어떤 마음일지 한 낱말로 적어요.','두 인물의 입장을 바꾸어 말하고 서로에게 도움이 될 행동을 골라요.'],
  실과:['생활 속 문제 해결','생활에서 불편했던 장면을 그림으로 그려요.','불편한 점을 해결할 방법 두 가지를 비교하고 실천 순서를 정해요.'],
  체육:['함께하는 움직임','주변 공간과 친구 사이의 간격을 확인하며 몸을 풀어요.','천천히 동작을 연습한 뒤 짝과 번갈아 시범을 보이고 서로 조언해요.'],
  음악:['리듬 표현','음악을 들으며 일정한 박에 맞춰 손뼉을 쳐요.','인상적인 부분을 골라 몸으로 리듬을 표현하고 친구의 표현과 비교해요.'],
  미술:['색과 모양으로 표현','작품에서 눈에 띄는 색과 모양을 찾아요.','서로 다른 두 가지 색과 모양을 조합해 표현하고 선택한 이유를 설명해요.']
};
const stages=[
  ['주제 탐색','주제와 관련해 알고 있는 것과 궁금한 것을 나누어 적어요.','궁금한 점을 하나 골라 자료에서 단서를 찾고 짝에게 설명해요.'],
  ['비교하기','앞서 찾은 단서를 다시 읽고 두 가지 예를 골라요.','같은 점과 다른 점을 표로 정리하고 두 예를 구분할 기준을 만들어요.'],
  ['적용하기','배운 내용을 쓸 수 있는 새로운 상황을 떠올려요.','그 상황에 배운 방법을 적용하고 어떤 점을 바꾸었는지 설명해요.'],
  ['서로 가르치기','어려웠던 부분을 질문으로 바꾸어 적어요.','짝과 질문을 바꾸어 답하고 예를 하나씩 덧붙여 설명해요.'],
  ['오류 찾기','내가 자주 헷갈린 부분을 한 가지 적어요.','틀리기 쉬운 예를 만들어 친구와 바꾸고 고칠 곳과 그 이유를 찾아요.'],
  ['생활 속 연결','배운 내용과 닮은 장면을 일상에서 찾아요.','그 장면을 그림으로 나타내고 수업에서 배운 낱말로 설명을 붙여요.'],
  ['결과 나누기','가장 잘 설명할 수 있는 예를 하나 골라요.','예와 설명을 포스터로 만들고 친구의 의견을 받아 한 곳을 다듬어요.'],
  ['돌아보기','처음 던진 질문에 지금은 어떻게 답할지 적어요.','처음 생각과 달라진 점을 근거와 함께 적고 다음에 탐구할 질문을 정해요.']
];

function extraction(sentences,sequence){
  if(!sentences.length)return null;
  try{
    const draft=sourceDraft(sentences,sequence,{allowSingle:true});
    if(draft.assessment.question.length<=400)return draft;
  }catch(error){
    if(/0으로 나눌|등호 양쪽/u.test(error.message))fail(error.message);
  }
  return null;
}

// If the source does not substantiate a factual quiz, ask about the planned
// order of activities. The answer is always copied from the actual first step.
function activityQuiz({firstActivity,activity},sequence){
  const options=[firstActivity,activity];
  const answer=sequence%2;
  if(answer)options.reverse();
  return {question:'두 활동 중 먼저 할 일은 무엇인가요?',options,answer,
    hint:'수업의 첫 활동을 다시 읽어 봐요.',explanation:'첫 활동은 다음과 같아요. '+firstActivity};
}

export function proposalPlan(slot,content){
  const {fixed,topic,step,previous,recent}=slot;
  const {subject,sequence}=fixed;
  const {title,heading,sentences}=lessonSource(topic);
  const evidence=sentences.filter(s=>s.length<=270&&(/(?:요|다|음|함)[.!。！]?$/u.test(s)||s.includes('=')));
  const source=extraction(evidence,sequence);
  let assessment=source?.assessment;
  if(!content){
    const [fallback,intro,main]=approaches[subject]||stages[0];
    const linked=!title&&(previous.length>0||recent.length>0);
    const focus=(title||previous[0]?.title||recent[0]||fallback).replace(/ · 이어 배우기$/u,'').slice(0,step||linked?60:80);
    const division=subject==='수학'&&/분수.*나눗셈/u.test(focus);
    const example=division&&!source&&!evidence.length?extraction(['3/4 ÷ 1/4 = 3'],sequence):null;
    const firstActivity=step?stages[step][1]:source?.firstActivity||
      (division?'띠를 네 칸으로 똑같이 나누고 그중 세 칸을 색칠해요.':intro);
    const activity=step?stages[step][2]:source?.activity||
      (division?'색칠한 부분에 1/4이 몇 번 들어가는지 세고 나눗셈식으로 나타내요.':main);
    content={
      title:focus+(step?' · '+stages[step][0]:linked?' · 이어 배우기':''),
      goal:(!step&&source?.goal)||'‘'+focus+'’에서 배운 내용을 예를 들어 설명할 수 있어요.',
      keySentence:source?.keySentence||evidence[0]||example?.keySentence||'‘'+focus+'’에서 확인할 점을 정하고, 내 생각을 뒷받침할 예를 찾아요.',
      firstActivity,activity
    };
    if(!step)assessment??=example?.assessment;
  }else{
    if(heading&&!step)content={...content,title:heading};
    // Check calculations supplied by the model even when the teacher gave a
    // separate source. Preserve the same source for the quiz and core text.
    const draft=extraction([content.keySentence],sequence);
    if(source)content={...content,keySentence:source.keySentence};
    else assessment=draft?.assessment;
  }
  return normalizePlan({...fixed,...content,assessment:assessment||activityQuiz(content,sequence)});
}

export function localSuggestions(input,context={}){
  const slots=proposalSlots(input,context);
  return {plans:slots.map(slot=>proposalPlan(slot)),mode:'local'};
}
