import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LESSONS, quizLessonFor } from './default-lessons.js';
import { blankLesson, prepareMaterial, lessonDiffers, makeSnapshot, sourceSubject } from './lesson-store.js';

test('기존 수학 초안에 남아 있는 기본 과학 제목과 활동만 정리하고 교사 작성 내용과 저장 원본은 보존한다',()=>{
  const keySentence='직사각형의 넓이는 가로와 세로의 길이를 곱해 구해요.';
  const legacy={...DEFAULT_LESSONS[2],keySentence,draftSources:[keySentence],goal:'넓이 구하기',firstActivity:'책상의 길이를 재요.'};
  delete legacy.subject;
  const fixed=prepareMaterial(legacy,2);
  assert.equal(fixed.title,'직사각형의 넓이');
  assert.equal(fixed.subject,'수학');
  assert.equal(fixed.examples,'');
  assert.equal(fixed.activity,'');
  assert.equal(fixed.curriculum,'');
  assert.equal(fixed.firstActivity,legacy.firstActivity);
  assert.equal(fixed.goal,legacy.goal);
  assert.equal(legacy.title,DEFAULT_LESSONS[2].title);
  assert.equal(prepareMaterial({...legacy,title:'내 책상의 넓이'},2).title,'내 책상의 넓이');
  assert.equal(sourceSubject('과목: 영어\n수학 기호의 영어 표현'),'영어');
});

test('같은 시각에 여러 수업을 저장하고 차시를 덮어써도 원래 교안과 퀴즈는 그대로 남는다',()=>{
  const now=Date.now();
  const copy=structuredClone(DEFAULT_LESSONS[2]);
  const first=makeSnapshot('saved',copy,3,now);
  copy.title='다른 제목';copy.assessment.options[0]='다른 보기';
  const second=makeSnapshot('saved',copy,3,now);
  assert.notEqual(first.id,second.id);
  assert.notEqual(first.title,second.title);
  assert.equal(first.material.assessment.options[0],DEFAULT_LESSONS[2].assessment.options[0]);
  assert.equal(lessonDiffers(first.material,copy),true);
  assert.equal(lessonDiffers(first.material,{...first.material,index:3,standalone:false,studentLanguage:''}),false);
  assert.throws(()=>makeSnapshot('class',copy,3));
});

test('새 교안과 기록에서 불러오는 수업은 기본 5차시 어디에 놓아도 독립적으로 복습한다',()=>{
  for(let n=1;n<=5;n++){
    const lessons=structuredClone(DEFAULT_LESSONS);
    assert.equal(quizLessonFor(lessons,n),Math.max(1,n-1));
    lessons[n-1]=blankLesson('수학');
    assert.doesNotMatch(JSON.stringify(lessons[n-1]),/먹이|생물|과학/);
    assert.equal(quizLessonFor(lessons,n),n);
    if(n<5)assert.equal(quizLessonFor(lessons,n+1),n+1);
  }
});
