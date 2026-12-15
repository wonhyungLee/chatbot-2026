import { DEFAULT_LESSONS, quizLessonFor } from './default-lessons.js';
import { lessonSource } from './lesson-draft.js';

export const subjects = ['국어','수학','사회','과학','영어','도덕','실과','체육','음악','미술','통합','창체','기타'];
export function sourceSubject(text) {
  const label = text.match(/^\s*\[?(?:교과목?|과목)\s*(?:\]\s*[:：]?|[:：])\s*([^\s,·]+)/mu)?.[1];
  if (subjects.includes(label)) return label;
  const heading=text.trim().split(/[\r\n]+/u)[0].replace(/^\d학년\s*/u,'').trim();
  if(subjects.includes(heading))return heading;
  if (/수학|분모|분자와 분모|분수의|통분|약분|최대공약수|최소공배수|소수의|약수|배수|덧셈|뺄셈|곱셈|나눗셈|사각형|삼각형|원주율|원의 넓이|비례식|백분율|평행사변형|방정식|정육면체|\d\s*[÷×+−-]\s*\d/u.test(text)) return '수학';
  if (/국어|글쓴이|중심 문장|중심 생각|주장과 근거|주어와 서술어|비유적 표현|이야기의 인물/u.test(text)) return '국어';
  if (/사회과|민주주의|지방 자치|삼국 시대|조선 시대|국회|기본권|등고선|방위표/u.test(text)) return '사회';
  if (/과학|생태계|먹이\s*(?:사슬|그물)|생물|광합성|지구의 자전|물의 상태|수증기|증발|전기 회로/u.test(text)) return '과학';
  return '';
}

export function blankLesson(subject='') {
  return {standalone:true,subject,title:'',curriculum:'',goal:'',keySentence:'',examples:'',
    activity:'',firstActivity:'',studentLanguage:'',misconceptions:'',supplementProblem:'',nextPrompt:'',
    assessment:{question:'',options:['','',''],answer:0,hint:'',explanation:''}};
}

// Old drafts could have the default unit title, curriculum and activities.
// Repair only untouched sample text. Keep manually written fields intact.
export function prepareMaterial(raw, index) {
  const base=DEFAULT_LESSONS[index];
  const source=raw?.keySentence || '';
  const legacy=raw && !raw.subject && raw.standalone===undefined && source && source!==base.keySentence;
  const inferred=legacy ? sourceSubject([source,raw.goal,raw.title===base.title?'':raw.title].join('\n')) : '';
  const repair=legacy && (raw.draftSources?.length || (inferred && inferred!=='과학'));
  if(!repair) return {...structuredClone(base),...raw};
  const lesson={...blankLesson(inferred),...structuredClone(raw),subject:inferred,standalone:true};
  if(!lesson.title||lesson.title===base.title||inferred==='수학'&&/^먹이\s*(관계|사슬|그물)/u.test(lesson.title)) lesson.title=lessonSource(source).title||'새 수업';
  for(const field of ['curriculum','examples','activity','firstActivity','goal']){
    if(lesson[field]===base[field])lesson[field]='';
  }
  return lesson;
}

export function lessonDiffers(a,b){
  if(!a||!b)return true;
  const keys=['title','subject','curriculum','goal','keySentence','examples','activity','firstActivity',
    'reversePrompt','studentLanguage','misconceptions','supplementProblem','nextPrompt'];
  return keys.some(key=>(a[key]||'')!==(b[key]||''))||Boolean(a.standalone)!==Boolean(b.standalone)||
    ['question','options','answer','hint','explanation'].some(k=>JSON.stringify(a.assessment?.[k])!==JSON.stringify(b.assessment?.[k]));
}

// The same quiz can be reused on another day. Only normal attempts received
// during this exact run count. Keep student identity and raw attempts out of
// the journal, including after a timeout, an edit, or a class restart.
export function quizSummary(materials,students,live){
  const slot=quizLessonFor(materials,live.lesson);
  const {title,assessment}=materials[slot-1];
  const summary={quizTitle:title,quizQuestion:assessment.question,answered:0,
    firstCorrect:0,retryCorrect:0,needs:0,topWrong:null};
  const wrong=assessment.options.map(()=>0);
  for(const student of students){
    const attempts=student.attempts.filter(a=>a.run===live.id&&a.lesson===slot&&!a.diagnostic&&!a.practice);
    if(!attempts.length)continue;
    summary.answered++;
    if(!attempts[0].correct)wrong[attempts[0].choiceIndex]++;
    if(!attempts.at(-1).correct)summary.needs++;
    else if(attempts[0].correct)summary.firstCorrect++;
    else summary.retryCorrect++;
  }
  const count=Math.max(...wrong);
  if(count)summary.topWrong={text:assessment.options[wrong.indexOf(count)],count};
  return summary;
}

// Store local planning and rehearsals separately from server-backed class sessions.
// The index and the material copy always commit in one transaction.
let journalDB;
async function withJournal(access, work) {
  if(!journalDB)journalDB=new Promise((resolve,reject)=>{
    const open=indexedDB.open('choroki-lesson-journal-v1',1);
    open.onupgradeneeded=()=>{
      const db=open.result;
      db.createObjectStore('summary',{keyPath:'id'}).createIndex('scope','scope');
      db.createObjectStore('materials');
    };
    open.onsuccess=()=>{
      const db=open.result;
      db.onversionchange=()=>{db.close();journalDB=null;};
      resolve(db);
    };
    open.onerror=()=>reject(open.error);
  }).catch(error=>{journalDB=null;throw error;});
  const db=await journalDB;
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['summary','materials'],access);
    tx.onabort=()=>reject(tx.error || new Error('기록을 저장하지 못했어요.'));
    let result;
    try { result=work(tx.objectStore('summary'),tx.objectStore('materials')); }
    catch(error){tx.abort();reject(error);return;}
    tx.oncomplete=()=>resolve(result());
  });
}
export function makeSnapshot(scope, material, lesson, startedAt=Date.now(), id=crypto.randomUUID()){
  if(!['demo','saved'].includes(scope))throw new Error('기록 종류를 확인해 주세요.');
  return {id,scope,startedAt,lesson,...(material.plan?{plan:structuredClone(material.plan)}:{}),title:material.title,subject:material.subject||'',material:structuredClone(material)};
}
export async function recordLocal(scope, material, lesson, run=null, result=null){
  const {material:copy,...row}=makeSnapshot(scope,material,lesson,run?.startedAt,run?.id);
  return withJournal('readwrite',(summary,materials)=>{
    summary.add(row);
    materials.add(copy,row.id);
    // Use a distinct compound key in the existing store; old snapshots stay readable.
    if(scope==='demo'&&run&&result)materials.add(result,['result',row.id]);
    return ()=>row;
  });
}
export function saveDemoSummary(run,result){
  return withJournal('readwrite',(summary,materials)=>{
    const key=['result',run.id], current=materials.get(key);
    current.onsuccess=()=>{
      const stored=current.result;
      if(!stored||stored.quizTitle!==result.quizTitle||stored.quizQuestion!==result.quizQuestion)return;
      materials.put(result,key);
    };
    return ()=>{};
  });
}
export function localList(scope){
  return withJournal('readonly',summary=>{
    const request=summary.index('scope').getAll(scope);
    return ()=>request.result.sort((a,b)=>b.startedAt-a.startedAt);
  });
}
export function localRead(scope,id){
  return withJournal('readonly',(summary,materials)=>{
    const info=summary.get(id), data=materials.get(id);
    const result=scope==='demo'?materials.get(['result',id]):null;
    return ()=>info.result?.scope===scope && data.result
      ? {...info.result,material:data.result,summary:result?.result??null} : null;
  });
}
