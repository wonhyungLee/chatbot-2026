import {recallIntent} from './last-lesson.js';
import {recallSource} from './recall-source.js';
import {studentVoice} from './student-voice.js';

// Only short continuations stay on the previous record. A new topic goes
// through the ordinary chat checks and never receives a class archive.
export function recallRequest(text,previous,followUp=''){
  const request=recallIntent(text);
  const s=text.normalize('NFKC').replace(/[\s.,?!~]/gu,'');
  if(request){
    if(/활동/u.test(s))request.focus='activity';
    return request;
  }
  if(!previous)return null;
  const rest=s.replace(/^(?:그럼|그러면|근데)?(?:그때|그시간|그수업|거기)(?:에서|에)?(?:는|은)?/u,'');
  let focus=followUp;
  if(/^(?:어떤|무슨)?활동(?:은|이야|을?했어|을?했지|을?알려줘)?요?$|^(?:뭘|뭐|무엇을)했(?:어|지)요?$/u.test(rest))focus='activity';
  if(/^(?:조금|좀|한번)?(?:더|다시)(?:자세히|쉽게)?(?:듣고싶어|알려줘|알려줄래|설명해줘|말해줘|보여줘)?요?$|^또(?:뭐|무엇을)배웠(?:지|어)요?$/u.test(rest))focus=focus||'more';
  if(/^(?:예시|예)(?:는|도|를|하나)?(?:알려줘|들어줘|보여줘)?요?$/u.test(rest))focus='example';
  if(/^(?:왜|이유|까닭)(?:그렇게돼|그런거야|지|는|가뭐야)?요?$/u.test(rest))focus='why';
  return focus?{kind:'continue',focus}:null;
}

function heading({source,date,period,subject,sequence,title}){
  const [,m,d]=date.split('-').map(Number);
  return [source==='example'?'예시 수업':'',m&&d?m+'월 '+d+'일':'',period?period+'교시':'',
    subject,sequence?sequence+'차시':'',title?'‘'+title+'’':''].filter(Boolean).join(' ');
}

function explain(record,focus){
  const key=studentVoice(record.keySentence.trim());
  const activity=studentVoice(record.activity.trim());
  const examples=studentVoice(record.examples.trim());
  if(!focus)return key||activity||examples||'수업 제목만 남아 있어.';
  if(focus==='activity')return activity?'그때 활동을 같이 해 보자. '+activity:'이 수업에는 활동 기록이 없어. '+key;
  // Use only relations actually present in the selected material.
  const evidence=(key+examples+activity).replace(/\s/gu,'');
  if(/먹히는(?:생물|쪽)에서먹는(?:생물|쪽)/u.test(evidence)){
    const chain=/풀→메뚜기→개구리|메뚜기가풀을먹고개구리가메뚜기를먹/u.test(evidence);
    if(focus==='why'){
      if(/먹이그물/u.test(key)&&/메뚜기와애벌레를먹/u.test(evidence))
        return '개구리가 메뚜기도 먹고 애벌레도 먹기 때문이야. 두 줄을 개구리에서 이으면 두 먹이 관계를 한 번에 볼 수 있어.';
      return '화살표 끝에 먹는 생물을 놓으면 누가 무엇을 먹는지 알 수 있어.'+(chain?' 메뚜기가 풀을 먹으니까 풀 → 메뚜기로 이어.':'');
    }
    if(focus==='simplify')return '누가 먹는지 찾아봐. 그 생물 쪽으로 화살표를 그리면 돼.';
    if(chain&&['example','arrows'].includes(focus))return '풀 → 메뚜기 → 개구리. 메뚜기가 풀을 먹고, 개구리가 메뚜기를 먹어.';
  }
  if(focus==='why'){
    const reason=[key,examples,activity].find(line=>/때문|하니까|해서야|이므로|라서|덕분/u.test(line));
    if(reason)return reason;
    return '그 자료에 까닭이 따로 적혀 있지는 않아. '+(examples||activity||key);
  }
  if(focus==='simplify')return examples||activity||key;
  if(examples)return examples;
  if(activity)return '그때 했던 활동으로 살펴보자. '+activity;
  return '남아 있는 내용은 여기까지야. '+key;
}

export async function recallReply(options){
  const {intent,previous,review}=options;
  const record=intent.kind==='continue'?previous:await recallSource(options);
  if(!record){
    const which=[intent.yesterday?'어제':'',intent.subject,intent.number?intent.number+'차시':'',
      intent.kind==='earlier'?'그보다 앞선':''].filter(Boolean).join(' ');
    const answer=review
      ?(which?which+' 수업 기록을 찾지 못했어.':'아직 우리 반에서 끝난 수업 기록이 없어.')
      :(which?which+' 수업 자료를 찾지 못했어.':'지금 열린 자료에는 이전 수업이 없어.');
    return {record:null,answer};
  }
  const prefix=intent.kind==='continue'?'':heading(record)+'\n';
  return {record,answer:prefix+explain(record,intent.focus)};
}
