// 단어만 나열하거나 틀린 설명을 소개한 문장을 정의로 쓰지 않는다.
function definesFoodWeb(sentence) {
  if (!/먹이\s*그물/u.test(sentence) || !/먹이\s*사슬/u.test(sentence)) return false;
  const text=sentence.replace(/\s+/gu,'');
  if (/[?？]|아니|아닌|아닙|아닐|않|틀린|잘못|오개념|오류|못한|없는|무엇|알아보|살펴보/u.test(text)) return false;
  const chains=/(?:여러|다양한|많은|두가지이상의|두개이상의)먹이사슬들?(?:이|끼리|을|과|로|가)?(?:서로|복잡하게|그물처럼|그물모양으로){0,2}(?:연결|얽|이어|엮)/u.exec(text);
  if (!chains) return false;
  const before=text.slice(0,chains.index);
  const after=text.slice(chains.index+chains[0].length);
  return /먹이그물(?:은|이란|이라는것은|의뜻은|이)(?:바로)?$/u.test(before) ||
    /^.{0,18}먹이그물(?:이|로|입|예요|$|[.。!])/u.test(after);
}

function foodWebDraft(web, title, origin, lessonNumber) {
  const correct=web.match(/먹이\s*그물/u)[0];
  const chain=web.match(/먹이\s*사슬/u)[0];
  const repeated=/([가-힣]{2,})\s*→.+?\1\s*→/u.test(web);
  const common={
    title,origin,keySentence:web,sources:[web],
    goal:'여러 먹이사슬이 어떻게 이어져 먹이그물이 되는지 설명할 수 있어요.',
    studentLanguage:'먹이사슬은 한 줄이야. 여러 줄이 만나면 먹이그물이 돼.',
    misconceptions:'먹이사슬 한 줄만 보고도 먹이그물이라고 생각할 수 있어요.',
    supplementProblem:repeated?'두 먹이사슬에 모두 나오는 생물을 찾아볼까요?':'먹이그물 속에서 한 줄만 따라가면 무엇이 될까요?',
    nextPrompt:repeated?'같은 생물끼리 겹쳐 그리면 두 줄은 어떻게 이어질까요?':'먹이사슬 한 줄과 먹이그물은 어떻게 다를까요?'
  };
  const answer=(web.length+lessonNumber)%3;
  const third=web.match(/(?:수초|달팽이|물고기|왜가리|메뚜기|개구리|애벌레|지렁이|식물|동물|생물|관계|모습|연결|그림)/u)?.[0];
  if (third && web.replace(/\s+/gu,'').split('먹이그물').length===2) {
    const options=[chain,third];
    options.splice(answer,0,correct);
    return {...common,assessment:{
      question:'빈칸에 들어갈 말은 무엇일까요? '+web.replace(correct,'______'),
      options,answer,hint:'여러 줄을 서로 이었을 때 어떤 모양이 될지 떠올려 봐요.',explanation:web
    }};
  }
  // 인용문에 서로 다른 낱말이 충분하지 않아도 정의만으로 판단할 수 있는 세 가지 관계를 비교한다.
  const options=['먹이사슬 한 줄만 있어요.','여러 먹이사슬이 서로 떨어져 있어요.'];
  options.splice(answer,0,'여러 먹이사슬이 서로 이어져 있어요.');
  return {...common,assessment:{
    question:'먹이그물에서 먹이사슬은 어떤 모습일까요?',options,answer,
    hint:'먹이사슬이 몇 줄인지, 그 줄들이 만나는지 살펴봐요.',explanation:web
  }};
}

// Titles and subject labels describe a lesson. They are not quiz evidence.
const titleLabel=/^\[?(?:(?:차시|수업|학습)\s*)?(?:제목|주제명?|차시명)\s*(?:\]\s*[:：]?|[:：])\s*/u;
const isSetup=s=>/^(?:이번\s*시간|오늘은|준비물|학습\s*목표|배움\s*목표)|준비(?:해요|합니다)/u.test(s);
function topicFromSentence(sentence){
  const text=sentence.replace(/^(?:오늘은|이번 시간에는|우리는)\s+/u,'').replace(/[.!。！]$/u,'').trim();
  const calculation=text.match(/^(?:예를 들어\s*|예\s*[:：]\s*)?[\d./]+\s*([+×÷−-])\s*[\d./]+\s*=\s*[\d./]+(?:입니다|예요|이에요)?$/u);
  if(calculation){
    const operation={'+':'덧셈','×':'곱셈','÷':'나눗셈','-':'뺄셈','−':'뺄셈'}[calculation[1]];
    return (text.includes('/')?'분수의 ':text.includes('.')?'소수의 ':'')+operation;
  }
  if(definesFoodWeb(text))return text.match(/먹이\s*그물/u)[0];
  // Keep multi-word concepts intact, e.g. "분모가 다른 분수의 덧셈은 …".
  const topic=text.match(/^(.{2,38}?)(?<!같|많|없|있|하|되|않|작|나누)(?:이란|란|은|는)\s/u)?.[1];
  if(topic&&!/[,:：→]/u.test(topic))return topic;
  return text.length<=36?text:text.slice(0,35).replace(/\s+\S*$/u,'')+'…';
}

export function lessonSource(source){
  let heading='',unit='';
  const lines=[];
  for(const raw of source.split(/[\n\r]+/u)){
    const line=raw.trim().replace(/^#{1,6}\s+/u,'');
    if(!line||/^\[?(?:교과목?|과목|학년|차시)\s*(?:\]|[:：])/u.test(line))continue;
    if(/^(?:\d학년\s*)?(?:국어|수학|과학|사회|영어|도덕|체육|음악|미술|실과|창체)$/u.test(line))continue;
    if(titleLabel.test(line)){heading ||= line.replace(titleLabel,'');continue;}
    const chapter=line.match(/^(?:소?단원명?)\s*[:：]\s*(.*)/u);
    if(chapter){unit ||= chapter[1];continue;}
    const body=line.replace(/^(?:핵심\s*문장|본문|내용|예시)\s*[:：]\s*/u,'');
    if(body)lines.push(body);
  }
  if(!heading&&lines.length>1&&lines[0].length<=60&&
      !/[.!?。！？:：=→]|(?:요|다|음|함)$/u.test(lines[0])&&!isSetup(lines[0])){
    heading=lines.shift();
  }
  heading=(heading||unit).slice(0,80).trim();
  const sentences=lines.flatMap(line=>line.split(/(?<=[.!?。！？])\s+/u));
  const main=sentences.find(s=>s.length>=8&&!isSetup(s))||sentences[0]||'';
  return {heading,title:heading||topicFromSentence(main),sentences};
}

// When a worked example is available, use the quantities and operations
// in the text. Do not supply a calculation rule from a different lesson.
function mathPlan(sentences){
  const text=sentences.join(' ');
  if(/직사각형/u.test(text) && /넓이/u.test(text) && /가로/u.test(text) && /세로/u.test(text) && /곱|×/u.test(text)){
    return {
      goal:'가로와 세로의 길이로 직사각형의 넓이를 구할 수 있어요.',
      firstActivity:'직사각형을 그리고 가로와 세로의 길이를 표시해요.',
      activity:'넓이를 구하는 식을 쓰고, 두 길이를 곱하는 까닭을 짝에게 설명해요.',
      supplementProblem:'넓이를 구하려면 어떤 두 길이가 필요할까요?',
      nextPrompt:'가로와 세로를 바꾸어 계산하면 넓이는 어떻게 될까요?'
    };
  }
  const fractions=/분수|분모|분자끼리/u.test(text);
  if(fractions && /분모/u.test(text) && /덧셈|더하|더해|더합|\+/u.test(text)){
    return {
      goal:'분수의 덧셈에서 분모와 분자를 어떻게 다루는지 설명할 수 있어요.',
      firstActivity:'더할 두 분수에서 분모를 찾아 표시하고 비교해요.',
      activity:'두 분수의 합을 그림과 식으로 나타내고 풀이 순서를 짝에게 설명해요.',
      supplementProblem:'두 분수에서 한 조각의 크기는 같을까요?',
      nextPrompt:'그림에서 한 조각의 크기와 조각 수는 식의 어디에 보일까요?'
    };
  }
  if(/덧셈|뺄셈|곱셈|나눗셈|\d\s*[+−×÷-]\s*\d/u.test(text)){
    const operation=text.match(/(?:분수의 |소수의 )?(?:덧셈|뺄셈|곱셈|나눗셈)/u)?.[0];
    return {
      goal:operation ? operation+'을 계산하고 풀이 과정을 설명할 수 있어요.' : '식을 계산하고 풀이 과정을 설명할 수 있어요.',
      firstActivity:'문제에서 주어진 수와 구하려는 값을 찾아 표시해요.',
      activity:'계산 과정을 한 단계씩 적고 짝과 풀이를 비교해요.',
      supplementProblem:'무엇을 먼저 계산해야 할까요?',
      nextPrompt:'구한 값이 맞는지 어떻게 확인할 수 있을까요?'
    };
  }
  return null;
}

// Recognize a complete, checked equation, never the tail of a longer expression.
// Only numbers appearing in the material can appear as options.
function equationDraft(sentences,title,lessonNumber,origin){
  const term=String.raw`(?:0|[1-9]\d{0,4})(?:\/[1-9]\d{0,4}|\.\d{1,4})?`;
  const formula=new RegExp(String.raw`^(?:예를 들어\s*|예\s*[:：]\s*)?(${term})\s*([+−×÷-])\s*(${term})\s*=\s*(${term})(?:입니다|예요|이에요)?[.]?$`,'u');
  const ratio=s=>{
    const [a,b='1']=s.split('/');
    if(s.includes('.'))return [BigInt(s.replace('.','')),10n**BigInt(s.split('.')[1].length)];
    return [BigInt(a),BigInt(b)];
  };
  const equal=([a,b],[c,d])=>a*d===b*c;
  for(const line of sentences){
    const match=line.match(formula);
    if(!match)continue;
    const [,left,op,right,result]=match;
    const [a,b]=ratio(left), [c,d]=ratio(right);
    if(op==='÷' && c===0n)throw new Error('0으로 나눌 수 없어요. 식을 확인해 주세요.');
    const value=op==='×'?[a*c,b*d]:op==='÷'?[a*d,b*c]:[a*d+(op==='+'?c:-c)*b,b*d];
    if(!equal(value,ratio(result)))throw new Error('등호 양쪽의 값이 달라요. 계산 결과를 확인해 주세요.');
    if(equal(value,[a,b]) || equal(value,[c,d]) || equal([a,b],[c,d]))continue;
    const options=[left,right], answer=(line.length+lessonNumber)%3;
    options.splice(answer,0,result);
    return {
      title,origin,keySentence:line,studentLanguage:'왼쪽 식을 계산해서 등호 양쪽의 값이 같은지 확인해 봐.',
      misconceptions:'식에 주어진 수와 계산한 결과를 헷갈릴 수 있어요.',
      assessment:{question:left+' '+op+' '+right+' = ______',options,answer,
        hint:'연산 기호를 확인하고 왼쪽 식부터 계산해 봐요.',explanation:line},
      sources:[line]
    };
  }
  return null;
}

// Keep examples verbatim, within the student payload's 350-character limit.
// A prompt, rejected claim or link is not a worked example.
export function lessonSequence(sentences,keySentence){
  const usable=sentences.filter(s=>s.length<=350&&!/[?？]|틀린|잘못|오개념|오류|아니|않|정답|지시문|https?:|www\.|<[^>]+>/iu.test(s));
  const examples=usable.find(s=>s!==keySentence&&/예를|예시|예컨대|가령|→|=/u.test(s))||
    usable.find(s=>s!==keySentence&&!isSetup(s))||
    usable.find(s=>s===keySentence)||usable[0]||'';
  const math=mathPlan(usable);
  if(math)return {examples,...math};
  if(usable.some(definesFoodWeb))return {
    examples,
    firstActivity:'먹이그물을 설명한 문장에서 먹이사슬이 어떻게 이어지는지 찾아 표시해요.',
    activity:'먹이사슬 한 줄과 먹이그물의 차이를 짝에게 설명하고, 서로 근거로 고른 말을 비교해요.'
  };
  if(usable.some(s=>/화살표.*먹히는.*먹는/u.test(s)))return {
    examples,
    firstActivity:'화살표의 출발점과 끝을 알려 주는 말을 찾아 각각 짚어 봐요.',
    activity:'짝과 함께 먹히는 쪽과 먹는 쪽을 손으로 가리키고, 화살표의 방향을 고른 까닭을 설명해요.'
  };
  return {
    examples,
    firstActivity:'핵심 문장을 읽고 가장 중요하다고 생각하는 낱말 하나에 표시해요.',
    activity:'그 낱말을 고른 까닭을 짝에게 말하고, 서로 고른 근거를 비교해요.'
  };
}

// Older editors pass the slot title as argument three. Only the source
// provides a title. The server passes already validated citations as an array.
export function sourceDraft(source,lessonNumber,settings,legacyOptions={}){
  const options=settings&&typeof settings==='object'?settings:legacyOptions;
  const {sentences,title}=Array.isArray(source)
    ? {sentences:source,title:topicFromSentence(source[0]||'')}
    : lessonSource(source);
  const draft=sourceQuizDraft(sentences,lessonNumber,title,options);
  if(draft.keySentence.includes('=') && draft.assessment.question.endsWith('= ______')){
    const explanation=sentences.find(s=>s!==draft.keySentence&&s.length<=350&&!/[=?？]|틀린|아니|잘못/u.test(s)&&mathPlan([s]));
    if(explanation)draft.keySentence=explanation;
  }
  const sequence=lessonSequence(sentences,draft.keySentence);
  if(sequence.goal){
    const instruction=sentences.find(s=>s!==draft.keySentence&&s.length<=350&&mathPlan([s]));
    if(instruction&&!draft.sources.includes(instruction))draft.sources.push(instruction);
  }
  if(sequence.examples&&!draft.sources.includes(sequence.examples))draft.sources.push(sequence.examples);
  return {...draft,...sequence};
}

function sourceQuizDraft(source,lessonNumber,title,{allowSingle=false}={}){
  const origin='원문 기반 기본 초안 · AI 미사용';
  const equation=equationDraft(source,title,lessonNumber,origin);
  if(equation)return equation;
  const sentences=[...new Set(source)]
    .filter(s=>s.length>=8&&s.length<=360);
  if(sentences.length<(allowSingle?1:2))throw new Error('서로 다른 문장 두 개 이상을 붙여 주세요. 문장이 길면 마침표로 나눠 주세요.');
  const arrow=sentences.find(s=>!/않|아니|틀린|잘못/u.test(s)&&/화살표.{0,12}먹히는.{0,10}에서.{0,8}먹는.{0,14}(?:향해요|향한|향합니다|향함|이어져요)/u.test(s));
  const web=sentences.find(definesFoodWeb);
  if(arrow){
    return {
      title,origin,keySentence:web||arrow,
      goal:web?'여러 먹이사슬을 연결해 먹이그물을 설명할 수 있어요.':'먹이사슬에서 화살표가 향하는 방향을 설명할 수 있어요.',
      studentLanguage:web?'여러 먹이사슬에 겹치는 생물을 찾아서 연결해 봐.':'누가 누구의 먹이가 되는지 살펴봐.',
      misconceptions:'화살표가 먹는 생물에서 먹히는 생물로 향한다고 생각할 수 있어요.',
      assessment:{
        question:'먹이사슬의 화살표는 어느 쪽을 향할까요?',
        options:['먹히는 생물 → 먹는 생물','먹는 생물 → 먹히는 생물','두 생물 사이에 양쪽 방향으로 그려요'],
        answer:0,hint:'두 생물 중 누구의 양분이 누구에게 옮겨 갈지 생각해 봐요.',explanation:arrow
      },
      supplementProblem:web?'두 먹이사슬에 모두 나타나는 생물을 찾아 어떤 생물을 먹는지 말해 볼까요?':'먹이사슬에 나오는 두 생물을 골라 누가 누구를 먹는지 말해 볼까요?',
      nextPrompt:web?'먹이그물에서 화살표 하나를 골라 그 방향으로 그린 까닭을 설명해 볼까요?':'화살표를 거꾸로 그리면 먹이 관계가 어떻게 달라질까요?',
      sources:[...new Set([web,arrow].filter(Boolean))]
    };
  }
  if(web)return foodWebDraft(web,title,origin,lessonNumber);
  // 문장에 실제로 등장한 낱말만 고른다. 보기를 채울 수 없으면 적용 가능한 초안을 만들지 않는다.
  const stop=new Set(['함께','그리고','하지만','같은','있는','하는','작은','다른','어떤','여러','서로','우리','이런','이렇게','때문','가장','매우','이용해','향해','통해','크게','해요','해당','다음','무엇','많은','먹는','먹히는']);
  const words=sentence=>[...new Set((sentence.match(/[가-힣]{2,}|\b[a-z]{3,24}\b/giu)||[])
    .filter(word=>!stop.has(word)&&!/(?:어요|아요|요|니다|한다|이다|있다|된다|하는|하고|하며|해서|처럼|나누는|구하는|똑같이)$/u.test(word))
    .filter(word=>!/^(?:the|and|you|they|she|our|this|that|are|was|were|can|has|have|for|with|from)$/iu.test(word))
    .map(word=>/(?:달팽이|먹이|지렁이|올챙이|고양이|호랑이|원숭이|곰팡이|거북이|개구리)$/u.test(word)?word:word.replace(/^([가-힣]{2,}?)(?:에서는|에게서|으로부터|에는|으로|에서|에게|까지|부터|보다|이며|은|는|이|가|을|를|의|와|과|도|에|로)$/u,'$1'))
    .filter(word=>!stop.has(word)))];
  const terms=[...new Set(sentences.flatMap(words))];
  const key=sentences.find(s=>!isSetup(s)&&!/[?？]/u.test(s));
  const prompt='원문에서 빈칸에 들어갈 낱말은 무엇일까요?';
  const hint='빈칸 앞뒤를 읽고 원문에서 같은 문장을 찾아봐요.';
  for(const core of new Set([key,...sentences].filter(Boolean))){
    for(const answer of words(core)){
      if(core.split(answer).length!==2||hint.includes(answer)||prompt.includes(answer))continue;
      const others=[];
      for(const word of terms){
        if(answer.includes(word)||word.includes(answer)||sentences.includes(core.replace(answer,word)))continue;
        others.push(word);
        if(others.length===2)break;
      }
      if(others.length<2)continue;
      const options=[...others];
      const index=(core.length+lessonNumber)%3;
      options.splice(index,0,answer);
      const cloze=core.replace(answer,'______');
      return {
        title,origin,keySentence:core,studentLanguage:core,
        goal:'자료에서 핵심 낱말을 찾아 그 뜻을 문장으로 설명할 수 있어요.',
        misconceptions:'‘'+answer+'’, ‘'+others[0]+'’ 두 낱말의 쓰임을 헷갈릴 수 있어요.',
        assessment:{question:`${prompt} ${cloze}`,options,answer:index,hint,explanation:core},
        supplementProblem:'빈칸에 맞는 낱말을 넣고 완성한 문장을 읽어 볼까요?',
        nextPrompt:'이 문장이 뜻하는 내용을 친구에게 내 말로 설명해 볼까요?',
        sources:[...new Set([core,...others.map(word=>sentences.find(s=>s.includes(word)))])]
      };
    }
  }
  throw new Error('보기 세 개를 만들 수 있도록 서로 다른 핵심 낱말이 있는 문장을 더 넣어 주세요.');
}

// 단어만 일치해도 문항과 해설의 뜻은 다를 수 있다. 정답을 넣어 원문을
// 복원할 수 있고 다른 보기로는 복원할 수 없는 문항만 그대로 채택한다.
export function quotedQuiz(parsed, sentences) {
  if (!Array.isArray(parsed.options) || parsed.options.length !== 3 ||
      !Number.isInteger(parsed.answer) || parsed.answer < 0 || parsed.answer > 2) return null;
  const question = String(parsed.question || '').trim();
  if (question.length > 320 || question.split('______').length !== 2 || /_{7}/.test(question)) return null;
  const options = parsed.options.map(v => typeof v === 'string' ? v.trim() : '');
  if (new Set(options).size !== 3 || options.some(word =>
    !/^[가-힣A-Za-z0-9]{1,24}$/u.test(word) || !sentences.some(s => s.includes(word)))) return null;
  const correct = options[parsed.answer];
  const explanation = question.replace('______', correct);
  if (!sentences.includes(explanation) || question.includes(correct) ||
      options.some(word => word !== correct && (sentences.includes(question.replace('______',word)) ||
        word.includes(correct) || correct.includes(word)))) return null;
  const hint = correct==='먹이그물' && definesFoodWeb(explanation)
    ? '여러 줄을 서로 이었을 때 어떤 모양이 될지 떠올려 봐요.'
    : '빈칸 앞뒤를 읽고 원문에서 같은 문장을 찾아봐요.';
  const lead = '자료의 빈칸에 들어갈 낱말은 무엇일까요? ';
  if ((hint + lead).includes(correct)) return null;
  return {question: lead + question, options, answer: parsed.answer, hint, explanation};
}
