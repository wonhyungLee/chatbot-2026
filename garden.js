import { sproutArt, swatches } from './sprout-art.js';
import { wardrobe, milestones, gardenDay, profileState, growProfile, dressProfile } from './garden-profile.js';

// The previous version saved one accessory and three actions per lesson.
const tasks=[
  {action:'ask',id:'scarf',title:'주황 스카프',label:'질문하기'},
  {action:'quiz',id:'flower',title:'꽃 한 송이',label:'퀴즈 풀기'},
  {action:'explore',id:'explorer',title:'탐험 가방',label:'낱말 찾기'}
];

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

// Anonymous lessons can change in the same slot. Keep a short local key
// instead of storing a copy of the lesson or its quiz.
export function localGardenKey(today,lesson){
  let hash=2166136261;
  const text=JSON.stringify([lesson.subject,lesson.title,lesson.assessment?.question]);
  for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
  return today+'-'+(hash>>>0).toString(36);
}

function readLocal(storage,key){
  try{return JSON.parse(storage.getItem(key));}catch{return null;}
}

function previousGarden(today,key){
  let profile=profileState(),selected='none';
  for(let n=1;n<=5;n++){
    const old=gardenState(readLocal(sessionStorage,'choroki-garden-v1-guest-'+n));
    if(n===today){
      selected=old.outfit;
      for(const action of old.done)profile=growProfile(profile,action,key);
    }else profile.total+=old.done.length;
  }
  // Honor an explorer bag already earned under the old rules.
  if(selected==='explorer')profile.total=Math.max(profile.total,3);
  return dressProfile(profile,selected==='flower'?'head':'outfit',selected);
}

// A personal link never uses the guest storage. Serialize writes and reapply
// any newer taps to the confirmed profile so a slow answer can't undo them.
export function gardenAccount({scope,today,lesson,token,info},notify){
  const linked=scope==='linked';
  const lessonKey=linked?today+'-'+info.quizVersion:localGardenKey(today,lesson);
  const storageKey='choroki-garden-v2-'+scope;
  let storage,confirmed;
  if(scope==='visitor')confirmed=profileState();
  else if(linked)confirmed=profileState(info.garden);
  else{
    try{
      storage=scope==='guest'?localStorage:sessionStorage;
      const saved=readLocal(storage,storageKey);
      confirmed=scope==='guest'&&!saved?previousGarden(today,lessonKey):profileState(saved);
      if(!saved&&confirmed.total)storage.setItem(storageKey,JSON.stringify(confirmed));
    }catch{storage=null;}
  }
  confirmed??=profileState();
  let state=confirmed;
  const pending=[];
  const apply=(profile,event)=>event.action==='wear'
    ?dressProfile(profile,event.category,event.id):growProfile(profile,event.task,lessonKey);

  async function flush(){
    while(pending.length){
      const event=pending[0];
      let error='';
      try{
        const response=await fetch('/api/student/garden',{method:'POST',headers:{'content-type':'application/json'},
          body:JSON.stringify({token,...event}),keepalive:true});
        const data=await response.json();
        if(!response.ok||!data.garden)throw new Error();
        confirmed=profileState(data.garden);
        info.garden=confirmed;
      }catch{error='저장하지 못했어. 다시 해 볼래?';}
      pending.shift();
      const visible=pending.reduce(apply,confirmed);
      if(error||JSON.stringify(visible)!==JSON.stringify(state)){
        state=visible;
        notify(state,false,error);
      }
    }
  }

  function change(event){
    if(storage){
      const saved=readLocal(storage,storageKey);
      if(saved)state=profileState(saved);
    }
    const next=apply(state,event);
    if(next===state)return;
    state=next;
    let error='';
    if(linked){
      pending.push(event);
      if(pending.length===1)void flush();
    }else{
      try{if(scope!=='visitor')storage.setItem(storageKey,JSON.stringify(state));}
      catch{storage=null;error='이 창에서만 기억할 수 있어.';}
    }
    notify(state,event.action==='earn',error);
  }
  return {scope,lessonKey,info,get state(){return state;},
    earn:task=>change({action:'earn',task,...(linked?{today,quizVersion:info.quizVersion}:{})}),
    wear:(category,id)=>change({action:'wear',category,id})};
}

const padlock='<svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="8" width="13" height="10" rx="3"/><path d="M6 8V6a4 4 0 1 1 8 0v2M10 12v2"/></svg>';
const unlockNames=at=>milestones.filter(item=>item.at===at).map(item=>item.title).join('·');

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
  const inDialog=selector=>dialog.querySelector(selector);
  const choices=inDialog('.outfits');
  const alert=inDialog('.garden-alert');
  let account,state=profileState(),slot='color',preview=null,blink,notice;

  function paint(){
    for(const button of [header,landing]){
      button.innerHTML='<span class="grove-name">꾸미기</span><span class="leaf-count">'+leaf(true)+'</span><strong>'+state.total+'</strong>';
      button.setAttribute('aria-label','초록이 꾸미기, 잎새 '+state.total+'장');
    }
    hero.innerHTML=sproutArt('idle',state.look);
    avatar.innerHTML=sproutArt('idle',state.look);
    document.querySelector('.start-screen').dataset.growth=String(Math.min(3,state.total));
    const buddy=document.querySelector('#chatMessages>.message-row.bot:last-child>button[data-bud]');
    if(buddy&&buddy.dataset.bud!=='thinking')buddy.innerHTML=sproutArt(buddy.dataset.bud,state.look);
  }

  function renderOptions(){
    const focused=choices.contains(document.activeElement)?document.activeElement.dataset.wear:null;
    choices.style.setProperty('--options',wardrobe[slot].length);
    choices.innerHTML=wardrobe[slot].map(item=>{
      const current=state.look[slot]===item.id;
      const locked=item.at>state.total;
      const name=item.title+(locked?' 미리보기, 잎새 '+item.at+'장에 열림':'');
      const art=slot==='color'?'<i class="garden-swatch" style="--color:'+swatches[item.id]+'"></i>':
        sproutArt('idle',{...state.look,[slot]:item.id});
      return '<button type="button" data-wear="'+item.id+'" aria-pressed="'+current+'" aria-label="'+name+
        '" class="'+(locked?'is-locked':'')+(preview===item?' is-preview':'')+'" title="'+name+'">'+art+
        '<small>'+(locked?padlock+item.at:item.title)+'</small></button>';
    }).join('');
    if(focused)choices.querySelector('[data-wear="'+focused+'"]')?.focus({preventScroll:true});
  }

  function refresh(){
    const {total,look}=state;
    if(preview&&preview.at<=total)preview=null;
    const visible=preview?{...look,[slot]:preview.id}:look;
    const selected=wardrobe[slot].find(i=>i.id===look[slot]);
    inDialog('.garden-stage').dataset.growth=String(Math.min(3,total));
    inDialog('.garden-preview').innerHTML=sproutArt(preview?'curious':'wave',visible);
    inDialog('.garden-copy').textContent=preview?preview.title+' 미리보기 · '+(preview.at-total)+'장 더':selected.title;
    const next=milestones.find(item=>item.at>total);
    const meter=inDialog('.garden-meter');
    meter.max=preview?.at||next?.at||total;
    meter.value=total;
    inDialog('.garden-total').innerHTML=leaf(true)+total+'장';
    inDialog('.garden-next').textContent=preview?preview.at+'장에 열려':next?unlockNames(next.at)+'까지 '+(next.at-total)+'장':'모두 열렸어!';
    for(const tab of dialog.querySelectorAll('[data-slot]'))tab.setAttribute('aria-pressed',String(tab.dataset.slot===slot));
    renderOptions();
    const completed=state.day===gardenDay()?state.done[account?.lessonKey]||[]:[];
    for(const task of tasks){
      const button=inDialog('[data-grow="'+task.action+'"]');
      const done=completed.includes(task.action);
      button.innerHTML=(done?'<i aria-hidden="true">✓</i>':leaf(true))+'<span>'+task.label+'</span>';
      button.setAttribute('aria-label',task.label+(done?' 완료, 다시 하기':', 잎새 한 장'));
      button.classList.toggle('is-complete',done);
    }
  }

  function clearNotice(){
    clearTimeout(blink);
    notice?.remove();
    rewardStatus.textContent='';
    notice=null;
  }

  function open(){
    if(!account)return;
    clearNotice();preview=null;
    if(!dialog.open){refresh();dialog.showModal();}
  }
  inDialog('.garden-tasks').innerHTML=tasks.map(t=>'<button type="button" data-grow="'+t.action+'"></button>').join('');
  dialog.addEventListener('click',event=>{
    const tab=event.target.closest('[data-slot]')?.dataset.slot;
    const id=event.target.closest('[data-wear]')?.dataset.wear;
    const action=event.target.closest('[data-grow]')?.dataset.grow;
    if(tab){slot=tab;preview=null;refresh();}
    if(id){
      const item=wardrobe[slot].find(item=>item.id===id);
      preview=item.at>state.total&&item!==preview?item:null;
      if(item.at>state.total||state.look[slot]===id)refresh();
      else account.wear(slot,id);
    }
    if(action){dialog.close();runTask(action);}
  });
  header.addEventListener('click',open);
  landing.addEventListener('click',open);

  function reset(){
    clearNotice();preview=null;slot='color';alert.hidden=true;
    if(dialog.open)dialog.close();
  }

  function inform(error){
    const unlocked=unlockNames(state.total);
    const message=error||(unlocked?unlocked+' 열림!':'잎새 +1');
    const feedback=document.querySelector('#activityDialog[open] .web-feedback');
    if(feedback){feedback.append(' '+message);return;}
    const chat=document.querySelector('#chatScreen');
    if(chat.classList.contains('hidden')||chat.querySelector('.nudge-reaction-row:not(.is-acknowledged)'))return;
    notice=document.createElement('span');
    notice.className='garden-reward';
    notice.setAttribute('aria-hidden','true');
    notice.textContent=error?'저장 실패':message;
    header.append(notice);
    rewardStatus.textContent=message;
    blink=setTimeout(clearNotice,2600);
  }

  function select(scope,today,lesson,token,info){
    const key=scope==='linked'?today+'-'+info.quizVersion:localGardenKey(today,lesson);
    if(account?.scope===scope&&account.lessonKey===key&&account.info===info)return;
    reset();
    const next=gardenAccount({scope,today,lesson,token,info},(profile,awarded,error)=>{
      if(account!==next)return;
      clearNotice();state=profile;paint();
      alert.hidden=!error;alert.textContent=error;
      if(dialog.open)refresh();
      else if(awarded||error)inform(error);
    });
    account=next;state=account.state;paint();
  }
  return {open,select,reset,earn:action=>account?.earn(action),face:mood=>sproutArt(mood,state.look)};
}
