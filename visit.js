import {sproutArt} from './sprout-art.js';

// A practice attempt never advances the teacher result. Only a submitted quiz does.
export function visitStep(s){
  if(s.finished)return 'finish';
  if(!s.started)return 'start';
  if(!s.chat)return 'enter';
  if(s.modal)return 'dialog';
  if(s.busy)return 'busy';
  if(s.practice)return 'practice';
  if(s.review)return 'review';
  if(s.playing)return 'answer';
  if(s.incorrect)return 'retry';
  if(s.count)return 'scored';
  return s.asked?'quiz':'ask';
}

export function classTotals(rows){
  const answers=rows.filter(s=>s.count>0);
  const correct=answers.filter(s=>s.correct===true).length;
  return {count:answers.length,correct,percent:answers.length?Math.round(100*correct/answers.length):null};
}

const steps={
  start:[1,'교사','가상 수업을 시작해 보세요','학생 6명이 있는 과학 수업입니다. 실제 학급에 알림이 가지 않아요.','시연 시작'],
  enter:[2,'학생','솔방울의 대화를 열어 보세요','지난 시간에 결석한 학생이 되어 오늘 수업에 참여해 보세요.'],
  ask:[3,'학생','초록이에게 물어보세요','AI 예시 질문을 누르거나 궁금한 점을 직접 적어 보세요.','바로 퀴즈'],
  busy:[3,'학생','초록이가 답을 준비하고 있어요','답변에 출처가 있으면 눌러서 원문과 비교해 보세요.'],
  quiz:[4,'학생','지난 수업을 기억하나요?','답변을 읽고 퀴즈로 화살표의 방향을 확인해 보세요.','퀴즈 열기'],
  answer:[4,'학생','화살표는 어디로 향할까요?','보기 하나를 고르세요. 틀려도 힌트와 다른 예시가 있어요.'],
  retry:[4,'학생','다른 예시로 연습해 보세요','힌트를 읽고 다시 풀거나 다른 예시를 골라 보세요.','교사 결과 보기'],
  practice:[4,'학생','연습 문제의 답을 골라 보세요','이 문제는 연습이라 교사 화면의 결과가 바뀌지 않아요.'],
  review:[4,'학생','이제 본 퀴즈로 돌아가세요','퀴즈 다시 풀기를 누르고 배운 내용을 적용해 보세요.','교사 결과 보기'],
  scored:[4,'학생','답이 교사 화면에 도착했어요','해설을 읽고 솔방울의 결과가 어떻게 바뀌었는지 확인해 보세요.','교사 결과 보기'],
  finish:[5,'교사','솔방울의 결과를 확인하세요','', '체험 마치기'],
  dialog:[3,'학생','열어 둔 창을 닫으면 이어집니다','자료나 꾸미기를 살펴보고 대화로 돌아오세요.']
};

export function mountVisit({frame,ready,start,stop,report}){
  document.title='초록이와 3분 체험';
  document.querySelector('.app-shell').inert=true;
  const root=document.createElement('main');
  root.id='visit';
  root.innerHTML=`
  <header class="vt-head">
    <div class="vt-brand"><span>${sproutArt('wave')}</span>초록이 <small>3분 체험</small></div>
    <a href="/?tour=1" aria-label="처음부터 다시 체험">↻ 처음부터</a>
    <a href="/?today=3&amp;demo=split" class="vt-exit">자유 시연 ↗</a>
  </header>
  <section class="vt-guide" aria-label="따라 하기">
    <div class="vt-track" role="progressbar" aria-label="체험 진행" aria-valuemin="1" aria-valuemax="5"></div>
    <div class="vt-step" aria-hidden="true"></div>
    <div class="vt-copy" aria-live="polite" aria-atomic="true"><h1></h1><p></p></div>
    <div class="vt-actions"><button type="button" class="vt-back" hidden>다시 풀기</button><button type="button" class="vt-action">시연 시작</button></div>
  </section>
  <div class="vt-layout">
    <section class="vt-board" aria-label="교사 화면">
      <header><h2>우리 반</h2><span>과학 · 가상 학급</span></header>
      <div class="vt-board-inner">
        <div class="vt-hero"><div><small>2차시 복습 퀴즈</small><h3>먹이사슬의 화살표</h3><p></p></div>
        <div class="vt-avatar">${sproutArt('happy','flower')}</div></div>
        <div class="vt-headings"><span>학생</span><span>본 퀴즈 결과</span></div>
        <ol></ol>
        <div class="vt-caption">최근 응답 기준 · 미응시 제외</div>
      </div>
    </section>
    <section class="vt-student" aria-label="체험 학생">
      <header><h2>학생 화면</h2><span>01 솔방울</span></header>
      <div class="vt-frame"></div>
    </section>
  </div>`;
  document.body.append(root);
  const $=selector=>root.querySelector(selector);
  $('.vt-frame').append(frame);
  frame.title='솔방울의 체험 화면';
  const action=$('.vt-action'),back=$('.vt-back'),track=$('.vt-track');
  const connected='BroadcastChannel' in window;
  let started=false,finished=false,closed=false,memo='',lastStep='',mark=null,joinedAt=Date.now(),previousIndex=2;
  const doc=()=>frame.contentDocument;
  function board(rows){
    const {count,correct,percent}=classTotals(rows);
    $('.vt-hero p').textContent=count?count+'명 응시 · '+correct+'명 정답 · 정답률 '+percent+'%':'아직 응답이 없어요.';
    const roster=$('.vt-board ol');roster.replaceChildren();
    for(const row of rows){
      const item=document.createElement('li');
      const n=document.createElement('small'),name=document.createElement('strong'),result=document.createElement('span');
      n.textContent=String(row.number).padStart(2,'0');name.textContent=row.alias;result.textContent=row.label;
      result.className='vt-'+row.status;
      item.append(n,name,result);roster.append(item);
    }
  }
  function highlight(el){
    if(mark===el)return;
    mark?.classList.remove('vt-target');
    mark=el;
    if(el){
      el.classList.add('vt-target');
      if(el.closest('#chatMessages,#suggestedQuestions'))el.scrollIntoView({block:'nearest',inline:'nearest'});
    }
  }
  function refresh(){
    if(closed||document.hidden)return;
    const d=doc(),rows=report(),pupil=rows[0];
    const key=rows.map(r=>r.count+'-'+r.label).join('/');
    if(memo!==key){memo=key;board(rows);}
    const take=s=>d?.querySelector(s);
    const last=s=>Array.from(d?.querySelectorAll(s)||[]).at(-1);
    const targets={
      enter:take('#startChatButton:not(.hidden)'), ask:take('#askSolarExample'),
      quiz:take('#suggestedQuestions [data-intent=quiz]'),
      practice:last('.adaptive-practice-card .quiz-option:enabled')?.closest('.adaptive-practice-card'),
      review:last('.adaptive-practice-card .quiz-retry:enabled'),
      answer:last('.live-quiz .quiz-option:enabled')?.closest('.quiz-options'),
      retry:last('.live-quiz .adaptive-review-button:enabled')
    };
    const current=visitStep({started,finished,chat:take('#chatScreen:not(.hidden)'),
      modal:take('dialog[open]'),busy:take('.question-pending'),practice:targets.practice,review:targets.review,
      playing:targets.answer,incorrect:targets.retry,count:pupil.count,asked:take('#chatMessages .message-row.bot')});
    const waiting=current==='enter'&&!targets.enter;
    const unavailable=!connected||((waiting||current==='start'&&!ready())&&Date.now()-joinedAt>8000);
    const signature=[current,waiting,unavailable,memo].join(':');
    if(lastStep!==signature){
      lastStep=signature;
      let [index,role,title,copy,button]=steps[current];
      if(current==='dialog')index=previousIndex;
      if(current==='finish'){
        title='01 솔방울 · '+pupil.label;
        copy=pupil.correct?(pupil.status==='hint-success'?'힌트를 본 뒤 다시 맞혔어요. 이제 화살표 방향을 자기 말로 설명해 볼 차례예요.':'한 번에 맞혔어요. 교사는 응답을 보고 다음 활동을 정할 수 있어요.'):'이 학생에게는 보충이 필요해요. 다시 풀면 최근 응답이 반영돼요.';
      }
      if(waiting){title='학생 화면을 연결하고 있어요';copy='솔방울이 참여하면 대화를 열 수 있어요.';}
      if(unavailable){title='학생 화면을 연결하지 못했어요';copy='최신 Chrome에서 다시 열어 주세요.';button='다시 연결';}
      previousIndex=index;
      root.dataset.pane=role==='교사'?'teacher':'student';
      root.dataset.step=current;
      $('.vt-step').textContent=index+' / 5  ·  '+role;
      track.style.setProperty('--vt-progress',index*20+'%');
      track.setAttribute('aria-valuenow',index);
      $('.vt-copy h1').textContent=title;$('.vt-copy p').textContent=copy;
      action.hidden=!button;action.textContent=button||'';
      back.hidden=!(current==='finish'&&!pupil.correct);
      action.disabled=current==='start'&&!unavailable&&!ready();
      if(current==='finish')$('.vt-board').scrollTop=0;
      action.onclick=()=>{
        if(unavailable){location.reload();return;}
        if(current==='start'){if(!ready())return;started=true;joinedAt=Date.now();start();}
        else if(current==='finish'){finish();return;}
        else if(['quiz','ask'].includes(current)){
          if(take('dialog[open]')||take('.question-pending'))return;
          d.dispatchEvent(new Event('visitor-quiz'));
        }else if(report()[0].count)finished=true;
        refresh();
      };
    }
    if(current==='start'&&connected&&!unavailable)action.disabled=!ready();
    highlight(targets[current]||null);
  }
  function finish(){
    closed=true;clearInterval(timer);highlight(null);stop();
    root.dataset.pane='done';
    $('.vt-layout').remove();$('.vt-guide').remove();
    const end=document.createElement('section');end.className='vt-done';
    end.innerHTML=`<div>${sproutArt('happy','flower')}</div><small>체험 완료</small><h1>이제 우리 반 수업을 계획해 보세요</h1><p>선생님 → 수업 계획 → Solar 계획</p><nav><a href="/?tour=1">다시 체험</a><a href="/?today=3&amp;demo=split">자유 시연 열기</a></nav>`;
    root.append(end);end.querySelector('a').focus();
  }
  back.onclick=()=>{finished=false;refresh();};
  const timer=setInterval(refresh,240);
  refresh();
}
