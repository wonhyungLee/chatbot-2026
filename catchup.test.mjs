import test from 'node:test';
import assert from 'node:assert/strict';
import {openCatchup,closeCatchup} from './catchup.js';

const math={id:'m',title:'분수의 덧셈',subject:'수학',sequence:8,date:'2026-12-15',period:2};
const korean={id:'k',title:'주장과 근거',subject:'국어',sequence:2,date:'2026-12-14',startedAt:Date.parse('2026-12-14T00:30:00Z')};
const detail={...math,keySentence:'분모가 같으면 분자끼리 더해요.',activity:'그림을 그려요.',
  quiz:{question:'1/5 + 2/5 = ?',options:['3/10','3/5','4/5']}};
const nextTurn=()=>new Promise(resolve=>setImmediate(resolve));

// Test the dialog with a small DOM stand-in. No live class, storage or network.
function setup(t){
  class Element{
    constructor(tag){
      this.tag=tag;this.children=[];this.value='';this.events={};
      this.classList={add:cls=>{this.className+=' '+cls;}};
    }
    set textContent(value){this.children=[];this.valueText=value;}
    get textContent(){return (this.valueText||'')+this.children.map(c=>c.textContent).join(' ');}
    get tree(){return [this,...this.children.flatMap(item=>item.tree)];}
    append(...items){this.children.push(...items);}
    replaceChildren(...items){this.valueText='';this.children=items;}
    setAttribute(name,value){this[name]=value;}
    addEventListener(name,fn){this.events[name]=fn;}
    showModal(){this.open=true;this.isConnected=true;}
    close(){this.open=false;this.events.close();}
    remove(){this.isConnected=false;}
    focus(){}
    scrollIntoView(){}
    by(cls){return this.tree.find(e=>e.className==='cu-'+cls);}
    choices(){return this.tree.filter(e=>e.className?.includes('cu-choice'));}
    rows(){return this.tree.filter(e=>e.className==='cu-row');}
  }
  const old=Object.getOwnPropertyDescriptor(globalThis,'document');
  globalThis.document={createElement:tag=>new Element(tag),body:new Element('body')};
  t.after(()=>{
    closeCatchup();
    if(old)Object.defineProperty(globalThis,'document',old);else delete globalThis.document;
  });
}

test('날짜와 교과로 서버에 요청하고, 늦게 도착한 이전 결과와 중복된 차시를 무시한다',async t=>{
  setup(t);
  const calls=[];
  const dialog=openCatchup({list:(offset,query)=>new Promise(resolve=>calls.push({offset,query,resolve}))});
  calls[0].resolve({history:[korean],subjects:['수학','국어'],nextOffset:20});
  await nextTurn();
  assert.equal(dialog.by('guide').hidden,false);
  assert.match(dialog.textContent,/09:30 · 2차시/);
  dialog.by('more').onclick();
  const [date,subject]=dialog.by('filters').children;
  date.value=math.date;date.onchange();
  subject.value=math.subject;subject.onchange();
  assert.equal(calls[1].offset,20);
  assert.equal(calls[3].offset,0);
  assert.deepEqual(calls[3].query,{date:'2026-12-15',subject:'수학'});
  calls[3].resolve({history:[math,math],nextOffset:null});
  calls[2].resolve({history:[korean]});
  calls[1].resolve({history:[korean]});
  await nextTurn();
  assert.equal(dialog.rows().length,1);
  assert.match(dialog.textContent,/2026년 12월 15일 \(화\)/);
  assert.match(dialog.textContent,/2교시 · 8차시/);
  assert.doesNotMatch(dialog.textContent,/주장과 근거/);
  dialog.by('reset').onclick();
  assert.deepEqual(calls[4].query,{});
  calls[4].resolve({history:[]});
  await nextTurn();
  assert.equal(dialog.by('guide').hidden,true);
  assert.match(dialog.textContent,/아직 지난 수업/);
});

test('핵심과 퀴즈를 차례로 보고 힌트 후 다시 답해 오늘 수업으로 돌아온다',async t=>{
  setup(t);
  const answers=[];
  const returns=[];
  const dialog=openCatchup({
    list:async()=>({history:[math]}),
    read:async id=>{assert.equal(id,'m');return detail;},
    answer:async(id,index)=>{
      answers.push([id,index]);
      return index===1?{correct:true,explanation:'분자 1과 2를 더해요.'}:{correct:false,hint:'분모를 봐요.'};
    },
    onReturn:(...args)=>returns.push(args)
  });
  await nextTurn();
  await dialog.rows()[0].onclick();
  assert.match(dialog.textContent,/분자끼리/);
  assert.equal(dialog.choices().length,0);
  dialog.by('primary').onclick();
  assert.equal(dialog.choices().length,3);
  const [first,second]=dialog.choices();
  await Promise.all([first.onclick(),second.onclick()]);
  assert.equal(first.disabled,true);
  assert.match(dialog.textContent,/분모를 봐\./);
  await second.onclick();
  assert.ok(dialog.choices().every(c=>c.disabled));
  assert.match(dialog.textContent,/분자 1과 2를 더해\./);
  assert.deepEqual(answers,[['m',0],['m',1]]);
  dialog.by('home').onclick();
  assert.deepEqual(returns,[[{title:math.title,subject:math.subject}]]);
  assert.equal(dialog.isConnected,false);
});

test('오답 후 복귀하거나 완료 후 목록을 거쳐 복귀하면 수업 정보를 전달하지 않는다',async t=>{
  setup(t);
  const returns=[];
  for(const correct of [false,true]){
    const dialog=openCatchup({
      list:async()=>({history:[math]}),read:async()=>detail,answer:async()=>({correct}),
      onReturn:(...args)=>returns.push(args)
    });
    await nextTurn();
    await dialog.rows()[0].onclick();
    dialog.by('primary').onclick();
    await dialog.choices()[correct?1:0].onclick();
    if(correct)dialog.by('list-link').onclick();
    dialog.by('home').onclick();
  }
  assert.deepEqual(returns,[[],[]]);
});

test('날짜와 차시별로 핵심 확인, 다시 도전, 복습 완료를 표시하고 완료를 유지한다',async t=>{
  setup(t);
  const progress=new Map();
  const history=[math,{...math,id:'other'},{...math,date:'2026-12-14'}];
  const service={
    list:async()=>({history}),
    read:async()=>detail,
    answer:async(id,index)=>({correct:index===1})
  };
  const dialog=openCatchup({...service,progress});
  await nextTurn();
  const stages=d=>d.rows().map(row=>row.by('stage').textContent);
  assert.deepEqual(stages(dialog),['','','']);
  await dialog.rows()[0].onclick();
  dialog.by('back').onclick();
  assert.deepEqual(stages(dialog),['핵심 확인','','']);
  async function choose(index){
    await dialog.rows()[0].onclick();
    dialog.by('primary').onclick();
    await dialog.choices()[index].onclick();
  }
  await choose(0);
  dialog.by('core').onclick();
  dialog.by('back').onclick();
  assert.deepEqual(stages(dialog),['다시 도전','','']);
  dialog.by('reset').onclick();
  await nextTurn();
  assert.deepEqual(stages(dialog),['다시 도전','','']);
  await choose(1);
  dialog.by('list-link').onclick();
  assert.deepEqual(stages(dialog),['복습 완료','','']);
  await choose(0);
  dialog.by('back').onclick();
  assert.deepEqual(stages(dialog),['복습 완료','','']);
  assert.deepEqual([...progress],[[math.date+':'+math.id,'done']]);
  const reopened=openCatchup({...service,progress});
  await nextTurn();
  assert.deepEqual(stages(reopened),['복습 완료','','']);
  const separate=openCatchup(service);
  await nextTurn();
  assert.deepEqual(stages(separate),['','','']);
});

test('수업 날짜가 다르거나 채점 결과가 올바르지 않으면 진행 단계를 올리지 않는다',async t=>{
  setup(t);
  const progress=new Map();
  let mismatch=true;
  const dialog=openCatchup({
    progress,list:async()=>({history:[math]}),
    read:async()=>mismatch?{...detail,date:korean.date}:detail,
    answer:async()=>({correct:'false'})
  });
  await nextTurn();
  await dialog.rows()[0].onclick();
  assert.equal(progress.size,0);
  mismatch=false;
  await dialog.by('more').onclick();
  dialog.by('primary').onclick();
  await dialog.choices()[0].onclick();
  assert.match(dialog.textContent,/확인하지 못했어/);
  dialog.by('back').onclick();
  assert.equal(dialog.rows()[0].by('stage').textContent,'핵심 확인');
});

test('다른 수업으로 바꾸거나 닫으면 지난 요청이 남은 화면을 바꾸지 않는다',async t=>{
  setup(t);
  const pending=Promise.withResolvers(),more=Promise.withResolvers();
  let returned=false;
  const dialog=openCatchup({
    list:async offset=>offset?more.promise:{history:[math],nextOffset:20},
    read:()=>pending.promise,onReturn:()=>{returned=true;}
  });
  await nextTurn();
  dialog.by('more').onclick();
  dialog.rows()[0].onclick();
  dialog.by('back').onclick();
  pending.resolve(detail);
  more.resolve({history:[korean]});
  await nextTurn();
  assert.ok(dialog.by('more'));
  assert.equal(dialog.rows().length,1);
  assert.doesNotMatch(dialog.textContent,/분자끼리/);
  await dialog.by('more').onclick();
  assert.equal(dialog.rows().length,2);
  dialog.close();
  assert.equal(returned,false);
  assert.equal(dialog.isConnected,false);
});

test('요청 실패 시 복습을 재시도하고, 새 창을 열면 이전 답변을 폐기한다',async t=>{
  setup(t);
  const pending=Promise.withResolvers();
  const progress=new Map();
  let count=0;
  const dialog=openCatchup({
    progress,
    list:async()=>{if(++count===1)throw new Error('private');return {history:[math]};},
    read:async()=>detail,answer:()=>pending.promise
  });
  await nextTurn();
  assert.doesNotMatch(dialog.textContent,/private/);
  await dialog.by('more').onclick();
  await dialog.rows()[0].onclick();
  dialog.by('primary').onclick();
  const waiting=dialog.choices()[1].onclick();
  const other=openCatchup({progress,list:async()=>({history:[korean]})});
  pending.resolve({correct:true,explanation:'이전 수업의 답'});
  await waiting;
  assert.deepEqual([...progress.values()],['read']);
  assert.equal(dialog.isConnected,false);
  assert.match(other.textContent,/주장과 근거/);
  assert.doesNotMatch(other.textContent,/이전 수업의 답/);
});
