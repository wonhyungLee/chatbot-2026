import {studentVoice} from './student-voice.js';

// Practice is separate from the current lesson. No student identifiers, live
// answers or marks are stored here. Only the calling screen knows the session.
let active;
export function closeCatchup(){
  if(!active)return;
  const dialog=active;
  active=null;
  if(dialog.open)dialog.close();
  dialog.remove();
}

function node(tag,text,cls){
  const item=document.createElement(tag);
  if(text)item.textContent=text;
  if(cls)item.className='cu-'+cls;
  return item;
}
function button(text,cls,handler){
  const item=node('button',text,cls);
  item.type='button';
  item.onclick=handler;
  return item;
}
function dayLabel(date){
  const [y,m,d]=date.split('-').map(Number);
  const week='일월화수목금토'[new Date(Date.UTC(y,m-1,d)).getUTCDay()];
  return y+'년 '+m+'월 '+d+'일 ('+week+')';
}
function lessonSlot(row){
  const time=Number.isFinite(row.startedAt)
    ?new Date(row.startedAt+9*3600000).toISOString().slice(11,16):'';
  return [row.period?row.period+'교시':time,row.sequence&&row.sequence+'차시'].filter(Boolean).join(' · ');
}
function focus(item){
  item.tabIndex=-1;
  item.focus({preventScroll:true});
}

// Demo lessons reuse their IDs on different days. Keep only the stage per lesson.
const progressKey=lesson=>lesson.date+':'+lesson.id;
const stageLabels={read:'핵심 확인',retry:'다시 도전',done:'복습 완료'};
function displayStage(badge,stage){
  badge.textContent=stageLabels[stage]||'';
  badge.setAttribute('data-stage',stage||'');
}

export function openCatchup({list,read,answer,onReturn,demo=false,progress=new Map()}){
  closeCatchup();
  const dialog=node('dialog',null,'review');
  active=dialog;
  dialog.setAttribute('aria-labelledby','cu-title');
  // Drop late list, material and answer responses on back, close or a new filter.
  let version=0;
  const current=ticket=>ticket===version&&dialog===active&&dialog.open&&dialog.isConnected;
  dialog.addEventListener('close',()=>{
    if(active===dialog)active=null;
    dialog.remove();
  });
  const header=node('header');
  const title=node('h2','놓친 수업');
  title.id='cu-title';
  const back=button('‹ 목록','back',showList);
  const close=button('×','close',closeCatchup);
  close.setAttribute('aria-label','닫기');
  header.append(back,title);
  if(demo)header.append(node('span','예시','subject'));
  header.append(close);

  const body=node('div',null,'body');
  const footer=node('footer');
  let completed;
  const home=button('오늘 수업으로','home',()=>{
    if(active!==dialog)return;
    closeCatchup();
    if(completed)onReturn?.(completed);
    else onReturn?.();
  });
  footer.append(home);
  dialog.append(header,body,footer);
  const filters=node('div',null,'filters');
  const date=node('input');
  date.type='date';
  date.setAttribute('aria-label','수업 날짜');
  const subject=node('select');
  subject.setAttribute('aria-label','교과');
  const all=node('option','모든 교과');
  all.value='';
  subject.append(all);
  const reset=button('초기화','reset',()=>{
    date.value='';subject.value='';
    date.focus();
    loadPage(0);
  });
  reset.hidden=true;
  filters.append(date,subject,reset);
  const guide=node('p','수업을 골라 핵심을 읽고 한 문제를 풀어 봐.','guide');
  guide.hidden=true;
  const rows=node('div',null,'list');
  const next=node('div',null,'next');
  next.setAttribute('role','status');
  const knownSubjects=new Set();
  const badges=new Map();
  let lastDay,selected,moreOffset,scroll=0;
  date.onchange=subject.onchange=()=>loadPage(0);

  function mark(lesson,stage){
    const key=progressKey(lesson);
    const previous=progress.get(key);
    if(previous==='done'||(previous==='retry'&&stage==='read'))return;
    progress.set(key,stage);
    displayStage(badges.get(key),stage);
  }
  function showList(){
    ++version;
    completed=null;
    back.hidden=true;
    footer.replaceChildren(home);
    body.replaceChildren(filters,guide,rows,next);
    body.scrollTop=scroll;
    if(selected)selected.focus({preventScroll:true});
  }
  function showMore(){
    next.replaceChildren(button('더 보기','more',()=>loadPage(moreOffset)));
  }
  async function loadPage(offset){
    const ticket=++version;
    const query={};
    if(date.value)query.date=date.value;
    if(subject.value)query.subject=subject.value;
    reset.hidden=!query.date&&!query.subject;
    if(!offset){
      selected=null;moreOffset=null;
      lastDay=null;
      badges.clear();
      guide.hidden=true;
      rows.replaceChildren();
      body.scrollTop=0;
    }
    next.textContent='수업을 찾고 있어요…';
    try{
      const page=await list(offset,query);
      if(!current(ticket))return;
      for(const name of page.subjects||page.history.map(item=>item.subject)){
        if(!name||knownSubjects.has(name))continue;
        knownSubjects.add(name);
        subject.append(node('option',name));
      }
      let first;
      for(const row of page.history){
        const key=progressKey(row);
        if(badges.has(key))continue;
        if(lastDay!==row.date){
          lastDay=row.date;
          rows.append(node('h3',dayLabel(row.date)));
        }
        const item=button(null,'row',()=>openLesson(row,item));
        const label=node('span',null,'label');
        const meta=node('small');
        const badge=node('span',null,'stage');
        badges.set(key,badge);
        displayStage(badge,progress.get(key));
        meta.append(node('span',lessonSlot(row)),badge);
        label.append(node('strong',row.title),meta);
        const arrow=node('span','›','arrow');
        arrow.setAttribute('aria-hidden','true');
        item.append(node('span',row.subject||'수업','subject'),label,arrow);
        rows.append(item);
        first??=item;
      }
      guide.hidden=!badges.size;
      next.replaceChildren();
      if(Number.isInteger(page.nextOffset)&&page.nextOffset>offset){
        moreOffset=page.nextOffset;
        showMore();
      }else{
        moreOffset=null;
        if(!badges.size)next.textContent=reset.hidden?'아직 지난 수업이 없어요.':'조건에 맞는 수업이 없어요.';
      }
      if(offset&&first)first.focus();
    }catch{
      if(current(ticket))next.replaceChildren(node('span','수업을 불러오지 못했어요.'),button('다시 시도','more',()=>loadPage(offset)));
    }
  }
  async function openLesson(row,item){
    const ticket=++version;
    // A reader can open an existing row while more rows are still in flight.
    if(moreOffset)showMore();
    if(back.hidden)scroll=body.scrollTop;
    selected=item;
    back.hidden=false;
    back.focus();
    body.replaceChildren(node('p','불러오고 있어요…','notice'));
    body.scrollTop=0;
    try{
      const lesson=await read(row.id);
      if(!current(ticket))return;
      if(lesson.id!==row.id||lesson.date!==row.date)throw new Error();
      showIdea(lesson);
      mark(lesson,'read');
    }catch{
      if(current(ticket))body.replaceChildren(node('p','수업을 열지 못했어요.','notice'),button('다시 시도','more',()=>openLesson(row,item)));
    }
  }
  function showIdea(lesson){
    ++version;
    const heading=node('h3',lesson.title,'heading');
    const info=node('p',[dayLabel(lesson.date),lesson.subject,lessonSlot(lesson)].filter(Boolean).join(' · '),'meta');
    const idea=node('section',null,'idea');
    idea.append(node('strong','핵심 정리'),node('p',lesson.keySentence||lesson.activity));
    body.replaceChildren(info,heading,idea);
    if(lesson.activity&&lesson.keySentence&&lesson.activity!==lesson.keySentence){
      const activity=node('details');
      activity.append(node('summary','그날의 활동'),node('p',lesson.activity));
      body.append(activity);
    }
    const quiz=lesson.quiz;
    if(quiz?.question&&quiz.options?.length>1){
      footer.replaceChildren(home,button('한 문제 풀기','primary',()=>showQuiz(lesson)));
    }else footer.replaceChildren(home);
    body.scrollTop=0;
    focus(heading);
  }
  function showQuiz(lesson){
    const ticket=++version;
    const quiz=lesson.quiz;
    const heading=node('h3',studentVoice(quiz.question),'heading');
    const options=node('div',null,'options');
    const feedback=node('div',null,'feedback');
    feedback.setAttribute('role','status');
    const intro=node('p','복습 퀴즈 · 점수에 들어가지 않아.','meta');
    body.replaceChildren(intro,heading,options,feedback);
    body.scrollTop=0;
    focus(heading);
    footer.replaceChildren(button('핵심 다시 보기','core',()=>showIdea(lesson)),home);
    let pending=false,solved=false;
    const choices=quiz.options.map((text,i)=>{
      const pick=button(null,'choice',()=>check(i));
      pick.append(node('span',String(i+1)),node('strong',text));
      options.append(pick);
      return pick;
    });

    async function check(i){
      const pick=choices[i];
      if(!current(ticket)||pending||solved||pick.disabled)return;
      pending=true;
      options.setAttribute('aria-busy','true');
      feedback.textContent='확인 중…';
      try{
        const result=await answer(lesson.id,i);
        if(!current(ticket))return;
        if(typeof result?.correct!=='boolean')throw new Error();
        solved=result.correct;
        mark(lesson,solved?'done':'retry');
        pick.disabled=true;
        pick.classList.add(solved?'cu-right':'cu-wrong');
        const message=solved?'맞았어! 복습을 마쳤어.': '다시 골라 볼까?';
        const explanation=solved?result.explanation:(result.hint||quiz.hint);
        feedback.className='cu-feedback '+(solved?'cu-success':'cu-hint');
        feedback.replaceChildren(node('strong',message));
        if(explanation)feedback.append(node('p',studentVoice(explanation)));
        if(solved){
          completed={title:lesson.title,subject:lesson.subject};
          choices.forEach(c=>{c.disabled=true;});
          footer.replaceChildren(button('목록 보기','list-link',showList),home);
          home.focus({preventScroll:true});
        }else{
          const retry=choices.find(c=>!c.disabled);
          retry?.focus({preventScroll:true});
        }
      }catch{
        if(!current(ticket))return;
        feedback.className='cu-feedback';
        feedback.textContent='답을 확인하지 못했어요. 다시 눌러 주세요.';
      }finally{
        if(current(ticket)){
          pending=false;
          options.setAttribute('aria-busy','false');
          feedback.scrollIntoView({block:'nearest'});
        }
      }
    }
  }

  showList();
  document.body.append(dialog);
  dialog.showModal();
  focus(title);
  loadPage(0);
  return dialog;
}
