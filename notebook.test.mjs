import test from 'node:test';
import assert from 'node:assert/strict';
import {createPages,lettering,makeNotebook} from './notebook.js';

test('노트의 쪽을 넘기고 고쳐도 다른 쪽을 바꾸지 않으며 대화가 끝나면 모두 비운다',()=>{
  const pages=createPages();
  assert.equal(pages.write('   '),false);
  assert.equal(pages.write('가'.repeat(241)),false);
  assert.equal(pages.count,0);
  assert.equal(pages.write('  첫 생각  '),true);
  assert.equal(pages.write('나'.repeat(240)),true);
  assert.equal(pages.turn(-1),'첫 생각');
  assert.equal(pages.turn(-1),'첫 생각');
  assert.ok(pages.write('다시 생각해 보니',true));
  assert.equal(pages.count,2);
  assert.equal(pages.turn(1),'나'.repeat(240));
  assert.equal(pages.turn(1),'나'.repeat(240));
  assert.equal(pages.turn(-1),'다시 생각해 보니');
  pages.clear();
  assert.equal(pages.count,0);
  assert.equal(pages.index,-1);
  assert.equal(pages.turn(1),'');
  assert.deepEqual(lettering('개구리🐸👩‍🏫'),['개','구','리','🐸','👩‍🏫']);
});

function exercise(t,reduced=false){
  const roots=[],events=[];
  let tick;
  function element(){
    return {dataset:{},focus(){},setAttribute(){},addEventListener(event,fn){this[event+'Handler']=fn;}};
  }
  const document={body:{append(el){roots.push(el);}},createElement(){
    const children=new Map(),buttons=[element(),element()];
    return Object.assign(element(),{
      querySelector(selector){
        if(!children.has(selector))children.set(selector,element());
        return children.get(selector);
      },
      querySelectorAll:()=>buttons,
      showModal(){this.open=true;},close(){this.open=false;},remove(){this.removed=true;}
    });
  }};
  for(const [name,value] of Object.entries({
    document,matchMedia:()=>({matches:reduced}),
    requestAnimationFrame:fn=>{tick=fn;return 1;},cancelAnimationFrame:()=>{tick=null;}
  })){
    const old=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{configurable:true,value});
    t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name];});
  }
  const notebook=makeNotebook({face:mood=>mood,check:value=>['private','help','safety'].includes(value)?value:null,
    onSupport:(...args)=>events.push(args),onWrite:(...args)=>events.push(args)});
  function open(){
    notebook.open({subject:'과학',title:'먹이그물',keySentence:'먹이사슬이 얽혀 있어요.'},'3차시');
    return roots.at(-1);
  }
  const get=selector=>roots.at(-1).querySelector(selector);
  function teach(value){
    get('textarea').value=value;
    get('textarea').inputHandler();
    get('form').submitHandler({preventDefault(){}});
  }
  return {notebook,open,get,teach,events,step:ms=>tick(performance.now()+ms)};
}

test('초록이가 한 글자씩 필기하고 고쳐 쓰기와 바로 보기를 지원한다',t=>{
  const {notebook,open,get,teach,events,step}=exercise(t);
  const dialog=open();
  assert.equal(get('.nb-subject').textContent,'과학 · 3차시 · 먹이그물');
  const text='개구리가 메뚜기를 먹어. 🐸';
  teach(text);
  assert.equal(dialog.dataset.phase,'write');
  step(250);
  const part=get('.nb-lines').textContent;
  assert.ok(part.length>0&&part.length<text.length&&text.startsWith(part));
  step(6000);
  assert.equal(dialog.dataset.phase,'read');
  assert.equal(get('.nb-lines').textContent,text);
  assert.equal(get('details p').textContent,'먹이사슬이 얽혀 있어요.');
  get('.nb-edit').onclick();
  assert.equal(get('textarea').value,text);
  teach('개구리는 애벌레도 먹어.');
  get('.nb-skip').onclick();
  assert.equal(get('.nb-lines').textContent,'개구리는 애벌레도 먹어.');
  assert.deepEqual(events,[[]]);
  get('.nb-close').onclick();
  assert.equal(open().dataset.phase,'read');
  dialog.closeHandler();
  assert.equal(get('.nb-lines').textContent,'개구리는 애벌레도 먹어.');
  notebook.clear();
  assert.equal(open().dataset.phase,'listen');
  assert.equal(get('textarea').value,'');
});

test('노트는 동작 줄이기 설정을 따르며 개인정보를 차단하고 도움 종류만 전달한다',t=>{
  const {open,get,teach,events}=exercise(t,true);
  const dialog=open();
  teach('private');
  assert.equal(get('.nb-error').hidden,false);
  assert.equal(dialog.dataset.phase,'listen');
  teach('내 설명 <그림>');
  assert.equal(dialog.dataset.phase,'read');
  assert.equal(get('.nb-lines').textContent,'내 설명 <그림>');
  for(const type of ['help','safety']){
    const current=open();
    get('.nb-more').onclick();
    teach(type);
    assert.equal(current.removed,true);
    assert.equal(get('textarea').value,'');
    open();
    assert.equal(get('.nb-lines').textContent,'내 설명 <그림>');
  }
  assert.deepEqual(events,[[],['help'],['safety']]);
});
