import {quizLessonFor} from './default-lessons.js';

// Send a fixed projection of the lesson and quiz outcomes. Browser-only names,
// comments, messages, credentials and teacher decisions stay out of Solar.
const bounds={title:60,keySentence:260,examples:350,goal:160,activity:150,firstActivity:90};
export function learningRequest(materials,students,selected,mode){
  const current=materials[selected-1];
  // Quiz history uses the five working slots. A timetable plan stands alone:
  // project only its own slot, replacing the slot with its actual sequence.
  let first=selected;
  while(first>1&&!materials[first-1].plan&&!materials[first-2].plan&&quizLessonFor(materials,first)===first-1)first--;
  const lessons=materials.slice(first-1,selected).map((lesson,i)=>({id:lesson.plan?.sequence??first+i,...Object.fromEntries(
    Object.entries(bounds).map(([key,limit])=>[key,String(lesson[key]||'').slice(0,limit)]))}));
  const results=lessons.map(({id},i)=>{
    const slot=first+i;
    const r={id,first:0,retry:0,needs:0,waiting:0,reviewed:0};
    for(const student of students){
      const answers=student.attempts.filter(a=>a.lesson===slot&&!a.practice&&!a.diagnostic&&typeof a.correct==='boolean')
        .sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
      if(!answers.length)r.waiting++;
      else if(!answers.at(-1).correct){
        r.needs++;
        if(student.reviewedLessons?.includes(slot))r.reviewed++;
      }else if(answers[0].correct)r.first++;
      else r.retry++;
    }
    return r;
  });
  return {mode,selected:lessons.at(-1).id,lessons,results,...(current.plan?{subject:current.subject}:{})};
}

const el=(tag,text,cls)=>{
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(cls)node.className=cls;
  if(tag==='button')node.type='button';
  return node;
};
const sessions=new Map();
const choices=['다시 살펴보기','도움받아 설명함','스스로 설명함','새로운 예에 적용함'];
const savedDemo=new Map();
function readDecision(key,demo){
  if(demo)return savedDemo.get(key);
  try{
    const entry=JSON.parse(localStorage.getItem(key));
    if(choices.includes(entry?.evaluation))return entry;
  }catch{}
}
// Older decisions used the slot alone. Keep them visible in history but
// never infer a timetable plan from a matching slot, title or subject.
function reviewKey(prefix,slot,material){
  if(material.plan?.id)return prefix+'plan:'+material.plan.id;
  return prefix+'lesson:'+JSON.stringify([slot,material.subject,material.title]);
}
function historyEntries(prefix,demo){
  let keys;
  try{
    keys=demo?[...savedDemo.keys()]:Array.from({length:localStorage.length},(_,i)=>localStorage.key(i));
  }catch{return [];}
  return keys.filter(key=>key?.startsWith(prefix))
    .map(key=>({key,entry:readDecision(key,demo)})).filter(({entry})=>entry)
    .sort((a,b)=>(b.entry.savedAt||0)-(a.entry.savedAt||0));
}
function evidence(body){
  return JSON.stringify(body.results);
}
function decision(box,state,prefix,key,demo,body,material){
  const {subject,plan,title}=material;
  const caption=[subject,body.selected+'차시'].filter(Boolean).join(' ');
  const when=[plan?.date,plan?.period&&plan.period+'교시'].filter(Boolean).join(' ');
  const line=el('div',null,'evaluate-row');
  const label=el('label',caption+' 교사 평가');
  const select=el('select');select.append(new Option('평가 선택',''));
  for(const choice of choices)select.append(new Option(choice,choice));
  const prior=readDecision(key,demo);
  select.value=state.pending??prior?.evaluation??'';
  select.onchange=()=>{state.pending=select.value;};
  label.append(select);
  const save=el('button','평가 저장','insight-control');
  const clear=el('button','지우기','insight-clear');
  clear.setAttribute('aria-label',caption+' 평가와 저장한 제안 지우기');
  clear.hidden=!prior;
  const note=el('small',demo?'시연 중에만 유지돼요.':'이 기기의 브라우저에만 저장돼요.');
  note.setAttribute('role','status');
  const history=el('details',null,'portfolio-history');
  const draw=()=>{
    const rows=[];
    for(const {key:storedKey,entry} of historyEntries(prefix,demo)){
      const row=el('div');
      const heading=[entry.when,entry.caption||'이전 기록',entry.title].filter(Boolean).join(' · ');
      row.append(el('strong',heading+' — '+entry.evaluation));
      if(entry.insight){
        const {observation,activity,prompt,check}=entry.insight;
        row.append(el('p',observation),el('p','다음 활동 · '+activity),el('p','질문 · '+prompt),el('p','관찰 기준 · '+check));
      }
      if(storedKey===key&&(entry.evidence!==evidence(body)||entry.title!==title||entry.caption!==caption||entry.when!==when))
        row.append(el('small','저장한 뒤 수업이나 퀴즈 결과가 바뀌었어요.'));
      rows.push(row);
    }
    history.hidden=rows.length===0;
    history.replaceChildren(el('summary','저장한 포트폴리오 · '+rows.length+'건'),...rows);
  };
  draw();
  save.onclick=()=>{
    if(!select.value){note.textContent='관찰한 모습을 먼저 골라 주세요.';select.focus();return;}
    const old=readDecision(key,demo);
    const reuse=old?.title===title&&old.caption===caption&&old.evidence===evidence(body);
    const insight=state.include?state.result:reuse?old.insight:null;
    const entry={title,caption,when,savedAt:Date.now(),evaluation:select.value,evidence:evidence(body),insight};
    if(demo)savedDemo.set(key,entry);
    else try{localStorage.setItem(key,JSON.stringify(entry));}catch{note.textContent='저장할 수 없어요.';return;}
    delete state.pending;clear.hidden=false;draw();
    note.textContent=demo?'시연 포트폴리오에 담았어요.':'이 기기에 포트폴리오를 저장했어요.';
  };
  clear.onclick=()=>{
    if(demo)savedDemo.delete(key);
    else try{localStorage.removeItem(key);}catch{note.textContent='지우지 못했어요.';return;}
    delete state.pending;state.include=false;
    const accept=box.querySelector('.keep-insight input');
    if(accept){accept.checked=false;save.textContent='평가 저장';}
    select.value='';clear.hidden=true;draw();
    note.textContent=caption+' 기록을 지웠어요.';select.focus();
  };
  line.append(label,save,clear,note);box.append(line,history);
  return save;
}

// A cached draft is valid only for the exact same lesson and evidence. Polling
// may remount a panel while the model is responding.
export function mountInsight(host,{materials,students,selected,ref,student,usePlan}){
  const single=student!=null;
  const body=learningRequest(materials,students,selected,single?'portfolio':'class');
  const prefix=['choroki-review-v1',ref,single?student:'group',''].join(':');
  const material=materials[selected-1];
  const key=reviewKey(prefix,selected,material);
  const fingerprint=JSON.stringify(body);
  let state=sessions.get(key);
  if(!state||state.fingerprint!==fingerprint){
    state?.controller?.abort();
    state={fingerprint};sessions.set(key,state);
  }
  const box=el('section',null,'insight-panel');
  const top=el('div',null,'insight-top');
  const heading=el('strong',single?'학습 포트폴리오':'우리 반 맞춤 수업');
  const ask=el('button',null,'insight-control');
  top.append(heading,ask);
  const note=el('small',single?'Solar 전송 · 차시별 결과와 수업 자료만':'Solar 전송 · 학급 집계와 수업 자료만');
  const progress=el('p');progress.setAttribute('role','status');
  const content=el('div',null,'insight-output');
  box.append(top,note,progress,content);
  const save=single?decision(box,state,prefix,key,ref==='demo',body,material):null;
  host.prepend(box);
  const answered=body.results.some(r=>r.first+r.retry+r.needs);
  const render=()=>{
    if(save){
      save.disabled=Boolean(state.controller);
      save.textContent=state.result&&state.include?'평가와 제안 저장':'평가 저장';
    }
    ask.disabled=Boolean(state.controller)||!answered;
    ask.textContent=state.controller?'분석 중…':state.result?'다시 추천받기':single?'AI 활동 추천':'AI 수업 추천';
    progress.textContent=!answered?'퀴즈 응답 후 추천할 수 있어요.':
      state.controller?'기록 확인 중…':state.error||'';
    progress.hidden=!progress.textContent;
    content.replaceChildren();
    if(!state.result||state.controller)return;
    const summary=state.result;
    const rows=[[single?'관찰 근거':'학급 근거',summary.observation],[single?'다음 활동':'추천 활동',summary.activity],
      ['교사 질문',summary.prompt],['관찰 기준',summary.check]];
    for(const [name,text] of rows){
      const row=el('div');row.append(el('b',name),el('span',text));content.append(row);
    }
    content.append(el('small','퀴즈 기록과 비교 후 결정하세요.'));
    if(single){
      const keep=el('label',null,'keep-insight');
      const input=el('input');input.type='checkbox';input.checked=Boolean(state.include);
      input.onchange=()=>{
        state.include=input.checked;
        save.textContent=input.checked?'평가와 제안 저장':'평가 저장';
      };
      keep.append(input,document.createTextNode('제안도 함께 저장'));
      content.append(keep);
    }else if(!material.plan&&usePlan){
      const use=el('button',selected+'차시 교안에 반영','insight-control');
      use.onclick=()=>usePlan(summary);
      content.append(use);
    }
  };
  // Do not retain old detail panels (including their aliases) in the cache.
  if(state.controller)state.render=render;
  ask.onclick=async()=>{
    if(state.controller||!answered)return;
    state.render=render;state.controller=new AbortController();state.error='';state.include=false;state.result=null;render();
    const controller=state.controller;
    const timeout=setTimeout(()=>controller.abort(),48000);
    try{
      const res=await fetch('/api/learning-insight',{method:'POST',headers:{'content-type':'application/json'},
        body:fingerprint,signal:controller.signal});
      const data=await res.json();
      if(!res.ok||!data.insight||data.mode!=='Solar')state.error=data.error||'근거를 확인하지 못했어요. 다시 시도해 주세요.';
      else state.result=data.insight;
    }catch{state.error='추천을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.';}
    finally{
      clearTimeout(timeout);state.controller=null;
      if(sessions.get(key)===state)state.render?.();
      delete state.render;
    }
  };
  render();
  return box;
}
