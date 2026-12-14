import { subjects } from './lesson-store.js';
import { normalizePlan, checkConflicts } from './plan-rules.js';

const today=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10);
const periods=Array.from({length:12},(_,i)=>i+1);
const notes={
  'not-configured':'Solar 미연결','busy':'Solar 요청이 많아요','timeout':'Solar 응답 지연',
  'invalid-response':'Solar 결과 확인 필요','unavailable':'Solar 연결 실패'
};

function el(name,cls='',text=''){
  const node=document.createElement(name);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
}
function button(text,cls,click){
  const b=el('button',cls,text);
  b.type='button';b.addEventListener('click',click);
  return b;
}
function field(parent,label,node){
  const wrap=el('label');
  wrap.append(el('span','',label),node);parent.append(wrap);
  return node;
}
function textInput(value,maxLength,rows=0,placeholder=''){
  const input=el(rows?'textarea':'input');
  if(rows)input.rows=rows;
  input.value=value??'';input.maxLength=maxLength;input.placeholder=placeholder;
  return input;
}
function choose(values,value,suffix=''){
  const select=el('select');
  for(const key of values)select.add(new Option(key===''?'미정':key+suffix,String(key)));
  select.value=String(value??'');
  return select;
}
function disclosure(label,open=false){
  const group=el('details','pe-part');
  group.append(el('summary','',label));group.open=open;
  return group;
}

function nextSequence(plans,subject,exclude){
  let max=0;
  for(const item of plans)if(item.subject===subject&&(!exclude||item.id!==exclude))max=Math.max(max,item.sequence);
  return max+1;
}

// The date and period always travel together. Clearing either unschedules the
// lesson while its place in the subject sequence stays intact.
function timing(parent,initial,plans,mode,otherRows=()=>[]){
  const group=el('div','pe-timing pe-'+mode);
  parent.append(group);
  const fallback=subjects.includes(initial.subject)?initial.subject:'국어';
  const subject=choose(subjects,fallback);
  const sequence=el('input');
  sequence.type='number';sequence.min=1;sequence.max=9999;
  sequence.value=initial.sequence??nextSequence(plans,fallback,initial.id);
  if(mode!=='day'){
    field(group,'교과',subject);field(group,mode==='subject'?'시작 차시':'차시',sequence);
    subject.addEventListener('change',()=>{
      sequence.value=subject.value===initial.subject&&initial.id?initial.sequence:nextSequence([...plans,...otherRows()],subject.value,initial.id);
    });
  }
  const date=el('input');
  date.type='date';date.value=initial.date||(mode==='day'?today():'');
  const period=choose(mode==='day'?periods:['',...periods],date.value?(initial.period||1):'','교시');
  if(mode!=='subject'){
    field(group,'날짜',date);field(group,mode==='day'?'시작 교시':'교시',period);
    date.addEventListener('change',()=>{
      if(!date.value&&mode==='one')period.value='';
      if(date.value&&!period.value){
        const occupied=[...plans,...otherRows()].filter(p=>p.date===date.value&&(!initial.id||p.id!==initial.id));
        period.value=periods.find(n=>!occupied.some(p=>p.period===n))||1;
      }
    });
    period.addEventListener('change',()=>{
      if(!period.value)date.value='';
      else if(!date.value)date.value=today();
    });
  }
  const count=choose(periods.slice(0,8),initial.count||(mode==='day'?6:3),'개');
  if(mode!=='one')field(group,'수업 개수',count);
  return ()=>({
    subject:subject.value,sequence:Number(sequence.value),
    date:mode==='subject'?'':date.value,period:mode==='subject'?null:Number(period.value)||null,
    ...(mode==='one'?{}:{count:Number(count.value)})
  });
}

function quizEditor(parent,assessment,index){
  const box=disclosure('확인 퀴즈');
  parent.append(box);
  const question=field(box,'질문',textInput(assessment?.question,400,2));
  const list=el('div','pe-choices');
  const controls=el('div','pe-choice-tools');
  const add=button('보기 추가','',()=>{appendChoice('');rows.at(-1).input.focus();});
  const minus=button('보기 삭제','',()=>{
    if(rows.length<=2)return;
    const last=rows.pop();
    last.wrap.remove();
    if(last.radio.checked)rows[0].radio.checked=true;
    sync();
  });
  controls.append(el('span','','정답 선택'),minus,add);box.append(controls,list);
  const rows=[];
  function sync(){minus.disabled=rows.length<=2;add.disabled=rows.length>=5;}
  function appendChoice(value){
    const number=rows.length+1;
    const wrap=el('div','pe-choice');
    const radio=el('input');radio.type='radio';radio.name='pe-answer-'+index;
    radio.checked=number-1===(assessment?.answer??0);
    radio.setAttribute('aria-label',number+'번 정답');
    const input=textInput(value,240,0,number+'번 보기');
    input.setAttribute('aria-label',number+'번 보기');
    wrap.append(radio,input);list.append(wrap);
    rows.push({wrap,radio,input});sync();
  }
  for(const value of assessment?.options||['',''])appendChoice(value);
  const pair=el('div','pe-pair');box.append(pair);
  const hint=field(pair,'힌트',textInput(assessment?.hint,600,2));
  const explanation=field(pair,'해설',textInput(assessment?.explanation,600,2));
  const omit=el('input');omit.type='checkbox';omit.checked=!assessment;
  const toggle=el('label','pe-check');
  toggle.append(omit,'퀴즈 없이 저장');box.append(toggle);
  box.addEventListener('input',event=>{if(event.target!==omit)omit.checked=false;});
  return ()=>{
    if(omit.checked)return null;
    const filled=rows.filter(row=>row.input.value.trim());
    return {question:question.value,options:filled.map(r=>r.input.value),
      answer:filled.findIndex(r=>r.radio.checked),hint:hint.value,explanation:explanation.value};
  };
}

function lessonEditor(parent,initial,plans,index,preview,otherRows){
  const readTiming=timing(parent,initial,plans,'one',otherRows);
  const title=field(parent,'수업 제목',textInput(initial.title,80,0,'예) 분수의 나눗셈'));
  const content=disclosure('수업 내용',preview);
  parent.append(content);
  const fields=[
    ['goal','목표'],['keySentence','핵심 문장'],['firstActivity','첫 활동'],['activity','활동']
  ].map(([key,label])=>[key,field(content,label,textInput(initial[key],1800,key==='activity'?3:2))]);
  const quiz=quizEditor(parent,initial.assessment,index);
  const reference=initial.id?{id:initial.id,revision:initial.revision}:{};
  const basic=()=>({...reference,...readTiming(),title:title.value.trim()});
  const read=()=>{
    const material=Object.fromEntries(fields.map(([key,input])=>[key,input.value]));
    try{return normalizePlan({...basic(),...material,assessment:quiz()});}
    catch(error){
      if(/퀴즈|풀이|힌트/.test(error.message))parent.querySelectorAll('.pe-part')[1].open=true;
      throw error;
    }
  };
  return {basic,read,title,content};
}

function proposal(parent,item,plans,index,onChange,otherRows){
  const card=el('section','pe-card');
  const include=el('input');include.type='checkbox';include.checked=true;
  const fold=el('details','pe-fold'), summary=el('summary'),body=el('div','pe-body');
  const stamp=el('span','pe-stamp'),heading=el('strong');
  summary.append(stamp,heading);fold.append(summary,body);card.append(include,fold);parent.append(card);
  const editor=lessonEditor(body,item,plans,index,true,otherRows);
  function sync(){
    const p=editor.basic();
    stamp.textContent=(p.period?p.date.slice(5).replace('-','/')+' '+p.period+'교시 · ':'')+p.subject+' '+p.sequence+'차시';
    heading.textContent=p.title||'제목 입력';
    include.setAttribute('aria-label',stamp.textContent+' 저장');
  }
  sync();body.addEventListener('input',sync);body.addEventListener('change',sync);
  include.addEventListener('change',()=>{
    card.classList.toggle('pe-omitted',!include.checked);
    if(!include.checked)fold.open=false;
    onChange();
  });
  return {include,basic:editor.basic,read:editor.read,fold};
}

export function openPlanEditor({mode='one',initial={},plans=[],suggest,save,remove,source='',valid=()=>true}){
  const single=mode==='one',day=mode==='day';
  const dialog=el('dialog','pe-dialog');
  dialog.setAttribute('aria-labelledby','pe-heading');
  const header=el('header'),caption=el('div');
  const title=el('h2');title.id='pe-heading';
  const heading=single?(initial.id?'계획 편집':'수업 추가'):day?'하루 시간표 계획':'교과별 차시 계획';
  title.textContent=heading;
  caption.append(el('small','',source),title);
  const close=button('×','pe-close',()=>dialog.close());
  close.setAttribute('aria-label','수업 계획 닫기');header.append(caption,close);
  const scroll=el('div','pe-scroll');
  const draft=el('fieldset','pe-draft'),preview=el('fieldset','pe-preview');
  preview.hidden=true;scroll.append(draft,preview);
  const message=el('p','pe-message');message.setAttribute('role','status');
  const footer=el('footer');
  dialog.append(header,scroll,message,footer);
  let busy=false,proposals=[];
  const manual=single?lessonEditor(draft,initial,plans,'manual',false):null;
  const readBatch=single?null:timing(draft,initial,plans,mode);
  const ai=el('div','pe-ai');
  const placeholder=single?'수업 주제나 원하는 활동을 적으세요':day?'1교시 국어 글의 요지\n2교시 수학 분수의 나눗셈\n3교시 과학 전기 회로':'분수의 나눗셈을 그림에서 식으로 연결하기';
  const topic=field(ai,'수업 요청',textInput(initial.topic,2400,single?2:4,placeholder));
  const notice=el('small','pe-notice','요청 내용과 일정, 관련 수업 제목을 Solar에 보내요. 개인정보는 빼 주세요.');
  notice.id='pe-notice';
  topic.setAttribute('aria-describedby',notice.id);
  ai.append(notice);
  const generate=button('계획 제안받기','pe-generate',request);
  generate.setAttribute('aria-describedby',notice.id);
  if(single){ai.append(generate);draft.insertBefore(ai,manual.content);}
  else draft.append(ai);
  const commit=button('저장','pe-save',submit),back=button('이전','',previous);
  const cancel=button('취소','',()=>dialog.close());
  const erase=button('삭제','pe-remove',destroy);
  function renderActions(){
    if(!preview.hidden){
      const n=proposals.filter(p=>p.include.checked).length;
      commit.textContent=single?'저장':n+'개 저장';commit.disabled=!n;
      footer.replaceChildren(back,commit);
    }else if(single){
      commit.textContent='저장';commit.disabled=false;
      footer.replaceChildren(...(initial.id?[erase]:[]),cancel,commit);
    }else footer.replaceChildren(cancel,generate);
  }
  function previous(){
    message.textContent='';title.textContent=heading;
    preview.hidden=true;draft.hidden=false;scroll.scrollTop=0;
    renderActions();topic.focus();
  }
  function review(response){
    if(!response?.plans?.length||single&&response.plans.length!==1)throw new Error('제안할 수업이 없어요.');
    preview.replaceChildren();
    title.textContent=response.mode==='solar'?'AI 수업 계획 검토':'기본 수업 계획 검토';
    if(response.mode!=='solar'){
      preview.append(el('div','pe-fallback',notes[response.reason]||'기본 자료로 만들었어요.'));
    }
    proposals=response.plans.map((row,i)=>{
      // An AI response can never change which row will be updated.
      const item={...row,id:single?initial.id:undefined,revision:single?initial.revision:undefined};
      const otherRows=()=>proposals.filter((p,j)=>j!==i&&p.include.checked).map(p=>p.basic());
      return proposal(preview,item,plans,i,renderActions,otherRows);
    });
    if(single){
      proposals[0].fold.open=true;
      proposals[0].include.hidden=true;
    }
    draft.hidden=true;preview.hidden=false;scroll.scrollTop=0;
    renderActions();
  }
  function check(){
    if(!valid())throw new Error('학급이 바뀌었어요. 계획을 다시 열어 주세요.');
  }
  async function run(label,work,canCancel=false){
    if(busy)return;
    busy=true;draft.disabled=preview.disabled=true;footer.inert=true;close.disabled=!canCancel;
    message.classList.remove('pe-error');message.textContent=label;
    dialog.setAttribute('aria-busy','true');
    try{
      check();
      await work();
      message.textContent='';
    }catch(error){
      message.classList.add('pe-error');
      message.textContent=error?.message||'다시 시도해 주세요.';
    }finally{
      busy=false;draft.disabled=preview.disabled=false;footer.inert=false;close.disabled=false;
      dialog.removeAttribute('aria-busy');
    }
  }
  function request(){
    const {title:lessonTitle,...base}=single?manual.basic():readBatch();
    const prompt=[lessonTitle?'제목: '+lessonTitle:'',topic.value.trim()].filter(Boolean).join('\n');
    return run('수업 계획을 만들고 있어요…',async()=>{
      if(prompt.length>2400)throw new Error('요청을 '+(prompt.length-2400)+'자 줄여 주세요.');
      const response=await suggest({mode,count:1,...base,topic:prompt});
      if(!dialog.open)return;
      check();review(response);
    },true);
  }
  function submit(){
    return run('저장 중…',async()=>{
      const rows=preview.hidden?[manual.read()]:proposals.filter(p=>p.include.checked).map(p=>{
        try{return p.read();}
        catch(error){p.fold.open=true;p.fold.scrollIntoView({block:'nearest'});throw error;}
      });
      const updated=new Set(rows.map(row=>row.id).filter(Boolean));
      checkConflicts([...plans.filter(p=>!updated.has(p.id)),...rows]);
      await save(rows);
      dialog.close();
    });
  }
  function destroy(){
    if(window.confirm('이 수업 계획을 삭제할까요?'))return run('삭제 중…',async()=>{
      await remove(initial.id,initial.revision);dialog.close();
    });
  }
  renderActions();
  dialog.addEventListener('cancel',e=>{if(close.disabled)e.preventDefault();});
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);
  (single?manual.title:topic).autofocus=true;
  dialog.showModal();
  return dialog;
}
