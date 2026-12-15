// Make a cloze from the student's own lesson. Keep the exact spelling and
// position so that the sentence, including its particles, can be restored.
const ignore=new Set(('그런 모든 여러 같은 많이 그중 이런 먼저 서로 어떤 함께 다음 통해 따라 가장 매우 다른 하나 가지 때는 이렇게 때문에 우리 그리고 예를 들면 같이 어떻게 무엇 설명 풀이 활동 수업 공부 방법 과정 있는 없는 먹는 먹히는 바르게 살펴 쓰는 보는 읽는 주는 놓는 노는 주변 다시 각각 같을 또는 구할 것은 하는 잘라 넣어 얽혀 위해 경우 많은 것을 때에 줄로 쪽으로 일을 줄을 줄이 날에 때의 이를 일이 처음 the are and that for can from with this you what').split(' '));
const plainEnding=/(?:먹이|놀이|길이|높이|넓이|깊이|사이|종이|고양이|호랑이|원숭이|올챙이|지렁이|달팽이|곰팡이|거북이|어린이|나이|모이|사과|결과|효과|교과|추가|평가|국가|지도|온도|속도|각도|위도|경도|궤도|도로|세로|가로|물가|수로|원가)$/u;
const particle=/^([가-힣 ]+?)(?:으로부터|에서부터|에서는|에게서|으로는|에서|에게|에는|처럼|까지|부터|보다|으로|에도|만큼|이고|이라면|입니다|이에요|예요|끼리|은|는|이|가|을|를|의|와|과|도|에|로|만)$/u;
const verbEnding=/(?:하는|는지|하기|지기|키기|어서|세요|합니다|까요|하고|하며|하면|해요|연결해|계산해|비교해|한다|된다|있다|습니다|어요|아요|하도록|주는|해도|인데|지만|으며|설명할|정할|구할|달라질|연결한|더한|곱한|있고|먹고|하여|거나|가는|낸다|내는|받는|되는|들은|먹는|놓은|지면|얼면|먹히는|따라서)$/u;
const single=/^[물불빛산꽃땅해달별숲잎수식각원선힘말글색점표쌀집길눈풀돌몸뇌공값]$/u;
function tokens(text){
  const words=[];
  for(const match of text.matchAll(/먹이 (?:사슬|그물)[가-힣]*|[가-힣]+|[a-z]+(?:'[a-z]+)?|\d+(?:[./]\d+)?/giu)){
    const raw=match[0], numeric=/^\d/.test(raw);
    if(!numeric&&(ignore.has(raw.toLowerCase())||verbEnding.test(raw)))continue;
    // Leave the particle after the blank. Nouns such as 길이 and 온도
    // already end with the same syllable, even in their dictionary form.
    const stem=plainEnding.test(raw)?raw:raw.replace(particle,'$1');
    const noun=stem.length===1&&raw.length===2&&!single.test(stem)?raw:stem;
    if(!numeric&&noun.length<2&&(!single.test(noun)||noun===raw))continue;
    if(ignore.has(noun.toLowerCase())||verbEnding.test(noun))continue;
    if(noun.length>15)continue;
    words.push({word:noun,at:match.index,numeric,marked:noun!==raw||numeric||/^[a-z]/iu.test(raw)});
  }
  return words;
}

const compact=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/gu,'');
export function wordCard(lesson,round=0){
  const {keySentence='',goal='',examples='',title=''}=lesson;
  const subjects=tokens(title||'').map(t=>t.word);
  const other=tokens([title,keySentence,goal,examples].join(' '));
  const lines=[keySentence,goal,examples,title].flatMap(s=>(s||'').trim().split(/(?<=[.!?。！？])\s+|\n/u));
  for(const line of lines){
    if(!line||line.length>220)continue;
    const extracted=tokens(line);
    const likely=t=>t.marked||subjects.includes(t.word);
    const candidates=extracted.some(likely)?extracted.filter(likely):extracted;
    if(!candidates.length)continue;
    // Prefer the lesson's own title words and a unique term over repeated
    // text that gives the answer away. In arithmetic choose the result.
    const rank=t=>(subjects.includes(t.word)?4:0)+(t.numeric&&/=\s*$/u.test(line.slice(0,t.at))?6:0)
      +(line.split(t.word).length===2?2:0)+(t.word.length>2?1:0);
    const pool=[...new Map(candidates.map(t=>[t.word,t])).values()].sort((a,b)=>rank(b)-rank(a));
    const {word,at,numeric}=pool[round%pool.length];
    const options=[];
    for(const t of [...candidates,...other.filter(likely)]){
      if(t.numeric!==numeric||[word,...options].some(w=>compact(w).includes(compact(t.word))||compact(t.word).includes(compact(w))))continue;
      options.push(t.word);
      if(options.length===2)break;
    }
    if(options.length)options.splice((round+line.length+at)%(options.length+1),0,word);
    const hint=/^[가-힣 ]+$/u.test(word)
      ?'초성 · '+word.replace(/[가-힣]/gu,ch=>'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor((ch.charCodeAt(0)-44032)/588)])
      :numeric?(line.includes('=')?'등호 앞뒤를 비교해 봐.':'빈칸에 알맞은 수를 찾아봐.'):'첫 글자 · '+word[0];
    return {line,before:line.slice(0,at),after:line.slice(at+word.length),word,options,hint};
  }
  return null;
}

function element(tag,cls,text){
  const el=document.createElement(tag);
  el.className=cls;
  if(text)el.textContent=text;
  return el;
}

// An in-card response never enters the AI composer or the shared chat.
// No reward for revealing a word. A real explanation can earn its own leaf.
export function startWordHunt({lesson,round,host,valid,react,earn,remember}){
  const card=wordCard(lesson,round);
  if(!card)return false;
  const {word,options,line,before,after,hint}=card;
  const sentence=element('p','hunt-line');
  const gap=element('span','word-gap','?');
  gap.setAttribute('aria-label','빈칸');
  sentence.append(before,gap,after);
  const actions=element('div','hunt-actions');
  const status=element('div','hunt-status');
  status.setAttribute('role','status');
  const note=element('div','hunt-note');
  host.append(sentence,actions,status,note);
  const active=()=>host.isConnected&&valid();
  function button(label,action,cls=''){
    const btn=element('button',cls,label);
    btn.type='button';
    btn.onclick=()=>{if(active()&&host.contains(btn))action(btn);};
    return btn;
  }
  function editor(){
    const form=element('form','hunt-editor');
    const input=element('textarea','');
    input.rows=2;input.maxLength=180;input.value=last?.textContent||'';
    input.placeholder='이 낱말로 한 문장을 써 봐.';
    input.setAttribute('aria-label','내 말로 설명하기');
    const compare=element('button','hunt-primary','비교하기');compare.type='submit';
    const cancel=button('취소',()=>finished());
    const bar=element('div','hunt-actions');
    bar.append(cancel,compare);
    form.append(input,bar);actions.replaceChildren();note.replaceChildren(form);
    status.textContent='내 화면에서만 볼 수 있어.';
    input.focus();form.scrollIntoView({block:'nearest'});
    form.onsubmit=e=>{
      e.preventDefault();
      if(!active()||!host.contains(form))return;
      const text=input.value.trim(), words=compact(text);
      const letters=words.replace(/[^\p{Letter}\d]/gu,'');
      if(letters.length<4||new Set(letters).size<2||letters===compact(word)){
        status.textContent='조금 더 자세히 설명해 볼래?';input.focus();return;
      }
      if(words.replace(/[.!?。！？]/g,'')===compact(line).replace(/[.!?。！？]/g,'')){
        status.textContent='같은 뜻을 다른 말로 바꿔 볼까?';input.focus();return;
      }
      last=element('div','hunt-answer',text);
      first??=last;
      remember(word,line,first,last);
      if(!rewarded){rewarded=true;earn('explain');}
      finished();react('happy');
    };
  }
  let first,last,rewarded=false;
  function finished(){
    note.replaceChildren();
    const write=button(last?'고쳐 쓰기':'내 말로 설명하기',editor,'hunt-primary');
    actions.replaceChildren(write);
    status.textContent=solved?'맞았어! 어떻게 알았어?':'문장을 다시 읽어 볼까?';
    if(last){
      status.textContent='수업 문장과 내 설명을 비교해 봐.';
      if(first.textContent!==last.textContent)note.append(element('b','','처음 생각'),first);
      note.append(element('b','','내 설명'),last);
      note.append(write);
    }
    write.focus({preventScroll:true});write.scrollIntoView({block:'nearest'});
  }
  let closed=false, solved=false;
  function check(value,btn){
    if(!active()||closed)return;
    solved=compact(value)===compact(word);
    if(!solved&&value){
      if(btn)btn.disabled=true;
      tip.textContent='정답 보기';
      status.textContent='다시 해 볼까? '+hint;
      react('comfort');status.scrollIntoView({block:'nearest'});return;
    }
    closed=true;
    gap.textContent=word;gap.removeAttribute('aria-label');
    host.querySelector('.message-text').textContent='수업 문장';
    host.dataset.wordResult=solved?'correct':'seen';
    if(solved)earn('explore');
    finished();react(solved?'happy':'comfort');
  }
  const tip=button('힌트',btn=>{
    if(btn.textContent==='정답 보기')return check('');
    status.textContent=hint;btn.textContent='정답 보기';status.scrollIntoView({block:'nearest'});
  },'hunt-tip');
  if(options.length){
    for(const option of options)actions.append(button(option,btn=>check(option,btn)));
  }else{
    const form=element('form','hunt-input');
    const input=element('input','');input.maxLength=32;input.placeholder='빈칸에 들어갈 말';
    input.setAttribute('aria-label',input.placeholder);input.autocomplete='off';
    const submit=element('button','hunt-primary','확인');submit.type='submit';
    form.onsubmit=e=>{e.preventDefault();if(input.value.trim())check(input.value.trim());};
    form.append(input,submit);
    actions.append(form);
  }
  actions.append(tip);
  return true;
}
