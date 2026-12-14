const labels={open:'자유 대화',lesson:'수업 질문만',pause:'AI 일시정지'};
const clock=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const modeLabel=mode=>labels[mode]||labels.open;
const last=student=>student.sharing?student.turns?.at(-1)?.at||0:0;
const time=ms=>Number.isFinite(ms)&&ms>0?clock.format(ms):'';
function node(tag,cls,text){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!=null)el.textContent=text;
  return el;
}
function action(label,cls,click){
  const el=node('button',cls,label);
  el.type='button';
  el.addEventListener('click',click);
  return el;
}

export function openChatMonitor({number,read,update,alias,valid,source}){
  const dialog=node('dialog','cm-dialog');
  dialog.setAttribute('aria-label','AI 대화');
  const header=node('header');
  const close=action('×','cm-close',()=>dialog.close());
  close.setAttribute('aria-label','대화 창 닫기');
  close.autofocus=true;
  const refresh=action('↻','cm-refresh',()=>sync());
  refresh.setAttribute('aria-label','대화 새로고침');
  header.append(node('h2','','AI 대화'),node('span','cm-class',source),refresh,close);
  const controls=node('section','cm-controls');
  const group=node('div','cm-modes');
  group.setAttribute('role','group');group.setAttribute('aria-label','학급 전체');
  const modes=Object.entries(labels).map(([value,label])=>{
    const button=action(label,'',()=>apply(0,value));
    button.dataset.mode=value;
    return button;
  });
  const resetHint=node('small','cm-hint','반 전체에 적용하면 학생별 설정이 해제됩니다.');
  resetHint.hidden=true;
  group.append(...modes);
  controls.append(node('strong','','학급 전체'),group,resetHint);

  const grid=node('div','cm-layout');
  const sidebar=node('aside');
  const roster=node('div','cm-roster');
  roster.setAttribute('role','group');roster.setAttribute('aria-label','학생 선택');
  const count=node('strong');
  const chooser=node('select','cm-chooser');
  chooser.setAttribute('aria-label','학생 선택');
  chooser.addEventListener('change',()=>select(Number(chooser.value)));
  sidebar.append(count,roster,chooser);
  const panel=node('section','cm-panel');
  const detail=node('div','cm-detail');
  const title=node('h3');
  const sharing=node('span','cm-sharing');
  const mode=node('select','cm-select');
  mode.setAttribute('aria-label','학생별 대화 설정');
  const inherit=new Option('학급 설정 따르기','inherit');
  mode.add(inherit);
  for(const [value,label] of Object.entries(labels))mode.add(new Option(label,value));
  mode.addEventListener('change',()=>apply(chosen,mode.value));
  detail.append(title,sharing,mode);
  const feed=node('div','cm-feed');
  feed.tabIndex=0;feed.setAttribute('role','region');feed.setAttribute('aria-label','공유한 대화');
  const note=node('small','cm-note','이번 수업에서 공유한 최근 질문과 답변 최대 6쌍');
  panel.append(detail,feed,note);
  grid.append(sidebar,panel);
  const status=node('p','cm-status','불러오는 중…');status.setAttribute('role','status');
  dialog.append(header,controls,grid,status);
  controls.hidden=grid.hidden=true;

  let chosen=number||null,overview=null,session=null,stamp='',serial=0,writing=false,reading=false;
  const rows=new Map();
  function studentName(n){
    const text=alias(n);
    const padded=String(n).padStart(2,'0');
    return text&&!/^학생\s*\d+$/.test(text)?padded+' '+text:padded+'번';
  }
  function clear(message){
    overview=null;stamp='';
    rows.clear();roster.replaceChildren();chooser.replaceChildren();feed.replaceChildren();
    title.textContent=sharing.textContent=count.textContent='';
    controls.hidden=grid.hidden=true;
    status.textContent=message;
  }
  function select(n){
    chosen=n;
    if(overview)render(overview);
  }
  function renderFeed(student){
    // Never display old turns if sharing has just been turned off.
    const turns=student?.sharing?(student.turns||[]).slice(-6):[];
    const previousOwner=feed.dataset.number;
    const nextStamp=JSON.stringify([student?.number,student?.sharing,turns]);
    if(nextStamp===stamp)return;
    stamp=nextStamp;
    const previousTop=feed.scrollTop;
    const follow=String(chosen)!==previousOwner||feed.scrollHeight-previousTop-feed.clientHeight<28;
    const anchor=Array.from(feed.children).find(child=>child.offsetTop>=previousTop);
    const gap=anchor?anchor.offsetTop-previousTop:0;
    feed.dataset.number=String(chosen);
    feed.replaceChildren();
    if(!turns.length){
      const message=!student?'학생이 없어요.':student.sharing?'아직 공유한 대화가 없어요.':'대화를 공유하지 않고 있어요.';
      feed.append(node('p','cm-empty',message));
    }
    for(const turn of turns){
      const block=node('article');block.dataset.at=String(turn.at);
      const meta=node('small','cm-time',time(turn.at));
      const question=node('p','cm-question',turn.question);
      const answer=node('p','cm-answer',turn.answer);
      question.setAttribute('aria-label','학생 질문');
      answer.setAttribute('aria-label','초록이 답변');
      block.append(meta,question,answer);feed.append(block);
    }
    const same=anchor&&Array.from(feed.children).find(child=>child.dataset.at===anchor.dataset.at);
    feed.scrollTop=follow?feed.scrollHeight:same?same.offsetTop-gap:previousTop;
  }
  function render(data){
    overview=data;
    status.textContent='';
    grid.hidden=controls.hidden=false;
    const people=data.students.slice().sort((a,b)=>Number(b.sharing)-Number(a.sharing)||last(b)-last(a)||a.number-b.number);
    const selected=people.find(s=>s.number===chosen)||people[0];
    const first=!rows.size;
    chosen=selected?.number??null;
    const overrides=people.some(s=>s.override&&s.override!=='inherit');
    resetHint.hidden=!overrides;
    for(const button of modes){
      button.setAttribute('aria-pressed',String(data.mode===button.dataset.mode));
    }
    count.textContent='공유 중 '+people.filter(s=>s.sharing).length+' / '+people.length;
    const numbers=new Set(people.map(s=>s.number));
    for(const [n,row] of rows){
      if(numbers.has(n))continue;
      row.button.remove();row.option.remove();rows.delete(n);
    }
    // Keep the original list order while the teacher reviews the class.
    for(const s of people){
      const n=s.number;
      if(!rows.has(n)){
        const button=action('','cm-student',()=>select(n));
        const name=node('strong'),meta=node('small'),option=new Option('',String(n));
        button.append(name,meta);roster.append(button);chooser.add(option);
        rows.set(n,{button,name,meta,option});
      }
      const {button,name,meta,option}=rows.get(n);
      const nickname=studentName(n);
      const marker=s.sharing?'공유 중':'미공유';
      const override=s.override&&s.override!=='inherit'?modeLabel(s.override):'';
      const caption=[nickname,marker,override].filter(Boolean).join(' · ');
      if(name.textContent!==nickname)name.textContent=nickname;
      const summary=override||time(last(s))||marker;
      if(meta.textContent!==summary)meta.textContent=summary;
      if(option.text!==caption)option.text=caption;
      button.classList.toggle('is-sharing',s.sharing);
      button.classList.toggle('is-exception',Boolean(override));
      button.setAttribute('aria-pressed',String(n===chosen));
      button.setAttribute('aria-label',caption);
    }
    if(chooser.value!==String(chosen))chooser.value=String(chosen);
    if(first&&chosen)rows.get(chosen).button.scrollIntoView({block:'nearest'});
    detail.hidden=!selected;
    if(selected){
      title.textContent=studentName(chosen);
      sharing.textContent=selected.sharing?'공유 중':'미공유';
      sharing.classList.toggle('is-sharing',selected.sharing);
      const caption='학급 · '+modeLabel(data.mode);
      if(inherit.text!==caption)inherit.text=caption;
      if(mode.value!==(selected.override||'inherit'))mode.value=selected.override||'inherit';
      mode.disabled=data.mode==='pause';
    }
    renderFeed(selected);
  }

  function guard(){
    if(!dialog.open||!dialog.isConnected)return false;
    if(!valid()){
      clear('수업이 바뀌었어요. 대화 창을 다시 열어 주세요.');
      return false;
    }
    return true;
  }
  async function sync(change){
    if(!guard()||writing||(!change&&reading)||document.hidden)return;
    const request=++serial;
    reading=!change;writing=Boolean(change);
    if(writing){controls.inert=grid.inert=true;refresh.disabled=true;}
    let timeout;
    try{
      const waiting=new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error('timeout')),12000);});
      const result=await Promise.race([change?update(change.n,change.value,session):read(),waiting]);
      if(request!==serial||!guard())return;
      if(!result?.startedAt||!Array.isArray(result.students)||result.active===false||
          (session!==null&&result.startedAt!==session)){
        clear('수업이 끝났거나 바뀌었어요.');
        return;
      }
      session=result.startedAt;
      render(result);
    }catch{
      if(request===serial&&guard())clear(change?'설정을 확인하지 못했어요. 새로고침해 주세요.':'대화를 불러올 수 없어요. 새로고침해 주세요.');
    }finally{
      clearTimeout(timeout);
      if(request===serial){
        writing=reading=false;
        controls.inert=grid.inert=refresh.disabled=false;
      }
    }
  }
  function apply(n,value){
    if(!guard()||!overview||writing)return;
    if(n===0){
      if(!resetHint.hidden&&!window.confirm('학생별 설정을 해제하고 반 전체에 적용할까요?'))return;
      if(resetHint.hidden&&value===overview.mode)return;
    }
    void sync({n,value});
  }
  function visibility(){
    if(document.hidden){
      serial++;reading=writing=false;
      refresh.disabled=controls.inert=grid.inert=false;
      clear('');
    }else void sync();
  }
  document.body.append(dialog);dialog.showModal();
  const poll=setInterval(()=>void sync(),5000);
  document.addEventListener('visibilitychange',visibility);
  dialog.addEventListener('close',()=>{
    serial++;clearInterval(poll);
    document.removeEventListener('visibilitychange',visibility);
    clear('');dialog.remove();
  },{once:true});
  void sync();
  return dialog;
}
