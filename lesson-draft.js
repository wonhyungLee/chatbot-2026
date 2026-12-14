// 교사 편집기와 서버가 같은 근거와 문항을 사용한다. 서버에서는 검증된 인용문만 넘긴다.
export function sourceDraft(source,lessonNumber,title,{allowSingle=false}={}){
  const sentences=[...new Set(source.split(/(?<=[.!?。！？])\s+|\n+/u).map(s=>s.trim()).filter(Boolean))]
    .filter(s=>s.length>=8&&s.length<=360);
  if(sentences.length<(allowSingle?1:2))throw new Error('서로 다른 문장 두 개 이상을 붙여 주세요. 문장이 길면 마침표로 나눠 주세요.');
  const origin='원문 기반 기본 초안 · AI 미사용';
  const arrow=sentences.find(s=>!/않|아니|틀린|잘못/u.test(s)&&/화살표.{0,12}먹히는.{0,10}에서.{0,8}먹는.{0,14}(?:향해요|향한|향합니다|향함|이어져요)/u.test(s));
  const web=sentences.find(s=>/먹이\s*그물/u.test(s)&&/먹이\s*사슬|연결|얽혀/u.test(s));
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
  // 문장에 실제로 등장한 낱말만 고른다. 보기를 채울 수 없으면 적용 가능한 초안을 만들지 않는다.
  const stop=new Set(['함께','그리고','하지만','같은','있는','하는','작은','다른','어떤','여러','서로','우리','이런','이렇게','때문','가장','매우','이용해','향해','통해','크게','해요','해당','다음','무엇','많은','먹는','먹히는']);
  const words=sentence=>[...new Set((sentence.match(/[가-힣]{2,}/gu)||[])
    .filter(word=>!stop.has(word)&&!/(?:어요|아요|요|니다|한다|이다|있다|된다|하는|하고|하며|해서|처럼)$/u.test(word))
    .map(word=>/(?:달팽이|먹이|지렁이|올챙이|고양이|호랑이|원숭이|곰팡이|거북이|개구리)$/u.test(word)?word:word.replace(/^([가-힣]{2,}?)(?:에서는|에게서|으로부터|에는|으로|에서|에게|까지|부터|보다|이며|은|는|이|가|을|를|의|와|과|도|에|로)$/u,'$1'))
    .filter(word=>!stop.has(word)))];
  const terms=[...new Set(sentences.flatMap(words))];
  const key=sentences.find(s=>/생물|환경|먹이|연못|숲|보전|나무|햇빛|흙|물|식물|동물|자라|살아/u.test(s));
  const prompt='원문에서 빈칸에 들어갈 낱말은 무엇일까요?';
  const hint='빈칸 앞뒤를 읽고 원문에서 같은 문장을 찾아봐요.';
  for(const core of new Set([key,...sentences].filter(Boolean))){
    for(const answer of words(core)){
      if(core.split(answer).length!==2||hint.includes(answer)||prompt.includes(answer))continue;
      const others=terms.filter(word=>!answer.includes(word)&&!word.includes(answer)).slice(0,2);
      if(others.length<2)continue;
      const options=[...others];
      const index=(core.length+lessonNumber)%3;
      options.splice(index,0,answer);
      const cloze=core.replace(answer,'______');
      return {
        title,origin,keySentence:core,studentLanguage:core,
        goal:'자료에서 핵심 낱말을 찾아 그 뜻을 문장으로 설명할 수 있어요.',
        misconceptions:'검토 필요 · 학생들이 헷갈리기 쉬운 낱말을 확인해 주세요.',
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
  const hint = '빈칸 앞뒤를 읽고 원문에서 같은 문장을 찾아봐요.';
  const lead = '자료의 빈칸에 들어갈 낱말은 무엇일까요? ';
  if ((hint + lead).includes(correct)) return null;
  return {question: lead + question, options, answer: parsed.answer, hint, explanation};
}
