import test from 'node:test';
import assert from 'node:assert/strict';
import { localSuggestions } from './plan-suggestions.js';
import { preparePlans } from './plan-rules.js';

const date='2026-12-14';
const day={mode:'day',date,period:1,subject:'수학',sequence:1,count:3,topic:''};
const one={...day,mode:'one',count:1,topic:'분수의 덧셈'};
const existing=(sequence,period,subject='수학')=>({
  id:'stored-lesson-'+String(sequence).padStart(8,'0'),revision:2,
  date:period?date:'',period,subject,sequence,title:subject+' 복습'
});

test('교시가 적힌 시간표는 실제 교과와 주제를 따르고 이미 있는 교시는 건너뛴다',()=>{
  const plans=[existing(5,null,'국어'),existing(7,2),existing(9,null,'과학')];
  const topic='1교시 국어 글의 요지\n2교시 수학 분수의 나눗셈\n3교시 과학 전기 회로';
  const result=localSuggestions({...day,count:1,topic},{plans});
  assert.equal(result.mode,'local');
  assert.deepEqual(result.plans.map(p=>[p.date,p.period,p.subject,p.sequence]),
    [[date,1,'국어',6],[date,3,'과학',10]]);
  assert.match(result.plans[0].title,/요지/);
  assert.match(result.plans[1].title,/전기\s*회로/);
  assert.doesNotMatch(JSON.stringify(result.plans),/분수의 나눗셈/);
  const saved=preparePlans(plans,result.plans);
  assert.throws(()=>localSuggestions({...day,topic},{plans:[...plans,...saved]}),{status:409});
});

test('하루 계획은 시작 교시부터 비어 있는 시간만 채우고 다른 날짜를 건드리지 않는다',()=>{
  const plans=[existing(4,3),{...existing(5,4),date:'2026-12-15'}];
  const {plans:rows}=localSuggestions({...day,period:2},{plans});
  assert.deepEqual(rows.map(p=>p.period),[2,4,5]);
  assert.ok(rows.every(p=>p.date===date));
  assert.doesNotThrow(()=>preparePlans(plans,rows));
});

test('교과 연속 수업은 날짜 없이 빈 차시를 찾아 순서대로 배치한다',()=>{
  const plans=[existing(6,1),existing(8,null),existing(7,2,'국어')];
  const topic='분수의 뜻\n분수의 크기 비교\n분모가 같은 분수의 덧셈';
  const {plans:rows}=localSuggestions({...day,mode:'subject',date:'',period:null,sequence:5,topic},{plans});
  assert.deepEqual(rows.map(p=>p.sequence),[5,7,9]);
  assert.ok(rows.every(p=>p.date===''&&p.period===null&&p.subject==='수학'));
  for(const [i,word] of ['뜻','비교','덧셈'].entries())assert.ok(rows[i].title.includes(word));
  assert.doesNotThrow(()=>preparePlans(plans,rows));
});

test('제목만 주어도 시작 가능한 초안을 만들고 수정 시 원본·학생 정보는 복사하지 않는다',()=>{
  const old={...existing(1,1),students:[{name:'복사금지',score:78}],managementKey:'비밀키'};
  const history=[{subject:'수학',title:'자연수',startedAt:Date.now(),studentToken:'개인링크'}];
  const before=structuredClone(old);
  const {plans}=localSuggestions({...one,id:old.id,revision:old.revision},{plans:[old],history});
  assert.equal(plans.length,1);
  const [row]=plans;
  assert.equal(row.id,old.id);
  assert.equal(row.revision,old.revision);
  assert.deepEqual([row.date,row.period,row.subject,row.sequence],[date,1,'수학',1]);
  assert.ok(row.goal&&row.keySentence&&row.firstActivity&&row.activity&&row.assessment?.question);
  assert.match(row.title,/분수/);
  assert.doesNotMatch(JSON.stringify(row),/복사금지|비밀키|개인링크|먹이사슬/);
  assert.deepEqual(old,before);
  assert.equal(preparePlans([old],plans)[0].revision,old.revision+1);
});

test('수학 교사가 제시한 계산식을 그대로 사용하여 정답 보기를 만든다',()=>{
  const topic='제목: 분모가 같은 분수의 덧셈\n분모가 같은 분수는 분자끼리 더해요.\n1/5 + 2/5 = 3/5';
  const [row]=localSuggestions({...one,topic}).plans;
  const quiz=row.assessment;
  assert.match(quiz.question,/1\/5\s*\+\s*2\/5/);
  assert.equal(quiz.options[quiz.answer],'3/5');
  assert.match(quiz.explanation,/3\/5/);
});

test('잘못된 날짜·범위와 이미 찬 단일 교시는 자동 이동하거나 덮어쓰지 않는다',()=>{
  for(const invalid of [{date:'2026-02-29'},{period:13},{count:9},{topic:'가'.repeat(2401)}])
    assert.throws(()=>localSuggestions({...day,...invalid}),{status:400});
  assert.throws(()=>localSuggestions(one,{plans:[existing(3,1,'국어')]}),{status:409});
});

test('입력 없는 시간표는 직전 같은 요일의 교과와 이전 차시를 참고하며 기존 기록은 건드리지 않는다',()=>{
  const older={...existing(3,2,'과학'),date:'2026-11-30'};
  const previous={...existing(8,2,'영어'),date:'2026-12-07',title:'길 묻기'};
  const future={...existing(9,2,'수학'),date:'2026-12-21'};
  const [row]=localSuggestions({...day,period:2,count:1},{plans:[older,future,previous]}).plans;
  assert.equal(row.subject,'영어');
  assert.equal(row.sequence,9);
  assert.match(row.title,/길 묻기/);
  assert.equal(row.assessment.options[row.assessment.answer],row.firstActivity);
  assert.equal(previous.date,'2026-12-07');
});

test('분수의 나눗셈은 띠 그림과 등식을 함께 제시하고 원문 계산이 틀리면 진행하지 않는다',()=>{
  const [row]=localSuggestions({...one,topic:'제목: 분수의 나눗셈'}).plans;
  assert.equal(row.title,'분수의 나눗셈');
  assert.match(row.firstActivity,/띠/);
  assert.equal(row.keySentence,'3/4 ÷ 1/4 = 3');
  assert.equal(row.assessment.options[row.assessment.answer],'3');
  assert.throws(()=>localSuggestions({...one,topic:'3/4 ÷ 1/4 = 2'}),{status:400});
});
