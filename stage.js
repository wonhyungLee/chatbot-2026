// Projector-only classroom. The pupil runs the same chat, practice and reactions as the split demo.
const scripts = {
  3: [
    ['0:00', '시연 시작', '“선생님, 저 어제 못 왔는데 오늘 뭐 해요?” 오늘은 먹이그물을 그리는 날입니다. 먹이사슬의 화살표를 처음 보는 아이도 친구들과 함께 시작하려면 어떻게 해야 할까요?'],
    ['0:25', '교사 화면 → 01 솔방울', '여섯 명 중 네 명이 답했고 두 명은 다시 살펴봐야 합니다. 미응시 두 명은 따로 봅니다. 지금부터 가상의 학생 솔방울과 함께해 보겠습니다.'],
    ['0:50', '대화 열기 → 퀴즈 내 줘 → 2번', '솔방울은 화살표를 생물이 도망가는 방향이라고 생각합니다. 초록이가 다시 묻습니다. “화살표 앞의 생물은 누구에게 먹힐까요?”'],
    ['1:20', '다르게 설명해 줘 → 연습 1번', '나뭇잎을 애벌레가 먹고, 그 애벌레를 새가 먹습니다. 먹이가 어디로 가는지 따라가 봅니다. 연습은 맞혔지만 왼쪽 정답률은 그대로입니다.'],
    ['1:50', '본 퀴즈 다시 풀기 → 1번', '이제 원래 문제로 돌아갑니다. 네 명 중 세 명이 맞혔습니다. 솔방울은 다시 풀어 성공했고, 도토리에게는 제가 직접 묻겠습니다. “왜 사는 장소 쪽이라고 생각했니?”'],
    ['2:20', '다 같이 풀기 → 힌트 보기 → 정답과 근거 보기', '친구들 앞에서는 이름을 가리고 묻습니다. “왜 화살표가 개구리를 향할까요?” 아이들의 설명을 듣고 근거를 함께 확인합니다.'],
    ['2:45', '수업 화면 닫기 → 오늘 활동으로', '“개구리가 애벌레도 먹는다면 어디에 화살표를 하나 더 그릴까요?” 놓친 한 개념을 짚고, 오늘의 먹이그물 수업에 함께 들어갑니다.']
  ],
  1: [
    ['0:00', '시연 시작', '지난 시간 화살표의 뜻을 놓친 아이를 오늘 먹이그물 수업에 어떻게 합류시킬까요?'],
    ['0:15', '대화 열기 → 퀴즈 내 줘', '가상 학생 여섯 명 중 네 명이 답했고, 두 명에게 보충을 추천합니다. 그중 솔방울이 다시 풀어 봅니다.'],
    ['0:30', '1번 선택 → 교사 차트', '먹히는 쪽에서 먹는 쪽으로 향합니다. 정답이 두 명에서 세 명으로 늘고, 도토리 한 명에게 보충이 남습니다.'],
    ['0:45', '다 같이 풀기', '이제 이름을 가리고 왜 그렇게 생각했는지 묻습니다. 아이가 자기 말로 설명하면 오늘의 먹이그물에 화살표를 하나 더 그려 봅니다.']
  ]
};

const steps = {
  start: ['수업 초대', '학생 화면에서 ‘대화 열기’를 누르세요.'],
  chat: ['대화 중', '‘퀴즈 내 줘’를 선택하세요. AI 답변은 ‘AI 예시 질문’으로 보여 줄 수 있어요.'],
  thinking: ['질문 확인 중', '자료를 찾고 있어요. AI가 답하면 ‘Solar 답변’이 표시됩니다.'],
  solar: ['Solar 답변', '차시 원문을 확인하거나 아래에서 이어서 질문해 보세요.'],
  search: ['자료 검색', '지금은 수업 자료 원문을 보여 줍니다. 퀴즈는 바로 진행할 수 있어요.'],
  noSource: ['질문 안내', '수업 자료에 있는 질문을 고르거나 퀴즈를 시작하세요.'],
  quiz: ['본 퀴즈', '2번 ‘생물이 도망가는 쪽’을 골라 보세요.'],
  wrong: ['다시 생각하기', '‘다르게 설명해 줘’를 선택하세요.'],
  practice: ['다른 예로 연습', '연습 문제에서 ‘1. 나뭇잎 → 애벌레 → 새’를 선택하세요.'],
  practiced: ['연습 정답', '정답률은 그대로예요. ‘본 퀴즈 다시 풀기’를 누르세요.'],
  review: ['연습 해설', '해설을 읽고 ‘본 퀴즈 다시 풀기’를 누르세요.'],
  retry: ['본 퀴즈 재도전', '1번 ‘먹히는 쪽에서 먹는 쪽’을 선택하세요.'],
  solved: ['재도전 성공', '교사 차트의 변화를 짚고 ‘다 같이 풀기’를 열어 보세요.'],
  join: ['수업 합류 카드', '‘먹이그물 이어 보기’로 오늘의 활동을 시작하세요.'],
  activity: ['오늘 활동', '여러 먹이 사슬이 어디에서 만나는지 이야기해 보세요.']
};
const pupilSteps = new Set(['start','chat','quiz','practice','practiced','review','join','activity','thinking','solar','search','noSource']);

export function makeSession(seed, lesson, id, charts) {
  const students = structuredClone(seed);
  const focus = () => charts.summarize({lessons:[lesson],students,selected:lesson.id}).focus;
  const percentage = f => f.answered ? Math.round(100*f.correct/f.answered) : 0;
  const state = {
    id, client:null, live:false, step:'start', nudge:null, ack:false, help:null,
    attempted:false, initial:percentage(focus())
  };
  function stats(){
    const f = focus();
    return {...f, percent:percentage(f), choices:charts.choiceStats(f).counts};
  }
  function receive(msg) {
    if (msg?.sessionId!==id || msg.studentNumber!==1 || typeof msg.clientId!=='string' || !msg.clientId) return;
    if (msg.type==='student-ready' && msg.embedded===true) {
      if (state.client && state.client!==msg.clientId) return;
      if (!state.client) {
        state.client=msg.clientId;
        state.step='start';
        return 'connected';
      }
      return;
    }
    if (!state.client || state.client!==msg.clientId) return;
    if (msg.type==='student-closed') {
      state.client=null;
      state.help=null;
      state.nudge=null;
      return 'closed';
    }
    if (!state.live) return;
    if (msg.type==='demo-quiz-answer' && msg.lesson===lesson.id && !msg.practice && !msg.diagnostic) {
      const k=msg.choiceIndex;
      if (!Number.isInteger(k) || k<0 || k>=lesson.assessment.options.length) return;
      const correct=k===lesson.assessment.answer;
      students.find(s=>s.number===1).attempts.push({
        lesson:lesson.id,choiceIndex:k,correct,at:new Date().toISOString()
      });
      state.attempted=true;
      state.step=correct?'solved':'wrong';
      return 'score';
    }
    if (msg.type==='demo-progress' && pupilSteps.has(msg.step)) {
      state.step=(msg.step==='quiz' && state.attempted)?'retry':msg.step;
    } else if (msg.type==='student-ack' && state.nudge && msg.nudgeId===state.nudge) {
      state.ack=true;
      state.nudge=null;
    } else if (msg.type==='demo-help' && ['teacher','confused','alone'].includes(msg.reason)) {
      state.help=msg.reason==='alone'?null:msg.reason;
    } else return;
    return 'progress';
  }
  return {state,receive,stats};
}

const layout = `
  <header class="s-top">
    <div class="s-brand"><span id="s-logo"></span><div><h1>초록이의 수업 브리핑</h1><small>발표 모드 · 가상 학급 6명 · 실제 알림 없음</small></div></div>
    <div class="s-tools">
      <span id="s-time" role="timer" aria-label="시연 경과 시간">00:00</span>
      <button id="s-script">발표 대본</button><button id="s-reset">처음부터</button>
      <button id="s-full">전체 화면</button><button id="s-go" class="s-solid" disabled>시연 시작</button>
    </div>
  </header>
  <div class="s-grid">
    <section class="s-card s-teach" aria-label="교사 화면">
      <header><h2>교사 화면</h2><span>지난 수업 · 2차시 먹이 관계</span></header>
      <div class="s-report">
        <div class="s-metrics" aria-live="polite">
          <div class="s-ring" id="s-ring"><strong id="s-rate"></strong><span>최근 정답률</span></div>
          <div class="s-result">
            <div><strong id="s-fraction"></strong><span id="s-change"></span></div>
            <span id="s-base"></span>
          </div>
          <div class="s-needs"><span>보충 추천</span><strong id="s-count"></strong></div>
        </div>
        <section class="s-chart">
          <div class="s-row"><h3>보기별 응답</h3><button id="s-board">다 같이 풀기</button></div>
          <div id="s-bars"></div>
        </section>
        <section class="s-learner">
          <div class="s-row"><h3>01 솔방울 <span id="s-tag"></span></h3>
            <button id="s-note" disabled>주의 보내기</button>
          </div>
          <div id="s-activity" role="status"></div>
          <button id="s-help" hidden></button>
        </section>
        <div class="s-next"><b>보충 추천</b><span id="s-names"></span></div>
      </div>
    </section>
    <section class="s-card s-student" aria-label="학생 화면">
      <header><h2>학생 화면 <b>01 솔방울</b></h2><span id="s-ready" role="status">연결 중</span></header>
      <div id="s-frame"></div>
    </section>
  </div>
  <footer class="s-cue"><span id="s-badge">3분 시연</span><div id="s-guide" aria-live="polite"></div>
    <button id="s-hide" aria-pressed="false">안내 숨기기</button></footer>
  <dialog id="s-notes" aria-labelledby="s-title">
    <div class="s-row"><h2 id="s-title">발표 대본</h2><button id="s-close">닫기</button></div>
    <div class="s-length"><button data-length="3">3분 기본</button><button data-length="1">1분 압축</button></div>
    <div id="s-lines"></div>
    <p>선택 시연 · ‘대화 열기’ 뒤에 ‘AI 예시 질문’을 누르면 실제 Solar에 질문합니다. ‘Solar 답변’과 차시 원문을 확인하세요. 기본 퀴즈는 AI를 기다리지 않습니다.</p>
    <p>안내는 청중에게도 보입니다. 발표 중에는 ‘안내 숨기기’를 사용할 수 있어요. 수치는 가상 학생의 응답 예시입니다.</p>
  </dialog>`;

export function startStage({root,lesson,seed,newId,channelName,logo,charts}) {
  root.innerHTML=layout;
  const get = key => root.querySelector('#s-'+key);
  const say = (key,value) => { if(get(key).textContent!==value)get(key).textContent=value; };
  get('logo').innerHTML=logo;
  if (!window.BroadcastChannel) {
    root.textContent='이 브라우저는 화면 연결을 지원하지 않아요. 최신 Chrome에서 발표 링크를 열어 주세요.';
    return;
  }
  let model, state, channel, running, waiting, length=3, hidden=false, ended=false;
  const bars=lesson.assessment.options.map((label,i)=>{
    const row=document.createElement('div');
    row.className='s-bar'+(i===lesson.assessment.answer?' s-answer':'');
    row.innerHTML='<span></span><div><i></i></div><strong></strong>';
    row.firstChild.textContent=(i+1)+'. '+label;
    get('bars').append(row);
    return row;
  });
  function post(type, extra={}) {
    channel.postMessage({type,sessionId:state.id,target:1,targetClientId:state.client,lesson:3,active:state.live,...extra});
  }
  function score() {
    const f=model.stats(), diff=f.percent-state.initial;
    get('ring').style.setProperty('--result',f.percent+'%');
    say('rate',f.percent+'%');
    say('fraction',f.correct+'명 정답');
    say('change',diff?(diff>0?'+':'')+diff+'%p':'');
    say('base','응답 '+f.answered+'명 · 미응시 '+f.counts[3]+'명');
    say('count',f.needs.length+'명');
    say('names',f.needs.map(r=>String(r.student.number).padStart(2,'0')+' '+r.student.alias).join('  ·  ')||'없음');
    const item=f.rows.find(r=>r.student.number===1);
    say('tag',item.improved?'재도전 성공':item.last?'정답':'보충 추천');
    get('tag').classList.toggle('is-good',Boolean(item.last));
    f.choices.forEach((v,i)=>{
      bars[i].querySelector('i').style.width=(f.answered?100*v/f.answered:0)+'%';
      bars[i].lastChild.textContent=v+'명';
    });
  }
  function update() {
    const connected=!!state.client;
    say('go',state.live?'수업 종료':ended?'다시 시연':'시연 시작');
    get('go').disabled=!connected && !state.live && !ended;
    get('go').classList.toggle('is-ending',state.live);
    say('ready',!connected?'연결 중':state.live?'수업 중':ended?'시연 종료':'연결됨');
    get('ready').classList.toggle('is-live',connected);
    get('note').disabled=!state.live || !connected || !!state.nudge;
    const current=state.live?steps[state.step][0]:ended?'수업 종료':'수업 대기';
    const status=state.nudge?' · 학생 확인 대기':state.ack?' · 학생 확인 완료':'';
    say('activity',current+status);
    get('help').hidden=!state.live || !state.help;
    if(state.help)say('help',(state.help==='confused'?'조금 헷갈려요':'선생님 도움이 필요해요')+' · 요청 확인');
    say('badge',length+'분 시연');
    const guide=ended?'‘다시 시연’을 누르면 처음 화면으로 돌아갑니다.':
      !connected?'학생 화면을 연결하고 있어요.':
      !state.live?'‘시연 시작’을 누르면 솔방울에게 수업 초대가 도착합니다.':
      state.nudge?'학생 화면에서 ‘확인했어요’를 누르세요.':
      state.help?'교사 화면에서 도움 요청을 확인해 주세요.':
      length===1 && state.step==='quiz'?steps.retry[1]:steps[state.step][1];
    say('guide',hidden?'3차시 · 먹이그물로 연결하기':guide);
    get('badge').hidden=hidden;
    say('hide',hidden?'안내 보기':'안내 숨기기');
    get('hide').setAttribute('aria-pressed',String(hidden));
  }
  function reset() {
    clearInterval(running);
    clearTimeout(waiting);
    channel?.close();
    ended=false;
    model=makeSession(seed,lesson,newId(),charts);
    state=model.state;
    channel=new BroadcastChannel(channelName(state.id));
    channel.onmessage=({data})=>{
      const event=model.receive(data);
      if(!event)return;
      if(event==='connected') {
        clearTimeout(waiting);
        post('session-state');
      }
      if(event==='score')score();
      update();
    };
    const url=new URL(location.origin+'/');
    url.search='?today=3&demo=stage';
    url.hash=new URLSearchParams({'demo-session':state.id,student:'1','demo-view':'embedded'}).toString();
    const frame=document.createElement('iframe');
    frame.title='01 솔방울의 초록이 채팅';
    frame.id='stageStudentFrame';
    frame.src=url.href;
    get('frame').replaceChildren(frame);
    say('time','00:00');
    score();
    update();
    waiting=setTimeout(()=>{
      if(!state.client){say('ready','연결 지연');say('guide','연결이 늦어지면 ‘처음부터’를 눌러 학생 화면을 다시 여세요.');}
    },9000);
  }
  get('go').onclick=()=>{
    if(ended){reset();return;}
    if(state.live){
      clearInterval(running);
      state.live=false;
      state.nudge=null;
      ended=true;
      post('session-end');
    }else{
      state.live=true;
      post('session-start');
      const start=Date.now();
      running=setInterval(()=>{
        const seconds=Math.floor((Date.now()-start)/1000);
        say('time',[Math.floor(seconds/60),seconds%60].map(v=>String(v).padStart(2,'0')).join(':'));
      },500);
    }
    update();
  };
  get('note').onclick=()=>{
    state.nudge=newId();
    state.ack=false;
    post('student-nudge',{nudge:{id:state.nudge,message:'잠깐, 초록이와 함께 화살표가 어느 쪽을 향하는지 살펴볼까요?'}});
    update();
  };
  get('help').onclick=()=>{
    post('demo-help-complete');
    state.help=null;
    update();
  };
  get('board').onclick=()=>charts.openClassBoard(lesson);
  get('reset').onclick=reset;
  get('hide').onclick=()=>{hidden=!hidden;update();};
  get('full').hidden=!document.fullscreenEnabled;
  get('full').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
    catch{say('guide','브라우저의 전체 화면 기능을 사용해 주세요.');}
  };
  document.addEventListener('fullscreenchange',()=>say('full',document.fullscreenElement?'전체 화면 종료':'전체 화면'));
  const lengths=[...root.querySelectorAll('[data-length]')];
  function choose(value) {
    length=value;
    lengths.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.length)===value)));
    get('lines').innerHTML=scripts[value].map(([time,action,line])=>
      '<section><b>'+time+'</b><div><strong>'+action+'</strong><p>'+line+'</p></div></section>').join('');
    update();
  }
  lengths.forEach(b=>{b.onclick=()=>choose(Number(b.dataset.length));});
  get('script').onclick=()=>{choose(length);get('notes').showModal();get('notes').scrollTop=0;};
  get('close').onclick=()=>get('notes').close();
  window.addEventListener('pagehide',()=>{channel?.close();clearInterval(running);clearTimeout(waiting);});
  window.addEventListener('pageshow',event=>{if(event.persisted)reset();});
  reset();
}
