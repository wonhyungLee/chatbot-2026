import {DEFAULT_LESSONS,quizLessonFor} from './default-lessons.js';
import {lessonDiffers} from './lesson-store.js';
import {exampleReview} from './walkthrough.js';

const text=value=>typeof value==='string'?value:'';
const positive=value=>Number.isInteger(value)&&value>0?value:null;

// A review also contains a quiz. Only the student-facing lesson summary
// belongs in the conversation, never a full review or local teacher draft.
function material(row,source,index){
  return {
    id:row.id,date:text(row.date),subject:text(row.subject),period:positive(row.period),
    sequence:positive(row.sequence),title:text(row.title),
    keySentence:text(row.keySentence)||text(row.goal),
    activity:text(row.activity)||text(row.firstActivity),examples:text(row.examples),
    source,...(source==='unit'?{index}:{})
  };
}

async function fromHistory(review,source,{date,subject,number,earlier,previous,signal}){
  const anchor=earlier&&previous;
  if(anchor&&(!anchor.id||anchor.source!==source))return null;
  // A new subject filter may hide the reference row. Locate it in the
  // unfiltered timeline first, then match only older sessions.
  const filters=anchor&&((date&&anchor.date!==date)||(subject&&anchor.subject!==subject))
    ?{}:{date,subject};
  let offset=0,waiting=Boolean(anchor),skip=earlier&&!anchor;
  const seen=new Set();
  while(true){
    signal?.throwIfAborted();
    const {history,nextOffset}=await review.list(offset,filters);
    signal?.throwIfAborted();
    for(const row of history){
      if(!text(row.id))throw new Error('지난 수업 기록을 확인하지 못했어.');
      // Inserting a new run shifts offsets and can repeat a row across pages.
      if(seen.has(row.id))continue;
      seen.add(row.id);
      if(waiting){
        if(row.id===anchor.id)waiting=false;
        continue;
      }
      if((date&&row.date!==date)||(subject&&row.subject!==subject)||(number&&row.sequence!==number))continue;
      if(skip){skip=false;continue;}
      const detail=await review.read(row.id);
      signal?.throwIfAborted();
      if(detail?.id!==row.id||detail.date!==row.date)throw new Error('지난 수업 기록이 달라졌어.');
      return material(detail,source);
    }
    if(nextOffset==null)return null;
    if(!history.length||!Number.isInteger(nextOffset)||nextOffset<=offset)throw new Error('지난 수업 목록을 더 읽지 못했어.');
    offset=nextOffset;
  }
}

export async function recallSource({intent,review,lessons,today,start=1,previous,now=Date.now(),signal}){
  signal?.throwIfAborted();
  if(!['last','number','earlier'].includes(intent?.kind))return null;
  const number=intent.kind==='number'?positive(intent.number):null;
  if(intent.kind==='number'&&(!number||number>99))return null;
  const earlier=intent.kind==='earlier';
  const subject=text(intent.subject).trim();
  // Yesterday means the previous calendar date in Korea, even on a weekend.
  const date=intent.yesterday?new Date(Number(now)+(9-24)*3600000).toISOString().slice(0,10):'';
  const query={date,subject,number,earlier,previous,signal};
  if(review)return fromHistory(review,'class',query);

  if(!Number.isInteger(today)||!lessons?.[today-1])return null;
  const otherSubject=subject&&subject!==lessons[today-1].subject;
  if(date||otherSubject||(earlier&&previous?.source==='example')){
    if(lessons.length!==DEFAULT_LESSONS.length||
       DEFAULT_LESSONS.some((base,i)=>lessons[i]?.plan||lessonDiffers(base,lessons[i])))return null;
    return fromHistory(exampleReview(now),'example',query);
  }
  // Keep the local source inside the same unit, even if a stale caller
  // supplies a start position preceding a standalone lesson.
  if(earlier&&previous&&previous.source!=='unit')return null;
  const before=earlier?(previous?.index??today-1):today;
  for(let index=today-1;index>=Math.max(1,start);index--){
    if(quizLessonFor(lessons,index+1)===index+1)break;
    const lesson=lessons[index-1];
    if(index>=before||!lesson||(number&&index!==number)||(subject&&lesson.subject!==subject))continue;
    return material({...lesson,id:'unit-'+index,date:'',period:null,sequence:index},'unit',index);
  }
  return null;
}
