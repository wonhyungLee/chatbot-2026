import test from 'node:test';
import assert from 'node:assert/strict';
import {wordCard,startWordHunt} from './word-hunt.js';
import {DEFAULT_LESSONS} from './default-lessons.js';

const math={title:'덧셈에서 곱셈구구',keySentence:'덧셈에서 곱셈구구를 공부하는 수업'};
test('낱말 찾기는 교사가 쓴 핵심 문장과 조사, 소수와 분수를 그대로 복원한다',()=>{
  const card=wordCard(math);
  assert.deepEqual(card.options,['덧셈','곱셈구구']);
  assert.equal(card.before,'덧셈에서 ');
  assert.equal(card.after,'를 공부하는 수업');
  assert.equal(card.hint,'초성 · ㄱㅅㄱㄱ');
  for(const keySentence of ['1/5 + 2/5 = 3/5','0.25 × 4 = 1']){
    const puzzle=wordCard({keySentence});
    assert.equal(puzzle.word,keySentence.split(' = ')[1]);
    assert.ok(puzzle.options.every(v=>keySentence.includes(v)));
  }
  for(const word of ['온도','길이','고양이','넓이','환경']){
    const c=wordCard({title:word,keySentence:word+'를 살펴봐요.'});
    assert.equal(c.word,word);
    assert.equal(c.after,'를 살펴봐요.');
  }
  assert.equal(wordCard({title:'물질의 성질',keySentence:'물질의 성질에는 색깔과 냄새가 있어요.'}).word,'물질');
  assert.equal(wordCard({title:'물이 얼면',keySentence:'물은 얼면 얼음이 돼요.'}).word,'물');
  assert.equal(wordCard({keySentence:'',title:''}),null);
  assert.equal(wordCard({goal:'안녕하세요! Welcome to school.'}).word,'Welcome');
});

test('과학 단원에서도 낱말 후보는 실제 자료에 있는 말만 사용한다',()=>{
  for(const l of DEFAULT_LESSONS){
    for(let n=0;n<5;n++){
      const c=wordCard(l,n);
      assert.equal(c.before+c.word+c.after,c.line);
      assert.ok(l.keySentence.includes(c.line));
      assert.equal(c.options.filter(o=>o===c.word).length,1);
      assert.equal(c.options.length,new Set(c.options).size);
      assert.ok(c.options.every(o=>[l.title,l.keySentence,l.goal,l.examples].some(t=>t.includes(o))));
    }
  }
});

function frame(t,lesson=math){
  class Element {
    constructor(tag){this.tag=tag;this.items=[];this.dataset={};this.isConnected=true;}
    append(...nodes){this.items.push(...nodes);}
    replaceChildren(...nodes){this.items=nodes;}
    get tree(){return [this,...this.items.flatMap(i=>i.tree||[])];}
    contains(node){return this.tree.includes(node);}
    querySelector(name){return this.tree.find(i=>'.'+i.className===name);}
    setAttribute(){}
    removeAttribute(){}
    scrollIntoView(){}
    focus(){}
  }
  const old=globalThis.document;
  globalThis.document={createElement:tag=>new Element(tag)};
  t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old;});
  const host=new Element('article'),title=new Element('div');
  title.className='message-text';host.append(title);
  const rewards=[],notes=[];
  const state={active:true};
  assert.ok(startWordHunt({lesson,round:0,host,valid:()=>state.active,
    react(){},earn:id=>rewards.push(id),remember:(word,line,a,b)=>notes.push([word,a.textContent,b.textContent])}));
  const button=label=>host.tree.find(i=>i.tag==='button'&&i.textContent===label);
  function submit(value){
    host.tree.find(i=>['textarea','input'].includes(i.tag)).value=value;
    host.tree.find(i=>i.tag==='form').onsubmit({preventDefault(){}});
  }
  return {host,rewards,notes,button,state,submit};
}

test('힌트·정답 보기는 보상 없음, 채팅이나 수업이 바뀐 카드는 무효',t=>{
  const {host,button,rewards,state}=frame(t);
  const answer=button('곱셈구구');
  state.active=false;answer.onclick();state.active=true;
  host.isConnected=false;answer.onclick();host.isConnected=true;
  button('힌트').onclick();
  button('정답 보기').onclick();
  answer.onclick();
  assert.equal(host.dataset.wordResult,'seen');
  assert.deepEqual(rewards,[]);
});
test('오답 뒤 다시 도전하고 내 말로 설명해 고쳐 쓸 때만 첫 생각과 수정본을 남긴다',t=>{
  const {host,button,rewards,notes,submit}=frame(t);
  button('덧셈').onclick();
  assert.ok(button('덧셈').disabled);
  assert.match(host.querySelector('.hunt-status').textContent,/ㄱㅅㄱㄱ/u);
  assert.deepEqual(rewards,[]);
  const answer=button('곱셈구구');answer.onclick();answer.onclick();
  assert.deepEqual(rewards,['explore']);
  assert.equal(host.dataset.wordResult,'correct');
  button('내 말로 설명하기').onclick();
  submit('곱셈구구');
  submit(math.keySentence);
  assert.deepEqual(notes,[]);
  const first='덧셈을 여러 번 해요.',next='같은 수를 여러 번 더하면 곱셈으로 쓸 수 있어요.';
  submit(first);
  button('고쳐 쓰기').onclick();
  submit(next);
  assert.deepEqual(notes.at(-1),['곱셈구구',first,next]);
  assert.deepEqual(rewards,['explore','explain']);
});
test('보기가 부족한 문장은 직접 입력한 답을 이 화면에서만 확인한다',t=>{
  const {submit,rewards}=frame(t,{keySentence:'The sky.'});
  submit('sun');
  assert.deepEqual(rewards,[]);
  submit(' SKY ');
  assert.deepEqual(rewards,['explore']);
});
