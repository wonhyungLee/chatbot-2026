const zone = 'Asia/Seoul';
const dayFormat = new Intl.DateTimeFormat('sv-SE', {timeZone:zone, year:'numeric', month:'2-digit', day:'2-digit'});
const timeFormat = new Intl.DateTimeFormat('en-GB', {timeZone:zone, hour:'2-digit', minute:'2-digit'});
const monthLabel = month => month.slice(0,4)+'년 '+Number(month.slice(5,7))+'월';
const dayLabel = day => monthLabel(day)+' '+Number(day.slice(8))+'일';
const slotLabel = row => (row.plan?.period?row.plan.period+'교시 · ':'')+(row.plan?.sequence||row.lesson)+'차시';
const normalize = s => s.normalize('NFKC').toLowerCase().replace(/\s+/gu,'');

export function indexJournal(records) {
  return records.filter(r => Number.isFinite(r.startedAt) && !isNaN(new Date(r.startedAt)))
    .map(r => ({...r, day:dayFormat.format(r.startedAt), time:timeFormat.format(r.startedAt),
      key:normalize([r.subject,r.title,slotLabel(r)].join(' '))}))
    .sort((a,b) => b.startedAt-a.startedAt);
}

export function filterJournal(rows, search, datePrefix='') {
  const words = search.trim().split(/\s+/u).map(normalize);
  return rows.filter(r => r.day.startsWith(datePrefix) && words.every(w => r.key.includes(w)));
}

export function journalMonth(month, rows, offset=0) {
  const [year,m] = month.split('-').map(Number);
  const start = new Date(Date.UTC(year,m-1+offset,1));
  const key = start.toISOString().slice(0,7);
  const counts = Array(new Date(Date.UTC(year,m+offset,0)).getUTCDate()).fill(0);
  for (const r of rows) if (r.day.startsWith(key)) counts[Number(r.day.slice(8))-1]++;
  return {key, weekday:start.getUTCDay(), counts};
}

function element(tag, value, className) {
  const el=document.createElement(tag);
  if(className)el.className=className;
  if(value!=null)el.textContent=value;
  if(tag==='button')el.type='button';
  return el;
}

// In a connected unit the class may have reviewed yesterday's quiz.
// Keep today's assessment intact and use the reviewed quiz only for the warm-up.
export function journalFollowUp(material, summary) {
  if(!summary?.answered)return null;
  const {subject,title,goal,keySentence,activity,assessment}=material;
  const topic=summary.quizQuestion||summary.quizTitle||title;
  const lead='지난 퀴즈를 다시 살펴봐요. “'+topic+'”';
  const task=summary.needs && summary.topWrong?.text
    ? '다음 답이 왜 틀렸는지 근거를 찾아 짝에게 설명해요. “'+summary.topWrong.text+'”'
    : summary.needs ? '짝과 함께 단서를 하나씩 찾고, 답을 고른 까닭을 말해요.'
    : summary.retryCorrect ? '힌트 없이 다시 풀고, 어떤 단서가 도움이 됐는지 짝에게 설명해요.'
    : '같은 개념을 쓸 수 있는 다른 예를 찾아 짝에게 설명해요.';
  return {subject,title,goal,keySentence,activity,assessment:structuredClone(assessment),
    firstActivity:lead+'\n'+task};
}

function showSummary(body, material, summary, onFollowUp){
  if(!summary)return;
  if(!summary.answered){
    body.append(element('p','이 수업에서 받은 퀴즈 답안이 없어요.','journal-no-answers'));
    return;
  }
  const card=element('section',null,'journal-report');
  const head=element('div',null,'journal-report-head');
  head.append(element('h4','퀴즈 결과'),element('span','응답 '+summary.answered+'명','journal-tag'));
  card.append(head);
  if(summary.quizTitle && (summary.quizTitle!==material.title || summary.quizQuestion!==material.assessment?.question)){
    card.append(element('p','복습 퀴즈 · '+summary.quizTitle,'journal-reviewed'));
    if(summary.quizQuestion)card.append(element('strong',summary.quizQuestion));
  }
  const bar=element('div',null,'journal-report-bar');
  bar.setAttribute('aria-hidden','true');
  const stats=element('dl',null,'journal-report-stats');
  for(const [key,label] of [['firstCorrect','첫 시도 정답'],['retryCorrect','재도전 정답'],['needs','보충 추천']]){
    const count=summary[key];
    if(count){
      const part=element('span',null,'journal-'+key);
      part.style.flexGrow=String(count);
      bar.append(part);
    }
    const pair=element('div',null,'journal-'+key);
    pair.append(element('dt',label),element('dd',count+'명'));
    stats.append(pair);
  }
  card.append(bar,stats);
  if(summary.topWrong?.text){
    const wrong=element('p',null,'journal-common');
    wrong.append(element('strong','첫 시도 최다 오답 · '+summary.topWrong.count+'명'),element('span',summary.topWrong.text));
    card.append(wrong);
  }
  if(onFollowUp){
    const draft=journalFollowUp(material,summary);
    const action=element('div',null,'journal-follow-up');
    const preview=element('details');
    preview.append(element('summary','첫 활동 미리보기'),element('p',draft.firstActivity));
    const button=element('button','다음 수업에 넣기');
    button.title='첫 활동을 바꾼 새 수업 계획을 열어요. 내용을 확인한 뒤 저장하세요.';
    button.onclick=()=>onFollowUp(draft);
    action.append(preview,button);
    card.append(action);
  }
  body.append(card);
}

function showMaterial(body, material) {
  const facts=element('dl');
  const fields=[['목표','goal'],['핵심 문장','keySentence'],['예시','examples'],['첫 활동','firstActivity'],['수업 활동','activity'],['거꾸로 설명하기','reversePrompt']];
  for(const [name,field] of fields)if(material[field])facts.append(element('dt',name),element('dd',material[field]));
  body.append(facts);
  const q=material.assessment;
  if(q?.question && Array.isArray(q.options)){
    const quiz=element('section',null,'journal-quiz');
    quiz.append(element('h4','확인 퀴즈'),element('strong',q.question));
    const choices=element('ol');
    q.options.forEach((value,i)=>{
      const li=element('li',value);
      if(i===q.answer)li.append(element('b','정답','journal-tag'));
      choices.append(li);
    });
    quiz.append(choices);
    if(q.hint)quiz.append(element('p','힌트 · '+q.hint));
    if(q.explanation)quiz.append(element('p','해설 · '+q.explanation));
    body.append(quiz);
  }
  const extra=element('dl');
  for(const [name,field] of [['성취기준','curriculum'],['쉬운 설명','studentLanguage'],['예상 오개념','misconceptions'],['보충 문제','supplementProblem'],['다음 발문','nextPrompt']]){
    if(material[field])extra.append(element('dt',name),element('dd',material[field]));
  }
  if(extra.childElementCount){
    const details=element('details');
    details.append(element('summary','성취기준·학습 지원'),extra);
    body.append(details);
  }
}

export function renderJournal(panel,{sources,initial,list,read,reuse,followUp}){
  const root=element('section',null,'journal');
  root.innerHTML=`
    <header class="journal-tools">
      <h2>수업 기록</h2>
      <select aria-label="기록 종류와 학급"></select>
      <input type="search" placeholder="교과·제목·차시 검색" aria-label="교과·제목·차시 검색" />
    </header>
    <div class="journal-layout">
      <section class="journal-calendar" aria-label="수업 달력">
        <header><button type="button" aria-label="이전 달">‹</button>
          <select aria-label="기록을 볼 달"></select><button type="button" aria-label="다음 달">›</button>
        </header>
        <div class="journal-week" aria-hidden="true"></div>
        <div class="journal-days"></div>
      </section>
      <section class="journal-results">
        <header><h3 aria-live="polite"></h3><button type="button" title="검색어와 날짜 선택 해제">전체 보기</button></header>
        <div class="journal-list"></div>
      </section>
    </div>
    <dialog aria-labelledby="journal-title">
      <header><div><small></small><h3 id="journal-title"></h3></div><button type="button" aria-label="기록 닫기" autofocus>×</button></header>
      <article tabindex="0"></article>
      <footer><label>복사할 차시<select></select></label><button type="button">초안으로 복사</button></footer>
    </dialog>`;
  panel.replaceChildren(root);
  const find=sel=>root.querySelector(sel);
  const source=find('.journal-tools select'), search=find('input'), calendar=find('.journal-days');
  const monthSelect=find('.journal-calendar select'), results=find('.journal-list'), heading=find('.journal-results h3');
  const resetButton=find('.journal-results header button'), picker=find('.journal-calendar');
  const dialog=find('dialog'), body=find('article'), footer=find('footer'), slot=find('footer select');
  const today=dayFormat.format(Date.now()), current=today.slice(0,7);
  const kind=()=>sources.find(item=>item.id===source.value)?.kind;
  let rows=[], month=current, period='', request=0, detailRequest=0;
  for(const item of sources){
    const label=item.kind==='class'?'학급 · '+item.label:item.label;
    source.add(new Option(label,item.id,false,item.id===initial));
  }
  for(const label of '일월화수목금토')find('.journal-week').append(element('span',label));
  for(let i=1;i<=5;i++)slot.add(new Option(i+'차시',String(i-1)));
  find('dialog header button').onclick=()=>dialog.close();

  function retry(host, message, action){
    const btn=element('button','다시 시도');
    btn.onclick=action;
    host.replaceChildren(element('p',message,'journal-empty'),btn);
  }
  async function openRecord(row){
    const version=++detailRequest;
    const dateName=kind()==='saved'?'교안 저장':kind()==='demo'?'시연 시작':'수업 시작';
    find('dialog small').textContent=[dateName,dayLabel(row.day)+' '+row.time,row.subject,slotLabel(row),row.plan?.date&&row.plan.date!==row.day?'예정일 '+dayLabel(row.plan.date):''].filter(Boolean).join(' · ');
    find('#journal-title').textContent=row.title;
    footer.hidden=true;
    body.textContent='불러오는 중…';
    if(!dialog.open)dialog.showModal();
    const valid=()=>version===detailRequest && dialog.open && root.parentNode===panel;
    try{
      const ref=source.value;
      const {material,summary}=await read(ref,row.id);
      if(!valid())return;
      body.replaceChildren();
      showSummary(body,material,summary,followUp && (draft=>{
        if(valid() && source.value===ref)followUp(ref,draft);
      }));
      showMaterial(body,material);
      body.scrollTop=0;
      slot.value=String(row.lesson-1);
      find('footer button').onclick=()=>reuse(structuredClone(material),Number(slot.value));
      footer.hidden=false;
    }catch{
      if(valid())retry(body,'기록을 열 수 없어요.',()=>openRecord(row));
    }
  }

  function drawCalendar(matches){
    const {weekday,counts}=journalMonth(month,matches);
    const choices=new Set([current,month,...matches.map(row=>row.day.slice(0,7))]);
    monthSelect.replaceChildren();
    for(const key of [...choices].sort().reverse())monthSelect.add(new Option(monthLabel(key),key,false,key===month));
    calendar.replaceChildren();
    counts.forEach((count,i)=>{
      const day=month+'-'+String(i+1).padStart(2,'0');
      const button=element('button',i+1);
      if(!i)button.style.gridColumnStart=String(weekday+1);
      button.disabled=!count;
      button.setAttribute('aria-label',dayLabel(day)+' · '+count+'건');
      button.setAttribute('aria-pressed',String(day===period));
      if(day===today)button.setAttribute('aria-current','date');
      if(count)button.append(element('small',count>99?'99+':count+'건'));
      button.onclick=()=>{
        period=period===day?month:day;
        draw();
        calendar.children[i].focus({preventScroll:true});
      };
      calendar.append(button);
    });
  }

  function draw(matches=filterJournal(rows,search.value)){
    const visible=period ? matches.filter(row=>row.day.startsWith(period)) : matches;
    drawCalendar(matches);
    const title=!period?'전체 기간':period.length===7?monthLabel(period):dayLabel(period);
    heading.textContent=title+' · '+visible.length+'건';
    results.replaceChildren();
    if(!visible.length){
      const empty=kind()==='saved'?'‘교안 편집’에서 저장한 교안이 여기에 표시돼요.':
        kind()==='demo'?'이 기기에서 시연을 시작하면 기록이 남아요.':'이 학급에서 수업을 시작하면 기록이 남아요.';
      results.append(element('p',rows.length?'조건에 맞는 기록이 없어요.':empty,'journal-empty'));
      return;
    }
    let position=0;
    function more(){
      const end=Math.min(visible.length,position+24);
      for(;position<end;position++){
        const row=visible[position];
        if(period.length!==10 && row.day!==visible[position-1]?.day)results.append(element('h4',dayLabel(row.day)));
        const button=element('button',null,'journal-row');
        button.append(element('time',row.time),element('span',row.subject||slotLabel(row),'journal-tag'),
          element('strong',row.title));
        if(row.subject)button.append(element('span',slotLabel(row),'journal-slot'));
        button.onclick=()=>openRecord(row);
        results.append(button);
      }
      if(position<visible.length){
        const next=element('button','더 보기','journal-more');
        next.onclick=()=>{const previous=next.previousElementSibling;next.remove();more();
          const sibling=previous.nextElementSibling;
          (sibling.matches('button')?sibling:sibling.nextElementSibling).focus();};
        results.append(next);
      }
    }
    more();
  }

  function go(key){
    month=period=key;
    draw();
  }
  function reset(){
    search.value=period='';
    month=rows[0]?.day.slice(0,7)||current;
    draw();
  }
  async function load(){
    const version=++request;
    rows=[];reset();
    picker.inert=search.disabled=resetButton.disabled=true;
    heading.textContent='불러오는 중…';results.replaceChildren();
    const valid=()=>version===request && root.parentNode===panel;
    try{
      const data=await list(source.value);
      if(!valid())return;
      rows=indexJournal(data);
      picker.inert=search.disabled=resetButton.disabled=false;
      reset();
    }catch{
      if(!valid())return;
      heading.textContent='연결 오류';
      retry(results,'기록을 불러오지 못했어요.',load);
    }
  }
  source.onchange=load;
  search.oninput=()=>{
    const matches=filterJournal(rows,search.value);
    period='';month=matches[0]?.day.slice(0,7)||current;draw(matches);
  };
  monthSelect.onchange=()=>go(monthSelect.value);
  find('.journal-calendar button:first-child').onclick=()=>go(journalMonth(month,[], -1).key);
  find('.journal-calendar button:last-child').onclick=()=>go(journalMonth(month,[], 1).key);
  resetButton.onclick=reset;
  return load();
}
