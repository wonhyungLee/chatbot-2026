import {subjects} from './lesson-store.js';
import {readyToStart} from './plan-material.js';
import {schoolDay,offsetDay,weekOf,byDay,bySubject,nextPeriod} from './planner-data.js';
import {openPlanEditor} from './plan-editor.js';

const node=(tag,text,cls)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!=null)el.textContent=text;
  return el;
};
function button(label,cls,run,name){
  const b=node('button',label,cls);b.type='button';
  if(name)b.setAttribute('aria-label',name);
  b.addEventListener('click',run);
  return b;
}
const shortDate=date=>date?Number(date.slice(5,7))+'월 '+Number(date.slice(8))+'일':'날짜 미정';
const when=p=>p.date?shortDate(p.date)+' '+p.period+'교시':'날짜 미정';
const which=p=>p.subject+' '+p.sequence+'차시';
const hues=['mint','sky','sand','iris','rose','mint','sand','sky','rose','iris','mint','sand','sky'];
function chip(row){
  return node('span',row.subject,'lp-tag lp-'+(hues[subjects.indexOf(row.subject)]||'mint'));
}

export function renderPlanner(panel,{sources,view,dataFor,launch,onRestore,currentMaterials,toast,seed}){
  const root=node('section',null,'lp');
  panel.replaceChildren(root);
  const top=node('header',null,'lp-top');
  const source=node('select');source.setAttribute('aria-label','계획할 학급');
  if(!sources.some(s=>s.id===view.ref))view.ref=sources[0].id;
  for(const entry of sources)source.add(new Option(entry.label,entry.id,false,entry.id===view.ref));
  const reload=button('↻','lp-refresh',()=>load(),'계획 새로고침');
  const tabs=node('div',null,'lp-tabs');
  const tab=(label,mode)=>button(label,'',()=>{view.mode=mode;view.more=false;draw();});
  const dayTab=tab('시간표','day'),seriesTab=tab('교과별','subject');
  tabs.append(dayTab,seriesTab);
  const actions=node('div',null,'lp-actions');
  const ai=button('AI로 계획하기','lp-ai',()=>open(view.mode,defaults()));
  const add=button('수업 추가','lp-primary',()=>open('one',defaults()));
  actions.append(ai,add);
  const classes=node('div',null,'lp-source');classes.append(source,reload);
  top.append(tabs,classes,actions);
  const status=node('div',null,'lp-status');status.setAttribute('role','status');
  const stage=node('div',null,'lp-stage');
  root.append(top,status,stage);
  let generation=0,api,plans=[],snapshot={},busy=false;
  const valid=g=>root.isConnected&&g===generation;
  const current=()=>sources.find(s=>s.id===view.ref);
  function lock(wait){
    busy=wait;
    for(const control of [add,ai,reload,source,dayTab,seriesTab])control.disabled=wait;
    stage.inert=wait;
  }
  function tell(text,fail=false){status.textContent=text;status.classList.toggle('is-error',fail);}
  async function load(){
    const g=++generation;
    lock(true);tell('불러오는 중…');stage.replaceChildren();
    api=dataFor(view.ref);
    try{
      const data=await api.load();
      if(!valid(g))return;
      snapshot=data;plans=data.plans;
      if(!view.subject)view.subject=plans[0]?.subject||'국어';
      if(!view.date)view.date=schoolDay();
      tell('');draw();
      if(seed){const row=seed;seed=null;copy(row);}
    }catch(error){
      if(valid(g)){
        tell(error.message||'계획을 불러오지 못했어요.',true);
        stage.append(button('다시 시도','',()=>load()));
      }
    }finally{
      if(valid(g)){
        lock(false);
        if(status.classList.contains('is-error'))add.disabled=ai.disabled=dayTab.disabled=seriesTab.disabled=true;
      }
    }
  }
  source.addEventListener('change',()=>{
    view.ref=source.value;view.id=null;view.subject='';view.more=false;seed=null;load();
  });
  function defaults(period=nextPeriod(plans,view.date)){
    const day=view.mode==='day';
    return {subject:view.subject,sequence:(bySubject(plans,view.subject).at(-1)?.sequence||0)+1,
      date:day&&period?view.date:'',period:day?period:null};
  }
  function copy(material,period){
    const {title,subject,goal,keySentence,activity,firstActivity,assessment}=material;
    const base=defaults(period);
    const area=subjects.includes(subject)?subject:base.subject;
    open('one',{...base,subject:area,sequence:(bySubject(plans,area).at(-1)?.sequence||0)+1,
      title,goal,keySentence,activity,firstActivity,assessment:assessment?.question?structuredClone(assessment):null});
  }
  function saveResult(saved){
    const changed=new Set(saved.map(p=>p.id));
    plans=plans.filter(row=>!changed.has(row.id)).concat(saved);
    const first=saved[0];
    view.id=first.id;view.subject=first.subject;
    if(first.date)view.date=first.date;
    else view.mode='subject';
    if(first.period>6)view.more=true;
    tell('');draw();toast(saved.length>1?'수업 계획 '+saved.length+'개를 저장했어요.':'수업 계획을 저장했어요.');
  }
  function open(mode,initial){
    if(mode==='day')initial={...initial,date:view.date,period:initial.period||1};
    const g=generation;
    openPlanEditor({mode,initial,plans,source:current().label,valid:()=>valid(g),
      suggest:input=>api.suggest(input,plans),
      async save(rows){
        const result=await api.save(rows);
        if(valid(g))saveResult(result.plans);
      },
      async remove(id,revision){
        await api.remove(id,revision);
        if(!valid(g))return;
        plans=plans.filter(p=>p.id!==id);view.id=null;draw();toast('계획을 삭제했어요.');
      }
    });
  }
  async function execute(work){
    if(busy)return;
    const g=generation;
    lock(true);tell('처리 중…');
    try{await work(g);}
    catch(error){if(valid(g))tell(error.message||'잠시 뒤 다시 시도해 주세요.',true);}
    finally{if(valid(g))lock(false);}
  }
  function start(row){
    if(!readyToStart(row))return open('one',row);
    const demo=view.ref==='demo';
    const text=[current().label,when(row),which(row),row.title].join(' · ');
    if(!demo&&!window.confirm(text+'\n수업을 시작하고 학생들에게 알림을 보낼까요?'))return;
    execute(async g=>{
      const result=demo?await api.mark(row):await api.start(row,snapshot.materialsAppliedAt);
      if(valid(g))launch(view.ref,demo?result:row,result);
    });
  }
  function restore(){
    if(!window.confirm('학생들에게 이전 교안을 다시 보여 줄까요? 수업 계획과 기록은 그대로 남아요.'))return;
    execute(async g=>{
      const result=await api.restore(snapshot.materialsAppliedAt);
      if(valid(g)){onRestore(view.ref,result);await load();}
    });
  }
  function dateTools(host){
    const tools=node('div',null,'lp-date');
    const date=node('input');date.type='date';date.value=view.date;
    date.setAttribute('aria-label','시간표 날짜');date.min='1000-01-01';date.max='9998-12-31';
    const move=to=>{view.date=to;view.id=null;view.more=false;draw();};
    date.addEventListener('change',()=>{if(date.value&&date.validity.valid)move(date.value);});
    tools.append(date,button('오늘','lp-small',()=>move(schoolDay())),
      button('‹','lp-arrow',()=>move(offsetDay(view.date,-7)),'지난주'),
      button('›','lp-arrow',()=>move(offsetDay(view.date,7)),'다음 주'));
    const week=node('div',null,'lp-week');
    weekOf(view.date).forEach((day,i)=>{
      const rows=byDay(plans,day),label='월화수목금토일'[i];
      const btn=button(null,'',()=>move(day),shortDate(day)+' '+label+'요일 수업 '+rows.length+'개');
      btn.append(node('span',label),node('strong',Number(day.slice(8))));
      const dots=node('span',null,'lp-dots');
      for(const p of rows.slice(0,4))dots.append(node('i',null,'lp-'+hues[subjects.indexOf(p.subject)]));
      btn.append(dots);btn.setAttribute('aria-pressed',String(day===view.date));
      if(day===schoolDay())btn.setAttribute('aria-current','date');
      week.append(btn);
    });
    host.append(tools,week);
  }
  function subjectsBar(host){
    const bar=node('div',null,'lp-areas');
    for(const subject of subjects){
      const btn=button(subject,'',()=>{view.subject=subject;view.id=null;draw();});
      const count=bySubject(plans,subject).length;
      if(count)btn.append(node('small',count));
      btn.setAttribute('aria-pressed',String(view.subject===subject));
      bar.append(btn);
    }
    host.append(bar);
  }
  function select(row){
    view.id=row.id;view.subject=row.subject;draw();
    const target=root.querySelector('.lp-detail');
    if(matchMedia('(max-width:760px)').matches)target.scrollIntoView({block:'nearest'});
    else root.querySelector('.lp-row[aria-pressed=true]')?.focus({preventScroll:true});
  }
  function makeRow(row,n,selected){
    const day=view.mode==='day';
    if(!row){
      const empty=button(null,'lp-row lp-blank',()=>open('one',defaults(n)),n+'교시 수업 추가');
      empty.append(node('span',n+'교시'),node('span','＋'));return empty;
    }
    const btn=button(null,'lp-row',()=>select(row));
    btn.setAttribute('aria-pressed',String(row===selected));
    btn.append(node('span',day?n+'교시':n+'차시','lp-num'));
    if(day)btn.append(chip(row));
    btn.append(node('strong',row.title),node('span',day?nLabel(row):when(row),'lp-info'));
    if(row.lastStartedAt){const tick=node('b','✓','lp-tick');tick.setAttribute('aria-label','진행한 수업');btn.append(tick);}
    return btn;
  }
  const nLabel=row=>row.sequence+'차시';
  function detail(host,row){
    host.append(chip(row),node('span',nLabel(row)+' · '+when(row),'lp-hint'));
    const header=node('div',null,'lp-name');
    header.append(node('h2',row.title),button('편집','lp-small',()=>open('one',row)));
    host.append(header);
    const body=node('dl');
    for(const [label,value] of [['목표',row.goal],['핵심 문장',row.keySentence],['첫 활동',row.firstActivity],['활동',row.activity]]){
      if(value)body.append(node('dt',label),node('dd',value));
    }
    if(body.childElementCount)host.append(body);
    if(row.assessment){
      const quiz=node('details',null,'lp-quiz');
      quiz.append(node('summary','확인 퀴즈'),node('p',row.assessment.question));
      row.assessment.options.forEach((v,i)=>quiz.append(node('div',(i===row.assessment.answer?'✓ ':i+1+'. ')+v,i===row.assessment.answer?'lp-answer':'')));
      if(row.assessment.hint)quiz.append(node('p','힌트 · '+row.assessment.hint));
      if(row.assessment.explanation)quiz.append(node('p','해설 · '+row.assessment.explanation));
      host.append(quiz);
    }
    const controls=node('div',null,'lp-controls');
    if(!row.date){
      const pick=button('시간표에 배치','',()=>{
        const period=nextPeriod(plans,view.date);
        if(!period){tell('빈 교시가 없어요. 날짜를 변경해 주세요.',true);return;}
        open('one',{...row,date:view.date,period});
      });
      controls.append(pick);
    }else if(view.mode==='subject'){
      controls.append(button('시간표 보기','',()=>{view.date=row.date;view.mode='day';draw();}));
    }
    const ready=readyToStart(row);
    if(!ready){
      const missing=[!row.goal&&'목표',!row.keySentence&&'핵심 문장',!(row.firstActivity||row.activity)&&'활동',!row.assessment&&'퀴즈'].filter(Boolean);
      host.append(node('p','시작 전 입력 · '+missing.join(' · '),'lp-hint'));
    }
    const launchButton=button(!ready?'계획 완성하기':snapshot.active?'수업 진행 중':view.ref==='demo'?'시연 시작':'수업 시작','lp-primary',()=>start(row));
    launchButton.disabled=ready&&snapshot.active;
    controls.append(launchButton);host.append(controls);
    if(row.lastStartedAt)host.append(node('p','최근 수업 · '+schoolDay(row.lastStartedAt).replaceAll('-','.'),'lp-hint'));
  }
  function draw(){
    const day=view.mode==='day';
    dayTab.setAttribute('aria-pressed',String(day));seriesTab.setAttribute('aria-pressed',String(!day));
    ai.title=day?'하루 시간표 제안받기':'교과별 차시 제안받기';
    const left=node('section',null,'lp-board');
    const aside=node('section',null,'lp-detail');
    const rows=day?byDay(plans,view.date):bySubject(plans,view.subject);
    const selected=rows.find(p=>p.id===view.id)||rows[0];
    view.id=selected?.id;
    if(day)dateTools(left);else subjectsBar(left);
    const list=node('div',null,'lp-list');
    if(day){
      const last=Math.max(6,rows.at(-1)?.period||0);
      for(let i=1;i<=(view.more?12:last);i++)list.append(makeRow(rows.find(r=>r.period===i),i,selected));
      if(last<12)list.append(button(view.more?'접기':'＋ '+(last+1)+'~12교시','lp-more',()=>{view.more=!view.more;draw();}));
    }else{
      for(const row of rows)list.append(makeRow(row,row.sequence,selected));
      list.append(button('＋ '+view.subject+' '+defaults().sequence+'차시','lp-add',()=>open('one',defaults())));
    }
    left.append(list);
    if(selected)detail(aside,selected);
    else{
      const empty=node('div',null,'lp-empty');
      empty.append(node('h2',day?shortDate(view.date)+' 시간표':view.subject+' 수업 계획'),
        node('p',day?'빈 교시를 눌러 수업을 추가하세요.':'차시를 추가하거나 저장한 교안을 가져오세요.'));
      aside.append(empty);
    }
    const resources=node('section',null,'lp-library');
    const unassigned=plans.filter(p=>!p.date);
    if(day&&unassigned.length){
      const pool=node('details');pool.open=!selected;
      pool.append(node('summary','날짜 미정 · '+unassigned.length));
      for(const row of unassigned)pool.append(button(which(row)+' · '+row.title,'',()=>{
        const period=nextPeriod(plans,view.date);
        if(!period)return tell('선택한 날짜에 빈 교시가 없어요.',true);
        open('one',{...row,date:view.date,period});
      }));
      resources.append(pool);
    }
    const library=node('details');
    library.append(node('summary','저장한 교안 가져오기'));
    for(const material of currentMaterials())library.append(button((material.subject||'기타')+' · '+material.title,'',()=>copy(material)));
    resources.append(library);
    if(snapshot.hasPlanLayer&&!snapshot.active)resources.append(button('이전 교안으로 되돌리기','lp-revert',restore));
    aside.append(resources);stage.replaceChildren(left,aside);
  }
  load();
}
