import test from 'node:test';
import assert from 'node:assert/strict';
import {createConversation,lettering,makeNotebook} from './notebook.js';
import {DEFAULT_LESSONS} from './default-lessons.js';

test('학생 발화와 요약 메모를 따로 관리하고 복사·중복 메모와 대화 원문 재전송을 막는다',()=>{
  const book=createConversation();
  const text='개구리가 메뚜기를 먹어.';
  book.say(text,'student');
  assert.equal(book.record(text,{note:' 개구리가 메뚜기를 먹어! '}),-1);
  assert.equal(book.record(text,{note:'메뚜기 → 개구리'}),0);
  assert.equal(book.record('다른 설명',{note:'메뚜기→개구리'}),-1);
  assert.equal(book.messages[0].text,text);
  assert.equal(book.notes[0].text,'메뚜기 → 개구리');
  assert.equal(book.context(true).previous,'');
  for(const note of ['애벌레 → 개구리','개구리 → 뱀','풀 → 메뚜기'])book.record('설명',{note});
  book.say('어느 쪽이야?');
  assert.deepEqual(book.context(true,0),{previous:'어느 쪽이야?',revising:true,
    notes:['개구리 → 뱀','풀 → 메뚜기','메뚜기 → 개구리']});
  book.clear();
  assert.equal(book.messages.length+book.notes.length,0);
  assert.deepEqual(lettering('개구리🐸👩‍🏫'),['개','구','리','🐸','👩‍🏫']);
});

function exercise(t,config={}){
  const roots=[],events=[],requests=[];
  let tick,paused=false;
  function element(){
    return {dataset:{},value:'',children:[],classList:{add(){},toggle(){}},
      focus(){},setAttribute(){},addEventListener(event,fn){this[event+'Handler']=fn;},
      append(...items){for(const item of items){this.children.push(item);item.parentElement=this;}},
      replaceChildren(...items){this.children=[];this.append(...items);},
      remove(){this.removed=true;if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(item=>item!==this);}
    };
  }
  const document={body:{append(el){roots.push(el);}},createElement(){
    const children=new Map();
    return Object.assign(element(),{
      querySelector(selector){
        if(!children.has(selector))children.set(selector,element());
        return children.get(selector);
      },
      showModal(){this.open=true;},close(){this.open=false;}
    });
  }};
  for(const [name,value] of Object.entries({
    document,matchMedia:query=>({matches:query.includes('reduced-motion')&&config.reduced}),
    requestAnimationFrame:fn=>{tick=fn;return 1;},cancelAnimationFrame:()=>{tick=null;}
  })){
    const old=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{configurable:true,value});
    t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name];});
  }
  const notebook=makeNotebook({face:mood=>mood,check:value=>['private','help','safety','blocked'].includes(value)?value:null,
    onSupport:(...args)=>events.push(args),onWrite:(...args)=>events.push(args),
    recall:config.recall,canUseAI:()=>!paused,ask(data,signal){requests.push(data);return config.ask?.(data,signal)??{mode:'노트 기본'};}
  });
  function open(){
    notebook.open(DEFAULT_LESSONS[2],'3차시');
    return roots.at(-1);
  }
  const get=selector=>roots.at(-1).querySelector(selector);
  const memos=()=>get('.nb-notes').children.map(row=>row.children[0].textContent);
  const chat=()=>get('.nb-log').children.map(row=>row.children.at(-1).textContent);
  function teach(value){
    get('textarea').value=value;
    get('textarea').inputHandler();
    return get('form').submitHandler({preventDefault(){}});
  }
  return {notebook,open,get,teach,events,requests,chat,memos,step:ms=>tick(performance.now()+ms),
    pause(value){paused=value;notebook.refresh();}};
}

test('처음부터 AI와 대화하고 필기 중에도 연이어 말하며 노트에는 답의 요점만 남는다',async t=>{
  const {open,get,teach,events,requests,chat,memos,step}=exercise(t,{ask:({text})=>text==='애벌레'
    ?{mode:'노트 대화',answer:'두 화살표의 끝이 같네. 왜 그럴까?',note:'애벌레 → 개구리'}
    :{mode:'노트 대화',answer:'메뚜기에서 출발하는구나. 개구리는 또 뭘 먹어?',note:'메뚜기 → 개구리'}});
  const dialog=open();
  assert.doesNotMatch(dialog.innerHTML,/Solar|role="switch"/i);
  assert.equal(get('.nb-subject').textContent,'과학 · 3차시 · 먹이그물로 연결하기');
  const text='개구리가 메뚜기를 먹기 때문에 메뚜기에서 개구리로 그려.';
  await teach(text);
  assert.equal(requests.length,1);
  assert.equal(requests[0].previous,chat()[0]);
  assert.equal(chat()[1],text);
  assert.match(chat()[2],/또 뭘 먹어/);
  assert.equal(dialog.dataset.phase,'write');
  step(210);
  const part=memos()[0];
  assert.ok(part&&part.length<'메뚜기 → 개구리'.length&&'메뚜기 → 개구리'.startsWith(part));
  await teach('애벌레');
  assert.deepEqual(requests[1],{text:'애벌레',previous:chat()[2],notes:['메뚜기 → 개구리'],revising:false});
  step(6500);
  assert.equal(dialog.dataset.phase,'read');
  assert.deepEqual(memos(),['메뚜기 → 개구리','애벌레 → 개구리']);
  assert.equal(chat().length,5);
  assert.deepEqual(events,[[],[]]);
});

test('연결 실패 시 기기에서 이어 가고 연필로 고친 한 항목만 바꾼다',async t=>{
  const {notebook,open,get,teach,events,memos,chat}=exercise(t,{ask(){throw Error('offline');}});
  const dialog=open();
  await teach('개구리는 메뚜기를 먹어.');
  get('.nb-skip').onclick();
  await teach('애벌레');
  get('.nb-skip').onclick();
  assert.deepEqual(memos(),['메뚜기 → 개구리','애벌레 → 개구리']);
  get('textarea').value='쓰던 말';
  get('.nb-notes').children[0].children[1].onclick();
  assert.equal(get('textarea').value,'개구리는 메뚜기를 먹어.');
  await teach('뱀이 개구리를 먹어.');
  get('.nb-skip').onclick();
  assert.equal(get('textarea').value,'쓰던 말');
  assert.deepEqual(memos(),['개구리 → 뱀','애벌레 → 개구리']);
  assert.equal(get('details p').textContent,DEFAULT_LESSONS[2].keySentence);
  assert.deepEqual(events,[[],[]]);
  get('.nb-close').onclick();
  assert.equal(open().dataset.phase,'read');
  dialog.closeHandler();
  assert.equal(chat().length,7);
  assert.deepEqual(memos(),['개구리 → 뱀','애벌레 → 개구리']);
  notebook.clear();open();
  assert.equal(chat().length,1);
  assert.deepEqual(memos(),[]);
});

test('인사·질문에는 대화만 이어 가고 도움 요청과 개인정보는 대화나 AI에 남기지 않는다',async t=>{
  const {open,get,teach,events,requests,chat,memos}=exercise(t,{reduced:true});
  const dialog=open();
  await teach('private');assert.equal(get('.nb-error').hidden,false);
  await teach('blocked');
  await teach('   ');
  await teach('가'.repeat(241));
  assert.equal(requests.length,0);
  await teach('안녕!');
  await teach('먹이그물이 뭐야?');
  assert.equal(chat().length,5);
  assert.deepEqual(memos(),[]);
  await teach('개구리가 메뚜기를 먹어.');
  assert.equal(dialog.dataset.phase,'read');
  for(const type of ['help','safety']){
    const current=open();
    await teach(type);
    assert.equal(current.removed,true);
    assert.equal(get('textarea').value,'');
    open();
    assert.deepEqual(memos(),['메뚜기 → 개구리']);
    assert.equal(chat().length,7);
  }
  assert.equal(requests.length,3);
  assert.deepEqual(events,[[],['help'],['safety']]);
});

test('교사 일시정지 중에는 AI 요청이 없고 재개해도 그때의 메모를 전송하지 않는다',async t=>{
  const {open,teach,requests,memos,pause}=exercise(t,{reduced:true});
  open();pause(true);
  await teach('개구리가 메뚜기를 먹어.');
  assert.deepEqual(memos(),['메뚜기 → 개구리']);
  assert.equal(requests.length,0);
  pause(false);
  await teach('개구리가 애벌레를 먹어.');
  assert.deepEqual(requests,[{text:'개구리가 애벌레를 먹어.',previous:'',notes:[],revising:false}]);
});

test('뒤늦게 도착한 답이 다른 대화나 일시정지한 화면에 들어가지 않는다',async t=>{
  let release,signal;
  const {notebook,open,teach,memos,pause,chat}=exercise(t,{reduced:true,ask:(_,s)=>{
    signal=s;return new Promise(resolve=>{release=resolve;});
  }});
  for(const action of ['pause','reset']){
    open();
    const pending=teach('개구리가 메뚜기를 먹어.');
    if(action==='pause')pause(true);
    else {notebook.clear();open();}
    assert.equal(signal.aborted,true);
    release({mode:'노트 대화',answer:'이전 대화',note:'이전 노트'});
    await pending;
    assert.ok(!chat().includes('이전 대화'));
    assert.ok(!memos().includes('이전 노트'));
    if(action==='reset')assert.equal(chat().length,1);
    pause(false);
  }
});

test('필기가 빠진 설명은 다시 입력하지 않고 보완할 수 있고 중복 시에는 기존 메모를 안내한다',async t=>{
  const {open,get,teach,requests,memos,events}=exercise(t,{reduced:true});
  open();
  await teach('이쪽으로');
  assert.equal(get('.nb-feedback').hidden,false);
  assert.equal(get('.nb-retry').hidden,false);
  get('.nb-retry').onclick();
  assert.equal(get('textarea').value,'이쪽으로');
  assert.equal(requests.length,1);
  await teach('개구리 쪽으로요');
  assert.deepEqual(memos(),['메뚜기 → 개구리']);
  assert.equal(get('.nb-feedback').hidden,true);
  assert.match(get('.nb-status').textContent,/1번 메모/);
  await teach('개구리 쪽으로요');
  assert.equal(memos().length,1);
  assert.match(get('.nb-feedback span').textContent,/1번에 이미/);
  assert.equal(get('.nb-retry').hidden,true);
  assert.equal(events.length,1);
  await teach('이건 뭐야?');
  assert.equal(get('.nb-retry').hidden,true);
  assert.equal(memos().length,1);
});

test('답을 받기 전에 닫은 창에는 설명을 복원하되 자동 재전송하거나 새 수업으로 넘기지 않는다',async t=>{
  let release;
  const {open,get,teach,requests,memos,chat,notebook}=exercise(t,{reduced:true,ask:()=>new Promise(done=>{release=done;})});
  open();
  const first=chat()[0],text='개구리가 메뚜기 먹어';
  const pending=teach(text);
  get('.nb-close').onclick();open();
  assert.equal(get('textarea').value,text);
  assert.equal(requests.length,1);
  assert.equal(chat().length,1);
  release({mode:'노트 대화',answer:'예전 답',note:'예전 메모'});
  await pending;
  assert.deepEqual(memos(),[]);
  const next=teach(text);
  assert.equal(requests[1].previous,first);
  release({mode:'노트 기본'});
  await next;
  assert.deepEqual(memos(),['메뚜기 → 개구리']);
  const other=teach('애벌레');
  notebook.clear();open();
  assert.equal(get('textarea').value,'');
  release({mode:'노트 기본'});
  await other;
  assert.deepEqual(memos(),[]);
});

test('가르쳐주기에서도 앞선 수업을 기억하되 복습 답변은 메모하거나 다음 AI 요청에 보내지 않는다',async t=>{
  const record={id:'run-history',title:'바둑돌로 나눗셈하기'};
  const {open,teach,requests,chat,memos,events}=exercise(t,{reduced:true,
    recall(text,previous){
      if(text==='지난 수업 기억나?')return async()=>({record,answer:record.title});
      if(text==='그때 활동은?'&&previous===record)return async()=>({record,answer:'바둑돌을 나눠 놓자.'});
      return null;
    },ask:()=>({mode:'노트 대화',answer:'다른 먹이는 뭘까?',note:'메뚜기 → 개구리'})});
  open();
  await teach('지난 수업 기억나?');
  assert.equal(chat().at(-1),record.title);
  await teach('그때 활동은?');
  assert.equal(chat().at(-1),'바둑돌을 나눠 놓자.');
  assert.deepEqual([requests,memos(),events],[[],[],[]]);
  await teach('개구리가 메뚜기를 먹어.');
  assert.deepEqual(requests,[{text:'개구리가 메뚜기를 먹어.',previous:'',notes:[],revising:false}]);
  assert.deepEqual(memos(),['메뚜기 → 개구리']);
});
