import test from 'node:test';
import assert from 'node:assert/strict';
import {learningRequest,mountInsight} from './insights.js';
import {DEFAULT_LESSONS} from './default-lessons.js';
import {planMaterial,workingLesson} from './plan-material.js';
import {planLearning} from './learning.mjs';
const lessons=Array.from({length:5},(_,i)=>({
  title:'먹이사슬 '+(i+1),keySentence:'화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.',
  goal:'화살표의 방향을 알아봅니다.',examples:'풀 → 메뚜기 → 개구리',activity:'순서대로 잇기',
  assessment:{answer:0},teacherMemo:'내부 메모'
}));
const attempt=(correct,sec=0)=>({lesson:2,correct,at:'2026-01-01T00:00:0'+sec+'Z',choiceIndex:1});
test('가상 학급 30명에서 본 퀴즈와 보충 확인만 세고 수업 자료와 차시별 집계만 보낸다',()=>{
  const students=Array.from({length:30},(_,i)=>({
    name:'가상 별칭',id:i+1,help:'질문 원문',managementKey:'전송 금지',reviewedLessons:i<4?[2]:[],
    attempts:i<6?[attempt(false)]:i<9?[attempt(true,1),attempt(false)]:i<25?[attempt(true)]:
      [{...attempt(true),diagnostic:true},{...attempt(false),practice:true}]
  }));
  const body=learningRequest(lessons,students,3,'class');
  assert.deepEqual(body.results[1],{id:2,first:16,retry:3,needs:6,waiting:5,reviewed:4});
  assert.equal(body.results[2].waiting,30);
  assert.equal(body.lessons.length,3);
  assert.doesNotMatch(JSON.stringify(body),/가상 별칭|전송 금지|내부 메모|질문 원문|assessment|choiceIndex|먹이사슬 4|2026/);
  const plan=planLearning(body,()=>true);
  assert.match(plan.request.messages[1].content,/2차시 퀴즈.*보충 확인 대기 2명/);
});
test('개인 추천은 대상 차시까지의 기록만 보고 이후 차시의 응답으로 추정하지 않는다',()=>{
  const input=selected=>learningRequest(lessons,[{attempts:[attempt(false),attempt(true,1)],name:'가상 이름'}],selected,'portfolio');
  assert.equal(planLearning(input(1),()=>true),null);
  const request=planLearning(input(2),()=>true).request;
  assert.match(request.messages[1].content,/다시 풀어 정답/);
  assert.doesNotMatch(JSON.stringify(request),/가상 이름|먹이사슬 3/);
});

const scheduled=(id,subject,sequence,title)=>planMaterial({
  id,subject,sequence,title,date:'2026-12-15',period:2,goal:title+'을 설명해요.',
  keySentence:title+'을 연습해요.',activity:'짝에게 설명해요.'
});
const math=scheduled('math-id','수학',8,'분수의 덧셈');
const korean=scheduled('korean-id','국어',2,'주장과 근거');
const withPlan=material=>DEFAULT_LESSONS.with(workingLesson-1,material);
const scienceAttempt=attempt(true);
const plannedAttempt={...attempt(false),lesson:workingLesson};

test('시간표 AI 추천은 현재 교과의 실제 차시를 사용하고 다른 교과의 자료와 응답을 제외한다',()=>{
  for(const material of [math,korean]){
    const request=attempts=>learningRequest(withPlan(material),[{attempts,reviewedLessons:[workingLesson]}],workingLesson,'class');
    const noEvidence=request([scienceAttempt]);
    assert.equal(planLearning(noEvidence,()=>true),null);
    const body=request([scienceAttempt,plannedAttempt]);
    const id=material.plan.sequence;
    assert.equal(body.selected,id);
    assert.equal(body.lessons.length,1);
    assert.equal(body.lessons[0].id,id);
    assert.deepEqual(body.results,[{id,first:0,retry:0,needs:1,waiting:0,reviewed:1}]);
    const {messages}=planLearning(body,()=>true).request;
    assert.doesNotMatch(JSON.stringify(messages),/과학|먹이|생태계|5차시|math-id|korean-id|2026-12/);
    assert.ok(messages[1].content.includes(material.subject+' '+id+'차시 퀴즈'));
  }
});

test('일반 교안도 교과가 바뀌거나 독립 수업을 지나면 이전 응답을 근거로 쓰지 않는다',()=>{
  const rows=lessons.map(m=>({...m,subject:'수학'}));
  for(const stop of [{subject:'국어'},{standalone:true}]){
    const materials=rows.with(2,{...rows[2],...stop});
    const body=learningRequest(materials,[{attempts:[scienceAttempt]}],5,'portfolio');
    assert.deepEqual(body.lessons.map(l=>l.id),[4,5]);
    assert.equal(planLearning(body,()=>true),null);
  }
});

// Exercise the real mount/save/clear callbacks without a live student or browser.
function fakeBrowser(t){
  const entries=new Map();
  class Element{
    constructor(tag){this.tag=tag;this.children=[];}
    append(...items){this.children.push(...items);}
    prepend(...items){this.children.unshift(...items);}
    replaceChildren(...items){this.children=items;}
    setAttribute(name,value){this[name]=value;}
    focus(){}
    querySelector(){return null;}
    get nodes(){return [this,...this.children.flatMap(item=>item.nodes??[])];}
    get text(){return this.nodes.map(node=>node.textContent).join(' ');}
  }
  const storage={
    get length(){return entries.size;},
    key:i=>[...entries.keys()][i],
    getItem:key=>entries.get(key)??null,
    setItem:(key,value)=>entries.set(key,value),
    removeItem:key=>entries.delete(key)
  };
  for(const [name,value] of Object.entries({
    localStorage:storage,Option:class {},document:{createElement:tag=>new Element(tag)}
  })){
    const old=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{configurable:true,value});
    t.after(()=>old?Object.defineProperty(globalThis,name,old):delete globalThis[name]);
  }
  function open(material,ref='test-class',student=1){
    const panel=mountInsight(new Element('host'),{
      materials:withPlan(material),students:[{attempts:[scienceAttempt]}],selected:workingLesson,ref,student
    });
    const select=panel.nodes.find(node=>node.tag==='select');
    const button=text=>panel.nodes.find(node=>node.tag==='button'&&node.textContent===text);
    return {panel,select,button,save(value){select.value=value;select.onchange();button('평가 저장').onclick();}};
  }
  return {open,entries};
}

test('기존 평가를 보존하며 수학 8차시·국어 2차시·기본 5차시를 독립적으로 저장·조회·삭제한다',t=>{
  const {open,entries}=fakeBrowser(t);
  const legacy='choroki-review-v1:test-class:1:5';
  const old=JSON.stringify({title:math.title,evaluation:'다시 살펴보기'});
  entries.set(legacy,old);
  const m=open(math);
  assert.equal(m.select.value,'');
  assert.ok(m.button('AI 활동 추천').disabled);
  assert.match(m.panel.text,/수학 8차시 교사 평가/);
  assert.match(m.panel.text,/이전 기록/);
  m.save('도움받아 설명함');
  const k=open(korean);
  assert.equal(k.select.value,'');
  k.save('스스로 설명함');
  const original=DEFAULT_LESSONS[4];
  assert.equal(open(original).select.value,'');
  open(original).save('새로운 예에 적용함');
  assert.equal(open(original).select.value,'새로운 예에 적용함');
  const revisited=open(math);
  assert.equal(revisited.select.value,'도움받아 설명함');
  assert.match(revisited.panel.text,/2026-12-15 2교시 · 수학 8차시 · 분수의 덧셈/);
  assert.match(revisited.panel.text,/국어 2차시 · 주장과 근거/);
  assert.equal(open({...math,plan:{...math.plan,date:'2026-12-17'}}).select.value,'도움받아 설명함');
  assert.equal(open({...math,plan:{...math.plan,id:'another-plan'}}).select.value,'');
  assert.equal(open(math,'other-class').select.value,'');
  assert.equal(open(math,'test-class',2).select.value,'');
  revisited.button('지우기').onclick();
  assert.equal(open(math).select.value,'');
  assert.equal(open(korean).select.value,'스스로 설명함');
  assert.equal(entries.get(legacy),old);
  const before=entries.size;
  open(math,'demo').save('다시 살펴보기');
  assert.equal(open(korean,'demo').select.value,'');
  assert.equal(open(math,'demo').select.value,'다시 살펴보기');
  assert.equal(entries.size,before);
});
