// An example has its own lessons and answers. Never use the teacher's local
// drafts or an unrelated saved student token to fill an empty class history.
export function exampleReview(now=Date.now()){
  const cursor=new Date(now+9*3600000);
  function previousDay(){
    do cursor.setUTCDate(cursor.getUTCDate()-1);while([0,6].includes(cursor.getUTCDay()));
    return cursor.toISOString().slice(0,10);
  }
  const last=previousDay();
  const items=[
    {id:'sea',date:last,period:3,subject:'과학',sequence:2,title:'먹이 관계',
      keySentence:'먹이사슬의 화살표는 먹히는 생물에서 먹는 생물 쪽으로 향해.',
      activity:'메뚜기가 풀을 먹고 개구리가 메뚜기를 먹어. 두 화살표를 그려 보자.',
      quiz:{question:'풀에서 메뚜기로 화살표를 그린 까닭은 뭘까?',options:['풀이 메뚜기를 먹어서','메뚜기가 풀을 먹어서','둘이 같은 곳에 살아서'],hint:'화살표 끝에 있는 생물이 무엇을 먹는지 생각해 봐.'},
      solution:1,explanation:'메뚜기가 풀을 먹으니까 풀 → 메뚜기로 이어.'},
    {id:'groups',date:last,period:2,subject:'수학',sequence:4,title:'같은 수를 여러 번 더하기',
      keySentence:'같은 수를 여러 번 더한 식은 곱셈식으로 나타낼 수 있어.',
      activity:'접시 3개에 귤을 2개씩 놓았어. 덧셈식과 곱셈식으로 나타내 보자.',
      quiz:{question:'2 + 2 + 2와 값이 같은 식은?',options:['2 × 2','2 + 3','2 × 3'],hint:'2가 몇 번 나오는지 세어 봐.'},
      solution:2,explanation:'2가 세 번 있으니 2 × 3 = 6이야.'},
    {id:'read',date:previousDay(),period:1,subject:'국어',sequence:3,title:'주장과 근거 구별하기',
      keySentence:'주장은 글쓴이가 내세우는 생각이야. 근거는 그 생각을 뒷받침하는 까닭이지.',
      activity:'“운동장에 나무를 심자. 그늘에서 쉴 수 있기 때문이다.” 두 문장의 역할을 비교해 보자.',
      quiz:{question:'운동장에 나무를 심자는 주장의 근거는?',options:['그늘에서 쉴 수 있다.','나무를 심자.','나무를 어디에 심을까?'],hint:'왜 심자고 했는지 찾아봐.'},
      solution:0,explanation:'그늘에서 쉴 수 있다는 말이 나무를 심을 까닭을 알려 줘.'}
  ];
  function find(id){
    const item=items.find(i=>i.id===id);
    if(!item)throw new Error('다시 수업을 골라 줘.');
    return item;
  }
  return {demo:true,
    async list(offset=0,{date,subject}={}){
      const history=items.filter(i=>(!date||i.date===date)&&(!subject||i.subject===subject))
        .slice(offset).map(({id,date,period,subject,sequence,title})=>({id,date,period,subject,sequence,title}));
      return {history,nextOffset:null,subjects:items.map(i=>i.subject)};
    },
    async read(id){const {solution,explanation,...row}=find(id);return row;},
    async answer(id,choiceIndex){
      const {solution,explanation,quiz}=find(id);
      return solution===choiceIndex?{correct:true,explanation}:{correct:false,hint:quiz.hint};
    }
  };
}

export function classReview(token,request=fetch){
  async function send(input){
    const res=await request('/api/student/review',{method:'POST',cache:'no-store',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({token,...input})});
    const data=await res.json();
    if(!res.ok)throw new Error(data.error||'수업을 불러오지 못했어. 다시 시도해 줘.');
    return data;
  }
  return {
    list:(offset=0,{date,subject}={})=>send({offset,date,subject}),
    read:id=>send({id}),answer:(id,choiceIndex)=>send({id,choiceIndex})
  };
}

// Follow real actions in the sample class. No timer, forced path or imitation clicks.
export function stepFor(active,connected,activity){
  if(!active)return {step:1,target:'#liveToggle',tip:'‘시연 시작’을 누르세요. 가상 학생만 참여해요.'};
  if(!connected)return {step:2,tip:'학생 화면을 연결하고 있어요.'};
  if(!activity||activity==='start'||activity==='viewing')return {step:2,child:'#startCatchup',tip:'학생 화면에서 ‘놓친 수업’을 눌러 보세요.'};
  if(activity==='chat')return {step:3,child:'#openCatchup',tip:'‘놓친 수업’에서 지난 수업 한 문제를 풀어 보세요.'};
  if(activity==='catchup')return {step:3,tip:'수업을 골라 한 문제를 풀고 ‘오늘 수업으로’를 누르세요.'};
  if(activity==='correct')return {step:4,target:'.is-demo-selected .roster-name',tip:'학생 이름을 눌러 풀이 결과를 확인해 보세요.'};
  if(activity==='incorrect')return {step:4,tip:'힌트를 읽고 원래 퀴즈에 다시 도전하세요.'};
  if(activity==='quiz')return {step:4,tip:'보기를 고르면 교사 화면에 결과가 나타나요.'};
  if(activity==='returned')return {step:4,child:'[data-intent="quiz"]',tip:'‘퀴즈’를 풀어 교사 화면이 어떻게 바뀌는지 보세요.'};
  return null;
}

export function showStep(tip,guide){
  const screen=tip.closest('.is-split-demo');
  const bar=tip.parentElement;
  if(guide)bar.dataset.step=String(guide.step);
  else delete bar.dataset.step;
  const frame=screen.querySelector('#demoSplitStudentFrame');
  const doc=frame?.contentDocument;
  const target=guide?.target?screen.querySelector(guide.target):guide?.child?doc?.querySelector(guide.child):null;
  for(const root of [screen,doc]){
    const old=root?.querySelector('.walk-next');
    if(old&&old!==target)old.classList.remove('walk-next');
  }
  target?.classList.add('walk-next');
}
