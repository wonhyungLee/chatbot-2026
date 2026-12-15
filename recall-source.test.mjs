import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_LESSONS} from './default-lessons.js';
import {recallSource} from './recall-source.js';

const now=Date.parse('2026-12-14T15:05:00Z'); // Tuesday, 00:05 in Korea
const base={intent:{kind:'last'},lessons:DEFAULT_LESSONS,today:3,start:1,review:null,now};
const lookup=options=>recallSource({...base,...options});
const earlier={kind:'earlier'};
function row(id,subject,sequence,date='2026-12-14'){
  return {id,date,subject,sequence,period:2,title:subject+' 수업 '+id};
}
function archive(rows,pageSize=2){
  const calls=[];
  return {
    calls,
    async list(offset,filters){
      calls.push(['list',offset,filters]);
      const {subject,date}=filters;
      const matches=rows.filter(item=>(!date||item.date===date)&&(!subject||item.subject===subject));
      const end=offset+pageSize;
      return {history:matches.slice(offset,end),nextOffset:end<matches.length?end:null};
    },
    async read(id){
      calls.push(['read',id]);
      return {...rows.find(r=>r.id===id),keySentence:'당시의 핵심',activity:'당시의 활동',
        quiz:{question:'비공개',answer:1},plan:{id:'계획'},summary:{count:12},
        students:['학생'],comments:'교사용',token:'링크'};
    }
  };
}

test('개인 링크는 현재 단원에 관계없이 실제로 끝난 최신 수업의 공개 필드만 읽는다',async()=>{
  const review=archive([row('math','수학',8),row('science','과학',2)]);
  const result=await lookup({review,today:1});
  assert.deepEqual(result,{...row('math','수학',8),source:'class',keySentence:'당시의 핵심',
    activity:'당시의 활동',examples:''});
  assert.deepEqual(review.calls,[['list',0,{date:'',subject:''}],['read','math']]);
});

test('날짜는 한국 시간의 어제이고 교과와 차시를 함께 지정하면 다음 쪽도 찾는다',async()=>{
  const review=archive([row('today','수학',8,'2026-12-15'),row('x','과학',8),
    row('newer','수학',10),row('new','수학',9),row('old','수학',8),row('repeat','수학',8)]);
  const intent={kind:'number',yesterday:true,subject:'수학',number:8};
  assert.equal((await lookup({review,intent})).id,'old');
  const filters={date:'2026-12-14',subject:'수학'};
  assert.deepEqual(review.calls,[['list',0,filters],['list',2,filters],['read','old']]);
});

test('이전 기록의 ID를 기준으로 새 수업과 중복 차시를 건너뛰고 그 전 수업을 찾는다',async()=>{
  const rows=[row('b','수학',8),row('a','수학',8),row('old','과학',2)];
  const review=archive(rows,1);
  const previous=await lookup({review});
  rows.unshift(row('c','과학',3));
  const older=await lookup({review,previous,intent:earlier});
  assert.equal(older.id,'a');
  const science=await lookup({review,previous,intent:{...earlier,subject:'과학'}});
  assert.equal(science.id,'old');
  assert.equal(await lookup({review,previous:science,intent:earlier}),null);
  assert.equal(await lookup({review,previous:{...previous,id:'gone'},intent:earlier}),null);
  assert.equal((await lookup({review,intent:earlier})).id,'b');
});

test('기록이 추가되어 페이지 경계에서 직전 ID가 반복되어도 같은 수업을 다시 주지 않는다',async()=>{
  const rows=[row('b','과학',3),row('a','과학',2)];
  const review=archive(rows,1);
  const previous=await lookup({review});
  const list=review.list;
  review.list=async(offset,filters)=>{
    if(offset===1)rows.unshift(row('c','과학',4));
    return list(offset,filters);
  };
  assert.equal((await lookup({review,previous,intent:earlier})).id,'a');
});

test('개인 링크의 빈 목록·오류·다른 수업 응답을 예시 교안으로 대체하지 않는다',async()=>{
  assert.equal(await lookup({review:archive([])}),null);
  assert.equal(await lookup({review:archive([]),intent:{kind:'last',subject:'수학'}}),null);
  const review=archive([row('a','과학',2)]);
  review.read=async()=>row('b','과학',2);
  await assert.rejects(lookup({review}),/달라졌어/);
  review.read=async()=>{throw new Error('조회 실패');};
  await assert.rejects(lookup({review}),/조회 실패/);
  review.list=async()=>{throw new Error('연결 실패');};
  await assert.rejects(lookup({review}),/연결 실패/);
});

test('학생이나 수업이 바뀌면 취소된 목록과 상세 응답을 무시한다',async()=>{
  for(const step of ['before','list','read']){
    const controller=new AbortController();
    const review=archive([row('a','과학',2)]);
    if(step==='before')controller.abort();
    else{
      const original=review[step];
      review[step]=async(...args)=>{const item=await original(...args);controller.abort();return item;};
    }
    await assert.rejects(lookup({review,signal:controller.signal}),{name:'AbortError'});
    assert.equal(review.calls.length,['before','list','read'].indexOf(step));
  }
});

test('일반 수업은 같은 단원에서만 3차시 → 2차시 → 1차시 순으로 거슬러 간다',async()=>{
  const previous=await lookup();
  const second=DEFAULT_LESSONS[1];
  assert.deepEqual(previous,{id:'unit-2',date:'',subject:'과학',period:null,sequence:2,
    title:second.title,keySentence:second.keySentence,activity:second.activity,
    examples:second.examples,source:'unit',index:2});
  const first=await lookup({intent:earlier,previous});
  assert.equal(first.index,1);
  assert.equal(await lookup({intent:earlier,previous:first}),null);
  assert.equal(await lookup({intent:earlier,previous,start:2}),null);
  assert.equal(await lookup({today:1}),null);
  assert.equal((await lookup({intent:{kind:'number',number:1}})).index,1);
  assert.equal(await lookup({intent:{kind:'number',number:3}}),null);
  assert.equal(await lookup({intent:{kind:'number',number:4}}),null);
});

test('독립 수업과 편집한 교안에는 예시 학급 기록이 섞이지 않는다',async()=>{
  const lessons=structuredClone(DEFAULT_LESSONS);
  lessons[2].title='새 제목';
  assert.equal(await lookup({lessons,intent:{kind:'last',subject:'수학'}}),null);
  assert.equal(await lookup({lessons,intent:{kind:'last',yesterday:true}}),null);
  lessons[2].standalone=true;
  assert.equal(await lookup({lessons}),null);
  assert.equal(await lookup({lessons,today:4}),null);
  assert.equal((await lookup({lessons,today:5})).index,4);
});

test('기본 과학 체험에서만 날짜나 다른 교과를 요청하면 해당 예시임을 표시한다',async()=>{
  const math=await lookup({intent:{kind:'last',subject:'수학'}});
  assert.equal(math.source,'example');
  assert.equal(math.sequence,4);
  assert.equal(math.title,'같은 수를 여러 번 더하기');
  assert.equal((await lookup({intent:earlier,previous:math})).subject,'국어');
  assert.equal(await lookup({intent:{kind:'number',subject:'수학',number:3}}),null);
  assert.equal(await lookup({intent:{kind:'last',subject:'사회'}}),null);
  const intent={kind:'last',yesterday:true};
  const science=await lookup({intent});
  assert.equal(science.source,'example');
  assert.equal(science.date,'2026-12-14');
  assert.equal(science.sequence,2);
  assert.equal(await lookup({intent,now:Date.parse('2026-12-14T14:55:00Z')}),null);
});
