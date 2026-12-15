import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recallReply,recallRequest} from './recall.js';
import {classReview} from './walkthrough.js';
import {studentVoice} from './student-voice.js';
import {DEFAULT_LESSONS,quizLessonFor} from './default-lessons.js';

const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
const block=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
function chat({token='',fetch,today=3}={}){
  const bubbles=[],choices=[];
  const ctx={recallRequest,recallReply,studentVoice,classReview,fetch,quizLessonFor,
    lessons:DEFAULT_LESSONS,studentState:{today,last:1},linkedSessionToken:token,linkedSessionInfo:token?{}:null,
    previousExplanation:null,recalledLesson:null,lastTopic:'',reportDemoActivity(){},setMode(){},scrollChatToLatest(){},
    setSuggestions(items){choices.push(items);},addMessage(text,role,props){bubbles.push({text,role,props});}};
  runInNewContext(block('function studentUnit()', 'function localSearch(')+
    block('function normalizePrompt(', 'function resetTopic()')+
    block('function prepareRecall(', 'async function onQuestion(')+
    block('function reviewSuggestion()', 'function suggestionIcon('),ctx);
  const ask=async(text,forced=false)=>{
    const request=ctx.prepareRecall(text,ctx.recalledLesson,forced);
    if(!request)return null;
    ctx.recalledLesson=null;
    ctx.showRecall(await request(new AbortController().signal));
    return bubbles.at(-1).text;
  };
  return {ctx,ask,bubbles,choices};
}

test('지난 시간은 첫 결석 차시가 아닌 직전 차시다. 왜, 활동, 그 전 시간, 오늘 전환을 구분한다',async()=>{
  const {ask,choices,ctx}=chat({today:5});
  assert.match(await ask('지난 수업 시간에 뭐 했어?'),/과학 4차시.*환경 변화와 생물/u);
  assert.match(await ask('그 전 시간은?'),/3차시.*먹이그물/u);
  assert.match(await ask('왜?'),/애벌레도 먹기 때문/u);
  assert.match(await ask('그 전 시간은?'),/2차시.*먹이 관계/u);
  assert.match(await ask('왜?'),/메뚜기가 풀을 먹으니까/u);
  assert.match(await ask('예를 들어 줘'),/풀 → 메뚜기 → 개구리/u);
  assert.match(await ask('더 쉽게 알려 줘'),/누가 먹는지/u);
  assert.match(await ask('그때 활동은?'),/그림 카드/u);
  assert.equal(ctx.previousExplanation.lessons[0],2);
  assert.match(await ask(choices.at(-1)[1].question),/1차시.*생태계의 구성/u);
  assert.match(await ask('좀 더 알려 줘'),/나무, 새, 버섯/u);
  assert.equal(await ask('오늘은 뭐 해?'),null);
  assert.equal(await ask('개구리가 사라지면 어떻게 돼?'),null);
  assert.match(await ask('복습',true),/4차시/u);
});

test('개인 링크의 지난 수업과 후속 질문에서 교시·차시를 구별하고 다른 요청에 교안 내용을 남기지 않는다',async()=>{
  const row={id:'run-01',date:'2026-12-14',period:3,sequence:8,title:'나눗셈과 곱셈',subject:'수학'};
  const calls=[];
  const {ask,ctx,bubbles}=chat({today:1,token:'personal',async fetch(path,options){
    assert.equal(path,'/api/student/review');
    assert.equal(options.cache,'no-store');
    const body=JSON.parse(options.body);calls.push(body);
    return Response.json(body.id?{...row,keySentence:'곱셈으로 확인할 수 있어요.',activity:'바둑돌을 나눠요.',quiz:{answer:1}}:
      {history:[row],nextOffset:null});
  }});
  assert.equal(ctx.reviewSuggestion().intent,'summary');
  assert.match(await ask('지난 수업을 떠올려 줘'),/12월 14일 3교시 수학 8차시 ‘나눗셈과 곱셈’\n곱셈으로 확인할 수 있어\./u);
  assert.match(await ask('그때 활동은?'),/바둑돌을 나눠\./u);
  assert.equal(calls.length,2);
  assert.deepEqual(calls[0],{token:'personal',offset:0,date:'',subject:''});
  assert.deepEqual(calls[1],{token:'personal',id:'run-01'});
  assert.equal(ctx.previousExplanation,null);
  assert.equal(ctx.lastTopic,'');
  assert.doesNotMatch(JSON.stringify(bubbles),/sourceIndex|quiz|personal|run-01/u);
  assert.equal(await ask('퀴즈 내 줘'),null);
});

test('학급에 이력이 없거나 서버 연결 실패 시 오늘 수업 또는 예시 단원으로 답하지 않는다',async()=>{
  const missing=chat({token:'test',fetch:async()=>Response.json({history:[],nextOffset:null})});
  assert.match(await missing.ask('어제 뭐 했어?'),/어제 수업 기록을 찾지 못했어/u);
  assert.match(await missing.ask('지난 수업 시간'),/끝난 수업 기록이 없어/u);
  const offline=chat({token:'test',fetch:async()=>{throw new Error('offline');}});
  assert.match(await offline.ask('지난 시간에 뭐 배웠어?'),/불러오지 못했어/u);
  assert.equal(offline.ctx.previousExplanation,null);
  assert.equal(offline.ctx.recalledLesson,null);
  assert.doesNotMatch(JSON.stringify([offline.bubbles,missing.bubbles]),/개구리|먹이|생태계/u);
});
