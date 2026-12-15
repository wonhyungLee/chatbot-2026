import {teachLocally,sameMemo} from './notebook-tutor.js';

const LIMIT=240;

// The tip and fingers move together. The three strokes on the little book
// use the same path and timing as the pencil above them.
const desk=`<svg viewBox="0 0 184 79" class="nb-desk" aria-hidden="true">
  <ellipse cx="92" cy="69" rx="83" ry="7" fill="#437340" opacity=".16"/>
  <g stroke-linejoin="round" stroke-linecap="round">
    <path d="M24 17Q62 10 92 21Q128 10 161 17L179 64Q135 59 92 71Q51 59 6 64Z" fill="#138071" stroke="#115d4a" stroke-width="4"/>
    <path d="M25 12Q58 7 92 18Q129 7 159 12L175 58Q138 53 92 66Q48 53 9 58Z" fill="#ffedbd" stroke="#a47447" stroke-width="1.6"/>
    <path d="M29 10Q59 5 92 16Q124 5 155 10L171 53Q133 49 92 61Q47 50 13 53Z" fill="#fffefa" stroke="#d6bb82" stroke-width="1.5"/>
    <path d="M92 16V61" stroke="#d6bb82" stroke-width="2"/>
    <path d="M32 22Q52 19 81 26M29 32Q51 29 81 36M25 42Q52 39 81 46M103 26Q128 19 150 22M103 36Q128 29 153 32M103 46Q128 39 156 42" fill="none" stroke="#b6d5db" stroke-width="1.5"/>
    <path d="M33 19l7-2 3 3 6-3 2 3 4-1 7 2 5-1 9 3M29 29q7-6 10-1t8-1l6 3 5-2 10 2m-43 9 6-2 5 2 6-3 9 2 5-1" fill="none" stroke="#548974" stroke-width="2"/>
    <path d="M43 54 40 71 48 67 54 73 55 55" fill="#f49d4a" stroke="#ce642a"/>
    <g class="nb-traces" fill="none" stroke="#27614a" stroke-width="2.2">
      <path pathLength="1" d="M104 22l6-4 6 2 5-3 5 1 5-3 6 2 6-2 4 2"/>
      <path pathLength="1" d="M104 32l6-4 6 2 5-3 5 1 5-3 6 2 6-2 4 2"/>
      <path pathLength="1" d="M104 42l6-4 6 2 5-3 5 1 5-3 6 2 6-2 4 2"/>
    </g>
    <g class="nb-pencil">
      <g transform="translate(104 22) rotate(36)" stroke="#87512c" stroke-width="1.7">
        <path fill="#ffcb5d" d="M-6-58H6v46L0 0l-6-12Z"/>
        <path stroke="none" fill="#ee8b2d" d="M1-58H5V-12H1Z"/>
        <path d="M-6-12 0 0 6-12Z" fill="#ffe2ae"/>
        <path d="M-2-4 0 0 2-4Z" fill="#30433c" stroke="#30433c"/>
        <rect x="-6" y="-67" rx="4" width="12" height="12" fill="#ff987a"/>
        <rect x="-6.5" y="-59" width="13" height="6" fill="#b4d5c7"/>
        <path d="M-3-49v21" stroke="#fff4aa"/>
      </g>
      <path d="M111 2C116-19 143-18 143-5C143 8 124 12 114 10Q108 9 111 2Z" fill="#96df62" stroke="#27894e" stroke-width="2"/>
      <path d="M117 0Q124-9 133-8" fill="none" stroke="#d6ff9f" stroke-width="3"/>
    </g>
  </g>
</svg>`;

const pen='<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m4 16 12-12q2-2 4 0t0 4L8 20l-5 1Z"/><path d="m14 6 4 4M4 16l4 4"/></svg>';
const template=`
  <header>
    <div><h2 id="nbTitle">초록이에게 가르쳐주기</h2><p class="nb-subject"></p></div>
    <button type="button" class="nb-close" aria-label="가르쳐주기 닫기">×</button>
  </header>
  <div class="nb-workspace">
    <section class="nb-chat" aria-label="초록이와 대화">
      <div class="nb-log" role="log" aria-label="가르쳐주기 대화" tabindex="0"></div>
      <form class="nb-form">
        <div class="nb-feedback" hidden>
          <span role="status"></span>
          <button type="button" class="nb-retry">다시 설명하기</button>
        </div>
        <div class="nb-tools">
          <button type="button" class="nb-prompt">다른 질문 해 줘</button>
          <div class="nb-revising" hidden><span></span><button type="button" class="nb-cancel">취소</button></div>
          <output aria-live="off"></output>
        </div>
        <div class="nb-compose">
          <label class="visually-hidden" for="nbExplanation">초록이에게 설명하기</label>
          <textarea id="nbExplanation" aria-describedby="nbPrivacy" maxlength="${LIMIT}" rows="2" autocomplete="off" placeholder="네 말로 설명해 줘." required></textarea>
          <button type="submit" class="nb-send" aria-label="설명 보내기" disabled><svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button>
        </div>
        <p class="nb-error" role="alert" hidden></p>
        <p id="nbPrivacy"></p>
      </form>
    </section>
    <aside class="nb-notebook" aria-label="초록이의 요약 노트">
      <div class="nb-cover">
        <div class="nb-scene" aria-hidden="true"><div class="nb-bud"></div>${desk}</div>
        <div><h3>초록이의 노트</h3><p class="nb-status" role="status"></p>
          <button type="button" class="nb-skip" hidden>바로 보기</button>
        </div>
      </div>
      <div class="nb-sheet" tabindex="0" role="region" aria-label="핵심 메모">
        <p class="nb-empty">네가 설명해 주면<br>중요한 것만 여기에 적을게.</p>
        <ol class="nb-notes"></ol>
      </div>
      <details class="nb-compare"><summary>수업 자료와 비교하기</summary><p></p></details>
    </aside>
  </div>`;

export function lettering(text){
  return typeof Intl.Segmenter==='function'
    ? Array.from(new Intl.Segmenter('ko',{granularity:'grapheme'}).segment(text),part=>part.segment)
    : Array.from(text);
}

function starters(lesson){
  const topic=lesson.title||'오늘 수업';
  if(/메뚜기\s*→\s*개구리/u.test(lesson.examples)&&/화살표/u.test(lesson.keySentence)){
    return ['메뚜기랑 개구리 카드를 놓았어. 화살표를 어느 쪽으로 그려야 해?',
      '개구리가 사라지면 뱀의 먹이는 어떻게 달라질까?',
      /애벌레\s*→\s*개구리/u.test(lesson.examples)?'개구리 카드 한 장에 메뚜기랑 애벌레를 어떻게 연결해?':'먹이사슬에서 화살표는 무슨 뜻이야?'];
  }
  return ['‘'+topic+'’에서 꼭 기억할 걸 하나만 가르쳐 줄래?',
    '‘'+topic+'’을 처음 배우는 나한테 예를 들어 줄래?',
    '오늘 배운 것 중에서 헷갈리기 쉬운 두 가지를 어떻게 구분해?'];
}

// Keep the student's words in their own speech bubbles. Each memo is a
// separate, editable distillation. No storage or transcript sharing.
export function createConversation(){
  const messages=[],notes=[];
  return {
    messages,notes,
    context(ai,editing,last=messages.at(-1)){
      // Never replay notes written while the teacher had AI paused.
      const allowed=item=>!ai||item.shareWithAI;
      const recent=notes.filter(allowed);
      const target=notes[editing];
      if(target&&allowed(target))recent.push(...recent.splice(recent.indexOf(target),1));
      return {previous:last?.role==='bot'&&allowed(last)?last.text:'',
        notes:(ai?recent.slice(-3):recent).map(item=>item.text),revising:editing>=0};
    },
    say(text,role='bot',shareWithAI=true){
      const message={role,text,shareWithAI};
      messages.push(message);
      return message;
    },
    record(original,result,editing=-1,shareWithAI=true){
      const text=result.note?.trim();
      if(!text||text.length>80||sameMemo(text,original)||notes.some(n=>sameMemo(n.text,text)))return -1;
      const note={text,original,shareWithAI};
      if(notes[editing]){notes[editing]=note;return editing;}
      return notes.push(note)-1;
    },
    clear(){messages.length=notes.length=0;}
  };
}

export function makeNotebook({face,check,onSupport,onWrite,ask,recall,canUseAI=()=>Boolean(ask)}){
  const book=createConversation();
  let dialog=null,questionIndex=0,interrupted=null;
  function open(lesson,number){
    if(dialog?.open)return;
    const current=dialog=document.createElement('dialog');
    current.className='nb-dialog';
    current.setAttribute('aria-labelledby','nbTitle');
    current.innerHTML=template;
    document.body.append(current);
    const find=s=>current.querySelector(s);
    const form=find('form'),input=find('textarea'),error=find('.nb-error');
    const log=find('.nb-log'),sheet=find('.nb-sheet'),notes=find('.nb-notes');
    const status=find('.nb-status'),skip=find('.nb-skip'),send=find('.nb-send');
    const prompt=find('.nb-prompt'),revise=find('.nb-revising');
    const questions=starters(lesson);
    const feedback=find('.nb-feedback'),retry=find('.nb-retry');
    let retryTurn=null,inFlight=null,retryPrompt=null;
    function hint(message,turn=null){
      feedback.hidden=!message;
      find('.nb-feedback span').textContent=message;
      retryTurn=turn;
      retry.hidden=!turn||Boolean(input.value);
    }
    let editing=-1,frame=0,pending=null,draft='',finish=null;
    const look=mood=>{find('.nb-bud').innerHTML=face(mood);};
    const bottom=box=>{box.scrollTop=box.scrollHeight;};
    const alive=()=>dialog===current;
    function dismiss(){
      if(!alive())return;
      // Closing during a request must not leave an unanswered student
      // bubble. Restore the draft on this lesson only, without resending it.
      if(pending&&inFlight){
        interrupted=inFlight;
        book.messages.pop();
      }
      dialog=null;
      pending?.abort();
      cancelAnimationFrame(frame);
      if(current.open)current.close();
      current.remove();
    }
    current.dismiss=dismiss;
    find('.nb-close').onclick=dismiss;
    current.addEventListener('close',dismiss);
    find('.nb-subject').textContent=[lesson.subject,number,lesson.title].filter(Boolean).join(' · ');
    const source=lesson.keySentence||lesson.goal||lesson.activity;
    find('details').hidden=!source;
    find('details p').textContent=source||'';
    function meter(){
      send.disabled=Boolean(pending)||!input.value.trim();
      find('output').textContent=input.value.length+' / '+LIMIT;
      error.hidden=true;
      retry.hidden=!retryTurn||Boolean(input.value);
      if(retryTurn)feedback.hidden=Boolean(input.value);
      else if(input.value)feedback.hidden=true;
    }
    current.refresh=()=>{
      const enabled=canUseAI();
      if(!enabled)pending?.abort();
      find('#nbPrivacy').textContent=enabled?
        '설명과 최근 메모, 직전 답, 수업 자료를 AI에 보내. 이름과 연락처는 빼 줘.':
        'AI 대화가 잠시 멈췄어. 지금은 이 기기에서만 연습할 수 있어.';
    };
    function bubble({text,role}){
      const row=document.createElement('div');
      row.className='nb-row nb-'+role;
      if(role==='bot'){
        const avatar=document.createElement('span');
        avatar.className='nb-avatar';avatar.setAttribute('aria-hidden','true');
        avatar.innerHTML=face('idle');
        row.append(avatar);
      }
      const words=document.createElement('p');
      words.textContent=text;
      row.append(words);log.append(row);bottom(log);
      return row;
    }
    function say(text,role,shareWithAI){
      const message=book.say(text,role,shareWithAI);
      bubble(message);
      return message;
    }
    function edit(index){
      if(pending)return;
      finish?.();hint('');retryPrompt=null;
      if(editing<0)draft=input.value;
      editing=index;
      const active=editing>=0;
      revise.hidden=!active;prompt.hidden=active;
      if(active)find('.nb-revising span').textContent=(index+1)+'번 메모 다시 설명하기';
      input.value=active?book.notes[index].original:draft;
      for(const [n,row] of Array.from(notes.children).entries())row.classList.toggle('nb-selected',n===index);
      send.setAttribute('aria-label',active?'고친 설명 보내기':'설명 보내기');
      meter();input.focus();
    }
    find('.nb-cancel').onclick=()=>edit(-1);
    function restore({text,correcting,previous}){
      if(correcting>=0)edit(correcting);
      // A correction should answer the original question, even when the
      // bot's request for clarification mentioned a different example.
      retryPrompt=previous;
      input.value=text;
      hint('');meter();input.focus();
    }
    retry.onclick=()=>{
      if(retryTurn&&!pending&&!input.value)restore(retryTurn);
    };
    function display(index=-1){
      const count=book.notes.length;
      find('.nb-empty').hidden=count>0;
      notes.replaceChildren();
      let line;
      book.notes.forEach(({text},i)=>{
        const row=document.createElement('li');
        const words=document.createElement('span'),button=document.createElement('button');
        button.type='button';button.innerHTML=pen;
        button.setAttribute('aria-label',(i+1)+'번 메모 고쳐 주기');
        button.title='고쳐 주기';
        button.onclick=()=>edit(i);
        if(index===i){line=words;row.className='nb-new';}
        else words.textContent=text;
        row.append(words,button);notes.append(row);
      });
      const done=()=>{
        current.dataset.phase=count?'read':'listen';
        status.textContent=index>=0?(index+1)+'번 메모를 적었어!':count?'핵심 메모 '+count+'개':'배울 준비 끝!';
        skip.hidden=true;
        look(index>=0?'happy':'idle');
      };
      if(!line){done();bottom(sheet);return;}
      const text=book.notes[index].text;
      const reveal=()=>{
        const row=line.parentElement;
        if(row.offsetTop<sheet.scrollTop||row.offsetTop+row.offsetHeight>sheet.scrollTop+sheet.clientHeight)
          sheet.scrollTop=Math.max(0,row.offsetTop+row.offsetHeight-sheet.clientHeight+12);
      };
      finish=()=>{
        cancelAnimationFrame(frame);
        line.textContent=text;finish=null;
        done();reveal();
      };
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
      current.dataset.phase='write';
      status.textContent='핵심만 적는 중…';
      skip.hidden=false;
      look('idle');
      const glyphs=lettering(text),start=performance.now();
      const duration=Math.min(3300,900+glyphs.length*52);
      let shown=0;
      function tick(now){
        if(!alive()||current.dataset.phase!=='write')return;
        const progress=Math.min(1,Math.max(0,(now-start)/duration));
        const length=Math.ceil(progress*glyphs.length);
        if(length>shown){line.textContent=glyphs.slice(0,length).join('');shown=length;reveal();}
        if(progress<1)frame=requestAnimationFrame(tick);
        else finish?.();
      }
      frame=requestAnimationFrame(tick);
    }
    skip.onclick=()=>finish?.();
    prompt.onclick=()=>{
      if(pending)return;
      hint('');retryPrompt=null;
      questionIndex=(questionIndex+1)%questions.length;
      say(questions[questionIndex],'bot',canUseAI());
      input.focus();
    };
    input.addEventListener('input',()=>{
      if(!input.value)retryPrompt=null;
      meter();
    });
    input.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&event.keyCode!==229){
        event.preventDefault();
        if(!send.disabled)form.requestSubmit();
      }
    });
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      if(!alive())return;
      const text=input.value.trim(),flag=check(text);
      if(flag==='safety'||flag==='help'){
        input.value='';dismiss();onSupport(flag);return;
      }
      if(pending)return;
      if(flag||!text||text.length>LIMIT){
        error.textContent=flag==='private'?'이름이나 연락처를 지우고 다시 알려 줘.':
          flag?'수업 내용을 네 말로 설명해 줘.':'한 글자 이상, 240자 안으로 적어 줘.';
        error.hidden=false;input.focus();return;
      }
      finish?.();hint('');
      const useAI=canUseAI();
      const previous=retryPrompt||book.messages.at(-1);
      retryPrompt=null;
      const local=book.context(false,editing,previous?.recalled?null:previous);
      const context=useAI?book.context(true,editing,previous):null;
      const correcting=editing;
      const turn={text,correcting,previous};
      const review=useAI&&correcting<0&&recall?.(text,previous?.recalled);
      say(text,'student',false);
      if(editing>=0)edit(-1);
      else input.value='';
      input.focus();meter();
      let result=null,sharedContext=false;
      if(useAI){
        inFlight=turn;
        const controller=pending=new AbortController();
        const timer=setTimeout(()=>controller.abort(),14500);
        const wait=bubble({role:'bot',text:'네 설명을 생각하고 있어…'});
        wait.classList.add('nb-wait');
        current.dataset.phase='think';look('thinking');
        status.textContent='생각하는 중…';
        prompt.disabled=true;meter();
        try{
          if(review){
            const past=await review(controller.signal);
            if(!controller.signal.aborted&&canUseAI())result={reply:past.answer,note:'',recalled:past.record};
          }else{
            const data=await ask({text,...context},controller.signal);
            sharedContext=!controller.signal.aborted&&canUseAI()&&['노트 대화','노트 기본'].includes(data?.mode);
            if(sharedContext&&data.mode==='노트 대화'&&data.answer)
              result={reply:data.answer,note:data.note};
          }
        }catch{/* Continue privately when the server is unavailable. */}
        finally{clearTimeout(timer);}
        if(!alive())return;
        wait.remove();pending=null;inFlight=null;
        prompt.disabled=false;meter();
      }
      if(review&&!result)result={reply:'지금은 지난 수업을 불러올 수 없어. 잠시 뒤에 다시 물어봐 줘.',note:''};
      if(!result)result=teachLocally({text,lesson,...local});
      const index=book.record(text,result,correcting,sharedContext);
      const response=say(result.reply,'bot',sharedContext);
      if(review)response.recalled=result.recalled;
      if(index>=0){
        display(index);
        if(correcting<0)onWrite();
      }else{
        current.dataset.phase=book.notes.length?'read':'listen';
        const duplicate=result.duplicate??book.notes.findIndex(n=>sameMemo(n.text,result.note)||sameMemo(n.original,text));
        status.textContent=book.notes.length?'핵심 메모 '+book.notes.length+'개':'설명 기다리는 중';
        if(review){
          hint(result.recalled?'이제 네가 기억나는 점을 하나 가르쳐 줄래?':'');
        }else if(duplicate>=0){
          const row=notes.children[duplicate];
          sheet.scrollTop=Math.max(0,row.offsetTop-12);
          hint((duplicate+1)+'번에 이미 적은 내용이야.');
        }else if(correcting>=0){
          hint('아직 메모를 바꾸지 않았어. 설명을 조금 더 보태 줘.',turn);
        }else if(/[?？]$|^(?:왜$|뭐야$|안녕|고마워|반가워|응$|몰라$)/u.test(text)){
          hint('네가 배운 내용을 설명해 주면 노트에 적을게.');
        }else{
          hint(result.clarify?'자료와 한 번 더 비교해 보고 적자.':'조금 더 자세히 알려 주면 적을게.',turn);
        }
        look('curious');
      }
      bottom(log);
    });
    if(!book.messages.length)book.say('오늘은 네가 선생님이야! '+questions[questionIndex]);
    book.messages.forEach(bubble);
    current.refresh();meter();
    current.showModal();
    display();
    if(interrupted){
      restore(interrupted);interrupted=null;
      hint('답을 받기 전에 창이 닫혔어. 설명을 다시 보내 줘.');
    }
    bottom(log);
    if(matchMedia('(pointer: fine)').matches)input.focus();
  }
  return {
    open,
    refresh(){dialog?.refresh();},
    clear(){dialog?.dismiss();book.clear();questionIndex=0;interrupted=null;}
  };
}
