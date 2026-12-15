// A page belongs to the student in the current conversation, not the class.
const LIMIT=240;
export function createPages(){
  const pages=[];
  let index=-1;
  return {
    get count(){return pages.length;},
    get index(){return index;},
    get current(){return pages[index]??'';},
    turn(offset){
      if(Number.isInteger(offset)&&pages[index+offset]!==undefined)index+=offset;
      return this.current;
    },
    write(value,revise=false){
      const text=value.trim();
      if(!text||text.length>LIMIT)return false;
      if(revise&&index>=0)pages[index]=text;
      else index=pages.push(text)-1;
      return true;
    },
    clear(){pages.length=0;index=-1;}
  };
}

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

const template=`
  <header><h2 id="nbTitle">초록이에게 가르쳐주기</h2><button type="button" class="nb-close" aria-label="노트 닫기">×</button></header>
  <div class="nb-content">
    <div class="nb-scene" aria-hidden="true"><div class="nb-bud"></div>${desk}</div>
    <div class="nb-subject"></div>
    <p class="nb-caption" role="status"></p>
    <form class="nb-form">
      <label class="visually-hidden" for="nbExplanation">내가 초록이에게 가르쳐 줄 내용</label>
      <textarea id="nbExplanation" maxlength="${LIMIT}" rows="4" autocomplete="off" spellcheck="false" placeholder="오늘 배운 내용을 내 말로 설명해 봐." required></textarea>
      <div class="nb-meter"><span>이름이나 연락처는 빼 줘.</span><output aria-live="off"></output></div>
      <p class="nb-error" role="alert" hidden></p>
      <div class="nb-actions"><button type="button" class="nb-back">노트 보기</button><button class="nb-primary" type="submit" disabled>가르쳐주기</button></div>
    </form>
    <section class="nb-paper" hidden aria-label="초록이가 적은 노트">
      <div class="nb-pager"><button type="button" aria-label="이전 쪽">‹</button><strong></strong><button type="button" aria-label="다음 쪽">›</button></div>
      <p class="nb-lines"></p>
    </section>
    <button type="button" class="nb-skip" hidden>바로 보기</button>
    <div class="nb-review" hidden>
      <details><summary>수업 자료와 비교하기</summary><p></p></details>
      <div class="nb-actions"><button type="button" class="nb-edit">고쳐 주기</button><button type="button" class="nb-primary nb-more">한 장 더 쓰기</button></div>
    </div>
    <p class="nb-privacy">이 노트는 지금 이 화면에만 남아. 새 대화를 열거나 수업을 바꾸면 사라져.</p>
  </div>`;

// A complete Hangul syllable appears at once, including on IME keyboards.
export function lettering(text){
  return typeof Intl.Segmenter==='function'
    ? Array.from(new Intl.Segmenter('ko',{granularity:'grapheme'}).segment(text),part=>part.segment)
    : Array.from(text);
}

export function makeNotebook({face,check,onSupport,onWrite}){
  const pages=createPages();
  let dialog=null,frame=0;
  function dismiss(){
    cancelAnimationFrame(frame);
    if(dialog){dialog.close();dialog.remove();dialog=null;}
  }
  function open(lesson,number){
    if(dialog?.open)return;
    const current=dialog=document.createElement('dialog');
    current.className='nb-dialog';
    current.setAttribute('aria-labelledby','nbTitle');
    current.innerHTML=template;
    document.body.append(current);
    const find=s=>current.querySelector(s);
    const form=find('form'),input=find('textarea'),error=find('.nb-error');
    const paper=find('.nb-paper'),review=find('.nb-review'),skip=find('.nb-skip');
    const lines=find('.nb-lines'),caption=find('.nb-caption');
    const back=find('.nb-back'),compare=find('details'),send=find('button[type=submit]');
    const [prev,next]=current.querySelectorAll('.nb-pager button');
    let revising=false;
    const look=mood=>{find('.nb-bud').innerHTML=face(mood);};
    find('.nb-subject').textContent=[lesson.subject,number,lesson.title].filter(Boolean).join(' · ');
    const source=lesson.keySentence||lesson.goal||lesson.activity;
    compare.hidden=!source;
    find('details p').textContent=source||'';
    function meter(){
      send.disabled=!input.value.trim();
      find('output').textContent=input.value.length+' / '+LIMIT;
      error.hidden=true;
    }
    function compose(edit=false){
      revising=edit;paper.hidden=review.hidden=skip.hidden=true;
      form.hidden=false;back.hidden=!pages.count;
      current.dataset.phase='listen';
      look('idle');
      caption.textContent=edit?'어떻게 고치면 좋을까? 다시 알려 줘.':'오늘은 네가 선생님이야. 나한테 한 가지 가르쳐 줄래?';
      input.value=edit?pages.current:'';
      send.textContent=edit?'다시 가르쳐주기':'가르쳐주기';
      meter();
      if(current.open)input.focus();
    }
    function read(celebrate=false){
      cancelAnimationFrame(frame);
      current.dataset.phase='read';
      paper.hidden=review.hidden=false;form.hidden=skip.hidden=true;
      compare.open=false;
      look(celebrate?'happy':'idle');
      caption.textContent=celebrate?'다 적었어! 네가 알려 준 대로 썼는지 봐 줘.':'내가 적은 걸 같이 읽어 볼까?';
      lines.textContent=pages.current;
      lines.scrollTop=0;
      find('.nb-pager strong').textContent='초록이의 노트  ·  '+(pages.index+1)+' / '+pages.count+'쪽';
      prev.disabled=pages.index===0;next.disabled=pages.index===pages.count-1;
      if(current.open&&celebrate)find('.nb-edit').focus({preventScroll:true});
    }
    function write(){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){read(true);return;}
      current.dataset.phase='write';
      look('idle');
      form.hidden=review.hidden=true;paper.hidden=skip.hidden=false;
      caption.textContent='잠깐만, 잊지 않게 노트에 적을게!';
      lines.textContent='';lines.scrollTop=0;
      skip.focus({preventScroll:true});
      const glyphs=lettering(pages.current),start=performance.now();
      const duration=Math.min(5500,1400+glyphs.length*55);
      let shown=0;
      function tick(now){
        if(dialog!==current||current.dataset.phase!=='write')return;
        const progress=Math.min(1,Math.max(0,(now-start)/duration));
        const count=Math.ceil(progress*glyphs.length);
        if(count>shown){
          lines.textContent=glyphs.slice(0,count).join('');
          lines.scrollTop=lines.scrollHeight;
          shown=count;
        }
        if(progress<1)frame=requestAnimationFrame(tick);
        else read(true);
      }
      frame=requestAnimationFrame(tick);
    }
    input.addEventListener('input',meter);
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if(dialog!==current||form.hidden)return;
      const value=input.value.trim();
      const result=check(value);
      if(result==='safety'||result==='help'){
        input.value='';dismiss();onSupport(result);return;
      }
      if(result==='private'||!pages.write(value,revising)){
        error.textContent=result==='private'?'이름이나 연락처를 지우고 다시 알려 줘.':'한 글자 이상, 240자 안으로 적어 줘.';
        error.hidden=false;input.focus();return;
      }
      input.value='';write();
      if(!revising&&value.length>=4)onWrite();
    });
    find('.nb-edit').onclick=()=>compose(true);
    find('.nb-more').onclick=()=>compose();
    back.onclick=()=>read();
    prev.onclick=()=>{pages.turn(-1);read();};
    next.onclick=()=>{pages.turn(1);read();};
    skip.onclick=()=>read(true);
    find('.nb-close').onclick=dismiss;
    current.addEventListener('close',()=>{if(dialog===current)dismiss();});
    if(pages.count)read();else compose();
    current.showModal();
  }
  return {open,clear(){dismiss();pages.clear();}};
}
