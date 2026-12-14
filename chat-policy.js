// Keep policy and explicitly shared turns on this live session alone.
// Every read is a projection: no conversation text on the student view.
const modes=['open','lesson','pause'];
const pupil=number=>Number.isSafeInteger(number)&&number>0;
const classMode=live=>live?.chat?.mode??'open';

function settings(live){
  return live.chat??={mode:'open',epoch:0,students:{}};
}

function participant(chat,number){
  return chat.students[number]??={override:'inherit',sharing:false,epoch:chat.epoch,turns:[]};
}

export function studentChat(live,number){
  const group=classMode(live);
  const item=pupil(number)&&live?.chat?.students[number];
  const mode=group==='pause'||!item||item.override==='inherit'?group:item.override;
  return {mode,sharing:item?.sharing===true,epoch:item?.epoch??live?.chat?.epoch??0};
}

// Applying a class setting explicitly replaces all individual exceptions.
// Advance the epoch before accepting more replies, including after a pause.
export function setChatMode(live,number,mode){
  if(!live||(!pupil(number)&&number!==0))return false;
  if(!modes.includes(mode)&&!(number&&mode==='inherit'))return false;
  if(number&&classMode(live)==='pause'&&['open','lesson'].includes(mode))return false;
  const chat=settings(live);
  if(number===0){
    const changed=chat.mode!==mode;
    if(changed)chat.epoch++;
    chat.mode=mode;
    for(const item of Object.values(chat.students)){
      if(changed||item.override!=='inherit')item.epoch++;
      item.override='inherit';
    }
  }else{
    const item=participant(chat,number);
    if(item.override!==mode)item.epoch++;
    item.override=mode;
  }
  return true;
}

export function setChatSharing(live,number,sharing){
  if(!live||!pupil(number)||typeof sharing!=='boolean')return false;
  const item=participant(settings(live),number);
  if(item.sharing!==sharing){
    item.epoch++;
    item.sharing=sharing;
    item.turns=[];
  }
  return true;
}

// On leave or link rotation, invalidate pending replies without lifting a
// teacher's restriction. A later join must explicitly opt in again.
export function clearChat(live,number){
  if(!live||!pupil(number))return false;
  const item=participant(settings(live),number);
  item.epoch++;
  item.sharing=false;
  item.turns=[];
  return true;
}

function clip(value,limit){
  if(typeof value!=='string'||value.includes('\0'))return '';
  return Array.from(value.trim()).slice(0,limit).join('');
}

// Caller checks the live session ID, membership and sensitive-content rules.
// Use the epoch captured before generation, never one read after the reply.
export function addChatTurn(live,number,turn){
  if(!live||!pupil(number)||!turn)return false;
  const current=studentChat(live,number);
  if(!current.sharing||current.mode==='pause'||turn.epoch!==current.epoch)return false;
  if(!Number.isSafeInteger(turn.at)||turn.at<0)return false;
  const mode=clip(turn.mode,32);
  if(!mode||mode==='pause'||(current.mode==='lesson'&&['open','자유 대화'].includes(mode)))return false;
  const question=clip(turn.question,280),answer=clip(turn.answer,700);
  if(!question||!answer)return false;
  const item=live.chat.students[number];
  item.turns=item.turns.slice(-5).concat({question,answer,mode,at:turn.at});
  return true;
}

// Only the teacher-authorized endpoint may call this with the class roster.
export function chatOverview(live,numbers){
  const students=numbers.filter(pupil).map(number=>{
    const {mode,sharing}=studentChat(live,number);
    const item=live?.chat?.students[number];
    const turns=sharing?item.turns.map(({question,answer,mode,at})=>({question,answer,mode,at})):[];
    return {number,mode,override:item?.override??'inherit',sharing,turns};
  });
  return {startedAt:live?.startedAt??null,mode:classMode(live),students};
}
