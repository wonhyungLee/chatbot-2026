// Pure, on-device teaching turns. Keep only a transformed idea in the notebook.
// No chat history, student identity or quiz answer key is needed.
const clean=value=>String(value??'').normalize('NFKC').replace(/\s+/gu,' ').trim();
const arrows=text=>text.replace(/-+>|=>|⇒|⟶/gu,'→').replace(/<-+|⇐|⟵/gu,'←');
const memoKey=value=>arrows(clean(value)).replace(/\s/gu,'')
  .replace(/[−–]/gu,'-').replace(/[×✕]/gu,'*')
  .replace(/(?<!\d)[.,:]|[.,:](?!\d)|[!?。！？“”‘’'"·…~;，、]/gu,'');
export const sameMemo=(a,b)=>memoKey(a)===memoKey(b);
const say=(reply,note='')=>({reply,note});
const final=word=>/[가-힣]$/u.test(word)&&(word.charCodeAt(word.length-1)-0xac00)%28;
const particle=(word,end,open)=>word+(final(word)?end:open);
const topic=word=>particle(word,'은','는');
const object=word=>particle(word,'을','를');
const subject=word=>particle(word,'이','가');

const animals='메뚜기|개구리|애벌레|나뭇잎|달팽이|올챙이|참새|물고기|지렁이|토끼|독수리|여우|상어|호랑이|풀|뱀|새|쥐|매';
const animal='('+animals+')';
const word=pattern=>new RegExp('(?<![가-힣])'+pattern,'gu');
const arrowPair=word(animal+'\\s*([→←])\\s*(?='+animal+')');
const eats=word(animal+'(?:이|가|은|는|도)\\s*(?:또\\s*)?'+animal+'(?:\\s*(?:와|과|랑|이랑|하고|,)\\s*'+animal+')?(?:을|를|도|만)\\s*(?:둘\\s*다|모두|다)?\\s*(?:잡아)?먹(?!히|이)');
const eaten=word(animal+'(?:이|가|은|는|도)\\s*'+animal+'(?:한테|에게)\\s*(?:잡아)?먹[혀혔히힐]');
const foodFirst=word(animal+'(?:을|를)\\s*'+animal+'(?:이|가|은|는)\\s*(?:잡아)?먹(?!히|이)');
const directed=word(animal+'에서\\s*'+animal+'\\s*(?:쪽)?(?:으)?로');
const foodOf=word(animal+'(?:이|가|은|는)\\s*'+animal+'의\\s*먹이');
const named=word(animal+'(?=$|[^가-힣]|은|는|이|가|도|을|를|야|였|예요|였어|하고|와|과|랑|에서)');
function relations(text){
  const pairs=new Map();
  const add=(a,b)=>pairs.set(a+'→'+b,[a,b]);
  for(const [,a,arrow,b] of text.matchAll(arrowPair))arrow==='→'?add(a,b):add(b,a);
  for(const [,a,b,c] of text.matchAll(eats)){add(b,a);if(c)add(c,a);}
  for(const pattern of [eaten,foodFirst,directed,foodOf])
    for(const [,a,b] of text.matchAll(pattern))add(a,b);
  return pairs;
}
// An earlier arrow to the same eater changes the next question.
export function nextFoodQuestion(note,notes,source){
  const current=relations(note);
  if(current.size!==1)return '';
  const [[food,eater]]=current.values();
  const known=relations(source);
  if(!known.has(food+'→'+eater))return '';
  const learned=relations(notes.join(' / '));
  const others=[...known].filter(([, [other,end]])=>end===eater&&other!==food);
  if(others.some(([key])=>learned.has(key)))return '두 화살표가 왜 '+eater+' 쪽으로 모일까?';
  return others.length?subject(eater)+' 먹는 다른 생물도 알려 줄래?':'';
}
const direction='화살표 방향 · 먹히는 생물 → 먹는 생물';
const rethink='화살표 끝에는 먹는 생물이 와. 그림에서 누가 누구를 먹는지 다시 알려 줄래?';
function foodTurn(text,source,previous,notes){
  const compact=text.replace(/\s/gu,'');
  const known=relations(source);
  const pairs=relations(text);
  const names=[...text.matchAll(named)].map(m=>m[1]);
  if(!/먹이|먹[혀히는어고었]|화살표|→|←/u.test(source+' '+text+' '+previous))return;
  const last=previous.replace(/\s/gu,'');
  if(/메뚜기랑개구리카드.*화살표를어느쪽/u.test(last)&&known.has('메뚜기→개구리')){
    if(/^메뚜기(?:쪽|쪽으로|로|야)?$/u.test(compact))return say(rethink);
    if(/^(?:화살표는)?개구리(?:쪽|쪽으로|에게|로|야|쪽이야|쪽으로그려|쪽으로가야해)?$/u.test(compact)||
       /^메뚜기에서개구리(?:쪽)?(?:으)?로(?:그려|가|이어)?$/u.test(compact))
      return say('메뚜기에서 개구리 쪽으로 그릴게. 화살표 끝에 개구리를 놓은 까닭은 뭐야?','메뚜기 → 개구리');
  }
  if(/화살표끝에개구리.*까닭/u.test(last)&&known.has('메뚜기→개구리')&&
      /^(?:개구리[가는])?(?:메뚜기[를도])?(?:잡아)?먹(?:으니까|어서|기때문|는쪽|는생물)/u.test(compact))
    return say('먹는 생물을 향해 그리는구나. '+(known.has('애벌레→개구리')?'그럼 애벌레와 개구리는 어떻게 이을까?':'다른 두 생물로도 예를 들어 줄래?'),direction);
  if(/개구리가사라지면뱀/u.test(last)&&known.has('개구리→뱀')){
    if(/반드시|무조건|굶어죽|다죽/u.test(compact))return say('다른 먹이도 있는지는 그림에서 알기 어려워. 뱀이 잃게 되는 먹이는 뭐야?');
    if(/(?:먹이|먹을게|먹을것|먹을수).*(?:없|줄|잃|부족|적어)|개구리를못먹|뱀이개구리를먹/u.test(compact))
      return say('뱀이 먹던 개구리가 없어지는구나. 그럼 메뚜기한테는 무슨 변화가 생길까?','개구리가 사라짐 → 뱀이 먹이 한 가지를 잃음');
  }
  if(/두화살표|둘다|두먹이|두가지/u.test(compact)&&/먹(?:으니까|기때문|어서|는|어|지)/u.test(compact)&&
     !/아니|안먹|못먹|먹지않/u.test(compact)&&!pairs.size&&/화살표|먹이|먹어/u.test(last)){
    const learned=relations(notes.join(' / '));
    for(const eater of new Set([...learned.values()].map(([,end])=>end))){
      const links=[...learned].filter(([key,[,end]])=>end===eater&&known.has(key));
      if(links.length!==2||(!names.includes(eater)&&!last.includes(eater))||
         names.some(n=>!links.some(([,pair])=>pair.includes(n))))continue;
      if(!compact.includes(eater)&&!/(?:먹으니까|먹기때문|먹어서|먹는생물)/u.test(compact))continue;
      return say(subject(eater)+' 두 사슬을 이어 주는구나. 이 두 길을 한 줄로 그리면 뭐가 빠질까?',
        '두 먹이사슬이 만나는 곳 · '+eater);
    }
  }
  if(/둘다/u.test(compact)&&/먹/u.test(compact)&&!pairs.size&&names.length<=1)
    return say('두 생물을 함께 떠올렸구나. 어느 두 생물을 말하는 거야?');
  if(/개구리카드한장에메뚜기랑애벌레/u.test(last)&&known.has('메뚜기→개구리')&&known.has('애벌레→개구리')&&
     /(?:둘다|각각|모두|두개|두화살표).*개구리(?:쪽|로|에게)|개구리(?:쪽|로|에게).*(?:둘다|각각|두개)/u.test(compact))
    return say('개구리 카드 한 장에 두 길이 모이네. 두 사슬을 한 줄로 그리기 어려운 이유는 뭘까?','메뚜기 → 개구리 / 애벌레 → 개구리');
  if(/화살표|먹는쪽|먹는생물/u.test(compact)&&!pairs.size){
    if(/먹는(?:생물|쪽|동물)(?:에서|부터|→)먹히|먹히는(?:생물|쪽|동물)(?:으)?로향|도망가(?!.*아니)/u.test(compact))return say(rethink);
    if(/먹히는(?:생물|쪽|동물)(?:에서|부터|→)먹는|먹는(?:생물|쪽|동물)(?:으)?로향|화살표끝.*먹는/u.test(compact))
      return say('화살표 끝을 보면 누가 먹는지 알 수 있구나. 예를 하나 그려 줄래?',direction);
  }
  if(/(?:사라지면|없어지면|줄어들면)/u.test(compact)&&names.length){
    const [a,b]=names;
    if(!b||!known.has(a+'→'+b)&&!known.has(b+'→'+a))return say(subject(a)+' 사라진다고 상상했구나. 어떤 생물과 이어진 화살표가 사라질까?');
    if(/반드시|무조건|모두죽|다죽/u.test(compact))return say('그림만 보고 몇 마리가 남을지는 알 수 없어. 먼저 어떤 연결이 끊길까?');
    if(/사라지면|없어지면/u.test(compact))return say('한 생물이 사라질 때의 변화를 생각했구나. 또 어느 생물에게 영향이 갈까?',subject(a)+' 사라질 때 · '+particle(b,'과','와')+' 이어진 먹이 관계가 끊김');
  }
  if(/(?:안먹|먹지않|못먹|틀렸|아니라|아니야|반대로)/u.test(compact)&&pairs.size)
    return say('두 생물의 관계를 다시 살펴보자. 먹히는 쪽부터 차례로 말해 줄래?');
  // Only resolve ellipsis against an explicit question, never a stale page.
  if(!pairs.size&&previous&&names.length&&compact.length<=22){
    const question=previous.split(/[.!。！]/u).at(-1);
    const who=question.match(new RegExp(animal+'(?:은|는|이|가|의)?\\s*(?:(?:또|다른|말고|[가-힣]+\\s*말고)\\s*){0,2}(?:뭘|뭐를|무엇을|어떤|누구를|먹는|먹이|먹을)','u'))?.[1];
    const prey=question.match(new RegExp(animal+'(?:을|를|은|는).*?(?:누가|먹는 생물|누구에게)','u'))?.[1];
    if(names.length===1&&/두 사슬|만나는 생물|모이는 곳/u.test(question)){
      const around=[...known.values()].filter(([,b])=>b===names[0]);
      if(around.length>1)return say('그 생물에서 여러 길이 만나는구나. 각각 어디에서 출발한 화살표일까?','먹이사슬이 만나는 곳 · '+names[0]);
    }
    if(who||prey)for(const name of names){
      const a=prey||name,b=prey?name:who;
      pairs.set(a+'→'+b,[a,b]);
    }
  }
  if(pairs.size){
    for(const [key,[a,b]] of pairs){
      if(a===b||known.has(b+'→'+a))return say(rethink);
      if(known.size&&!known.has(key))return say('그 연결은 이 그림에서 아직 못 찾았어. 그림에 있는 두 생물로 다시 보여 줄래?');
    }
    const edges=[...pairs.values()];
    const [a,b]=edges[0];
    const together=edges.length>1&&edges.every(([,end])=>end===b);
    const label=edges.map(([x,y])=>x+' → '+y).join(' / ');
    const note=sameMemo(text,label)?edges.map(([x,y])=>object(x)+' 먹는 '+y).join(', '):label;
    if(together)return say('두 화살표가 모두 '+b+' 쪽으로 모이는구나. 이 두 길을 한 줄로 그리면 뭐가 빠질까?',note);
    if(edges.length>1)return say('여러 생물의 먹이 관계를 이어 줬구나. 두 관계 사이에 있는 생물은 누구야?',note);
    const next=nextFoodQuestion(note,notes,source);
    const reaction=next.startsWith('두 화살표')?object(a)+' 먹는다는 것도 배웠어. ':subject(b)+' '+object(a)+' 먹는구나. ';
    return say(reaction+(next||'이 화살표는 왜 '+b+' 쪽을 향할까?'),note);
  }
  if(/먹이그물|먹이사슬/u.test(compact)){
    if(/먹이그물(?:은|이).*한줄(?:이야|로만)|먹이사슬(?:은|이).*여러.*얽/u.test(compact))return say('한 줄로 이어지는 모습과 여러 줄이 만나는 모습을 비교해 보자. 어느 쪽이 그물처럼 보일까?');
    if(/두먹이사슬.*개구리에서.*(?:만나|이어|연결)/u.test(compact)&&known.has('메뚜기→개구리')&&known.has('애벌레→개구리'))
      return say('개구리가 두 길을 잇는구나. 개구리가 사라지면 어느 생물에게 영향이 갈까?','두 먹이사슬의 공통 생물 · 개구리');
    if(/먹이그물/u.test(compact)&&/여러|두.*사슬|얽|복잡|이어|연결|만나/u.test(compact))return say('여러 길이 만나는 게 중요한 단서구나. 두 사슬에서 함께 보이는 생물이 있을까?','먹이그물 · 여러 먹이사슬이 얽힌 모습');
    if(/먹이사슬/u.test(compact)&&/한줄|먹고먹히|먹는관계/u.test(compact))return say('먹고 먹히는 순서를 짚어 줬구나. 첫 두 생물부터 알려 줄래?','먹이사슬 · 먹고 먹히는 관계를 한 줄로 연결');
  }
  if(names.length&&compact.length<14&&!/생물|환경/u.test(compact))return say('‘'+names[0]+'’ 이야기를 더 듣고 싶어. 누가 누구를 먹는지 말해 줄래?');
}

// Compare elementary arithmetic as fractions, without evaluating student code.
function numberParts(token){
  if(token.includes('/'))return token.split('/').map(Number);
  const [whole,part='']=token.split('.');
  return [Number(whole+part),10**part.length];
}
const numeral='(\\d{1,4}(?:[/.]\\d{1,4})?)';
const equation=new RegExp('^'+numeral+'([+×÷*−-])'+numeral+'(?:=|은|는)'+numeral+'(?:야|이야|이다|입니다|예요|이에요)?$','u');
function mathTurn(text){
  const compact=text.replace(/\s/gu,'').replace(/더하기/gu,'+').replace(/빼기/gu,'-').replace(/곱하기|[xX]/gu,'×').replace(/나누기/gu,'÷');
  const match=compact.match(equation);
  if(match){
    const [,a,op,b,c]=match;
    const [x,m]=numberParts(a),[y,n]=numberParts(b),[z,p]=numberParts(c);
    const [top,bottom]=op==='+'?[x*n+y*m,m*n]:op==='-'||op==='−'?[x*n-y*m,m*n]:op==='÷'?[x*n,m*y]:[x*y,m*n];
    if(!m||!n||!p||!bottom)return say('0으로 나눌 수는 없어. 나누는 수를 바꿔 볼까?');
    if(BigInt(top)*BigInt(p)!==BigInt(bottom)*BigInt(z))return say('식의 양쪽 값이 달라. '+a+' '+op+' '+b+'부터 다시 계산해 볼까?');
    const operator=op==='+'?'덧셈':op==='−'||op==='-'?'뺄셈':op==='÷'?'나눗셈':'곱셈';
    return say('어떻게 계산했는지 더 배우고 싶어. 답이 '+c+'인 까닭을 알려 줄래?',operator+' · '+a+' '+op+' '+b+' = '+c);
  }
  if(/분모/u.test(compact)&&/더하|더해|더할|더한다|덧셈/u.test(compact)){
    if(/분모(?:끼리|도|만|를)더/u.test(compact)&&!/안더|더하지않/u.test(compact))return say('조각의 크기가 같은지 먼저 살펴보자. 같은 크기의 조각을 모으면 분모도 달라질까?');
    if(/다르|다른/u.test(compact)&&!/통분|같게|맞춰/u.test(compact))return say('서로 크기가 다른 조각이구나. 분모를 먼저 어떻게 맞출까?');
    if(/분자/u.test(compact))return say('조각 수를 더하는 데 주목했구나. 분모가 같은 분수로 예를 들어 줄래?','분수 덧셈 · 분모를 같게 맞추고 분자끼리 더하기');
  }
  if(/직사각형.*넓이.*가로.*(?:곱|×|\*).*세로|직사각형.*넓이.*가로.*세로.*곱/u.test(compact))
    return say('가로와 세로를 곱하는구나. 한 칸짜리 정사각형을 놓으면 모두 몇 칸일까?','직사각형의 넓이 = 가로 × 세로');
}
// Form a noun phrase only for known Korean endings. Retain conditions and
// possibility markers instead of turning a guess into an established fact.
function nominal(clause){
  return clause.trim().replace(/(?:해요?|합니다|한다|하면|해서)$/u,'함')
    .replace(/(?:되면|되어서|돼요?|됩니다|된다)$/u,'됨')
    .replace(/(?:지면|져서|져요?|진다)$/u,'짐')
    .replace(/(?:오면|와서|와요?|온다)$/u,'옴')
    .replace(/(?:나면|나요?|난다)$/u,'남')
    .replace(/(?:있어요?|있다)$/u,'있음')
    .replace(/(?:없어요?|없다)$/u,'없음')
    .replace(/(?:녹으면|녹아서|녹아요?|녹는다)$/u,'녹음')
    .replace(/(?:젖어요?|젖는다)$/u,'젖음')
    .replace(/(?:생기면|생겨요?|생긴다)$/u,'생김')
    .replace(/(?:늘어나면|늘어나요?|늘어난다)$/u,'늘어남')
    .replace(/(?:줄어들면|줄어들어요?|줄어든다)$/u,'줄어듦');
}
function causeTurn(text){
  const match=text.match(/^(.{3,24}?(?:지면|하면|되면|오면|나면|녹으면|생기면|줄어들면|해서|되어서|져서|와서|녹아서| 때문에))[, ]+(.{3,32})$/u);
  if(!match)return;
  const cause=nominal(match[1].replace(/ 때문에$/u,''));
  const result=nominal(match[2]);
  if(!cause||!result||cause.length+result.length>44||/^(그|이|저|그것|이것|저것)$/u.test(cause))return;
  return say('‘'+cause+'’ 다음에 어떤 변화가 생기는지 알겠어. 그 변화를 확인할 방법도 알려 줄래?',cause+' → '+result);
}
function conceptTurn(text){
  const s=text.replace(/\s/gu,'');
  if(/(?:아니야|하지않|지않아|모르겠|확실하지|아닐까|안돼|틀렸)/u.test(s))return;
  const element=s.match(/^(물|햇빛|흙|공기|수련|개구리|버섯|나무)(?:은|는|이|가)(비생물|생물)(?:요소)?(?:이야|야|이에요|예요|이다|입니다)$/u);
  if(element){
    const [,name,group]=element;
    const living=/수련|개구리|버섯|나무/u.test(name);
    if((group==='생물')!==living)return say('살아 있는지부터 확인해 보자. '+subject(name)+' 스스로 자라거나 번식할 수 있을까?');
    return say(topic(name)+' '+group+' 요소로 나눴구나. 그렇게 나눈 까닭이 뭘까?',group+' 요소의 예 · '+name);
  }
  if(/주장.*(?:글쓴이|자기|내세우|생각)/u.test(s)&&/근거.*(?:뒷받침|까닭|이유)/u.test(s))
    return say('생각과 까닭을 나눠 줬구나. 네 주장에 근거 하나를 붙여 볼래?','주장 = 내세우는 생각 / 근거 = 그 생각을 뒷받침하는 까닭');
  if(/근거.*(?:뒷받침|까닭|이유)/u.test(s))return say('근거는 생각을 뒷받침하는구나. 예를 하나 들어 줄래?','근거 · 주장을 뒷받침하는 까닭이나 자료');
  if(/물(?:은|이|을)?.*(?:얼면|얼어서|얼리면).*얼음/u.test(s))return say('물이 얼 때 모습을 알려 줬구나. 반대로 얼음을 따뜻하게 하면 어떻게 될까?','물 → 얼어서 고체인 얼음으로 변화');
  if(/얼음.*녹.*물/u.test(s))return say('얼음이 녹을 때 모습을 짚어 줬구나. 물이 다시 얼면 어떻게 될까?','얼음 → 녹아서 액체인 물로 변화');
  if(/생태계.*(?:생물|살아).*환경.*(?:영향|관계|상호작용)/u.test(s))
    return say('생물과 환경이 서로 영향을 주는구나. 주변에서 그런 예를 찾을 수 있을까?','생태계 · 생물과 주변 환경이 서로 영향을 주고받는 곳');
  if(/분리배출|분리수거|일회용품.*줄|쓰레기.*(?:줍|치우|줄|바르게)/u.test(s)){
    const action=/분리/u.test(s)?'쓰레기 분리배출':s.includes('일회용품')?'일회용품 줄이기':'쓰레기 줄이기와 정리';
    return say('우리가 할 수 있는 일을 짚어 줬구나. 그 행동은 주변 환경을 어떻게 바꿀까?','환경 보호 실천 · '+action);
  }
  const cause=causeTurn(text);
  if(cause)return cause;
  const reverse=text.match(/^(.{3,36}?)(?:을|를)\s+([\p{L}\d ]{1,14}?)(?:이?라고|이?라)\s*(?:불러요?|해요?|한다|합니다)$/u);
  if(reverse)return say('‘'+reverse[2]+'’의 뜻을 배웠어. 다른 예를 하나 더 알려 줄래?',reverse[2]+' · '+reverse[1]);
  const definition=text.match(/^([\p{L}\d][\p{L}\d ]{0,14}?)(?:이란|란|은|는|[이가](?=\s))\s*(.{2,40}?)(?:[을를] (?:뜻|의미|말)(?:해요?|한다|합니다)|이야|이란다|야|예요|이에요|이다|입니다|라고 해요?)$/u);
  if(definition){
    const [,term,meaning]=definition;
    if(/^(?:나|내|저|제|그|이것|그것|저것|이거|그거|우리|너|초록이)$/u.test(term)||/모르|아니|헷갈|같은 것 같|같아|글쎄|몰라|안 돼/u.test(meaning))return;
    return say('‘'+term+'’의 뜻을 알려 줬구나. 어떤 예를 들면 더 잘 이해할 수 있을까?',term+' · '+meaning);
  }
  // Turn a complete action into a short nominal phrase. Never use the first N characters.
  const action=text.match(/^(.{4,36}?)\s*(해요?|한다|합니다|하자|하기|해야 해요?|해야 한다|할 수 있어요?)$/u);
  if(action&&action[1].includes(' ')&&!/^(?:나|저|우리|그거|이거|내가)\s|모르|몰라|그냥|아니/u.test(text)){
    const idea=action[1]+'하기';
    return say('‘'+idea+'’가 중요하구나. 그렇게 하는 까닭도 말해 줄래?',idea);
  }
}

export function teachLocally({text,lesson={},notes=[],previous='',revising=false}={}){
  const input=arrows(clean(text));
  const source=[lesson?.title,lesson?.keySentence,lesson?.examples,lesson?.activity].filter(Boolean).join(' ');
  const line=input.replace(/[.!。！~]+$/u,'').trim();
  const compact=line.replace(/\s/gu,'');
  if(/^(?:초록아|초록이야)?(?:안녕(?:하세요)?|반가워|하이|ㅎ+|고마워|잘했어)(?:초록아)?$/u.test(compact))
    return say('반가워! 오늘은 네가 나한테 뭘 가르쳐 줄래?');
  if(!compact||/^(?:응|어|네|그래|아니|그냥|맞아|글쎄|몰라|모르겠어|잘몰라|좋아|알겠어|ㅋ+|ㅠ+|음+|싫어|맞아요|다시)$/u.test(compact))
    return say('천천히 생각해도 돼. '+(/화살표|먹이/u.test(previous||source)?'화살표 하나를 골라 누가 누구를 먹는지 알려 줄래?':'기억나는 낱말 하나와 그 뜻을 알려 줄래?'));
  if(/[?？]$/u.test(line)||/^(?:왜(?!냐하면)|어떻게|무슨뜻이야)|(?:뭐야|뭐지|일까|인가요|맞지|맞아|맞나요|알려줘|설명해줘|어떻게돼)$/u.test(compact))
    return say(/먹이|화살표|개구리/u.test(line+previous)?'화살표 끝을 같이 살펴보자. 그쪽 생물은 무엇을 먹을까?':'같이 생각해 보자. 수업에서 본 예를 하나 들려줄래?');
  const body=line.replace(/^(?:(?:초록아|그러니까|예를 들어|먼저|그러면|그리고|그럼|왜냐하면|내가 배운 건|오늘 배운 건|오늘 배운 내용은|내 생각에는|정리하면|사실은|맞아|응)[,! ]+)+/u,'').trim();
  const parts=body.split(/[.!。！]\s+|,\s*(?=그래서|예를 들|그리고|그러니까|즉 |이때)|(?:배웠는데|알게 됐는데|예를 들면|정리하자면)[, ]+/u)
    .map(part=>part.replace(/^(?:(?:오늘|이번|지난)(?:\s+\S+)?\s*수업(?:에서|시간에)|우리가 배운 건|내가 배운 내용은|예를 들어|그리고|그래서|그러니까|이때|즉)[, ]+/u,'')
      .replace(/(?:라고 배웠어요?|라고 배웠다|라고 알게 됐어요?)$/u,'').trim());
  const result=mathTurn(body)||foodTurn(body,source,previous,notes)||
    (/주장.*근거/u.test(body)&&conceptTurn(body))||parts.map(part=>mathTurn(part)||conceptTurn(part)).find(result=>result&&result.note.length<=48);
  if(!result){
    const key=lesson?.title;
    return say(key&&key.length<=18?'‘'+key+'’에서 어떤 점을 기억하면 될까? 예를 하나 들어 줄래?':'조금 더 알고 싶어. 어떤 뜻인지 예를 들어 말해 줄래?');
  }
  const {reply,note}=result;
  if(!note)return result;
  if(note.length>48||sameMemo(note,input))return say('한 가지씩 배워 볼게. 가장 중요한 내용을 다른 말로 설명해 줄래?');
  if(notes.some(other=>sameMemo(other,note)))return say('그건 내 노트에 있어! 이번엔 다른 예를 하나 가르쳐 줄래?');
  return say(revising?'다시 알려 줘서 고마워. '+reply.split(/[.!] /u).at(-1):reply,note);
}
