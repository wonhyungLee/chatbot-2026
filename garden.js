import { sproutArt } from './sprout-art.js';

// Keep only completed actions and one outfit. Never store text, grades or login links.
const tasks=[
  {action:'ask',id:'scarf',title:'주황 스카프',label:'궁금한 것 물어보기'},
  {action:'quiz',id:'flower',title:'꽃 한 송이',label:'퀴즈에 도전하기'},
  {action:'explore',id:'explorer',title:'탐험 가방',label:'핵심 낱말 찾기'}
];
const outfits=[{id:'none',title:'새싹'},...tasks];

export function gardenState(value){
  const supplied=Array.isArray(value?.done)?value.done:[];
  const done=tasks.map(t=>t.action).filter(id=>supplied.includes(id));
  const chosen=tasks.find(t=>t.id===value?.outfit&&done.includes(t.action));
  return {done,outfit:chosen?.id||'none'};
}

export function growGarden(state,action){
  const reward=tasks.find(t=>t.action===action);
  if(!reward||state.done.includes(action))return state;
  return gardenState({done:[...state.done,action],outfit:state.done.length?state.outfit:reward.id});
}

function leaf(grown){
  return `<svg aria-hidden="true" class="leaf-mark${grown?' grown':''}" viewBox="0 0 24 24"><path d="M4 18C.5 8 9 3.5 21 3c.1 10-5.5 20.5-17 15Z" fill="currentColor"/><path d="M2.5 21 15 9" stroke="white" stroke-width="1.6" stroke-linecap="round"/></svg>`;
}

export function makeGarden(runTask){
  const dialog=document.querySelector('#gardenDialog');
  const header=document.querySelector('#gardenOpen');
  const landing=document.querySelector('#gardenHome');
  const hero=document.querySelector('#startChatCharacter');
  const avatar=document.querySelector('.chat-avatar');
  const rewardStatus=document.createElement('span');
  rewardStatus.className='visually-hidden';
  rewardStatus.setAttribute('role','status');
  header.after(rewardStatus);
  const pocket=new Map();
  let current='',state=gardenState(),persist=false,blink,notice;

  function save(){
    pocket.set(current,state);
    if(persist)try{sessionStorage.setItem(current,JSON.stringify(state));}catch{}
  }

  function paint(){
    const count=state.done.length;
    const icons=tasks.map(t=>leaf(state.done.includes(t.action))).join('');
    for(const button of [header,landing]){
      button.innerHTML=`<span class="leaf-count">${icons}</span><span class="grove-name">내 숲</span><strong>${count}/3</strong>`;
      button.setAttribute('aria-label',`내 숲 열기, 잎새 3장 중 ${count}장. 초록이 꾸미기`);
    }
    hero.innerHTML=sproutArt('idle',state.outfit);
    avatar.innerHTML=sproutArt('idle',state.outfit);
    document.querySelector('.start-screen').dataset.growth=String(count);
    // Previous turns keep their original outfit and expression. Refresh at most
    // the latest companion, without interrupting a pending reply or a nudge.
    const buddy=document.querySelector('#chatMessages>.message-row.bot:last-child>button[data-bud]');
    if(buddy&&buddy.dataset.bud!=='thinking')buddy.innerHTML=sproutArt(buddy.dataset.bud,state.outfit);
  }

  function refresh(){
    const count=state.done.length;
    dialog.querySelector('.garden-stage').dataset.growth=String(count);
    dialog.querySelector('.garden-preview').innerHTML=sproutArt('wave',state.outfit);
    dialog.querySelector('.garden-copy').textContent=count===3?'우리 숲에 꽃이 피었어!':`잎새 ${count}장 · 함께 키우는 중`;
    for(const b of outfits){
      const button=dialog.querySelector('[data-wear="'+b.id+'"]');
      const ready=!b.action||state.done.includes(b.action);
      button.disabled=!ready;
      button.setAttribute('aria-pressed',String(state.outfit===b.id));
      button.title=ready?b.title:b.label+' 후 열려요';
      button.querySelector('small').textContent=ready?(b.id===state.outfit?'착용 중':'입어 보기'):'준비 중';
    }
    for(const t of tasks){
      const button=dialog.querySelector('[data-grow="'+t.action+'"]');
      const done=state.done.includes(t.action);
      const repeat=done&&t.action==='explore';
      button.innerHTML=`${leaf(done)}<span>${t.label}</span><small>${repeat?'다시 하기':done?'완료':t.title+' 받기'}</small><i aria-hidden="true">${done&&!repeat?'✓':'›'}</i>`;
      button.disabled=done&&!repeat;
    }
  }
  function clearNotice(){
    clearTimeout(blink);
    notice?.remove();
    rewardStatus.textContent='';
    notice=null;
  }
  function open(){
    clearNotice();
    if(!dialog.open){refresh();dialog.showModal();}
  }
  dialog.querySelector('.outfits').innerHTML=outfits.map(b=>`<button type="button" data-wear="${b.id}">${sproutArt('idle',b.id)}<span>${b.title}</span><small></small></button>`).join('');
  dialog.querySelector('.garden-tasks').innerHTML=tasks.map(t=>`<button type="button" data-grow="${t.action}"></button>`).join('');
  dialog.addEventListener('click',event=>{
    const outfit=event.target.closest('[data-wear]:enabled')?.dataset.wear;
    const action=event.target.closest('[data-grow]:enabled')?.dataset.grow;
    if(outfit){state=gardenState({...state,outfit});save();paint();refresh();}
    if(action){dialog.close();runTask(action);}
  });
  header.addEventListener('click',open);
  landing.addEventListener('click',open);

  function select(scope,remember){
    const key='choroki-garden-v1-'+scope;
    if(current===key&&persist===Boolean(remember))return;
    clearNotice();current=key;persist=Boolean(remember);
    let value=pocket.get(key);
    if(persist&&!value)try{value=JSON.parse(sessionStorage.getItem(key));}catch{}
    state=gardenState(value);
    paint();if(dialog.open)refresh();
  }
  function reset(){
    clearNotice();state=gardenState();
    if(current)save();
    paint();if(dialog.open)dialog.close();
  }
  function earn(action){
    const next=growGarden(state,action);
    if(next===state)return;
    const awarded=tasks.find(t=>t.action===action);
    state=next;save();paint();clearNotice();
    if(dialog.open){refresh();return;}
    const message=awarded.title+(state.outfit===awarded.id?' 착용!':' 받았어!');
    const feedback=document.querySelector('#activityDialog[open] .web-feedback');
    if(feedback){
      feedback.append(' '+message);
      return;
    }
    const chat=document.querySelector('#chatScreen');
    if(chat.classList.contains('hidden')||chat.querySelector('.nudge-reaction-row:not(.is-acknowledged)'))return;
    // Keep the reward within the existing control, clear of messages and help.
    notice=document.createElement('span');
    notice.className='garden-reward';
    notice.setAttribute('aria-hidden','true');
    notice.textContent=(awarded.id==='scarf'?'스카프':awarded.title)+'\n'+(state.outfit===awarded.id?'착용!':'획득!');
    header.append(notice);
    rewardStatus.textContent=message+' '+(state.done.length===3?'우리 숲이 다 자랐어!':'내 숲에서 초록이를 꾸며 봐.');
    blink=setTimeout(clearNotice,2600);
  }
  return {open,select,reset,earn,face:mood=>sproutArt(mood,state.outfit)};
}
