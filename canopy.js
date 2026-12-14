// A plant's appearance comes from the seat number. Only its expression and
// status change during the lesson; polling does not rebuild the garden.
const gardens = new WeakMap();
let sequence = 0;
const states = {
  help: ['도움', '도움 요청', '#a32d4d','#ffe9ee'],
  supplement: ['보충', '보충 추천', '#8d4e0a','#fff0d3'],
  reviewed: ['확인', '보충 확인 완료', '#6040a1','#f0e8ff'],
  'first-correct': ['정답','첫 시도 정답', '#096342','#ddf7ea'],
  'hint-success': ['힌트','힌트 후 성공', '#225489','#e4f1ff'],
  'not-attempted': ['미응시','미응시','#475e6c','#f6fafb']
};
function condition(row){
  if(row.helpRequested)return 'help';
  if(row.status==='supplement' && row.followup)return 'reviewed';
  return Object.hasOwn(states,row.status)?row.status:'not-attempted';
}

const css=`
.ch-canopy{--ch-size:66px;position:relative;min-width:0;max-width:100%;isolation:isolate;overflow:hidden;border-radius:18px;background:linear-gradient(180deg,#d9f2fb 0%,#f6fbe1 63%,#b9e5bd 64%,#aed39f);box-shadow:inset 0 0 0 1px #48776114}
.ch-canopy[hidden]{display:none!important}
.is-split-demo .ch-canopy{--ch-size:53px;border-radius:14px}
.ch-canopy .ch-scene{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.ch-canopy .ch-lane{display:flex;align-items:flex-end;justify-content:space-evenly;overflow-x:auto;overflow-y:hidden;position:relative;gap:2px;padding:3px 6px 6px;scrollbar-color:#548c72 #e1f4df;scrollbar-width:thin;overscroll-behavior-inline:contain;scroll-padding-inline:20px}
.ch-canopy .ch-lane .ch-plant{position:relative;flex:1 0 76px;max-width:148px;min-width:76px;min-height:0;height:calc(var(--ch-size) + 27px);align-items:center;justify-content:flex-end;display:flex;flex-direction:column;gap:0;background:none;color:#15332f;border:0;border-radius:17px;box-shadow:none;padding:0 1px 3px;cursor:pointer;line-height:1.2;touch-action:manipulation;scroll-margin-inline:6px}
.ch-canopy .ch-plant::before{content:"";position:absolute;inset:1px calc(50% - 38px) 0;border-radius:18px;pointer-events:none}
.ch-canopy .ch-lane .ch-plant:hover::before{background:#fff6}
.ch-canopy .ch-lane .ch-plant[aria-current=true]::before{background:#ffffffa8;box-shadow:inset 0 0 0 2px #167a56}
.ch-canopy .ch-lane .ch-plant:focus-visible{outline:3px solid #1450a3;outline-offset:-2px}
.ch-canopy .ch-lane .ch-label{position:relative;display:inline-flex;align-items:center;gap:4px;border-radius:18px;background:var(--ch-paper);color:var(--ch-tone);border:1.5px solid #ffffffed;padding:2px 6px;white-space:nowrap;font-size:11px;font-weight:700;letter-spacing:-.03em;box-shadow:0 1px 3px #17443520;min-height:21px}
.ch-canopy .ch-lane .ch-label b{font:750 12px/1.1 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;font-variant-numeric:tabular-nums}
.ch-canopy .ch-lane [aria-current=true] .ch-label{box-shadow:0 0 0 1px #137555}
.ch-canopy .ch-lane .ch-plant svg{position:relative;display:block;flex:none;height:var(--ch-size);width:var(--ch-size);pointer-events:none;overflow:visible}
.ch-canopy .ch-act{transform-origin:36px 65px}
.ch-canopy .ch-branch{transform-origin:36px 25px}
.ch-canopy .ch-help{transform-origin:56px 24px}
.ch-canopy .ch-spot{opacity:0}
.ch-canopy .ch-plant:hover .ch-spot,.ch-canopy .ch-plant:focus-visible .ch-spot,.ch-canopy [aria-current=true] .ch-spot{opacity:1}
@media(prefers-reduced-motion:no-preference){
 .ch-canopy .ch-branch{animation:ch-stir 5.2s ease-in-out var(--ch-lag) 2}
 .ch-canopy .ch-act{animation:ch-pop .58s cubic-bezier(.2,.7,.3,1.25) both}
 .ch-canopy .ch-help{animation:ch-lift 1.45s ease-in-out 3}
 .ch-canopy .ch-plant:is(:hover,:focus-visible) svg{transform:translateY(-2px) rotate(-3deg)}
 .ch-canopy .ch-plant svg,.ch-canopy .ch-spot{transition:transform .23s ease, opacity .2s ease}
 .ch-canopy .ch-plant[aria-current=true] .ch-act{animation:ch-greet .52s ease-in-out}
 .ch-canopy .ch-glide{animation:ch-glide 7s ease-in-out 2}
 @keyframes ch-stir{0%,65%,100%{transform:rotate(0)}76%{transform:rotate(9deg)}90%{transform:rotate(-6deg)}}
 @keyframes ch-pop{0%{transform:scale(.82,.78);opacity:.55}65%{transform:scale(.98,1.04)}100%{transform:none;opacity:1}}
 @keyframes ch-lift{0%,100%{transform:none}40%{transform:translateY(-3px) rotate(7deg)}}
 @keyframes ch-greet{0%,100%{transform:none}25%{transform:scale(1.08,.9)}60%{transform:translateY(-4px) rotate(5deg)}}
 @keyframes ch-glide{0%,100%{transform:translate(0)}50%{transform:translate(15px,-4px)}}
}
@media(max-width:640px){.ch-canopy{--ch-size:56px}}
`;

function meadow(id){
  const blossoms=Array.from({length:22},(_,i)=>{
    const x=(i*137+15)%900,y=77+(i*13)%28;
    return `<g transform="translate(${x} ${y})"><path d="M-6 3Q-7-4 0 3Q8-5 7 2L0 5Z" fill="#70b276"/><path d="M0 0q-7-6-2-7q4-4 5 1q5 4-3 6" fill="${['#fffef1','#ffcf77','#ffd9cb'][i%3]}"/></g>`;
  }).join('');
  return `<svg class="ch-scene" viewBox="0 0 900 108" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <radialGradient id="${id}green" cx=".37" cy=".2" r=".8"><stop stop-color="#f8ffc7"/><stop offset=".65" stop-color="#c8ed7c"/><stop offset="1" stop-color="#73cb69"/></radialGradient>
      <linearGradient id="${id}leaf" x2=".6" y2="1"><stop stop-color="#b9ed64"/><stop offset="1" stop-color="#2aae6a"/></linearGradient>
    </defs>
    <circle cx="793" cy="30" r="29" fill="#fffde4" opacity=".5"/><circle cx="793" cy="30" r="19" fill="#fff0a4"/>
    <path class="ch-glide" fill="white" opacity=".85" d="M39 29q0-9 13-9c4-21 32-17 33 0q18-2 18 9ZM336 22q0-7 9-7c4-13 21-14 26-1q12-2 15 8ZM668 37q0-9 15-8c5-17 23-17 29-3q16-2 17 11Z"/>
    <path fill="#b8e4d8" d="M0 64Q93 23 187 58T375 53T564 55T746 47T900 58V108H0Z"/>
    <path fill="#95d5b0" d="M0 73Q129 46 249 61T472 65T674 65T900 55V108H0Z"/>
    <path fill="#c8e9a4" d="M0 70Q106 54 237 72T462 72T650 68T900 73V108H0Z"/>
    <path fill="#adde93" d="M0 88Q120 100 265 84T504 90T713 83T900 90V108H0Z"/>
    ${blossoms}
  </svg>`;
}

function portrait(id,n,state){
  const variant=(n-1)%6;
  const help=state==='help', watching=state==='not-attempted', checked=state==='reviewed';
  const eyes=state==='first-correct'||checked
    ? '<path d="M23 41q4-8 8 0m10 0q4-8 8 0" stroke="#224836" stroke-width="3" fill="none"/>'
    : [27,45].map(x=>`<ellipse cx="${x}" cy="40" rx="2.8" ry="3.8" fill="#173e36"/><circle cx="${x-.7}" cy="38.7" r="1.05" fill="white"/>`).join('');
  const emblem=help
    ? '<g class="ch-help"><path d="M53 22l-5 5 1-8a10 10 0 1 1 4 3" fill="#d83965" stroke="white" stroke-width="1.5"/><path d="M56 8v6m0 3.5v.1" stroke="white" stroke-width="3"/></g>'
    : state==='supplement'
    ? '<g transform="translate(54 12)" stroke="white" stroke-width="1.4"><circle r="8.5" fill="#ffb337"/><path d="M-3-2q.2-4 4-3q5 2 0 5l-1 1.5M0 4v.1" fill="none" stroke="#704000" stroke-width="2"/></g>'
    : checked
    ? '<circle cx="55" cy="13" r="8.5" fill="#8065bb" stroke="white" stroke-width="1.5"/><path d="M51 13l3 3 5-6" stroke="white" fill="none" stroke-width="2"/>'
    : watching?'':`<g transform="translate(53 13)" fill="${state==='hint-success'?'#76bcff':'white'}"><circle cy="-5" r="4"/><circle cx="5" r="4"/><circle cy="5" r="4"/><circle cx="-5" r="4"/><circle r="3.8" fill="#ffb530"/></g>`;
  const trim=['#f08257','#408ce1','#d882a0','#2eada2','#9271ce','#f5b23d'][variant];
  const outfit=[
    '<path d="M21 55q15 5 30 0l-15 8Z"/>',
    '<path d="M17 51l5 2q1 6 6 7v3q-9-2-11-12Zm38 0l-5 2q-1 6-6 7v3q9-2 11-12Z"/>',
    '<path d="M21 53q15 6 30 0l-2 5q-10 4-25 0Z"/><path d="M45 56q12-1 13 6l-11-1Z"/>',
    '<path d="M24 52q12 3 12 6q5-6 12-6l-2 10-10-4-10 4Z"/>',
    '<path d="M17 50q9 11 32 7l3 3q-23 6-36-7Z"/><rect x="42" y="52" width="12" height="10" rx="3"/>',
    '<path d="M19 52q15 6 34 0q-2 7-17 9q-12-1-17-9Z"/><circle cx="36" cy="59" r="3" fill="#fffad9"/>'
  ][variant];
  const mouth=help?'<ellipse cx="36" cy="47" rx="2.5" ry="3" fill="#385441"/>':
    '<path d="M32 46q4 5 8 0" stroke="#245140" fill="none" stroke-width="2"/>';
  return `<svg aria-hidden="true" focusable="false" viewBox="0 0 72 72" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="36" cy="65" rx="25" ry="4" fill="#2b7049" opacity=".22"/>
    <g class="ch-act">
      <g class="ch-branch"><g transform="rotate(${[-10,7,1,-4,12,-7][variant]} 36 22)" stroke="#2f874e" stroke-width="1.5">
        <path d="M36 27Q35 15 27 12" fill="none"/>
        <path d="M35 21Q16 22 14 6Q32 4 35 21Z" fill="url(#${id}leaf)"/>
        <path d="M36 18Q36 3 54 4Q53 18 36 18Z" fill="url(#${id}leaf)"/>
        <path d="M19 10q6 0 10 5m12-2 7-5" stroke="#f1ffa6" stroke-width="1.5" opacity=".8"/>
      </g></g>
      <path d="M21 43Q6 33 5 43t16 10M52 44${help?'q11-22 15-14t-11 22':'q14-9 15 0t-15 9'}" fill="#b3e674" stroke="#428751" stroke-width="1.8"/>
      <path d="M13 43C13 13 59 13 59 43Q59 63 36 63T13 43Z" fill="url(#${id}green)" stroke="#438354" stroke-width="1.8"/>
      <path d="M21 32q2-4 7-5" stroke="white" stroke-width="3" opacity=".72"/>
      <g fill="#ff977e" opacity=".8"><ellipse cx="20" cy="45" rx="4" ry="2.7"/><ellipse cx="52" cy="45" rx="4" ry="2.7"/></g>
      ${eyes}${mouth}<g fill="${trim}">${outfit}</g>${emblem}
    </g>
    <path class="ch-spot" d="M9 20l1.5 4L15 26l-4.5 1.5L9 32l-1.5-4.5L3 26l4.5-2Z" fill="#ffc946" stroke="white" stroke-width="1.3"/>
  </svg>`;
}

function mount(host){
  const id='ch-garden-'+(++sequence)+'-';
  const style=document.createElement('style');
  style.textContent=css;
  const lane=document.createElement('div');
  lane.className='ch-lane';
  lane.setAttribute('role','group');
  lane.setAttribute('aria-label','우리 반 새싹 · 방향키로 학생 이동');
  host.classList.add('ch-canopy');
  host.innerHTML=meadow(id);
  host.append(style,lane);
  const garden={id,lane,items:new Map(),selected:null};
  gardens.set(host,garden);
  lane.addEventListener('click',e=>{
    const button=e.target.closest('button[data-seat]');
    if(button)garden.onSelect?.(Number(button.dataset.seat));
  });
  lane.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const next={ArrowLeft:e.target.previousElementSibling,ArrowRight:e.target.nextElementSibling,
      Home:lane.firstElementChild, End:lane.lastElementChild};
    if(!Object.hasOwn(next,e.key))return;
    e.preventDefault();
    next[e.key]?.focus();
  });
  lane.addEventListener('focusin',e=>{
    if(e.target.tagName==='BUTTON'){
      if(garden.focus)garden.focus.tabIndex=-1;
      garden.focus=e.target;garden.focus.tabIndex=0;
    }
  });
  return garden;
}

// Pass rows in display order. Dynamic text is assigned using native attributes,
// never interpolated into an SVG string.
export function renderCanopy(container, rows, selectedId, onSelect){
  if(!container)return;
  const garden=gardens.get(container)??mount(container);
  const {id,lane,items}=garden;
  garden.onSelect=onSelect;
  const active=new Set(rows.map(row=>Number(row.number)));
  for(const [key,button] of items){
    if(!active.has(key)){button.remove();items.delete(key);}
  }
  container.hidden=!rows.length;
  const selected=Number(selectedId);
  rows.forEach((row,index)=>{
    const n=Number(row.number),state=condition(row);
    let plant=items.get(n);
    if(!plant){
      plant=document.createElement('button');
      plant.type='button';plant.className='ch-plant';
      plant.dataset.seat=String(n);
      plant.style.setProperty('--ch-lag',-(n*1.27%5)+'s');
      items.set(n,plant);
    }
    const [chip,label,tone,paper]=states[state];
    const num=String(n).padStart(2,'0');
    if(plant.dataset.mood!==state){
      plant.dataset.mood=state;
      plant.style.setProperty('--ch-paper',paper);
      plant.style.setProperty('--ch-tone',tone);
      plant.innerHTML=portrait(id,n,state)+`<span class="ch-label"><b>${num}</b>${chip}</span>`;
    }
    const title=[num+'번',row.alias,label].filter(Boolean).join(' · ');
    if(plant.title!==title){
      plant.title=title;plant.setAttribute('aria-label',title);
    }
    if(n===selected)plant.setAttribute('aria-current','true');
    else plant.removeAttribute('aria-current');
    if(lane.children[index]!==plant){
      const target=lane.children[index]??null;
      if(lane.moveBefore&&plant.parentNode===lane)lane.moveBefore(plant,target);
      else lane.insertBefore(plant,target);
    }
  });
  const chosen=items.get(selected);
  const changed=garden.selected!==chosen;
  const focused=lane.contains(document.activeElement);
  if(!focused&&(changed||!lane.contains(garden.focus??null))){
    if(garden.focus)garden.focus.tabIndex=-1;
    garden.focus=chosen??lane.firstElementChild;
  }
  for(const plant of items.values())plant.tabIndex=plant===garden.focus?0:-1;
  garden.selected=chosen;
  if(changed&&chosen&&!focused){
    const x=chosen.offsetLeft,w=lane.clientWidth;
    if(x<lane.scrollLeft||x+chosen.offsetWidth>lane.scrollLeft+w)
      lane.scrollLeft=x+(chosen.offsetWidth-w)/2;
  }
}
