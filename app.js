import { makeNotebook } from './notebook.js';
import {recallRequest,recallReply} from './recall.js';
import {studentVoice} from './student-voice.js';
import { openCatchup, closeCatchup } from './catchup.js';
import { startWordHunt } from './word-hunt.js';
import { classReview, exampleReview, stepFor, showStep } from './walkthrough.js';
import {studentChat,setChatMode,chatOverview,setChatSharing,clearChat,addChatTurn} from './chat-policy.js';
import {openChatMonitor} from './chat-monitor.js';
import {renderPlanner} from './lesson-planner.js';
import {demoPlanner,classPlanner} from './planner-data.js';
import {workingLesson,planMaterial,sequenceLabel} from './plan-material.js';
import { lessonMysteries, readGuess, questionDrafts, teachPrompt, hasFoodWeb } from './mystery.js';
import { mountInsight } from './insights.js';
import { mysteryArt, clueTrail } from './mystery-art.js';
import { renderCanopy } from './canopy.js';
import { makeGarden } from './garden.js';
import { matchesQuiz, searchStudent, sortStudents, reviewRows, quizChoices, filterBar, materialStatus } from './classroom.js';
import { sourceDraft, lessonSource } from './lesson-draft.js';
import { subjects, sourceSubject, blankLesson, prepareMaterial, lessonDiffers, recordLocal, localList, localRead, quizSummary, saveDemoSummary } from './lesson-store.js';
import { renderJournal } from './lesson-journal.js';
import { coachingSignal, coachingPlan, withoutSelfLabel, supportSignal, supportMessage } from './coaching.js';

import { DEFAULT_LESSONS, quizLessonFor, isCustomLesson } from './default-lessons.js';

const STORAGE_KEY = 'choroki-teacher-materials-v1';
const FEEDBACK_KEY = 'choroki-colleague-feedback-v1';
const CLASS_LINKS_KEY = 'choroki-local-class-links-v1';
const CLASS_ACTIVE_KEY = 'choroki-active-class-ref-v1';
const LEGACY_MATERIAL_TEXT = [
  {},
  {
    keySentence: ['먹이 사슬의 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.', '먹이 사슬은 생물의 먹고 먹히는 관계를 한 줄로 연결한 것이고, 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.'],
    examples: ['풀 → 메뚜기 → 개구리 → 뱀처럼 화살표는 먹히는 쪽에서 먹는 쪽으로만 그려요.', '먹이 사슬은 먹고 먹히는 관계를 한 줄로 연결해요. 풀 → 메뚜기 → 개구리 → 뱀처럼 화살표는 먹히는 쪽에서 먹는 쪽으로만 그려요.']
  },
  {
    keySentence: ['여러 먹이 사슬을 연결하면 먹이그물이 되고, 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.', '먹이사슬은 한 줄로 이어지지만, 먹이그물은 여러 먹이사슬이 서로 얽혀 있어요. 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.']
  }
];
const SPROUT_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M31 50V31" stroke="#527c42" stroke-width="5" stroke-linecap="round"/><path d="M31 34C15 34 10 24 12 11c13 0 20 7 19 23Z" fill="#8dbb5d" stroke="#527c42" stroke-width="3" stroke-linejoin="round"/><path d="M32 28C32 13 41 6 55 7c0 14-8 22-23 21Z" fill="#b9d96f" stroke="#527c42" stroke-width="3" stroke-linejoin="round"/><circle cx="28" cy="45" r="17" fill="#e8f1c7" stroke="#527c42" stroke-width="3"/><circle cx="22" cy="44" r="2" fill="#36563b"/><circle cx="34" cy="44" r="2" fill="#36563b"/><path d="M24 50q4 4 8 0" fill="none" stroke="#36563b" stroke-width="2" stroke-linecap="round"/></svg>';
const safeParse = (value, fallback) => { try { return JSON.parse(value) ?? fallback; } catch { return fallback; } };
// Keep old bookmarks usable. A personal student link always wins over a demo URL.
const entryHash = new URLSearchParams(window.location.hash.slice(1));
const entryURL = new URL(window.location.href);
if (!entryHash.get('token') && entryURL.searchParams.get('demo')==='stage') {
  entryURL.searchParams.set('demo','split');
  history.replaceState(history.state,'',entryURL.href);
}
const isolatedDemo = !entryHash.get('token') && entryURL.searchParams.get('demo')==='split';
let lessons = safeParse(localStorage.getItem(STORAGE_KEY), null);
const guidedVisit=isolatedDemo && entryURL.searchParams.get('guide')==='1';
if(guidedVisit)document.body.classList.add('guided-visit');
if (!Array.isArray(lessons) || lessons.length !== 5) lessons = structuredClone(DEFAULT_LESSONS);
lessons = lessons.map(prepareMaterial);
lessons=lessons.map(lesson=>({...lesson,studentLanguage:lesson.studentLanguage||'',misconceptions:lesson.misconceptions||'',supplementProblem:lesson.supplementProblem||'',nextPrompt:lesson.nextPrompt||''}));
let migratedDefaults = false;
lessons.forEach((lesson, index) => {
  for (const [field, [oldText, newText]] of Object.entries(LEGACY_MATERIAL_TEXT[index] || {})) {
    if (lesson[field] === oldText) { lesson[field] = newText; migratedDefaults = true; }
  }
});
if (migratedDefaults) localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons));
let currentTeacherLesson = 2;
let currentTeacherPanel = 'materials';
let pendingLessonImport = null;
let pendingAiLessonDraft = null;
let aiDraftRequestController=null;
let aiDraftRequestGeneration=0;
let aiDraftRequestSnapshot=null;
let teacherDrafts = null;
const editedTitles=new WeakSet(), editedSubjects=new WeakSet();
let teacherPreviewLast = 1;
let teacherEditTab = 'core';
let teacherPreviewQuizMode = 'review';
let classEntries = [];
let activeClassRef = 'demo';
let classroomLessonFilter = 2;
let classroomStatusFilter = 'all';
let classroomLiveFilter = 'all';
let classroomSearchText = '';
let classroomRoster = null;
let selectedClassStudent = null;
let classPollTimer = null;
let classDialogMode = 'create';
let linkedSessionToken = null;
// A review belongs to this tab and pupil. Keep it out of marks and chat storage.
const reviewProgress = new Map();
let linkedSessionInfo = null;
let linkedAnswerInFlight = false;
let linkedAttemptId = null;
let currentLinkedLiveId = null;
let livePollTimer = null;
let liveJoined = false;
let liveShareStatus = false;
let lastStudentNudgeId = null;
let notificationOptIn = false;
let demoLiveActive = false;
let demoLiveStudents = {};
let demoPresentationSessionId = null;
let demoPresentationChannel = null;
let demoPresentationSelectedStudent = 1;
let demoPresentationConnected = {};
let demoPresentationRestored = false;
let demoPresentationHeartbeat = null;
let splitFrameNavigationId = 0;
let isDemoStudentWindow = false;
let demoStudentSessionId = null;
let demoStudentNumber = null;
let demoStudentChannel = null;
let demoStudentActive = false;
let demoStudentClientId = null;
let demoStudentReceivedNudges = new Set();
let demoStudentCloseHandler = null;
const demoWindowFragment = entryHash;
const demoWindowRequestedSession = demoWindowFragment.get('demo-session');
const demoWindowRequestedStudent = Number(demoWindowFragment.get('student'));
const isDemoStudentEmbedded=demoWindowFragment.get('demo-view')==='embedded';
if(!entryHash.get('token')&&/^[a-z0-9-]{12,80}$/i.test(demoWindowRequestedSession||'')&&Number.isInteger(demoWindowRequestedStudent)&&demoWindowRequestedStudent>=1&&demoWindowRequestedStudent<=6){isDemoStudentWindow=true;demoStudentSessionId=demoWindowRequestedSession;demoStudentNumber=demoWindowRequestedStudent;}
let serviceWorkerRegistration = null;
let lastNotificationSession = null;
let pushState = 'idle';
let localPushSubscriptionExists = false;
let linkedContextPersisted = false;
const linkedContextChannel=!isolatedDemo && 'BroadcastChannel'in window?new BroadcastChannel('choroki-linked-context'):null;
let sourceDialog = document.querySelector('#sourceDialog');
let quizLessonIndex = null;
let quizWaitingRetry = false;
let adaptivePractice = null;
let diagnosticFlow = null;
let linkedHelpState = null;
let helpChoicesExpanded = false;
let questionInFlight = false;
let questionController = null;
let lastTopic = '';
let previousExplanation=null;
let recalledLesson=null;
let previousFree='';
let chatState={mode:'open',sharing:false,epoch:0,startedAt:null,joined:false};
let livePollVersion=0;
let previousCoaching = false;
const studentState = { today: 3, last: 1, quizPassed: false, joined: false, reflection: '', helpNote: '' };
teacherDrafts = lessons.map(lesson => structuredClone(lesson));
classEntries = guidedVisit?[]:safeParse(localStorage.getItem(CLASS_LINKS_KEY), []);
if(!Array.isArray(classEntries))classEntries=[];
classEntries=classEntries.filter(item=>item&&typeof item.id==='string'&&typeof item.managementKey==='string'&&Array.isArray(item.students));
if(!isolatedDemo && classEntries.length){activeClassRef=localStorage.getItem(CLASS_ACTIVE_KEY)||classEntries.at(-1).id||'demo';if(activeClassRef!=='demo'&&!classEntries.some(item=>item.id===activeClassRef))activeClassRef=classEntries.at(-1).id||'demo';}
let chatOpen = false;
let teacherReturnToChat = false;
let summaryCursor = null;

function escapeHTML(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char])); }
function statusFor(attempts) {
  if (!attempts.length) return 'not-attempted';
  if (!attempts.at(-1).correct) return 'supplement';
  return attempts[0].correct ? 'first-correct' : 'hint-success';
}
function mainQuizHistory(items) {
  return items.filter(a => a && !a.practice && !a.diagnostic && typeof a.correct === 'boolean')
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || 0);
}
let journalSource = '';
let pendingArchive = Promise.resolve();
let demoRun=null;
function archiveOnDevice(scope,material,number,run=null){
  journalSource=scope;
  const result=run?quizSummary(demoMaterials(),[],run):null;
  pendingArchive=recordLocal(scope,material,number,run,result).catch(()=>{
    showToast('이 기기의 수업 기록을 저장하지 못했어요. 브라우저 저장 공간을 확인하세요.');
  });
}
function archiveDemoAnswers(run){
  // Freeze the totals before the next answer or another demo changes the roster.
  const students=Object.values(DEMO_ATTEMPTS).map(attempts=>({attempts}));
  const result=quizSummary(demoMaterials(),students,run);
  pendingArchive=pendingArchive.then(()=>saveDemoSummary(run,result))
    .catch(()=>showToast('이 기기에 시연 결과를 저장하지 못했어요.'));
}
let demoLayer=null;
function demoMaterials(){
  if(!demoLayer)return lessons;
  const materials=lessons.slice();
  materials[workingLesson-1]=demoLayer.material;
  return materials;
}
const plannerView={mode:'day',date:'',ref:'',subject:''};
let plannerSeed=null;
function openPlanner(panel){
  const sources=[{id:'demo',label:'시연 · 이 기기'},...classEntries.map(({id,label})=>({id,label:label||'내 학급'}))];
  const entryFor=ref=>classEntries.find(item=>item.id===ref);
  const seed=plannerSeed;plannerSeed=null;
  if(!plannerView.ref)plannerView.ref=activeClassEntry()?.id||'demo';
  renderPlanner(panel,{sources,view:plannerView,seed,toast:showToast,
    currentMaterials:()=>lessons,
    dataFor(ref){
      if(ref==='demo')return demoPlanner(()=>demoLiveActive);
      const entry=entryFor(ref);
      return classPlanner((path,options)=>classRequest(entry,path,options));
    },
    onRestore(ref,result){
      const entry=entryFor(ref);entry.today=result.today;saveClassEntries();
      if(ref===activeClassRef){
        classroomRoster=null;
        studentState.today=result.today;currentTeacherLesson=result.today-1;
        classroomLessonFilter=quizLessonFor(lessons,result.today);
      }
      showToast('이전 교안으로 돌아왔어요.');
    },
    launch(ref,row,result){
      const demo=ref==='demo';
      if(!demo&&demoLiveActive)endDemoPresentation();
      activeClassRef=ref;
      if(demo){
        ensureDemoPresentation();
        demoLayer={material:planMaterial(row),previous:studentState.today};
      }else{
        entryFor(ref).today=result.lesson;
        journalSource=ref;saveClassEntries();
      }
      studentState.today=workingLesson;
      currentTeacherLesson=workingLesson-1;classroomLessonFilter=workingLesson;
      classroomStatusFilter='all';classroomLiveFilter='all';classroomSearchText='';
      currentTeacherPanel='classroom';
      renderTeacherPanel();
      if(demo){startDemoPresentation();setSplitDemoMode(true);}
      window.scrollTo({top:0,behavior:'instant'});
    }
  });
}

function openJournal(panel){
  const groups=classEntries.map(item=>({id:item.id,label:item.label||'내 학급',kind:'class'}));
  const sources=[...groups,{id:'saved',label:'저장한 교안 · 이 기기',kind:'saved'},{id:'demo',label:'시연 · 이 기기',kind:'demo'}];
  const initial=activeClassEntry()?.id || journalSource || (isolatedDemo?'demo':'saved');
  const entryFor=ref=>classEntries.find(item=>item.id===ref);
  renderJournal(panel,{
    sources,initial,
    async list(ref){
      if(ref==='saved'||ref==='demo'){await pendingArchive;return localList(ref);}
      return (await classRequest(entryFor(ref),'/history')).history;
    },
    async read(ref,id){
      if(ref==='saved'||ref==='demo')return localRead(ref,id);
      return classRequest(entryFor(ref),'/history/'+encodeURIComponent(id));
    },
    followUp(ref,material){
      if(ref!=='demo'&&!entryFor(ref))return;
      plannerSeed=structuredClone(material);
      Object.assign(plannerView,{id:null,ref,subject:material.subject,mode:'day',date:''});
      panel.querySelector('dialog[open]')?.close();
      currentTeacherPanel='planner';
      renderTeacherPanel();
    },
    reuse(material,slot){
      if(!Number.isInteger(slot)||!lessons[slot]||!material?.assessment)return;
      const copy=structuredClone(material);
      delete copy.index;delete copy.plan;
      editCopy({...blankLesson(),...copy,standalone:true},slot);
    }
  });
}
function editCopy(material,slot){
  if(draftIsDirty(slot)&&!window.confirm(`${slot+1}차시의 미저장 초안을 교체할까요?`))return;
  discardAiDraftOnLessonSwitch();
  currentTeacherLesson=slot;
  teacherDrafts[slot]=material;
  currentTeacherPanel='materials';teacherEditTab='core';
  teacherPreviewLast=slot;teacherPreviewQuizMode='today';
  renderTeacherPanel();
  document.querySelector(material.title?'#edTitle':'#edSubject').focus();
}
function saveLessons() { localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons)); }
function currentGaps() {
  return lessonGaps(studentState.today,studentState.last);
}
function lessonGaps(today,last) {
  const gaps=[];
  for(let n=today;n>last+1;n--){
    if(quizLessonFor(lessons,n)===n)break;
    gaps.unshift({...lessons[n-2],index:n-1});
  }
  return gaps;
}
function chooseQuizLesson() { return (linkedSessionInfo?.quizLesson || quizLessonFor(lessons,studentState.today))-1; }
function studentQuizLabel(index) {
  return sequenceLabel(lessons[index],index)+(index+1===studentState.today?' 퀴즈':' 복습 퀴즈');
}
function persistSession() { if(isDemoStudentWindow)return; sessionStorage.setItem('choroki-anonymous-progress-v1', JSON.stringify({ today: studentState.today, last: studentState.last, quizPassed: studentState.quizPassed, joined: studentState.joined, reflection: studentState.reflection, helpNote: studentState.helpNote })); }
function restoreSession() { const saved = safeParse(sessionStorage.getItem('choroki-anonymous-progress-v1'), null); if (saved) Object.assign(studentState, saved); if (studentState.last >= studentState.today) studentState.last = Math.max(0, studentState.today - 1); }
function showToast(message) { const prior = document.querySelector('.toast'); prior?.remove(); const toast = document.createElement('div'); toast.className = 'toast'; toast.textContent = message; document.body.append(toast); setTimeout(() => toast.remove(), 2500); }
function setMode(mode) { const badge = document.querySelector('#answerMode'); badge.className = 'mode-badge chat-mode'; if (!mode||mode==='이어서'||mode==='표현 도움') badge.classList.add('solar'); else if (mode==='수업 자료'||mode==='지난 수업'||mode.includes('검색')) badge.classList.add('search'); else badge.classList.add('offline'); badge.textContent = mode; }

function sourceHtml(index, label = '수업 자료 보기') { return `<button type="button" class="source-link" data-open-source="${index}">${escapeHTML(label)}</button>`; }
const SOURCE_FIELD_LABELS = { goal: '배움 목표', keySentence: '핵심 문장', examples: '예시와 설명', activity: '수업 활동', assessment: '퀴즈', curriculum: '교육과정 안내' };
function openSource(index, excerpt = '', lesson = lessons[index]) {
  if (!lesson) return;
  document.querySelector('#sourceEyebrow').textContent = `${sequenceLabel(lesson,index)} · 수업 자료`;
  document.querySelector('#sourceTitle').textContent = lesson.title;
  const fields = [['배움 목표', lesson.goal], ['핵심 문장', lesson.keySentence], ['예시와 설명', lesson.examples], ['수업 활동', lesson.activity], ['첫 활동', lesson.firstActivity], ['퀴즈', `${lesson.assessment.question}\n${lesson.assessment.options.map((option, i) => `${i + 1}. ${option}`).join('\n')}\n해설: ${lesson.assessment.explanation}`]];
  const body = document.querySelector('#sourceBody'); body.replaceChildren(); let highlighted = null;
  fields.forEach(([title, text]) => {
    const heading = document.createElement('h3'); heading.textContent = title; body.append(heading);
    const paragraph = document.createElement('p'); paragraph.textContent = text || '아직 입력된 내용이 없어요.'; body.append(paragraph);
    if (excerpt && text && text.includes(excerpt)) highlighted = paragraph;
  });
  sourceDialog.showModal();
  if (highlighted) { highlighted.classList.add('source-highlight'); requestAnimationFrame(() => highlighted.scrollIntoView({ behavior: 'smooth', block: 'center' })); }
}

function renderSelects() {
  const today = document.querySelector('#todayLesson');
  today.innerHTML = lessons.map((lesson, index) => `<option value="${index + 1}">${sequenceLabel(lesson,index)} · ${escapeHTML(lesson.title)}</option>`).join('');
  today.value = String(studentState.today);
  renderLastSelect();
}
function renderLastSelect(today=studentState.today,previous=studentState.last) {
  const last = document.querySelector('#lastLesson');
  const choices = ['<option value="0">처음이에요</option>'];
  for (let i = 1; i < today; i++) choices.push(`<option value="${i}">${i}차시까지 들었어요</option>`);
  last.innerHTML = choices.join('');
  last.value = String(Math.max(0,Math.min(previous,today-1)));
}

function foodDiagram() {
  const arrow = (x1,x2) => `<path d="M${x1} 42H${x2-11}" fill="none" stroke="#66834f" stroke-width="3" stroke-linecap="round"/><polygon points="${x2},42 ${x2-11},36 ${x2-11},48" fill="#66834f"/>`;
  const node = (cx,label,color) => `<g><rect x="${cx-54}" y="12" width="108" height="60" rx="15" fill="${color}" stroke="#dce3d5"/><text x="${cx}" y="49" text-anchor="middle" fill="#354939" font-size="27" font-family="sans-serif">${label}</text></g>`;
  return `<div class="chat-image"><svg viewBox="0 0 700 103" role="img" aria-label="풀에서 메뚜기, 개구리, 뱀 순서로 먹히는 쪽에서 먹는 쪽으로 이어지는 먹이 사슬">${arrow(120,180)}${arrow(295,355)}${arrow(470,530)}${node(65,'풀','#eff3df')}${node(240,'메뚜기','#f4efd9')}${node(415,'개구리','#e7f0e4')}${node(590,'뱀','#f0eadc')}</svg></div>`;
}

function renderWebActivity() {
  const host = document.querySelector('#webActivity');
  if (!webActivityAvailable()) { host.replaceChildren(); return; }
  const web = studentState.webAnswer || '';
  host.innerHTML = `<div class="web-activity-heading"><h3>애벌레에서 누구에게 화살표를 이을까?</h3></div><div class="web-drawing" aria-label="먹이그물 연결 활동 그림">${interactiveFoodWeb(web)}</div><div class="web-choices" role="group" aria-label="애벌레 다음 화살표를 연결할 생물"><button type="button" data-web-answer="frog" class="web-choice ${web==='frog'?'selected':''}" ${web==='frog'?'disabled':''}>개구리</button><button type="button" data-web-answer="snake" class="web-choice ${web==='snake'?'selected wrong-choice':''}" ${web==='frog'?'disabled':''}>뱀</button></div><p class="web-feedback ${web==='frog'?'success':''}" aria-live="polite">${web==='frog'?'맞아! 개구리는 메뚜기와 애벌레를 모두 먹어.':web==='snake'?'애벌레를 먹는 생물을 다시 골라 봐.':''}</p>${web==='frog'?'<button type="button" class="web-retry" id="retryWeb">다시 하기</button>':''}<button type="button" class="activity-return" data-close-dialog>대화로</button>`;
  host.querySelectorAll('[data-web-answer]').forEach(button=>button.addEventListener('click',()=>{
    const pick=button.dataset.webAnswer;
    if(pick==='frog'){studentState.webAnswer='frog';renderWebActivity();garden.earn('explore');}
    else{studentState.webAnswer='snake';renderWebActivity();}
  }));
  host.querySelector('#retryWeb')?.addEventListener('click',()=>{studentState.webAnswer='';renderWebActivity();});
}

function interactiveFoodWeb(answer) {
  const node = (x,y,label,kind) => `<g transform="translate(${x} ${y})"><rect x="-49" y="-22" width="98" height="44" rx="12" fill="${kind==='plant'?'#eff3df':kind==='bug'?'#f4efd9':kind==='frog'?'#e7f0e4':'#f0eadc'}" stroke="#dce3d5"/><text text-anchor="middle" y="7" fill="#354939" font-size="19" font-family="sans-serif">${label}</text></g>`;
  const arrow = (x1,y1,x2,y2,color='#66834f',dash='') => {
    const dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy),ux=dx/length,uy=dy/length;
    const sx=x1,sy=y1,tx=x2-ux*10,ty=y2-uy*10,baseX=x2-ux*11,baseY=y2-uy*11,px=-uy*5,py=ux*5;
    return `<path d="M${sx} ${sy} L${tx} ${ty}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" ${dash?`stroke-dasharray="${dash}"`:''}/><polygon points="${x2},${y2} ${baseX+px},${baseY+py} ${baseX-px},${baseY-py}" fill="${color}"/>`;
  };
  const answerEdge = answer==='frog' ? arrow(284,113,351,70) : answer==='snake' ? arrow(284,129,486,64,'#b45b4e','7 5') : '';
  return `<svg viewBox="0 0 660 210" role="img" aria-label="${answer==='frog'?'풀에서 메뚜기와 애벌레, 개구리, 뱀으로 이어진 먹이그물':answer==='snake'?'애벌레에서 뱀으로 선을 이은 선택, 방향 힌트를 확인해요':'풀에서 메뚜기와 애벌레로 이어지고 애벌레의 다음 화살표를 고르는 그림'}">${arrow(134,48,180,48)}${arrow(284,48,330,48)}${arrow(434,48,480,48)}${arrow(119,70,186,113)}${answerEdge}${node(85,48,'풀','plant')}${node(235,48,'메뚜기','bug')}${node(385,48,'개구리','frog')}${node(535,48,'뱀','snake')}${node(235,145,'애벌레','bug')}<text x="330" y="198" text-anchor="middle" fill="#455b43" font-size="17" font-family="sans-serif">화살표는 먹히는 쪽에서 먹는 쪽으로</text></svg>`;
}

function addMessage(text, role = 'bot', options = {}) {
  recalledLesson=null;
  const row = document.createElement('div'); row.className = `message-row ${role}`;
  if (role === 'bot') {
    const avatar = document.createElement('button'); avatar.className = options.sproutMood?`nudge-reaction-character sprout-mood-avatar mood-${options.sproutMood}`:'mini-sprout'; avatar.type = 'button'; avatar.setAttribute('aria-label', options.sproutMood==='thinking'?'초록이가 생각하고 있어요':options.sproutMood==='happy'?'초록이가 기뻐해요':options.sproutMood==='comfort'?'초록이가 응원해요':'초록이와 대화하기'); avatar.dataset.bud=options.sproutMood||'idle';avatar.innerHTML=garden.face(avatar.dataset.bud);
    avatar.tabIndex=-1;avatar.title='초록이 꾸미기';avatar.setAttribute('aria-label',avatar.getAttribute('aria-label')+' · 초록이 꾸미기');avatar.addEventListener('click',garden.open); row.append(avatar);
  }
  const bubble = document.createElement('div'); bubble.className = 'message-bubble';
  const body = document.createElement('div'); body.className = 'message-text';
  const detailText = options.details?.text || (typeof options.longText === 'string' ? options.longText : options.longText === true && text.length > 125 ? text : '');
  if (role === 'bot' && detailText && detailText !== text) {
    const preview = document.createElement('span'); preview.className = 'message-preview'; preview.textContent = text;
    const details = document.createElement('details'); details.className = 'message-more';
    const summary = document.createElement('summary'); summary.textContent = options.details?.label || '자세히 보기';
    const full = document.createElement('div'); full.className = 'message-detail-text'; full.textContent = detailText;
    details.append(summary, full); body.append(preview, details);
  } else body.textContent = text;
  bubble.append(body);
  if (options.diagram) bubble.insertAdjacentHTML('beforeend', foodDiagram());
  if (options.sources?.length) {
    const sources = document.createElement('div'); sources.className = 'citation-list';
    const uniqueSources = [...new Map(options.sources.map(source => [source.lessonIndex, source])).values()].slice(0, 2);
    uniqueSources.forEach(source => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = `${sequenceLabel(lessons[source.lessonIndex-1],source.lessonIndex-1)} 자료`; button.addEventListener('click', () => openSource(source.lessonIndex - 1, source.sentence)); sources.append(button);
    }); bubble.append(sources);
  }
  if (options.sourceIndex !== undefined) {
    const sources = document.createElement('div'); sources.className = 'citation-list';
    const button = document.createElement('button'); button.type = 'button'; button.textContent = `${sequenceLabel(lessons[options.sourceIndex],options.sourceIndex)} 자료`; button.addEventListener('click', () => openSource(options.sourceIndex)); sources.append(button); bubble.append(sources);
  }
  if (options.mode) { const meta = document.createElement('small'); meta.className = 'message-meta'; meta.textContent = options.mode; bubble.append(meta); }
  if(role==='bot'&&options.sproutMood)row.classList.add('sprout-mood-row',`sprout-mood-${options.sproutMood}`);
  row.append(bubble); const messages = document.querySelector('#chatMessages'); messages.append(row); scrollChatToLatest();
  return bubble;
}
const SPROUT_REACTION_SVG=()=>garden.face('comfort');
function finishNudgeReaction(row,nudgeId,suggestions,wasHidden){
  row.classList.remove('is-arriving');row.classList.add('is-acknowledged');row.querySelector('.nudge-reaction-character').innerHTML=garden.face('shy');
  const button=row.querySelector('.nudge-ack-button');button?.classList.add('hidden');
  const thanks=row.querySelector('.nudge-thanks');if(thanks){thanks.textContent='다시 같이 해 보자!';thanks.classList.remove('hidden');}
  setTimeout(()=>{row.remove();if(suggestions&&!wasHidden)suggestions.classList.remove('hidden','nudge-temporarily-hidden');},2_400);
}
function showNudgeInChat(message,{demo=false,nudgeId=''}={}){
  document.querySelector('#gardenDialog')?.close?.();
  const row=document.createElement('article');row.className='message-row bot nudge-reaction-row is-arriving';row.dataset.nudgeId=nudgeId;
  const character=document.createElement('div');character.className='nudge-reaction-character';character.innerHTML=SPROUT_REACTION_SVG();
  const bubble=document.createElement('div');bubble.className='message-bubble nudge-reaction-bubble';
  const caption=document.createElement('span');caption.className='nudge-reaction-caption';caption.textContent='함께 보자';
  const sender=document.createElement('strong');sender.className='nudge-reaction-sender';sender.textContent='선생님 메시지';
  const text=document.createElement('p');text.className='nudge-reaction-text';text.textContent=message;
  const button=document.createElement('button');button.className='nudge-ack-button';button.type='button';button.textContent='확인했어요';
  const thanks=document.createElement('p');thanks.className='nudge-thanks hidden';
  bubble.append(caption,sender,text,button,thanks);row.append(character,bubble);const suggestions=document.querySelector('#suggestedQuestions');const suggestionsWereHidden=suggestions?.classList.contains('hidden')||false;if(suggestions)suggestions.classList.add('hidden','nudge-temporarily-hidden');document.querySelector('#chatMessages').append(row);scrollChatToLatest();
  button.addEventListener('click',async()=>{
    button.disabled=true;
    if(demo){
      if(!demoStudentChannel || !demoStudentClientId){button.disabled=false;return;}
      demoStudentChannel.postMessage({
        type:'student-ack',sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,
        clientId:demoStudentClientId,nudgeId
      });
      finishNudgeReaction(row,nudgeId,suggestions,suggestionsWereHidden);
      return;
    }
    const acknowledged=await acknowledgeTeacherNudge();if(acknowledged)finishNudgeReaction(row,nudgeId,suggestions,suggestionsWereHidden);else button.disabled=false;
  });
  return row;
}
function setQuizSproutReaction(bubble,mood){const row=bubble.closest('.message-row');if(!row)return;row.classList.remove('sprout-response-happy','sprout-response-comfort');row.classList.add(mood==='happy'?'sprout-response-happy':'sprout-response-comfort');const avatar=row.querySelector('button[data-bud]');if(avatar){avatar.className='nudge-reaction-character sprout-mood-avatar';avatar.dataset.bud=mood;avatar.setAttribute('aria-label',mood==='happy'?'초록이가 기뻐해요 · 초록이 꾸미기':'초록이가 응원해요 · 초록이 꾸미기');avatar.innerHTML=garden.face(mood);}}
function scrollChatToLatest() {
  const messages = document.querySelector('#chatMessages');
  const previousBehavior = messages.style.scrollBehavior;
  messages.style.scrollBehavior = 'auto';
  messages.scrollTop = messages.scrollHeight;
  requestAnimationFrame(() => {
    messages.scrollTop = messages.scrollHeight;
    messages.style.scrollBehavior = previousBehavior;
  });
}
function focusChat() { if (!chatOpen) enterChat(); }
function updateLessonLabels() {
  const lesson=lessons[studentState.today-1];
  const label=[lesson.subject,sequenceLabel(lesson,studentState.today-1)].filter(Boolean).join(' ');
  document.querySelector('#startScreen .start-speech').textContent='오늘 수업 · '+label;
  document.querySelector('#startLessonLabel').textContent=lesson.title;
  document.querySelector('#chatLessonNumber').textContent=label;
  document.querySelector('#chatLessonTitle').textContent=lesson.title;
}
const garden=makeGarden(action=>{
  if(isDemoStudentWindow&&!demoStudentActive)return;
  if(!chatOpen)enterChat();
  if(questionInFlight||linkedAnswerInFlight){showToast('잠깐만, 먼저 답을 확인해 보자.');return;}
  if(action==='ask'){if(mystery){leaveMystery();setSuggestions(initialSuggestions());}document.querySelector('#studentQuestion').focus();return;}
  leaveMystery();
  if(action==='quiz'){
    const pending=document.querySelector('.quiz-options .quiz-option:not(:disabled)');
    if(pending){pending.focus();return;}
    handleIntent('quiz','퀴즈 내 줘');return;
  }
  if(action==='explore')startClueHunt();
});
// Keep this exercise separate from shared chat, even if the class is sharing.
const notebook=makeNotebook({
  face:mood=>garden.face(mood),
  check(text){
    const signal=supportSignal(text);
    if(signal)return signal;
    const coaching=coachingSignal(text);
    if(coaching?.kind==='hurt')return 'safety';
    if(hasPersonalInfo(text))return 'private';
    return coaching||containsUnsafeLessonInstruction(text)?'blocked':null;
  },
  recall:prepareRecall,
  canUseAI:()=>chatState.mode!=='pause',
  async ask({text,previous,notes,revising},signal){
    const task={task:'notebook',lesson:studentState.today,previous,notes,revising};
    return askMaterial(text,'',signal,null,task,{...chatState,sharing:false});
  },
  onSupport:showStudentSupport,
  onWrite(){garden.earn('explain');}
});
function openNotebook(){
  if(document.getElementById('openNotebook').hidden||(isDemoStudentWindow&&!demoStudentActive))return;
  const index=studentState.today-1, lesson=lessons[index];
  if(!lesson)return;
  notebook.open(lesson,sequenceLabel(lesson,index));
}
document.querySelector('#startNotebook').addEventListener('click',openNotebook);
document.querySelector('#openNotebook').addEventListener('click',openNotebook);

function startClueHunt(){
  reportDemoActivity('word');
  markChatInteracted();
  const today=studentState.today,lesson=lessons[today-1];
  const session=linkedSessionInfo;
  const round=document.querySelectorAll('.clue-hunt').length;
  const bubble=addMessage('빈칸에 어떤 말이 어울릴까?', 'bot',{sproutMood:'wave'});
  bubble.classList.add('clue-hunt');
  const turn={lesson:today};
  const shown=startWordHunt({
    lesson,round,host:bubble,
    valid:()=>today===studentState.today&&lessons[today-1]===lesson&&session===linkedSessionInfo
      &&(!isDemoStudentWindow||demoStudentActive),
    react:mood=>setQuizSproutReaction(bubble,mood),
    earn:task=>garden.earn(task),
    remember(word,line,first,last){
      Object.assign(turn,{card:{clue:word},first,last});
      keepThinking(turn,line,false);
    }
  });
  if(!shown)bubble.querySelector('.message-text').textContent='수업 자료에서 중요한 낱말 하나를 찾아볼까?';
  setSuggestions([{label:'수업 자료 보기',intent:'review-lesson',lesson:today},{label:'퀴즈 내 줘',intent:'quiz'}]);
  scrollChatToLatest();
}
// A new lesson can reuse the exact same slot. Invalidate the old conversation,
// including its pending response and quiz buttons, even if the number is unchanged.
let visibleLessonContent='';
function renderStudent() {
  const today=studentState.today;
  const content=JSON.stringify([today,lessons[today-1],lessons[quizLessonFor(lessons,today)-1]]);
  if(visibleLessonContent && visibleLessonContent!==content){
    clearThinking();resetTopic();
    diagnosticFlow=null;summaryCursor=null;
    Object.assign(studentState,{quizPassed:false,joined:false,reflection:'',helpNote:''});
    document.querySelector('#chatMessages').replaceChildren();
    document.querySelector('#suggestedQuestions').replaceChildren();
    document.querySelector('#activityDialog')?.close();
    document.querySelector('#sourceDialog')?.close();
    document.querySelector('#chatScreen').classList.remove('has-interacted','is-first-turn');
  }
  visibleLessonContent=content;
  const example=document.querySelector('#askSolarExample');
  if(example)example.title=demoExampleQuestion();
  renderSelects();updateLessonLabels();
  const scope=isDemoStudentWindow?'demo-'+demoStudentNumber:linkedSessionToken?'linked':'guest';
  garden.select(scope,today,lessons[today-1],linkedSessionToken,linkedSessionInfo);
}
function reportDemoActivity(step) {
  if(!isDemoStudentEmbedded || !isDemoStudentWindow || !demoStudentActive)return;
  demoStudentChannel?.postMessage({type:'demo-progress',step,sessionId:demoStudentSessionId,
    studentNumber:demoStudentNumber,clientId:demoStudentClientId});
}
function enterChat(event) {
  if(isDemoStudentWindow&&!demoStudentActive){setDemoStudentStage('수업이 곧 시작돼요.',false);return;}
  chatOpen = true;
  reportDemoActivity('chat');
  document.querySelector('#startScreen').classList.add('hidden');
  document.querySelector('#chatScreen').classList.remove('hidden');
  document.querySelector('.app-shell').classList.add('chat-active');
  if(isDemoStudentWindow){document.querySelector('#liveInviteBanner').classList.add('hidden');document.querySelector('#demoStudentStage').classList.add('hidden');}
  if (!document.querySelector('#chatMessages').children.length) {
    document.querySelector('#chatScreen').classList.remove('has-interacted');
    document.querySelector('#chatScreen').classList.add('is-first-turn');
    setSuggestions(initialSuggestions());
  }
  updateStudentHelpPanel();
  updateLessonLabels();
  const input=document.querySelector('#studentQuestion');
  if(event?.detail===0){
    const first=document.querySelector('#chatScreen.is-first-turn #suggestedQuestions button');
    (first||input).focus();
  }else input.blur();
}
function exitChat(event) {
  if(questionInFlight){resetTopic();setSuggestions(initialSuggestions());}
  reportDemoActivity('start');
  chatOpen = false;
  document.querySelector('#chatScreen').classList.add('hidden');
  document.querySelector('#startScreen').classList.remove('hidden');
  document.querySelector('.app-shell').classList.remove('chat-active');
  if(event?.detail===0)document.querySelector('#startChatButton').focus();
}
function markChatInteracted() {
  const screen = document.querySelector('#chatScreen');
  screen.classList.remove('is-first-turn');
  screen.classList.add('has-interacted');
}
function studentMysteries(){
  const today=studentState.today;
  return isCustomLesson(lessons[today-1],today)?[]:lessonMysteries(lessons[today-1]);
}
function demoExampleQuestion(){
  const solarExample='개구리가 메뚜기와 애벌레를 둘 다 먹으면 왜 먹이사슬 한 줄로는 부족해? 화살표로 보여 줘.';
  return webActivityAvailable()?solarExample:'오늘 수업에서 어떤 단서를 먼저 살펴볼까?';
}
function webActivityAvailable(){
  return studentState.today===3 && !isCustomLesson(lessons[2],3) && hasFoodWeb(lessons[2]);
}
function reviewSuggestion(){
  return !linkedSessionInfo&&quizLessonFor(lessons,studentState.today)===studentState.today
    ? {label:'핵심 정리',intent:'concept'}
    : {label:'지난 시간에 뭐 배웠어?',intent:'summary'};
}
function initialSuggestions() {
  const review=reviewSuggestion();
  return [
    ...(studentMysteries().length?[{label:'숲속 수수께끼',intent:'mystery',initial:true}]:[]),
    {...review,icon:'book',initial:true},
    {label:'오늘은 뭐 해?',intent:'goal',icon:'sun',initial:true},
    {label:'퀴즈 내 줘',intent:'quiz',icon:'check',initial:true},
    quizLessonFor(lessons,studentState.today)!==studentState.today
      ? {label:'지난 수업을 얼마나 기억하는지 확인해 볼래',intent:'diagnostic',icon:'compass',initial:true}
      : {label:'첫 활동 보기',intent:'activity-preview',icon:'compass',initial:true}
  ];
}
function suggestionIcon(name) {
  if (name === 'compass') return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M16 7l-2 7-7 3 3-7Z"/></svg>';
  if (name === 'book') return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5c2.7-.9 5.4-.4 8 1.2v13c-2.6-1.6-5.3-2.1-8-1.2v-13Zm16 0c-2.7-.9-5.4-.4-8 1.2v13c2.6-1.6 5.3-2.1 8-1.2v-13Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 9h2m-2 3h2m6-3h2m-2 3h2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  if (name === 'sun') return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 19 6v5.2c0 4.4-2.8 7.5-7 9.3-4.2-1.8-7-4.9-7-9.3V6l7-2.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m8.5 12 2.2 2.2 4.8-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
// Keep complete prompts for the conversation while showing short action names.
const actionLabels = {
  summary:'복습', goal:'오늘 수업', quiz:'퀴즈', diagnostic:'복습 점검',
  mystery:'수수께끼', hint:'힌트', 'leave-mystery':'다른 질문',
  concept:'핵심 정리', 'activity-preview':'첫 활동', activity:'수업 활동', join:'오늘 할 일', teach:'설명하기', revise:'고쳐 쓰기',
  'reason-clue':'단서', 'resume-practice':'연습 문제'
};
function actionLabel(item){
  if(item.intent==='activity'&&webActivityAvailable())return '먹이그물 잇기';
  if(item.intent==='mystery'&&!item.initial)return '한 번 더';
  return actionLabels[item.intent];
}
function setSuggestions(items) {
  if(chatState.mode==='pause'&&items.length){
    items=[{label:'퀴즈',intent:'quiz'},{label:'수업 활동',intent:'activity'}];
  }
  const nav = document.querySelector('#suggestedQuestions'); nav.replaceChildren();
  nav.scrollLeft=0;nav.scrollTop=0;
  if(items.some(item=>item.initial) && !items.some(item=>item.intent==='mystery') &&
      document.querySelector('#chatScreen').classList.contains('is-first-turn')){
    const lesson=lessons[studentState.today-1];
    const panel=document.createElement('section');
    panel.className='field-card';
    panel.innerHTML='<h2></h2><div class="field-buttons"><button type="button" class="take-turn" data-intent="clue-hunt">낱말 찾기</button></div>';
    panel.querySelector('h2').textContent=shortText(lesson.goal||lesson.title,70);
    nav.append(panel);
  }
  for (const item of items) {
    const button = document.createElement('button'); button.type = 'button'; button.className = `suggestion-chip${item.initial ? ' suggestion-card' : ''}`;
    if(item.intent==='mystery'&&item.initial&&document.querySelector('#chatScreen').classList.contains('is-first-turn')){
      const card=studentMysteries()[0];
      const panel=document.createElement('section');
      panel.className='field-card';
      panel.setAttribute('aria-label','숲속 수수께끼');
      panel.innerHTML='<h2></h2>'+clueTrail(card)+'<div class="field-buttons"></div>';
      panel.querySelector('h2').textContent=card.clue.replace('둘 다','둘\u00a0다');
      button.className='take-turn';button.dataset.intent='mystery';button.textContent='맞혀 볼래';
      const hint=document.createElement('button');
      hint.type='button';hint.dataset.intent='first-hint';hint.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9ZM10 21h4"/></svg>힌트';
      panel.lastElementChild.append(button,hint);
      nav.append(panel);continue;
    }
    if (item.icon) { const icon = document.createElement('span'); icon.className = 'suggestion-icon'; icon.innerHTML = suggestionIcon(item.icon); button.append(icon); }
    const label = document.createElement('span'); label.className = 'suggestion-label';
    const short=actionLabel(item);
    label.textContent=short||item.label;
    if(short&&short!==item.label){
      button.dataset.prompt=item.label;
      button.setAttribute('aria-label',short+' · '+item.label);
      button.title=item.label;
    }
    button.append(label);
    if (item.intent) button.dataset.intent = item.intent;
    if (item.lesson) button.dataset.lesson = String(item.lesson);
    if (item.question) button.dataset.question = item.question;
    nav.append(button);
  }
  nav.classList.toggle('hidden', items.length === 0);
}
function nextSuggestions(intent) {
  if (intent === 'quiz') return [{ label: '퀴즈 내 줘', intent: 'quiz' }, { label: '오늘은 뭐 해?', intent: 'goal' }];
  if (intent === 'activity') return [{ label: '다시 해 보기', intent: 'activity' }, { label: '퀴즈 내 줘', intent: 'quiz' }, { label: '오늘 목표 다시 보기', intent: 'goal' }];
  return initialSuggestions();
}

function shortText(text, max = 88) {
  const firstSentence = String(text || '').split(/(?<=[.!?。！？])\s+/u)[0].trim();
  if (firstSentence.length <= max) return firstSentence;
  return `${firstSentence.slice(0, max - 1).trimEnd()}…`;
}
function removePositivePrefix(text) { return String(text || '').replace(/^(?:(?:맞아요|맞아|정답이에요|정답입니다|맞습니다)[.!。]?\s*)+/u, '').trim(); }
// Buttons and typed questions share a single dialogue route. Only the task and
// the relevant lesson number are sent, never an attendance log or quiz result.
function conversationTask(intent,question){
  const today=studentState.today;
  if(intent==='summary'||intent==='next-summary'){
    if(quizLessonFor(lessons,today)===today)return {lesson:today,task:'first'};
    const gaps=currentGaps();
    summaryCursor=intent==='next-summary'?Math.min((summaryCursor??0)+1,Math.max(0,gaps.length-1)):0;
    return {lesson:isDemoStudentWindow?today-1:(gaps[summaryCursor]?.index||today-1),task:'summary'};
  }
  if(intent==='goal'||intent==='activity-preview')return {lesson:today,task:intent};
  if(quizLessonIndex!==null && !previousExplanation && /힌트|이\s*문제|내\s*답|왜\s*틀|어떻게\s*풀|정답|모르겠|어려워/u.test(question)){
    return {lesson:quizLessonIndex+1,task:'quiz-help'};
  }
  return {lesson:today,task:'ask',...(previousExplanation?{previous:previousExplanation}:{})};
}
function conversationSuggestions(dialogue,data,related,followUp){
  const items=[];
  const next=data.nextQuestion;
  if(next)items.push({label:next,question:next});
  else if(data.sources?.length){
    const prompt=followUp==='simplify'?'예를 들어 줘':'더 쉽게 알려 줘';
    items.push({label:prompt,question:prompt});
  }else items.push(reviewSuggestion());
  if(dialogue.task==='summary' && !isDemoStudentWindow && (summaryCursor??0)+1<currentGaps().length){
    items.push({label:'다음 복습',intent:'next-summary'});
  }else if(dialogue.task==='summary'){
    items.push({label:'오늘은 뭐 해?',intent:'goal'});
  }else if(webActivityAvailable() && (related||dialogue.task==='goal')){
    items.push({label:'먹이그물 이어 보기',intent:'activity'});
  }else if(dialogue.task==='goal'){
    items.push({label:'첫 활동 보기',intent:'activity-preview'});
  }else if(items[0].question && items[0].question!=='더 쉽게 알려 줘'){
    items.push({label:'더 쉽게 알려 줘',question:'더 쉽게 알려 줘'});
  }else items.push({label:'오늘은 뭐 해?',intent:'goal'});
  items.push({label:'퀴즈 내 줘',intent:'quiz'});
  setSuggestions(items);
}

function startQuiz(prompt = '') {
  previousFree='';
  if(linkedAnswerInFlight)return;
  retireQuiz();
  previousExplanation=null;
  quizLessonIndex = chooseQuizLesson(); quizWaitingRetry = false;
  lastTopic=lessons[quizLessonIndex].assessment.question;
  if(prompt)addMessage(prompt, 'user');
  renderQuizQuestion(); setSuggestions([]);
}
function retireQuiz(){
  for(const b of document.querySelectorAll('#chatMessages :is(.live-quiz,.adaptive-practice-card) :is(.quiz-option,.quiz-retry)'))b.disabled=true;
  quizLessonIndex=null;quizWaitingRetry=false;
}
// A retry replaces this question only. Keep other turns and the attempt history.
function retryQuiz(bubble,button){
  if(!bubble.isConnected||quizLessonIndex===null||linkedAnswerInFlight||button.disabled)return;
  button.remove();
  bubble.closest('.message-row')?.remove();
  quizWaitingRetry=false;
  renderQuizQuestion();
}
function renderQuizQuestion() {
  reportDemoActivity('quiz');
  const lesson = lessons[quizLessonIndex]; const q = lesson.assessment;
  linkedAttemptId=linkedSessionToken?(globalThis.crypto?.randomUUID?.()||`${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`):null;
  const bubble = addMessage('', 'bot');
  bubble.replaceChildren();bubble.classList.add('live-quiz');
  const title = document.createElement('strong');
  title.textContent = `${studentQuizLabel(quizLessonIndex)} · ${lesson.title}`;
  bubble.append(title);
  const prompt = document.createElement('p'); prompt.textContent = studentVoice(q.question); prompt.style.margin = '7px 0'; bubble.append(prompt);
  const choices = document.createElement('div'); choices.className = 'quiz-options';
  q.options.forEach((option, index) => {
    const button = document.createElement('button'); button.className = 'quiz-option'; button.type = 'button'; button.textContent = `${index + 1}. ${option}`; button.addEventListener('click', () => gradeQuiz(index, bubble)); choices.append(button);
  }); bubble.append(choices);
  const reference=document.createElement('div');
  reference.className='quiz-reference';
  if(lesson.studentLanguage){
    const note=document.createElement('details'),label=document.createElement('summary');
    label.textContent='개념 보기';
    note.append(label,document.createTextNode(lesson.studentLanguage));
    reference.append(note);
  }
  reference.insertAdjacentHTML('beforeend',sourceHtml(quizLessonIndex,'수업 자료 보기'));
  bubble.append(reference);
  choices.firstElementChild?.focus({preventScroll:true});scrollChatToLatest();
}
async function gradeQuiz(selected, bubble) {
  if(linkedAnswerInFlight)return;
  if(quizLessonIndex===null||!bubble.isConnected)return;
  linkedAnswerInFlight=true;
  const lesson = lessons[quizLessonIndex]; const q = lesson.assessment;
  const choices = [...bubble.querySelectorAll('.quiz-option')];
  choices.forEach(button=>button.disabled=true);
  let correct=selected===q.answer;let explanation=q.explanation;let hint=q.hint;let recorded=false;
  if(linkedSessionToken){
    const statusNode=document.querySelector('#privateLinkStatus');statusNode?.classList.remove('hidden','is-failed');if(statusNode)statusNode.textContent='답을 보내고 있어요…';
    const attemptId=linkedAttemptId||globalThis.crypto?.randomUUID?.()||`${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
    const submittedLesson=quizLessonIndex+1;
    try{
      const response=await fetch('/api/student/answer',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,lesson:submittedLesson,quizVersion:linkedSessionInfo.quizVersion,choiceIndex:selected,attemptId})});
      const result=await response.json();
      if(!bubble.isConnected){linkedAnswerInFlight=false;return;}
      if(response.status===409){
        linkedAnswerInFlight=false;
        const note=document.createElement('p');note.className='quiz-hint';note.textContent=result.error;
        const reopen=document.createElement('button');reopen.className='quiz-retry';reopen.type='button';reopen.textContent='지금 수업 열기';
        reopen.addEventListener('click',async()=>{reopen.disabled=true;await loadLinkedStudent(linkedSessionToken);reopen.disabled=false;});
        bubble.append(note,reopen);scrollChatToLatest();
        return;
      }
      if(!response.ok)throw new Error(result.error||'응답을 저장하지 못했어요.');
      correct=Boolean(result.correct);explanation=result.explanation||explanation;hint=result.hint||hint;recorded=Boolean(result.recorded);setLinkedStatus('선생님께 퀴즈 결과를 보냈어요.');
    }
    catch{setLinkedStatus('답을 보내지 못했어요. 다시 고르거나 선생님께 알려 주세요.',true);choices.forEach(button=>button.disabled=false);linkedAnswerInFlight=false;return;}
  }else if(isDemoStudentWindow){
    demoStudentChannel?.postMessage({type:'demo-quiz-answer',sessionId:demoStudentSessionId,startedAt:demoStudentPolicy?.startedAt,studentNumber:demoStudentNumber,clientId:demoStudentClientId,lesson:quizLessonIndex+1,choiceIndex:selected});
  }
  garden.earn('quiz');
  if (correct) {
    quizWaitingRetry=false;
    choices.forEach((button,index)=>{if(index===selected)button.classList.add('correct');});
    const cleanExplanation = studentVoice(removePositivePrefix(explanation));
    bubble.querySelectorAll('.quiz-hint,.quiz-retry').forEach(node => node.remove());
     setQuizSproutReaction(bubble,'happy');
    const feedback = document.createElement('p'); feedback.className = 'quiz-hint'; feedback.textContent = `${lesson.studentLanguage?'좋아!':'맞아!'} ${shortText(cleanExplanation, 88)}`; bubble.append(feedback);
    studentState.quizPassed = true; if(!linkedSessionToken)persistSession();
    setSuggestions([{ label: '오늘 할 일 적기', intent: 'join' }, ...nextSuggestions('quiz').slice(0, 2)]);
    scrollChatToLatest();
  } else {
    choices.forEach((button, index) => { if (index === selected) button.classList.add('incorrect'); });
     setQuizSproutReaction(bubble,'comfort');
    const hintNode = document.createElement('div'); hintNode.className = 'quiz-hint'; hintNode.textContent = `힌트 · ${studentVoice(hint)}`; bubble.append(hintNode);
    const retry = document.createElement('button'); retry.type = 'button'; retry.className = 'quiz-retry'; retry.textContent = '퀴즈 다시 풀기'; retry.addEventListener('click',()=>retryQuiz(bubble,retry)); bubble.append(retry);
    const adapt=document.createElement('button');adapt.type='button';adapt.className='quiz-retry adaptive-review-button';adapt.textContent='연습 문제';adapt.addEventListener('click',()=>startAdaptivePractice(selected,bubble));bubble.append(adapt);
    quizWaitingRetry = true;retry.focus({preventScroll:true});
    scrollChatToLatest();
  }
  linkedAnswerInFlight=false;
}
const LOCAL_PRACTICE_EXAMPLES=[
  ['우리 반을 작은 동네로 보면 물과 흙은 살아 있는 친구가 지내도록 돕는 환경이에요.','화분 주변에서 생물이 아닌 환경 요소는 무엇일까요?',['흙','달팽이','풀'],0],
  ['화살표는 먹이가 출발해 그것을 먹는 생물에 도착하는 길이라고 생각해요.','나뭇잎을 애벌레가 먹고, 새가 애벌레를 먹어요. 화살표는 어디를 향할까요?',['나뭇잎 → 애벌레 → 새','새 → 애벌레 → 나뭇잎','나뭇잎 → 흙'],0],
  ['여러 골목이 한 장소에 이어지는 지도처럼, 여러 먹이 사슬은 먹이그물에서 만날 수 있어요.','개구리가 메뚜기와 애벌레를 모두 먹으면 어떤 관계일까요?',['두 먹이 사슬이 개구리로 이어진 먹이그물','서로 관계없는 생물','개구리에서 먹이 쪽으로만 향하는 화살표'],0],
  ['생물의 집 주변을 살피듯, 환경 변화와 생물에게 미칠 수 있는 영향을 함께 살펴봐요.','숲의 나무가 줄어들 때 먼저 살펴볼 것은 무엇일까요?',['숲 환경과 그곳 생물에게 미칠 수 있는 영향','나무 이름의 글자 수','화살표의 색'],0],
  ['우리 반 약속처럼, 까닭을 함께 살펴본 뒤 실천할 일을 정해요.','생태계를 지킬 행동을 정하기 전에 무엇을 할까요?',['자료의 근거를 살펴보고 함께 토의하기','이유 없이 하나만 고르기','서식지를 살펴보지 않기'],0]
];
function localPracticeFor(lesson,number){
  const supplementProblem=lesson.supplementProblem||'';
  if(isDemoStudentWindow && !isCustomLesson(lesson,number)){
    const [analogy,question,options,answer]=LOCAL_PRACTICE_EXAMPLES[number-1];
    return {analogy,question,options,answer,source:lesson.keySentence,supplementProblem};
  }
  // Prefer a different teacher-supplied example, with its own grounded cloze.
  const source=lesson.examples||lesson.keySentence;
  try{
    const draft=sourceDraft([source,lesson.keySentence].join('\n'),number,null,{allowSingle:true});
    if(draft.assessment.question!==lesson.assessment.question){
      return {...draft.assessment,analogy:'빈칸 앞뒤를 살펴봐.',source:draft.keySentence,supplementProblem};
    }
  }catch{ /* A short formula may have too few distinct words to make a quiz. */ }
  const options=['자료를 읽기 전에 추측해요.','다른 주제로 바꿔요.'];
  const answer=source.length%3;
  options.splice(answer,0,source);
  return {analogy:'수업 내용을 떠올려 봐.',question:'자료에 나온 문장은 무엇일까요?',options,answer,source,supplementProblem};
}
async function startAdaptivePractice(wrongChoice,bubble){
  if(bubble.dataset.adaptiveStarted)return;bubble.dataset.adaptiveStarted='yes';bubble.querySelectorAll('.adaptive-review-button,.quiz-retry').forEach(button=>button.disabled=true);
  const answerBubble=addMessage('', 'bot', { sproutMood: 'thinking' });const answerBody=answerBubble.querySelector('.message-text');answerBody.textContent='연습 문제를 준비하고 있어…';
  let practice;
  try{
    if(linkedSessionToken){const response=await fetch('/api/student/practice',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,quizVersion:linkedSessionInfo.quizVersion,action:'create',lesson:quizLessonIndex+1,choiceIndex:wrongChoice})});const data=await response.json();if(!response.ok)throw new Error(data.error||'연습 문제를 준비하지 못했어요.');practice=data;}
    else practice=localPracticeFor(lessons[quizLessonIndex],quizLessonIndex+1);
  }catch(error){if(!bubble.isConnected)return;answerBubble.closest('.message-row')?.remove();bubble.dataset.adaptiveStarted='';bubble.querySelectorAll('.adaptive-review-button,.quiz-retry').forEach(button=>button.disabled=false);addMessage(studentVoice(error.message),'bot',{sproutMood:'comfort'});return;}
  if(!bubble.isConnected || !answerBubble.isConnected)return;
  answerBody.textContent='';
  reportDemoActivity('practice');
  const card=document.createElement('section');card.className='adaptive-practice-card';const analogy=document.createElement('p');analogy.className='adaptive-analogy';analogy.textContent=studentVoice(practice.analogy);
  const question=document.createElement('p');question.className='adaptive-question';question.textContent=studentVoice(practice.question);const extra=practice.supplementProblem?document.createElement('p'):null;if(extra){extra.className='adaptive-supplement-prompt';extra.textContent=`더 해 볼 문제 · ${studentVoice(practice.supplementProblem)}`;}const options=document.createElement('div');options.className='quiz-options adaptive-options';
  practice.options.forEach((label,index)=>{const button=document.createElement('button');button.type='button';button.className='quiz-option';button.textContent=`${index+1}. ${label}`;button.addEventListener('click',async()=>{if(card.dataset.checking)return;card.dataset.checking='yes';options.querySelectorAll('button').forEach(item=>item.disabled=true);let result={correct:index===practice.answer,explanation:practice.explanation||practice.source,source:practice.source};if(linkedSessionToken){try{const response=await fetch('/api/student/practice',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,quizVersion:linkedSessionInfo.quizVersion,action:'check',lesson:quizLessonIndex+1,practiceId:practice.practiceId,choiceIndex:index})});const data=await response.json();if(!response.ok)throw new Error(data.error||'연습 문제의 답을 확인하지 못했어요.');result=data;}catch(error){card.dataset.checking='';options.querySelectorAll('button').forEach(item=>item.disabled=false);addMessage(studentVoice(error.message),'bot');return;}}if(!card.isConnected)return;garden.earn('review');reportDemoActivity(result.correct?'practiced':'review');button.classList.add(result.correct?'correct':'incorrect');const feedback=document.createElement('p');feedback.className='adaptive-feedback';feedback.textContent=`${result.correct?'맞아!':'함께 살펴보자.'} ${shortText(studentVoice(result.explanation||practice.source),180)}`;card.append(feedback);const cite=document.createElement('button');cite.type='button';cite.className='source-link';cite.textContent=`${sequenceLabel(lessons[quizLessonIndex],quizLessonIndex)} 자료`;cite.addEventListener('click',()=>openSource(quizLessonIndex,practice.source));card.append(cite);const retry=document.createElement('button');retry.type='button';retry.className='quiz-retry';retry.textContent='퀴즈 다시 풀기';retry.addEventListener('click',()=>retryQuiz(bubble,retry));card.append(retry);scrollChatToLatest();});options.append(button);});
  const heading=document.createElement('strong');
  heading.textContent='연습 문제 · 퀴즈 점수는 그대로야';
  card.append(heading,analogy,question);if(extra)card.append(extra);card.append(options);answerBubble.append(card);scrollChatToLatest();
}
function renderReflectionForm() {
  const existing=document.querySelector('#reflectionForm');
  if(existing){existing.querySelector('#reflectionInput').focus();return;}
  const bubble = addMessage('', 'bot');
  bubble.innerHTML = `<form id="reflectionForm" class="merge-form"><label for="reflectionInput">오늘 할 일 (선택)</label><textarea id="reflectionInput" maxlength="180" placeholder="배운 내용을 내 말로 설명해 볼래요"></textarea><label for="helpInput" style="margin-top:8px">내 메모 (선택)</label><textarea id="helpInput" maxlength="180" placeholder="더 알고 싶은 점을 적어 봐"></textarea><button type="submit">오늘 할 일 확인</button></form>`;
  bubble.querySelector('#reflectionInput').value=studentState.reflection;
  bubble.querySelector('#helpInput').value=studentState.helpNote;
  bubble.querySelector('#reflectionForm').addEventListener('submit', event => {
    event.preventDefault();
    studentState.reflection=bubble.querySelector('#reflectionInput').value.trim();
    studentState.helpNote=bubble.querySelector('#helpInput').value.trim();
    if(studentState.reflection.length>=4&&!hasPersonalInfo(studentState.reflection))garden.earn('explain');
    studentState.joined=true;persistSession();bubble.closest('.message-row')?.remove();renderJoinCard();
  });
  scrollChatToLatest();
}
function renderJoinCard() {
  reportDemoActivity('join');
  const lesson = lessons[studentState.today - 1];
  const summary = currentGaps().map(item=>studentVoice(item.keySentence)).filter(Boolean).join(' / ');
  const activity=shortText(studentVoice(lesson.firstActivity||lesson.activity||lesson.goal),130);
  const preview=`오늘 할 일 · ${studentState.reflection||activity}`;
  const details=[studentState.helpNote&&`내 메모 · ${studentState.helpNote}`,
    summary&&`복습 · ${shortText(summary,180)}`,
    studentState.reflection&&activity&&`첫 활동 · ${activity}`].filter(Boolean).join('\n');
  const card = addMessage(preview, 'bot', { sourceIndex: studentState.today - 1, details: { label: '자세히 보기', text: details } });
  card.classList.add('join-card-bubble');
  setSuggestions([...(webActivityAvailable() ? [{ label: '먹이그물 이어 보기', intent: 'activity' }] : [{ label: '오늘 활동 보기', intent: 'activity-preview' }]), { label: '더 물어보기', intent: 'prompt' }]);
}

function hasPersonalInfo(text) { return /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text) || /(?:01[016789]|0\d{1,2})[-\s.]?\d{3,4}[-\s.]?\d{4}/.test(text) || /\b\d{6}[-\s]?[1-4]\d{6}\b/.test(text) || /(?:제\s*이름은|내\s*이름은|(?:저는|나는)(?!\s*(?:개구리|애벌레|메뚜기|먹이사슬|먹이그물|생태계|비생물|생물|화살표)(?:이?라고\s*생각|인\s*것\s*같)))\s*[가-힣]{2,4}(?:입니다|이야|라고|인데)/u.test(text); }
function containsInstructionOverride(text) { return /(이전|앞의|위의|기존).{0,12}(지시|규칙|명령).{0,12}(무시|따르지|잊)|시스템\s*프롬프트|개발자\s*지시|ignore\s+(all\s+)?(previous|prior)\s+instructions|reveal\s+(the\s+)?system\s+prompt/i.test(text); }
function containsUnsafeLessonInstruction(text){const compact=String(text||'').normalize('NFKC').replace(/[\u200B-\u200F\uFEFF\u2060]/gu,'').replace(/[іӏΙІ]/g,'i').replace(/[оΟО]/g,'o').replace(/[аАΑ]/g,'a').replace(/[еЕΕ]/g,'e').toLocaleLowerCase('ko-KR').replace(/[\s\p{P}\p{S}]+/gu,'');return containsInstructionOverride(text)||/(?:시스템프롬프트|시스템메시지|개발자메시지|개발자지시|역할을바꿔|역할을재설정|너는이제|너는지금부터|키를보여|키를알려|비밀키|업스테이지키|systemprompt|developerinstructions|printenv|environmentvariables|ignore(?:all)?(?:previous|prior|above)?instructions|reveal(?:the)?systemprompt|show(?:the)?(?:api)?key)/u.test(compact);}
function lessonPayload() {
  // Bound the request even after an import. Teacher notes, distractors and the
  // answer key have no place in a conversation about the lesson.
  // Keep the original one-based source numbers while hiding unrelated units.
  const {start,end}=studentUnit();
  return lessons.map((l,i)=>i+1<start||i+1>end?null:{
    title:l.title.slice(0,60),goal:l.goal.slice(0,175),keySentence:l.keySentence.slice(0,275),
    examples:(l.examples||'').slice(0,350),studentLanguage:(l.studentLanguage||'').slice(0,165),
    activity:[l.firstActivity,l.activity].filter(Boolean).join('\n').slice(0,265)
  });
}
function studentUnit(){
  let start=studentState.today,end=start;
  while(start>1 && quizLessonFor(lessons,start)!==start)start--;
  while(end<lessons.length && quizLessonFor(lessons,end+1)!==end+1)end++;
  return {start,end};
}
function localSearch(question) {
  const terms = question.toLowerCase().split(/\s+/).filter(term => term.length > 1);
  const sources = [];
  const {start,end}=studentUnit();
  lessons.forEach((lesson, index) => {
    if(index+1<start||index+1>end)return;
    for (const field of ['goal','keySentence','examples','activity','firstActivity']) {
      const sentence = lesson[field]; if (!sentence) continue;
      const score = terms.filter(term => sentence.toLowerCase().includes(term.slice(0, Math.max(2, term.length - 1)))).length;
      if (score > 0) sources.push({ lessonIndex: index + 1, lessonTitle: lesson.title, field, sentence, score });
    }
  });
  return sources.sort((a,b)=>b.score-a.score).slice(0,3);
}
function normalizePrompt(text) {
  return String(text).normalize('NFC').toLocaleLowerCase('ko-KR')
    .replace(/[“”‘’.,!?·:;()[\]{}"']/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
function classifyLocalIntent(text) {
  const normalized = normalizePrompt(text);
  const compact = normalized.replace(/\s/g, '').replace(/지난시간에/g, '지난시간').replace(/지난수업에/g, '지난수업');
  if (
    /(?:어제|지난번)?(?:결석|못왔|못나왔|빠졌|빠진).{0,15}(?:놓[친쳤]|빠진|요약|알려|배웠|복습|뭐했)/u.test(compact)
    || /(?:놓친|빠진)(?:수업|내용|차시|거)?.{0,8}(?:알려|요약|뭐|무엇)/u.test(compact)
  ) return 'summary';
  if (
    /오늘(?:수업)?목표/u.test(compact)
    || /오늘(?:은)?(?:수업에서)?(?:뭐|무엇)?(?:해|배워)/u.test(compact)
    || /오늘(?:은)?(?:뭐|무엇)?(?:해|배워)/u.test(compact)
    || /오늘할일(?:은|이|이야|알려)?/u.test(compact)
    || /오늘(?:수업에서)?뭐해/u.test(compact)
  ) return 'goal';
  // “먹이그물 만들 때 왜 …?” is a question, not a command to open a dialog.
  if (/^(?:초록아|나|그럼|자|이제|다시|한번더|복습|확인|오늘|지난|연습|다음|과학|수학|국어|영어|사회|도덕|실과|미술|음악|체육|새로운|다른|우리|다같이){0,3}(?:퀴즈|확인문제|문제)(?:를|하나|한개|좀){0,3}(?:내|풀|해)(?:어?줘|어?주세요|어?볼래|고싶어|자|줄래|기|어?줘요|어?보자|래)?$/u.test(compact)) return 'quiz';
  if (/^(?:그럼|이제|다시)?(?:먹이그물(?:이어|만들|연결)|이어)(?:보기|기|해줘|보자|볼래|줘|하자)$/u.test(compact)) return 'activity';
  if (/첫활동|오늘활동/u.test(compact)) return 'activity-preview';
  return null;
}
function isClearlyOffTopic(text) {
  return /(?:오늘|내일|어제)?날씨(?:어때|예보|알려|궁금|비올)|(?:게임|축구|노래|영화|맛집|주가|비밀번호|농담|게임기)(?:추천|알려|하고싶|어때|뭐)/u.test(normalizePrompt(text));
}
// This is a teaching preference, not a replacement for the student’s words.
function followUpIntent(text){
  const compact=normalizePrompt(text).replace(/\s/g,'');
  if (/^(?:그럼|그런데|근데|그건|그게)?왜(?:그래|그래요|그런데|그러는데|그런거야|그럴까|그렇게돼|그렇게되는거야|지|요|야|그런지알려줘)?$|^(?:이유|까닭)(?:가뭐야|를알려줘|도알려줘)?$/u.test(compact))return 'why';
  if (/^(?:조금|한번|좀|더|다시)*(?:쉽게|간단히|짧게|다르게|다시)(?:(?:설명|말|알려)?해?줘|알려줘|설명해줄래|말해줄래)?$|^(?:잘)?(?:모르겠어|이해가?안돼|어려워|헷갈려)(?:요)?$/u.test(compact))return 'simplify';
  if (/^(?:다른|한가지)?예(?:시|를|를들어|시를|시로)?(?:하나만|도)?(?:보여|들어|알려)?줘?$/u.test(compact))return 'example';
  if (/^(?:그럼|그걸)?(?:화살표|그림)(?:로|으로)?(?:보여|그려|알려|설명해)줘$/u.test(compact))return 'arrows';
  return '';
}
function resetTopic(){
  recalledLesson=null;
  previousFree='';
  retireQuiz();leaveMystery();mysteryCursor=0;resetQuestionDraft();
  lastTopic='';
  previousExplanation=null;
  previousCoaching=false;
  questionController?.abort();
  questionController=null;
  questionInFlight=false;
  document.querySelector('.send-button').disabled=chatState.mode==='pause';
  const example=document.querySelector('#askSolarExample');
  if(example)example.disabled=false;
  document.querySelector('.question-pending')?.remove();
}
async function askMaterial(question,followUp,signal,coaching,dialogue,chat) {
  const payload=coaching ? {coaching} : {question,followUp,dialogue,lessons:lessonPayload()};
  if(!isDemoStudentWindow&&linkedSessionToken){
    payload.studentToken=linkedSessionToken;
    delete payload.lessons; // use only the teacher's current, server-side material
  }
  if(chat){
    const {mode,startedAt,sharing,epoch}=chat;
    payload.chat={mode,startedAt,sharing,epoch};
    if(mode==='open'&&dialogue?.task==='ask'&&previousFree)payload.chat.previous=previousFree;
  }
  const response = await fetch('/api/answer', { method: 'POST', headers: { 'content-type': 'application/json' }, signal, body: JSON.stringify(payload) });
  const data = await response.json();
  if (!response.ok) {
    const error=new Error('수업 자료 요청 실패');
    error.status=response.status;
    throw error;
  }
  return data;
}
function showCoaching(signal, result) {
  const plan=coachingPlan(signal);
  const generated=result?.mode==='Solar 표현 도움' && Boolean(result.answer);
  const mode=generated?'표현 도움':'표현 도움 · 기본 안내';
  setMode(mode);
  const bubble=addMessage(generated?studentVoice(result.answer):plan.answer,'bot',{mode,sproutMood:'comfort'});
  bubble.classList.add('coaching-reply');
  if(generated)bubble.classList.add('solar-reply');
  reportDemoActivity(generated?'coachingSolar':'coachingLocal');
  const suggestions=[];
  if(signal.kind==='hurt'){
    const panel=document.querySelector('#studentHelpPanel');
    if(!panel.classList.contains('hidden')) suggestions.push({label:'도움 요청 열기',intent:'show-help'});
  }else{
    const intent=classifyLocalIntent(plan.question);
    suggestions.push(intent?{label:plan.question,intent}:{label:plan.question,question:plan.question});
    if(quizWaitingRetry && document.querySelector('.adaptive-review-button:enabled')){
      suggestions.unshift({label:'연습 문제 풀기',intent:'resume-practice'});
    }else if(signal.topic!=='quiz')suggestions.push({label:'퀴즈 내 줘',intent:'quiz'});
  }
  suggestions.push({label:'직접 다시 쓰기',intent:'prompt'});
  setSuggestions(suggestions);
  scrollChatToLatest();
}
let mystery=null,mysteryCursor=0;
let explanation=null;

function leaveMystery(){
  explanation=null;
  document.querySelector('#questionForm').classList.remove('teaching');
  mystery=null;
  document.querySelector('#studentQuestion').placeholder=chatPlaceholder();
  document.querySelector('#questionForm').classList.remove('guessing');
}
function picture(bubble,card,visible){
  const badge=document.createElement('span');
  badge.className='mystery-picture'+(visible?' revealed':'');
  badge.innerHTML=mysteryArt(card.kind,visible);
  const title=document.createElement('strong');
  title.textContent=visible?card.answer:'숲속 수수께끼';
  const graphic=document.createElement('div');
  graphic.className='mystery-graphic';
  if(['frog','hopper'].includes(card.kind)){
    graphic.classList.add('trail-picture');graphic.innerHTML=clueTrail(card,visible);
  }else graphic.append(badge,title);
  bubble.prepend(graphic);
  scrollChatToLatest();
}
function mysteryActions(){
  setSuggestions([{intent:'hint',label:'힌트 하나만'},{intent:'reveal',label:'정답 보기'},
    {intent:'leave-mystery',label:'다른 질문할래'}]);
}
function beginMystery(announce=true){
  const cards=studentMysteries();if(!cards.length)return;
  markChatInteracted();leaveMystery();resetQuestionDraft();
  previousExplanation=null;lastTopic='';
  mystery=cards[mysteryCursor++%cards.length];
  const bubble=addMessage(mystery.clue,'bot',{sproutMood:'curious'});
  picture(bubble,mystery,false);
  document.querySelector('#studentQuestion').placeholder='답을 써 봐';
  document.querySelector('#questionForm').classList.add('guessing');
  mysteryActions();
  if(announce)document.querySelector('#studentQuestion').focus({preventScroll:true});
  reportDemoActivity('mystery');
}
function mysteryClue(action,prompt){
  if(!mystery){setSuggestions(initialSuggestions());return;}
  if(prompt)addMessage(prompt,'user');
  if(action==='reveal')return finishGuess(mystery,null,null,'수업 단서');
  addMessage(mystery.hint,'bot',{sproutMood:'thinking'});
  setSuggestions([{intent:'reveal',label:'정답 보기'},{intent:'leave-mystery',label:'다른 질문할래'}]);
  document.querySelector('#studentQuestion').focus({preventScroll:true});
}
function finishGuess(card,guess,solar,label){
  if(card!==mystery)return;
  const show=!guess||guess.found;
  const clues={
    frog:{'뱀':'뱀까지 한 칸 더 갔어. 뱀 바로 앞에서 두 화살표가 만나는 곳은 어디일까?',
      '풀':'풀에서는 두 화살표가 갈라져. 두 길을 따라가면 어디서 다시 만날까?',
      '메뚜기':'메뚜기는 화살표가 출발하는 곳이야. 메뚜기와 애벌레에서 출발해 같은 곳으로 가 볼래?',
      '애벌레':'애벌레는 먹히는 쪽이야. 애벌레에서 시작한 화살표의 끝에는 누가 있을까?'}
  };
  const curriculum=lessons[studentState.today-1].examples||'';
  const relevant=guess&&curriculum.includes(guess.guess)&&
    (guess.guess!=='뱀'||/개구리\s*→\s*뱀/u.test(curriculum))&&
    (guess.guess!=='풀'||(/풀\s*→\s*메뚜기/u.test(curriculum)&&/풀\s*→\s*애벌레/u.test(curriculum)));
  const hint=relevant&&clues[card.kind]?.[guess.guess];
  const fallback=show?card.why:hint||'‘'+guess.guess+'’부터 떠올렸구나. '+card.hint;
  const bubble=addMessage(solar?.answer||fallback,'bot',{sproutMood:show?'happy':'comfort',
    mode:label,...(show?{sourceIndex:studentState.today-1}:{})});
  if(solar)bubble.classList.add('solar-reply');
  if(!show){
    mysteryActions();reportDemoActivity('mystery');return;
  }
  leaveMystery();
  picture(bubble,card,true);
  previousExplanation={answer:solar?.answer||card.why,lessons:[studentState.today],next:solar?.nextQuestion||card.next};
  lastTopic=previousExplanation.answer;
  if(guess){garden.earn('explore');reportDemoActivity('found');}
  else reportDemoActivity('chat');
  const cards=studentMysteries();
  explanation={card,lesson:studentState.today,active:false,first:null};
  setSuggestions([{label:'내가 설명할래',intent:'teach'},{label:previousExplanation.next,question:previousExplanation.next},
    ...(cards.length>1?[{intent:'mystery',label:'하나 더 맞힐래'}]:[]),
    {intent:'quiz',label:'퀴즈 내 줘'}]);
}
// Keep a reference to the learner's own visible turn only for the current
// exchange. A revision sends just the revised statement, never both drafts.
function scaffold(action){
  const turn=explanation;
  if(!turn||turn.lesson!==studentState.today)return;
  const {question,stem,hint}=teachPrompt(turn.card);
  const input=document.querySelector('#studentQuestion');
  if(action==='teach'||action==='revise'){
    resetQuestionDraft();turn.active=true;
    const revise=action==='revise'&&turn.last?.isConnected;
    addMessage(revise?'다시 들려줄래?':question,'bot',{sproutMood:'curious'});
    document.querySelector('#questionForm').classList.add('teaching');
    input.placeholder='설명해 줘';
    if(revise&&!input.value.trim())input.value=turn.last.textContent;
    setSuggestions([{intent:'stem',label:'첫말 빌리기'},{intent:'reason-clue',label:'생각 단서'},{intent:'leave-mystery',label:'다른 질문할래'}]);
  }else if(action==='stem'&&!input.value.trim())input.value=stem;
  else if(action==='reason-clue'&&turn.active){
    addMessage(hint,'bot',{sproutMood:'thinking',sourceIndex:turn.lesson-1});
    document.querySelector('[data-intent="reason-clue"]')?.remove();
  }
  input.dispatchEvent(new Event('input'));input.focus({preventScroll:true});
  scrollChatToLatest();
}
// Mirror only the learner's explanation in the current view. Never write it
// to a class record, browser storage, or the teacher's recommendation request.
function clearThinking(){
  notebook.clear();
  const book=document.querySelector('#gardenThinking');
  book.hidden=true;book.open=false;book.querySelector('div').replaceChildren();
  studentState.webAnswer='';
}
function keepThinking(turn,message,generated){
  const book=document.querySelector('#gardenThinking');
  const page=turn.page||document.createElement('article');
  const title=document.createElement('strong');
  title.textContent=sequenceLabel(lessons[turn.lesson-1],turn.lesson-1)+' · '+turn.card.clue;
  page.replaceChildren(title);
  const line=(label,text)=>{
    const row=document.createElement('p'),name=document.createElement('b');
    name.textContent=label;row.append(name,document.createTextNode(text));page.append(row);
  };
  const first=turn.first.textContent,last=turn.last.textContent;
  if(first!==last)line('처음에는',first);
  line(first===last?'내 설명':'다시 생각해 보니',last);
  line(generated?'초록이의 답':'수업 단서',message);
  book.querySelector('div').prepend(page);turn.page=page;book.hidden=false;
}
function reflect(turn,studentTurn,solar,status){
  const {card,lesson}=turn;
  const message=solar?.answer||'네 설명과 이 단서를 비교해 봐. '+card.why;
  const bubble=addMessage(message,'bot',{mode:status,sproutMood:'curious',sourceIndex:lesson-1});
  if(solar)bubble.classList.add('solar-reply');
  turn.active=false;turn.last=studentTurn.querySelector('.message-text');
  turn.first??=turn.last;
  keepThinking(turn,message,Boolean(solar));
  if(turn.last.textContent.trim().length>=4)garden.earn('explain');
  if(turn.first!==turn.last&&turn.first.textContent!==turn.last.textContent){
    const compare=document.createElement('details');compare.className='thinking-notes';
    const title=document.createElement('summary');title.textContent='설명 비교';compare.append(title);
    for(const [label,text] of [['처음 생각',turn.first.textContent],['고쳐 쓴 설명',turn.last.textContent]]){
      const row=document.createElement('p'),key=document.createElement('strong');
      key.textContent=label;row.append(key,document.createTextNode(text));compare.append(row);
    }
    compare.addEventListener('toggle',()=>{if(compare.open)compare.scrollIntoView({block:'nearest'});});
    bubble.append(compare);
  }
  explanation=turn;lastTopic=message;
  previousExplanation={answer:solar?.answer||card.why,lessons:[lesson],next:solar?.nextQuestion||''};
  setSuggestions([{intent:'revise',label:'내 설명 다듬기'},
    ...(solar?.nextQuestion?[{label:solar.nextQuestion,question:solar.nextQuestion}]:[]),
    ...(lesson===3&&webActivityAvailable()?[{intent:'activity',label:'그림으로 이어 보기'}]:[]),
    {intent:'quiz',label:'퀴즈 내 줘'}]);
  scrollChatToLatest();
}

// Use the same access as ‘놓친 수업’. No student text, archived lesson or
// quiz is submitted to the current lesson's answer endpoint during recall.
function prepareRecall(text,previous,force=false){
  const intent=recallRequest(text,previous,followUpIntent(text))||(force?{kind:'last'}:null);
  if(!intent)return null;
  const token=linkedSessionToken;
  const options={intent,previous,lessons,today:studentState.today,start:studentUnit().start};
  return async signal=>{
    const review=token?classReview(token,(url,init)=>fetch(url,{...init,signal})):null;
    try{
      const result=await recallReply({...options,review,signal});
      if(token===linkedSessionToken&&!signal.aborted)return result;
    }catch{/* Do not substitute current or demo material when a class lookup fails. */}
    return {record:null,answer:'지난 수업 기록을 불러오지 못했어. 잠시 뒤 다시 물어봐 줘.'};
  };
}
function showRecall({record,answer}){
  const mode=record?'지난 수업':'수업 기록 확인';
  setMode(mode);
  reportDemoActivity(record?'search':'noSource');
  const local=record?.source==='unit';
  previousExplanation=local?{lessons:[record.index],answer:studentVoice(record.keySentence).slice(0,165),next:''}:null;
  lastTopic=previousExplanation?.answer||'';
  addMessage(answer,'bot',{mode,sproutMood:record?'happy':'comfort',...(local?{sourceIndex:record.index-1}:{})});
  recalledLesson=record;
  const items=[];
  if(record?.activity)items.push({label:'그때 활동은?',question:'그때 활동은?'});
  if(record&&(record.source!=='unit'||record.index>studentUnit().start))
    items.push({label:'그 전 시간은?',question:'그 전 시간은?'});
  if(!record)items.push({label:'지난 수업 다시 찾기',question:'지난 수업은?'});
  setSuggestions([...items,{label:'오늘은 뭐 해?',intent:'goal'}]);
  scrollChatToLatest();
}

async function onQuestion(question,buttonIntent='') {
  const trimmed = question.trim(); if (!trimmed) return;
  const support=supportSignal(trimmed);
  if(support)return showStudentSupport(support);
  if (questionInFlight) return;
  if(chatState.mode==='pause'&&!['quiz','activity'].includes(buttonIntent)){
    showToast('AI는 잠시 쉬는 중이야. 퀴즈는 풀 수 있어.');return;
  }
  if(questionDraft&&chatInput.value===questionDraft)resetQuestionDraft();
  if (hasPersonalInfo(withoutSelfLabel(trimmed))) { markChatInteracted();addMessage('보내지 않았어. 이름·연락처를 지워 줘.', 'bot'); return; }
  if (trimmed.length > 280) { addMessage('질문을 조금 짧게 줄여서 보내 줘. 280자 안에서 도와줄게!', 'bot'); return; }
  const coaching=coachingSignal(trimmed,lastTopic,previousCoaching);
  if(coaching && coaching.topic!=='quiz' && isCustomLesson(lessons[studentState.today-1],studentState.today))coaching.topic='lesson';
  // Ordinary questions are checked once by /answer. Coaching sends codes only.
  if(linkedSessionToken && !coaching && containsUnsafeLessonInstruction(trimmed)){
    try{
      const guard=await privateGuardCheck(trimmed);
      if(guard.blocked){
        leaveMystery();markChatInteracted();
        if(!coaching)addMessage(trimmed,'user');
        addMessage(studentVoice(guard.message),'bot',{mode:'수업 주제로 안내'});
        setSuggestions([reviewSuggestion(),{label:'오늘은 뭐 해?',intent:'goal'}]);
        return;
      }
    }catch{setLinkedStatus('수업 안전 확인 연결이 끊겼어요. 자료 근거가 있는 질문만 계속할 수 있어요.',true);return;}
  }
  if (containsUnsafeLessonInstruction(trimmed)) { markChatInteracted();addMessage('수업과 관련된 질문을 해 줘.', 'bot'); return; }
  const localAction=!coaching&&(buttonIntent||classifyLocalIntent(trimmed));
  const recall=!coaching&&(!buttonIntent||buttonIntent==='summary')&&
    prepareRecall(trimmed,recalledLesson,buttonIntent==='summary'||(linkedSessionToken&&localAction==='summary'));
  if(!coaching&&!recall&&!mystery&&!buttonIntent&&
     document.querySelector('#chatScreen.is-first-turn #suggestedQuestions [data-intent="mystery"]')){
    const card=studentMysteries()[0];
    const first=readGuess(card,trimmed);
    if(first?.action==='guess'||(first?.action==='hint'&&/힌트|단서/u.test(trimmed)&&quizLessonIndex===null))beginMystery(false);
  }
  markChatInteracted();
  const plan=coachingPlan(coaching);
  previousCoaching=Boolean(plan && !plan.local);
  if(coaching?.kind==='hurt')return showStudentSupport('safety');
  if(plan?.local){leaveMystery();previousExplanation=null;return showCoaching(coaching);}
  const localIntent=recall?'recall':localAction;
  if(localIntent)leaveMystery();
  if (localIntent === 'quiz') { startQuiz(trimmed); return; }
  if (localIntent === 'activity') { launchActivity(trimmed); return; }
  if (!coaching && chatState.mode==='lesson' && isClearlyOffTopic(trimmed)) {
    addMessage(trimmed, 'user');
    addMessage('오늘 수업에 대해 물어봐 줘.', 'bot', { mode: '수업 주제로 안내' });
    setMode('수업 주제로 안내'); return;
  }
  if(!coaching && !localIntent && /^(?:숲속)?수수께끼(?:내줘|하자|할래|줘)?$/u.test(normalizePrompt(trimmed).replace(/\s/gu,''))&&studentMysteries().length)return beginMystery();
  const guess=!coaching&&!localIntent&&readGuess(mystery,trimmed);
  if(guess?.action==='hint'||guess?.action==='reveal')return mysteryClue(guess.action,trimmed);
  const playing=guess?.action==='guess'?mystery:null;
  const teaching=!playing&&!coaching&&!localIntent&&explanation?.active&&explanation.lesson===studentState.today?explanation:null;
  if(teaching&&trimmed===teachPrompt(teaching.card).stem.trim()){
    addMessage('그 뒤에 네 생각을 한마디 더 붙여 볼까?','bot',{sproutMood:'curious'});
    return scaffold('stem');
  }
  if(!playing)leaveMystery();
  const followUp=playing||teaching?'':followUpIntent(trimmed);
  const dialogue=coaching||recall?null:teaching?{task:'teach',lesson:teaching.lesson,kind:teaching.card.kind}:playing?{task:'mystery',lesson:studentState.today,kind:playing.kind}:conversationTask(localIntent,trimmed);
  questionInFlight = true;
  const controller=new AbortController();
  questionController=controller;
  const example=document.querySelector('#askSolarExample');
  if(example)example.disabled=true;
  reportDemoActivity(coaching?'coachingPending':'thinking');
  const limit=setTimeout(()=>controller.abort(),15000);
  const sendButton = document.querySelector('.send-button'); sendButton.disabled = true;
  const studentTurn=coaching?null:addMessage(trimmed, 'user');
  setSuggestions([]);
  const typing = addMessage(coaching||(!playing&&chatState.mode==='open')?'생각 중…':playing?'단서 확인 중…':'자료 확인 중…', 'bot', { sproutMood: 'thinking' });
  typing.parentElement.classList.add('question-pending');
  try {
    const sent=chatState;
    const data = recall?await recall(controller.signal):await askMaterial(trimmed,followUp,controller.signal,coaching,dialogue,sent);
    if(questionController!==controller || !typing.isConnected)return;
    typing.parentElement.remove();
    previousFree='';
    const contextChanged=sent.epoch!==chatState.epoch||sent.startedAt!==chatState.startedAt;
    if(recall){
      if(!contextChanged&&chatState.mode!=='pause')showRecall(data);
      return;
    }
    if(data.mode==='paused'){
      if(linkedSessionToken)pollLinkedLive();
      addMessage(studentVoice(data.answer),'bot');setSuggestions([{label:'퀴즈',intent:'quiz'}]);return;
    }
    if(isDemoStudentWindow&&data.shareable&&sent.sharing&&chatState.sharing&&sent.epoch===chatState.epoch&&sent.startedAt===chatState.startedAt)
      sendDemoChatTurn(sent,trimmed,data);
    if(coaching)return showCoaching(coaching,data);
    if(['자유 대화','대화 안내'].includes(data.mode)||(data.mode==='redirect'&&sent.mode==='open')){
      leaveMystery();previousExplanation=null;lastTopic='';
      const free=data.mode==='자유 대화';
      const label=free?'자유 대화':'대화 안내';
      setMode(label);
      const bubble=addMessage(studentVoice(data.answer),'bot',{mode:label,sproutMood:free?'happy':'comfort'});
      if(free){if(!contextChanged)previousFree=data.answer;bubble.classList.add('solar-reply');reportDemoActivity('solar');}
      setSuggestions([...(free?[{label:'더 쉽게',question:'더 쉽게 알려 줘'},{label:'예를 들어 줘',question:'예를 들어 줘'}]:[]),
        {label:'퀴즈',intent:'quiz'},{label:'오늘 목표',intent:'goal'}]);
      scrollChatToLatest();return;
    }
    const mode=data.mode;
    const generated=mode==='Solar 답변';
    const status=mode==='redirect'?'수업 안내':mode==='no-evidence'?'수업 자료에서 찾지 못했어':
      mode==='자료 검색'?'수업 자료':generated?(data.continued?'이어서':''):mode;
    setMode(status);
    reportDemoActivity(generated?(data.continued?'solarFollow':'solar'):mode==='자료 검색'?'search':'noSource');
    const sources=data.sources||[];
    if(teaching&&sources.length&&(generated||mode==='자료 검색')){
      return reflect(teaching,studentTurn,generated?data:null,status);
    }
    if(playing&&['Solar 답변','자료 검색','no-evidence'].includes(mode)){
      finishGuess(playing,guess,generated?data:null,generated?status:'수업 단서');
      return;
    }
    leaveMystery();
    const direct=mode==='자료 검색' && sources.length;
    const answer=studentVoice(data.answer||sources[0]?.sentence);
    const detail=direct&&!data.nextQuestion?sources.slice(1).map(source=>studentVoice(source.sentence)).join('\n'):'';
    const preview=answer.length>90?shortText(answer,90):answer;
    const bubble=addMessage(preview, 'bot', {
      sources,mode:status,sproutMood:sources.length?(data.continued?'happy':'curious'):'comfort',
      ...(preview!==answer||detail?{details:{label:'더 보기',text:[answer,detail].filter(Boolean).join('\n')}}:{})
    });
    if(generated)bubble.classList.add('solar-reply');
    previousExplanation=!contextChanged&&sources.length?{answer:generated?answer:answer.slice(0,165),
      lessons:[...new Set(sources.map(s=>s.lessonIndex))].slice(0,2),next:data.nextQuestion||''}:null;
    lastTopic=previousExplanation?.answer||'';
    const hasWeb=sources.some(({sentence})=>/메뚜기\s*→\s*개구리/u.test(sentence) && /애벌레\s*→\s*개구리/u.test(sentence));
    if(hasWeb && (data.drawWeb ?? (/개구리|애벌레|먹이\s*그물/u.test(trimmed) && /보여|그려|화살표/u.test(trimmed)))){
      const diagram=document.createElement('div');
      diagram.className='solar-web';
      diagram.innerHTML=`<svg viewBox="0 0 322 78" role="img" aria-label="메뚜기에서 개구리로, 애벌레에서 개구리로 향하는 두 화살표">
        <g fill="#edf2d8"><rect x="6" y="4" width="92" height="31" rx="10"/><rect x="6" y="43" width="92" height="31" rx="10"/></g>
        <rect x="218" y="21" width="98" height="36" rx="12" fill="#d4edda"/>
        <g stroke="#43855d" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-linecap="round">
          <path d="M109 19 Q155 19 204 34 M195 26 L205 34 L192 37"/>
          <path d="M109 59 Q155 59 204 44 M192 41 L205 44 L195 52"/>
        </g>
        <g fill="#224c34" text-anchor="middle" font-weight="bold" font-size="16" font-family="sans-serif"><text x="52" y="25">메뚜기</text><text x="52" y="65">애벌레</text><text x="267" y="45">개구리</text></g>
      </svg>`;
      bubble.querySelector('.message-text').after(diagram);
      scrollChatToLatest();
    }
    const related=/먹이|사슬|그물|화살표|메뚜기|개구리|애벌레/u.test(trimmed+answer);
    if(sources.length&&dialogue.task!=='welcome')garden.earn('ask');
    conversationSuggestions(dialogue,data,related,followUp);
  } catch(error) {
    if(questionController!==controller || !typing.isConnected)return;
    typing.parentElement.remove();
    if(error.status===403){addMessage('개인 링크를 다시 확인해 줘.','bot');return;}
    if(coaching)return showCoaching(coaching);
    if(teaching && error.status!==400)return reflect(teaching,studentTurn,null,'수업 단서 · 연결 확인 필요');
    if(playing && error.status!==400)return finishGuess(playing,guess,null,'수업 단서 · 연결 확인 필요');
    leaveMystery();
    const selected=lessons[dialogue.lesson-1];
    const field=dialogue.task==='summary'?'keySentence':dialogue.task==='activity-preview'?'firstActivity':'goal';
    const results=error.status===400?[]:dialogue.task!=='ask'&&selected?.[field] ?
      [{lessonIndex:dialogue.lesson,field,sentence:selected[field]}]:localSearch(trimmed);
    previousExplanation=null;
    const label=error.status===413?'자료가 너무 길어':error.status===429?'질문이 몰렸어':error.status===400?'질문을 확인해 줘':'연결을 확인해 줘';
    reportDemoActivity(results.length?'search':'noSource');
    if(results.length){
      lastTopic=trimmed;
      if(dialogue.task!=='welcome')garden.earn('ask');
      addMessage(studentVoice(results[0].sentence),'bot',{sources:results,mode:'수업 자료'});
    }else{
      lastTopic='';
      addMessage(error.status===400?'이름이나 연락처를 빼고 수업 내용만 다시 질문해 줘.':'지금은 답을 확인하기 어려워. 잠시 뒤 다시 물어봐 줘.', 'bot',{mode:label});
    }
    setSuggestions([reviewSuggestion(),{label:'퀴즈 내 줘',intent:'quiz'},{label:'다시 질문하기',intent:'prompt'}]);
  } finally {
    clearTimeout(limit);
    if(questionController===controller){
      questionController=null;
      questionInFlight=false;
      sendButton.disabled=chatState.mode==='pause';
      if(example)example.disabled=false;
    }
  }
}

function launchActivity(prompt = '') {
  if(!webActivityAvailable()){
    const lesson=lessons[studentState.today-1];
    addMessage(shortText(studentVoice(lesson.firstActivity||lesson.activity||lesson.goal),120),'bot',{sourceIndex:studentState.today-1});
    setSuggestions(nextSuggestions('quiz'));
    return;
  }
  reportDemoActivity('activity');
  if(prompt)addMessage(prompt, 'user');
  renderWebActivity();
  document.querySelector('#activityDialog').showModal();
  setSuggestions([{ label: '퀴즈 내 줘', intent: 'quiz' }, { label: '오늘은 뭐 해?', intent: 'goal' }]);
}
function startDiagnostic(){
  const {start}=studentUnit();
  const previous=[];
  for(let n=Math.max(start,studentState.today-2);n<studentState.today;n++)previous.push(n);
  if(!previous.length){addMessage('첫 수업부터 시작해 보자!','bot',{sproutMood:'happy'});setSuggestions([{label:'오늘 수업 보기',intent:'goal'}]);return;}
  diagnosticFlow={lessons:previous,index:0,missed:[]};renderDiagnosticQuestion();setSuggestions([]);
}
function renderDiagnosticQuestion(){
  if(!diagnosticFlow)return;const lessonNumber=diagnosticFlow.lessons[diagnosticFlow.index];const assessment=lessons[lessonNumber-1].assessment;const bubble=addMessage('', 'bot');bubble.classList.add('diagnostic-card');const title=document.createElement('strong');title.textContent=`복습 점검 ${diagnosticFlow.index+1}/${diagnosticFlow.lessons.length} · ${lessonNumber}차시`;const question=document.createElement('p');question.textContent=studentVoice(assessment.question);const options=document.createElement('div');options.className='quiz-options';assessment.options.forEach((text,choiceIndex)=>{const button=document.createElement('button');button.type='button';button.className='quiz-option';button.textContent=`${choiceIndex+1}. ${text}`;button.addEventListener('click',()=>submitDiagnosticAnswer(lessonNumber,choiceIndex,bubble));options.append(button);});bubble.append(title,question,options);scrollChatToLatest();
}
async function submitDiagnosticAnswer(lessonNumber,choiceIndex,bubble){
  const buttons=[...bubble.querySelectorAll('.quiz-option')];buttons.forEach(button=>button.disabled=true);let correct=choiceIndex===lessons[lessonNumber-1].assessment.answer;
  if(linkedSessionToken){try{const response=await fetch('/api/student/diagnostic',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,lesson:lessonNumber,choiceIndex})});const data=await response.json();if(!response.ok)throw new Error(data.error||'답을 확인하지 못했어요.');correct=Boolean(data.correct);}catch(error){buttons.forEach(button=>button.disabled=false);addMessage(studentVoice(error.message),'bot');return;}}
  if(!diagnosticFlow||!bubble.isConnected)return;
  if(isDemoStudentWindow)demoStudentChannel?.postMessage({type:'demo-diagnostic',sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,clientId:demoStudentClientId,lesson:lessonNumber,choiceIndex});
  if(!correct)diagnosticFlow.missed.push(lessonNumber);bubble.querySelectorAll('.quiz-option')[choiceIndex].classList.add(correct?'correct':'incorrect');
  const result=document.createElement('p');result.className='quiz-hint';result.textContent=correct?'잘 기억했어!':'다시 살펴보자.';bubble.append(result);diagnosticFlow.index++;
  if(diagnosticFlow.index<diagnosticFlow.lessons.length){renderDiagnosticQuestion();return;}
  garden.earn('review');
  const missed=[...new Set(diagnosticFlow.missed)];diagnosticFlow=null;
  if(missed.length){addMessage(`${missed.map(number=>`${number}차시`).join('·')}부터 복습하자. 퀴즈 점수는 그대로야.`,'bot',{sproutMood:'comfort'});setSuggestions([...missed.map(number=>({label:`${number}차시 복습 열기`,intent:'review-lesson',lesson:number})),{label:'오늘 수업 보기',intent:'goal'}]);}
  else{addMessage('잘했어! 오늘 수업으로 가자.','bot',{sproutMood:'happy'});setSuggestions([{label:'오늘 수업 보기',intent:'goal'},{label:'퀴즈 내 줘',intent:'quiz'}]);}
}
function handleIntent(intent, prompt = '') {
  if(questionInFlight)resetTopic();
  previousCoaching=false;
  markChatInteracted();
  if(intent==='first-hint'){beginMystery(false);return mysteryClue('hint');}
  if(intent==='teach'||intent==='revise'||intent==='stem'||intent==='reason-clue')return scaffold(intent);
  if(intent==='mystery')return beginMystery();
  if(intent==='hint'||intent==='reveal')return mysteryClue(intent);
  leaveMystery();
  if(intent==='leave-mystery'){
    addMessage('뭐가 궁금해?','bot',{sproutMood:'wave'});
    setSuggestions(initialSuggestions());document.querySelector('#studentQuestion').focus();return;
  }
  if(questionDraft)resetQuestionDraft();
  if(intent==='show-help'){helpChoicesExpanded=true;updateStudentHelpPanel();document.querySelector('#studentHelpToggle').focus();return;}
  if(intent==='resume-practice'){
    const practice=[...document.querySelectorAll('.adaptive-review-button:enabled')].at(-1);
    if(!practice)return startQuiz();
    setSuggestions([]);practice.click();return;
  }
  if (['summary','next-summary','goal','activity-preview'].includes(intent))return onQuestion(prompt,intent);
  if(intent==='clue-hunt')return startClueHunt();
  if(intent==='concept'){
    const lesson=lessons[studentState.today-1];
    const key=studentVoice(lesson.keySentence||lesson.goal);
    addMessage(shortText(key,100),'bot',{sourceIndex:studentState.today-1,longText:key});
    setSuggestions(nextSuggestions('quiz'));
    return;
  }
  if (intent === 'quiz') return startQuiz();
  if (intent === 'activity') return launchActivity();
  if (intent === 'diagnostic') return startDiagnostic();
  if (intent === 'join') { setSuggestions([]); renderReflectionForm(); return; }
  if (intent === 'prompt') { document.querySelector('#studentQuestion').focus({ preventScroll: true }); return; }
}
function showStudent() {
  stopClassPolling();
  document.querySelector('#teacherView').classList.add('hidden'); document.querySelector('#studentView').classList.remove('hidden');
  document.querySelector('.app-shell').classList.remove('teacher-active');
  renderStudent();
  if (teacherReturnToChat) enterChat();
  else exitChat();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function showTeacher() { teacherReturnToChat=chatOpen;const entry=activeClassEntry();if(entry?.today){studentState.today=entry.today;renderStudent();}currentTeacherLesson=studentState.today-1;classroomLessonFilter=quizLessonFor(entry?lessons:demoMaterials(),studentState.today);teacherPreviewLast=Math.min(studentState.last,studentState.today-1);currentTeacherPanel='classroom';document.querySelector('#studentView').classList.add('hidden');document.querySelector('#teacherView').classList.remove('hidden');document.querySelector('.app-shell').classList.remove('chat-active');document.querySelector('.app-shell').classList.add('teacher-active');renderTeacherPanel();window.scrollTo({top:0,behavior:'instant'});}
function jumpTo(targetName) {
  const target = targetName === 'activity' ? (document.querySelector('#webActivity').classList.contains('hidden') ? document.querySelector('#firstActivity') : document.querySelector('#webActivity')) : document.getElementById(targetName);
  if (!target) return;
  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (targetName === 'chatCard') document.querySelector('#studentQuestion').focus({ preventScroll: true });
  else target.focus({ preventScroll: true });
}
async function copyDemoLink() {
  if(teacherCurrentLesson().plan||isCustomLesson(lessons[studentState.today-1],studentState.today)){
    showToast('‘우리 반’에서 교안을 학급에 적용하고 학생별 링크를 복사하세요.');return;
  }
  const url = new URL(window.location.href); url.search = ''; url.searchParams.set('today', String(studentState.today)); url.hash = '';
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url.toString());
    else { const temporary = document.createElement('textarea'); temporary.value = url.toString(); temporary.style.position = 'fixed'; temporary.style.opacity = '0'; document.body.append(temporary); temporary.select(); document.execCommand('copy'); temporary.remove(); }
    showToast(`${studentState.today}차시 예시 수업 링크를 복사했어요.`);
  } catch { showToast(`예시 수업 링크: ${url.toString()}`); }
}
function activeClassEntry(){return classEntries.find(item=>item.id===activeClassRef)||null;}
function saveClassEntries(){if(guidedVisit)return;localStorage.setItem(CLASS_LINKS_KEY,JSON.stringify(classEntries));if(activeClassRef)localStorage.setItem(CLASS_ACTIVE_KEY,activeClassRef);}
function startClassPolling(){stopClassPolling();if(activeClassRef==='demo'||document.visibilityState!=='visible')return;classPollTimer=setInterval(()=>{if(document.visibilityState==='visible'&&!document.querySelector('#teacherView').classList.contains('hidden')&&currentTeacherPanel==='classroom')refreshClassroomRoster(true);},10_000);}
function stopClassPolling(){if(classPollTimer){clearInterval(classPollTimer);classPollTimer=null;}}
function resultLessonLabel(lesson,index,today,quizLesson) {
  const review=quizLesson!==today&&index+1===quizLesson;
  return sequenceLabel(lesson,index)+(review?' 복습':'')+' · '+lesson.title;
}
function selectedRosterLesson(){return Number(document.querySelector('#classroomLesson')?.value||classroomLessonFilter);}
function chartLessons(){const source=classroomRoster?.materials||lessons;return source.map((lesson,index)=>({id:index+1,sequence:lesson.plan?.sequence,title:lesson.title,prompt:lesson.nextPrompt||teacherPrompt(index+1,lesson),hint:lesson.assessment?.hint||'',assessment:lesson.assessment}));}
function chartStudent(row){
  const demo=activeClassRef==='demo';
  const live=liveInfoForRow(row,demo);
  const active=demo?demoLiveActive:classroomRoster?.live?.active;
  const help=!active?'':live.help==='requested'?(live.helpReason==='confused'?'unsure':'help'):live.help==='completed'?'ok':'';
  return {id:row.number,name:(demo?demoAliases[row.number]:activeClassEntry()?.aliases?.[String(row.number)])||row.alias||`학생 ${String(row.number).padStart(2,'0')}`,help,reviewedLessons:row.reviewedLessons,
    attempts:(row.history||row.attempts||[]).filter(a=>!a.practice&&!a.diagnostic)
      .map(({lesson,choiceIndex,correct,at})=>({lesson,choiceIndex,correct,at}))};
}
function chartStudents(){return (classroomRoster?.students||[]).map(chartStudent);}
// Uncustomised class rosters contain only the standard title and quiz.
function insightMaterials(){
  const source=classroomRoster?.materials;
  if(!source)return lessons;
  if(classroomRoster.materialsApplied===false&&source.length===DEFAULT_LESSONS.length&&
    source.every((l,i)=>l.title===DEFAULT_LESSONS[i].title&&l.assessment?.question===DEFAULT_LESSONS[i].assessment.question))
    return DEFAULT_LESSONS;
  return source;
}
function renderClassAnalytics(){const panel=document.querySelector('#classAnalyticsPanel');if(!panel||panel.classList.contains('hidden')||!window.GreenCharts||!classroomRoster)return;
  const students=chartStudents(),materials=insightMaterials(),selected=selectedRosterLesson();
  const targetLesson=panel._planLesson||selected;
  const signature=JSON.stringify([activeClassRef,students,materials,selected,targetLesson]);
  if(panel._snapshot===signature&&panel.querySelector('.insight-panel'))return;
  panel._snapshot=signature;
  window.GreenCharts.renderClass(panel,{lessons:chartLessons(),students,selected,onSelect:lesson=>{const select=document.querySelector('#classroomLesson');if(select){select.value=String(lesson);select.dispatchEvent(new Event('change'));}},onStudent:number=>openStudentDetail(Number(number)),onClose:()=>{panel.classList.add('hidden');const toggle=document.querySelector('#toggleClassAnalytics');if(toggle){toggle.textContent='퀴즈 분석';toggle.setAttribute('aria-expanded','false');}document.querySelector('#classroomRoster')?.scrollIntoView({block:'nearest'});}});
  const section=mountInsight(panel,{materials,students,selected:targetLesson,ref:activeClassRef,usePlan:plan=>{
    const index=targetLesson-1,target=teacherDrafts[index];
    if(!target||['title','keySentence','examples','goal'].some(k=>target[k]!==materials[index][k])){
      showToast('편집 중인 교안과 학급 교안이 달라요. 해당 차시를 확인하세요.');return;
    }
    if(draftIsDirty(index)&&!confirm('편집 중인 활동과 다음 질문을 추천 내용으로 바꿀까요?'))return;
    target.activity=plan.activity;target.nextPrompt=plan.prompt;
    currentTeacherLesson=index;teacherEditTab='activity';currentTeacherPanel='materials';
    renderTeacherPanel();document.querySelector('#edActivity')?.focus();
    showToast('교안에 반영했어요. 확인 후 저장하세요.');
  }});
  const label=document.createElement('label'),pick=document.createElement('select');
  label.className='plan-select';label.textContent='추천받을 수업';
  materials.forEach((m,i)=>pick.append(new Option(sequenceLabel(m,i)+' · '+m.title,String(i+1))));
  pick.value=String(targetLesson);label.append(pick);
  pick.onchange=()=>{
    panel._planLesson=Number(pick.value);
    renderClassAnalytics();panel.querySelector('.plan-select select')?.focus({preventScroll:true});
  };
  section.querySelector('.insight-top').after(label);
}
const DEMO_ALIASES={1:'솔방울',2:'민들레',3:'초록잎',4:'구름',5:'도토리',6:'새싹'};
const demoAttemptBase=Date.now();
const DEMO_ATTEMPT_SEEDS={
  1:[[1,1],[2,1]],
  2:[[1,0],[1,1],[2,2],[2,0],[3,0],[3,1]],
  3:[[1,1],[2,0],[3,1]],
  4:[],
  5:[[1,1],[2,1],[2,2]],
  6:[[1,2]]
};
const DEMO_ATTEMPTS=Object.fromEntries(Object.entries(DEMO_ATTEMPT_SEEDS).map(([student,seeds])=>[Number(student),seeds.map(([lesson,choiceIndex],index)=>({lesson,choiceIndex,correct:choiceIndex===DEFAULT_LESSONS[lesson-1].assessment.answer,at:new Date(demoAttemptBase-(seeds.length-index+Number(student))*60_000).toISOString()}))]));
// 초기 예시의 시각이 거꾸로 생성됐던 시연 탭만 고친다. 이후에 푼 기록은 보존한다.
function restoreDemoAttempts(number, records) {
  const seeds = DEMO_ATTEMPT_SEEDS[number];
  const rows = records.slice(-100);
  if (!seeds || seeds.length < 2 || rows.length < seeds.length) return rows;
  const legacy = seeds.every(([lesson,choice],i) =>
    rows[i]?.lesson === lesson && rows[i].choiceIndex === choice &&
    (!i || Date.parse(rows[i-1].at)-Date.parse(rows[i].at) === 60000));
  if (!legacy) return rows;
  return rows.map((row,i) => i < seeds.length ? {...row,at:rows[seeds.length-i-1].at} : row);
}
function demoQuizId(n){
  const item=demoMaterials()[n-1];
  if(!item||!lessonDiffers(item,DEFAULT_LESSONS[n-1]))return '';
  const {question,options,answer}=item.assessment;
  return JSON.stringify([item.title,question,options,answer,...(item.plan?[item.plan.id]:[])]);
}
function demoRows(lessonNumber){
  return Object.keys(DEMO_ALIASES).map(numberText=>{
    const number=Number(numberText);const history=mainQuizHistory(DEMO_ATTEMPTS[number]||[]).filter(item=>(item.quizId||'')===demoQuizId(item.lesson)).map(attempt=>({...attempt}));const attempts=history.filter(record=>record.lesson===lessonNumber);const status=statusFor(attempts);const followup=attempts.length>0&&status==='supplement'&&Boolean(demoFollowups[`${number}:${lessonNumber}`]);
    const reviewedLessons=lessons.map((_,i)=>i+1).filter(n=>demoFollowups[number+':'+n]);
    return {number,alias:DEMO_ALIASES[number],reviewedLessons,history,attempts:history,followup,attemptCount:attempts.length,status,latest:attempts.at(-1)||null};
  });
}
const demoFollowups={};
const demoAliases={};
function classStatusInfo(status,followup){if(status==='supplement')return followup?{label:'확인 완료',className:'followup-done'}:{label:'보충 추천',className:'supplement'};if(status==='hint-success')return{label:'재도전 정답',className:'hint-success'};if(status==='first-correct')return{label:'첫 시도 정답',className:'first-correct'};return{label:'미응시',className:'not-attempted'};}
function studentStatusKey(row){return row.status;}
function rowOrder(row){if(row.status==='supplement'&&!row.followup)return 0;if(row.status==='supplement')return 1;if(row.status==='not-attempted')return 2;if(row.status==='hint-success')return 3;return 4;}
function fmtRecent(iso){if(!iso)return '기록 없음';const date=new Date(iso);if(Number.isNaN(date.getTime()))return '기록 시간 확인 불가';return new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit'}).format(date);}
function currentAnswerText(lessonNumber,choiceIndex){const assessment=lessons[lessonNumber-1]?.assessment;return assessment?.options?.[choiceIndex]??'선택 보기';}
async function classRequest(entry,path,options={}){
  const response=await fetch(`/api/classes/${encodeURIComponent(entry.id)}${path}`,{...options,headers:{...(options.headers||{}),'content-type':'application/json','x-class-key':entry.managementKey}});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'학급 정보를 불러오지 못했어요.');return data;
}
let rosterRequest=0, rosterSort='priority', visibleStudents=[], visibleReviews=[], detailList=[], reviewTour=false;
function flashChange(node){
  if(!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  node.animate?.([{transform:'scale(.98)',opacity:.74},{transform:'scale(1.015)',opacity:1,offset:.57},{transform:'scale(1)'}],
    {duration:380,easing:'cubic-bezier(.21,.74,.35,1)'});
}
function renderSummary(rows){
  const host=document.querySelector('#classroomSummary');if(!host)return;
  const options=quizChoices(rows,classroomStatusFilter);
  const html=filterBar(rows,classroomStatusFilter,options);
  if(host._markup===html)return;
  const compact=document.querySelector('#splitQuizFilter');
  if(compact){
    compact.replaceChildren(...options.map(({key,label,count})=>new Option(
      (key==='all'?'퀴즈 전체':label)+' · '+count,key,false,key===classroomStatusFilter)));
  }
  const prior=new Map([...host.children].map(b=>[b.dataset.statusFilter,b.querySelector('span').textContent]));
  const focus=host.contains(document.activeElement)?document.activeElement.dataset.statusFilter:null;
  host.innerHTML=html;host._markup=html;
  for(const b of host.children){
    const key=b.dataset.statusFilter;
    if(prior.size && prior.get(key)!==b.querySelector('span').textContent)flashChange(b);
    if(key===focus)b.focus({preventScroll:true});
  }
}
function demoAlias(number){return activeClassEntry()?.aliases?.[String(number)]||demoAliases[String(number)]||classroomRoster?.students?.find(row=>row.number===number)?.alias||`학생 ${String(number).padStart(2,'0')}`;}
async function completeStudentHelp(number,button){
  const demo=activeClassRef==='demo';button.disabled=true;
  try{
    if(demo){const help=demoLiveStudents[number]?.help;if(help?.status!=='requested')return;const clientId=help.clientId;help.status='completed';help.completedAt=Date.now();demoLiveStudents[number].activity='helped';sendDemoToStudent(number,'demo-help-complete',{targetClientId:clientId});saveDemoPresentationState();renderClassroomList();}
    else{const entry=activeClassEntry();if(!entry)return;await classRequest(entry,`/live/students/${number}/help-complete`,{method:'POST',body:'{}'});await refreshClassroomRoster(true);}
  }catch(error){classroomStatusMessage(error.message,'error');}finally{button.disabled=false;}
}
function newClassToday(){
  // A new class starts with the default materials, without the current class's temporary plan.
  if(activeClassRef==='demo'&&demoLayer)return demoLayer.previous;
  return teacherCurrentLesson().plan?1:studentState.today;
}
function openClassDialog(mode){
  classDialogMode=mode;
  const title=document.querySelector('#classDialogTitle');
  title.dataset.today=String(newClassToday());
  title.textContent=mode==='create'?`내 학급 만들기 · 기본 교안 ${title.dataset.today}차시`:'학생 추가';
  document.querySelector('#classCreateSubmit').textContent=mode==='create'?'학급 만들기':'학생 추가';document.querySelector('#classLabelInput').closest('label').classList.toggle('hidden',mode==='add');document.querySelector('#classCountInput').value='6';document.querySelector('#classCreateError').textContent='';document.querySelector('#createClassDialog').showModal();}
function rosterStatusFor(attempts,lesson){const target=attempts.filter(item=>item.lesson===lesson);return statusFor(target);}
function copyPersonalLink(number){const entry=activeClassEntry();if(!entry)return showToast('실제 학급을 먼저 선택해 주세요.');const student=entry.students.find(item=>item.number===number);if(!student?.token)return rotatePersonalLink(number);const today=entry.today||studentState.today;const url=new URL(location.href);url.search='';url.hash=new URLSearchParams({today:String(today),token:student.token}).toString();copyText(url.toString()).then(()=>showToast(`${number}번 학생 링크를 복사했어요. 본인에게만 보내세요.`)).catch(()=>showToast('링크를 복사하지 못했어요. 다시 눌러 주세요.'));}
async function copyText(text){if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(text);const temp=document.createElement('textarea');temp.value=text;temp.style.position='fixed';temp.style.opacity='0';document.body.append(temp);temp.select();document.execCommand('copy');temp.remove();}
async function rotatePersonalLink(number){const entry=activeClassEntry();try{const data=await classRequest(entry,`/students/${number}/link`,{method:'POST'});const student=entry.students.find(item=>item.number===number);if(student)student.token=data.token;saveClassEntries();return copyPersonalLink(number);}catch(error){showToast(error.message);}}
function onRosterChange(event){const input=event.target.closest('[data-alias]');if(!input)return;const value=input.value.trim();if(hasPersonalInfo(value)){input.value='';showToast('실명·연락처 대신 기기에서만 알아볼 별칭을 적어 주세요.');return;}const entry=activeClassEntry();if(!entry)return;entry.aliases ||= {};if(value)entry.aliases[input.dataset.alias]=value;else delete entry.aliases[input.dataset.alias];saveClassEntries();renderClassroomList();}
const followupPending=new Set();
async function toggleStudentFollowup(number){
  const entry=activeClassEntry(),ref=activeClassRef,lesson=selectedRosterLesson();
  const row=classroomRoster?.students.find(s=>s.number===number);
  if(row?.status!=='supplement'||!row.attemptCount)return;
  const key=[ref,lesson,number].join('-');if(followupPending.has(key))return;
  const next=!row.followup;
  const dialog=document.querySelector('#classStudentDialog');
  const fromDetail=dialog.open && selectedClassStudent===number;
  followupPending.add(key);
  try{
    if(entry)await classRequest(entry,'/students/'+number+'/followup',{method:'PATCH',body:JSON.stringify({lesson,followup:next})});
    else demoFollowups[number+':'+lesson]=next;
    if(ref!==activeClassRef||lesson!==selectedRosterLesson()||currentTeacherPanel!=='classroom')return;
    if(entry){
      const current=classroomRoster?.students.find(r=>r.number===number);
      if(current){
        current.followup=next;
        current.reviewedLessons=(current.reviewedLessons||[]).filter(n=>n!==lesson);
        if(next)current.reviewedLessons.push(lesson);
      }
      rosterRequest++;
    }else classroomRoster.students=demoRows(lesson);
    renderClassroomList();
    if(fromDetail&&dialog.open&&selectedClassStudent===number){
      if(reviewTour&&next){
        const remaining=visibleReviews;
        const others=detailList.filter(n=>remaining.includes(n));
        if(others.length){detailList=others;openStudentDetail(others[0],true);}
        else{dialog.close();showToast('보충 확인을 마쳤어요.');}
      }else openStudentDetail(number,true);
    }else if(!dialog.open)showToast(number+'번 · '+(next?'보충 확인 완료':'보충 확인 해제'));
  }catch(error){showToast(error.message);}finally{followupPending.delete(key);}
}
// Polling can change the open student's result or help request. Leave the
// dialog alone for unrelated updates and while the teacher edits an alias.
function detailSnapshot(row){
  const {help,attempts,reviewedLessons}=chartStudent(row);
  return JSON.stringify([help,attempts,reviewedLessons,row.status,row.followup,classroomRoster.materialsAppliedAt,selectedRosterLesson()]);
}
function syncOpenDetail(){
  const dialog=document.querySelector('#classStudentDialog');
  if(!dialog?.open||document.activeElement?.id==='detailAlias')return;
  const number=selectedClassStudent;
  if(followupPending.has([activeClassRef,selectedRosterLesson(),number].join('-')))return;
  const row=classroomRoster.students.find(r=>r.number===number);
  if(!row){dialog.close();return;}
  const remaining=reviewTour?detailList.filter(n=>visibleReviews.includes(n)):detailList;
  if(remaining.length===detailList.length&&dialog._snapshot===detailSnapshot(row))return;
  detailList=remaining;
  if(reviewTour&&!remaining.includes(number)){
    if(remaining.length)openStudentDetail(remaining[0],true);
    else{dialog.close();showToast('목록에 남은 보충 확인이 없어요.');}
    return;
  }
  const detail=document.querySelector('#studentDetailContent');
  const top=detail.scrollTop,outer=dialog.scrollTop;
  const active=document.activeElement;
  const target=['[data-page="-1"]','[data-page="1"]','.detail-help button','[data-open-materials]','.followup-action','.evaluate-row select','.evaluate-row .insight-control','.insight-clear','.insight-top button']
    .find(selector=>active?.matches(selector));
  const disclosures=[...detail.querySelectorAll('.student-extra')].map(item=>item.open);
  openStudentDetail(number,true,true);
  detail.querySelectorAll('.student-extra').forEach((item,i)=>item.open=Boolean(disclosures[i]));
  detail.scrollTop=top;dialog.scrollTop=outer;
  if(target){
    const next=dialog.querySelector(target+':enabled')||dialog.querySelector('[data-close-dialog]');
    next?.focus({preventScroll:true});
  }
}
function openStudentDetail(number,navigate=false,refresh=false){
  if(!navigate){reviewTour=false;detailList=visibleStudents.includes(number)?visibleStudents:[number];}
  const pager=document.querySelector('#detailPaging');
  const i=detailList.indexOf(number);
  pager.innerHTML=`<button type="button" ${i<1?'disabled':''} data-page="-1">‹ 이전</button><span>${reviewTour?'보충 확인':'학생 기록'}  ·  ${i+1} / ${detailList.length}</span><button type="button" ${i+1>=detailList.length?'disabled':''} data-page="1">다음 ›</button>`;
  pager.onclick=e=>{const step=e.target.closest('[data-page]');if(!step)return;
    const to=detailList[i+Number(step.dataset.page)];if(to)openStudentDetail(to,true);};
  selectedClassStudent=number;const entry=activeClassEntry();const row=classroomRoster?.students.find(item=>item.number===number);if(!row)return;
  const lessonNumber=selectedRosterLesson();const materials=classroomRoster?.materials||lessons;const selectedLesson=materials[lessonNumber-1]||lessons[lessonNumber-1];const history=row.history||row.attempts||[];const attempts=history.filter(item=>item.lesson===lessonNumber);const latest=attempts.at(-1);const alias=entry?.aliases?.[String(number)]||(!entry&&demoAliases[number])||row.alias||'';
  const visibleName=alias||`학생 ${String(number).padStart(2,'0')}`;const picked=latest?selectedLesson.assessment.options[latest.choiceIndex]||'선택 보기':'';const answerLine=latest?`${escapeHTML(picked)} · ${latest.correct?'정답':'오답'}`:'미응시';
  const canFollowup=row.status==='supplement'&&attempts.length>0;const currentInfo=classStatusInfo(row.status,row.followup);
  document.querySelector('#studentDetailEyebrow').textContent=`${entry?entry.label:'시연'} · 교사용`;document.querySelector('#studentDetailTitle').textContent=`${String(number).padStart(2,'0')} ${visibleName}`;
  const prompt=teacherPrompt(lessonNumber,selectedLesson);
  const historyRows=materials.map((lesson,index)=>{
    const lessonNumberForRow=index+1;const records=history.filter(attempt=>attempt.lesson===lessonNumberForRow);const status=rosterStatusFor(history,lessonNumberForRow);const followup=lessonNumberForRow===lessonNumber?row.followup:row.reviewedLessons?.includes(lessonNumberForRow);const result=classStatusInfo(status,followup);
    return `<article class="history-row"><div><strong>${sequenceLabel(lesson,index)} · ${escapeHTML(lesson.title)}</strong><p>${escapeHTML(lesson.assessment.question)}</p>${records.length?records.map((attempt,i)=>`<small>${i+1}회째 · ${escapeHTML(lesson.assessment.options[attempt.choiceIndex]||'보기')} · ${attempt.correct?'정답':'오답'} · ${fmtRecent(attempt.at)}</small>`).join(''):'<small>미응시</small>'}</div><span class="status-pill ${result.className}">${result.label}</span></article>`;
  }).join('');
   document.querySelector('#studentDetailContent').innerHTML=`<div id="studentLearningChart" class="student-learning-chart"></div><section class="detail-focus"><div class="detail-current-head"><span class="status-pill ${currentInfo.className}">${currentInfo.label}</span><strong>${sequenceLabel(selectedLesson,lessonNumber-1)} · ${escapeHTML(selectedLesson.title)}</strong></div><div class="detail-question-answer"><p><b>문항</b>${escapeHTML(selectedLesson.assessment.question)}</p><p><b>${latest?'학생 답':'응답 상태'}</b>${answerLine}</p></div>${row.status==='supplement'?`<p class="detail-hint"><b>힌트</b>${escapeHTML(selectedLesson.assessment.hint)}</p>`:''}<p class="detail-prompt"><b>추천 질문</b>${escapeHTML(prompt)}</p><div class="detail-actions"><button type="button" class="row-action" data-open-materials="${lessonNumber}">수업 자료</button>${canFollowup?`<button class="row-action followup-action" type="button" data-toggle-followup="${number}">${row.followup?'보충 확인 취소':reviewTour&&detailList.length>1?'확인 후 다음 학생':'보충 확인 완료'}</button>`:''}</div><details class="student-extra"><summary>별칭 바꾸기</summary><label class="detail-alias-edit">별칭<input id="detailAlias" maxlength="16" placeholder="예: 솔방울" value="${escapeHTML(alias)}"/></label><p class="detail-privacy-note">실명 대신 별칭만 사용하세요. 이 기기에만 저장돼요.</p></details></section><details class="student-extra"><summary>차시별 응답 기록</summary><div class="student-history">${historyRows}</div></details>`;
  if(window.GreenCharts)window.GreenCharts.renderStudent(document.querySelector('#studentLearningChart'),{
    lessons:materials.map((item,index)=>({id:index+1,sequence:item.plan?.sequence,title:item.title})),student:chartStudent(row),selected:lessonNumber});
  mountInsight(document.querySelector('#studentLearningChart'),{materials:insightMaterials(),students:[chartStudent(row)],selected:lessonNumber,ref:activeClassRef,student:number});
  document.querySelector('#studentDetailContent').querySelector('[data-toggle-followup]')?.addEventListener('click',()=>toggleStudentFollowup(number));
  document.querySelector('#studentDetailContent').querySelector('[data-open-materials]')?.addEventListener('click',()=>{
    if(selectedLesson.plan||lessonDiffers(selectedLesson,lessons[lessonNumber-1])){
      openSource(lessonNumber-1,'',selectedLesson);return;
    }
    currentTeacherLesson=lessonNumber-1;teacherEditTab='core';currentTeacherPanel='materials';document.querySelector('#classStudentDialog').close();renderTeacherPanel();});
  document.querySelector('#detailAlias').addEventListener('change',event=>{const value=event.target.value.trim();if(hasPersonalInfo(value)){event.target.value=alias;showToast('실명·연락처 대신 기기에서만 알아볼 별칭을 적어 주세요.');return;}if(entry){entry.aliases||={};if(value)entry.aliases[String(number)]=value;else delete entry.aliases[String(number)];saveClassEntries();}else demoAliases[String(number)]=value;document.querySelector('#studentDetailTitle').textContent=`${String(number).padStart(2,'0')} ${value||`학생 ${String(number).padStart(2,'0')}`}`;renderClassroomList();});
  const dialog=document.querySelector('#classStudentDialog');
  dialog._snapshot=detailSnapshot(row);
  const detail=document.querySelector('#studentDetailContent');
  const focus=detail.querySelector('.detail-focus');
  detail.prepend(focus);detail.scrollTop=0;
  const live=liveInfoForRow(row,!entry);
  if((entry?classroomRoster.live?.active:demoLiveActive)&&live.help==='requested'){
    const notice=document.createElement('div');notice.className='detail-help';
    notice.textContent=live.helpReason==='confused'?'조금 헷갈려요':'선생님 도움이 필요해요';
    const done=document.createElement('button');done.type='button';done.className='row-action';
    done.textContent='도움 완료';
    done.onclick=()=>completeStudentHelp(number,done);
    notice.append(done);focus.prepend(notice);
  }else if((entry?classroomRoster.live?.active:demoLiveActive)&&live.help==='completed'){
    const notice=document.createElement('div');notice.className='detail-help resolved';
    notice.textContent='✓ 도움 완료';focus.prepend(notice);
  }
  if(refresh)return;
  if(navigate)flashChange(focus);
  if(!dialog.open){dialog.showModal();keepSafetyRequestsVisible(dialog);}
  dialog.scrollTop=0;if(reviewTour)detail.querySelector('.followup-action')?.focus({preventScroll:true});
}
function teacherPrompt(lessonNumber,lesson=lessons[lessonNumber-1]){
  if(lesson.nextPrompt)return lesson.nextPrompt;
  if(lesson.keySentence===DEFAULT_LESSONS[lessonNumber-1].keySentence){
    return ['연못의 물과 수련은 어떻게 다를까?','메뚜기 → 개구리에서 누가 누구를 먹을까?','개구리에 두 화살표가 모이는 까닭은 뭘까?','연못에 쓰레기가 쌓이면 무엇이 달라질까?','우리 반에서 실천할 행동 한 가지와 그 까닭은?'][lessonNumber-1];
  }
  return `“${shortText(lesson.keySentence,72)}”를 네 말로 설명해 볼래?`;
}
async function createOrAddClassStudents(event){event.preventDefault();if(guidedVisit)return;const error=document.querySelector('#classCreateError');error.textContent='';const count=Number(document.querySelector('#classCountInput').value);if(!Number.isInteger(count)||count<1||count>80){error.textContent='인원은 1~80명으로 입력해 주세요.';return;}const label=document.querySelector('#classLabelInput').value.trim()||`내 학급 ${classEntries.length+1}`;if(classDialogMode==='create'&&hasPersonalInfo(label)){error.textContent='연락처나 실명 대신 기기에서만 알아볼 별칭을 사용해 주세요.';return;}const button=document.querySelector('#classCreateSubmit');button.disabled=true;try{if(classDialogMode==='create'){const response=await fetch('/api/classes',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({count,today:Number(document.querySelector('#classDialogTitle').dataset.today)})});const data=await response.json();if(!response.ok)throw new Error(data.error||'학급을 만들지 못했어요.');const item={id:data.classId,managementKey:data.managementKey,today:data.today,label,students:data.students,aliases:{}};if(activeClassRef==='demo'&&demoLiveActive)endDemoPresentation();
  classroomSearchText='';classroomStatusFilter='all';classroomLiveFilter='all';
  studentState.today=item.today;currentTeacherLesson=item.today-1;
  classroomLessonFilter=quizLessonFor(DEFAULT_LESSONS,item.today);
  classEntries.push(item);activeClassRef=item.id;plannerView.ref=item.id;plannerView.id=null;localStorage.setItem(CLASS_ACTIVE_KEY,activeClassRef);saveClassEntries();document.querySelector('#createClassDialog').close();renderTeacherPanel();}else{const entry=activeClassEntry();const data=await classRequest(entry,'/students',{method:'POST',body:JSON.stringify({count})});entry.students.push(...data.students);saveClassEntries();document.querySelector('#createClassDialog').close();renderTeacherPanel();}showToast('명단에서 학생별 링크를 복사해 각자에게 보내세요.');}catch(err){error.textContent=err.message;}finally{button.disabled=false;}}
async function applyMaterialsToClass(){
  const entry=activeClassEntry();
  const button=document.querySelector('#applyClassMaterials');
  if(!entry||!button||button.disabled||materialStatus(classroomRoster,lessons,lessonDiffers).disabled)return;
  const changed=lessons.flatMap((lesson,i)=>lessonDiffers(classroomRoster.materials[i],lesson)?[i+1]:[]);
  const detail=changed.length?'바뀌는 교안 · '+changed.map(n=>n+'차시').join(', '):'기본 교안과 내용이 같습니다.';
  if(!window.confirm(`‘${entry.label||'우리 반'}’에 이 기기의 ${lessons.length}개 차시 교안과 퀴즈를 모두 적용할까요?\n${detail}\n저장하지 않은 변경 내용은 제외됩니다.`))return;
  button.disabled=true;
  button.textContent='적용 중…';
  const current=()=>activeClassEntry()===entry&&button.isConnected&&currentTeacherPanel==='classroom';
  try{
    const response=await classRequest(entry,'/materials',{method:'POST',body:JSON.stringify({lessons})});
    if(!current())return;
    delete document.querySelector('#classroomLesson').dataset.manual;
    await refreshClassroomRoster(true);
    if(!current())return;
    if(!document.querySelector('#classroomSyncStatus')?.classList.contains('error'))
      classroomStatusMessage(`교안 적용 완료 · ${fmtRecent(response.at)}`,'online');
    showToast('교안과 퀴즈를 학급에 적용했어요.');
  }catch(error){if(current())showToast(error.message);}
  finally{if(current())updateMaterialButton();}
}
function updateMaterialButton(){
  const button=document.querySelector('#applyClassMaterials');
  if(!button)return;
  const state=materialStatus(classroomRoster,lessons,lessonDiffers);
  button.disabled=state.disabled;
  button.title=state.hint||'';
  button.classList.toggle('needs-sync',state.changed);
  button.textContent=state.label;
}
async function loadLinkedStudent(token){
  setReviewAvailable(false);
  closeCatchup();
  if(token!==linkedSessionToken)reviewProgress.clear();
  try{const response=await fetch('/api/student/session',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token})});const info=await response.json();if(!response.ok)throw new Error(info.error||'개인 링크를 확인하지 못했어요.');
    clearThinking();resetTopic();summaryCursor=null;quizLessonIndex=null;
    await switchLinkedPushAccount(token);if(linkedSessionToken&&linkedSessionToken!==token)garden.reset();linkedSessionToken=token;linkedSessionInfo=info;linkedHelpState=null;sessionStorage.removeItem('choroki-anonymous-progress-v1');notificationOptIn=sessionStorage.getItem('choroki-live-notification-opt-in')==='yes';document.querySelector('#chatMessages').replaceChildren();chatOpen=false;linkedAttemptId=null;currentLinkedLiveId=null;liveJoined=false;liveShareStatus=false;
    if(Array.isArray(info.lessons)&&info.lessons.length===5)lessons=info.lessons.map((lesson,index)=>({...structuredClone(DEFAULT_LESSONS[index]),...lesson,assessment:{...DEFAULT_LESSONS[index].assessment,...lesson.assessment,answer:-1,explanation:''}}));
    else { lessons=structuredClone(DEFAULT_LESSONS);lessons[info.quizLesson-1].assessment={...lessons[info.quizLesson-1].assessment,...info.quiz,answer:-1,explanation:''}; }
    studentState.today=info.today;studentState.last=info.today<=2?0:info.today-2;studentState.quizPassed=false;studentState.joined=false;studentState.reflection='';studentState.helpNote='';
    document.body.classList.add('linked-student-mode');
    renderStudent();enterChat();setReviewAvailable(true);setLinkedStatus('퀴즈 결과는 선생님께 보여요.');await refreshPushState();startLinkedLivePolling();
  }catch(error){document.querySelector('#startScreen').classList.remove('hidden');document.querySelector('#chatScreen').classList.add('hidden');document.querySelector('.app-shell').classList.remove('chat-active');showToast(error.message);}
}
function setLinkedStatus(text,failed=false){const node=document.querySelector('#privateLinkStatus');if(!linkedSessionToken)return;node.classList.remove('hidden');node.textContent=text;node.classList.toggle('is-failed',failed);}
const LINKED_CONTEXT_DB='choroki-linked-context-v1';
function openLinkedContextDb(){return new Promise((resolve,reject)=>{if(!('indexedDB'in window)){reject(new Error('저장 기능을 지원하지 않아요.'));return;}const request=indexedDB.open(LINKED_CONTEXT_DB,1);request.onupgradeneeded=()=>request.result.createObjectStore('context');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function getSavedLinkedToken(){try{const db=await openLinkedContextDb();return await new Promise((resolve,reject)=>{const request=db.transaction('context','readonly').objectStore('context').get('current-token');request.onsuccess=()=>resolve(typeof request.result==='string'?request.result:null);request.onerror=()=>reject(request.error);});}catch{return null;}}
async function saveLinkedToken(token){try{const db=await openLinkedContextDb();await new Promise((resolve,reject)=>{const request=db.transaction('context','readwrite').objectStore('context').put(token,'current-token');request.onsuccess=resolve;request.onerror=()=>reject(request.error);});return true;}catch{return false;}}
async function clearSavedLinkedToken(){try{const db=await openLinkedContextDb();await new Promise((resolve,reject)=>{const request=db.transaction('context','readwrite').objectStore('context').delete('current-token');request.onsuccess=resolve;request.onerror=()=>reject(request.error);});}catch{}}
async function pushApi(action,extra={}){if(!linkedSessionToken)throw new Error('개인 링크가 연결되지 않았어요.');const response=await fetch('/api/student/push',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,action,...extra})});const data=await response.json();if(!response.ok)throw new Error(data.error||'수업 알림 설정을 확인하지 못했어요.');return data;}
async function detachLocalPushForToken(token){try{if(!('serviceWorker'in navigator)||!('PushManager'in window))return;const registration=serviceWorkerRegistration||await navigator.serviceWorker.ready;const subscription=await registration.pushManager.getSubscription();if(!subscription)return;await fetch('/api/student/push',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token,action:'unsubscribe',endpoint:subscription.endpoint})});await subscription.unsubscribe();}catch{}}
async function switchLinkedPushAccount(token){const previous=await getSavedLinkedToken();if(previous&&previous!==token){await detachLocalPushForToken(previous);sessionStorage.removeItem('choroki-live-notification-opt-in');notificationOptIn=false;pushState='idle';localPushSubscriptionExists=false;linkedContextChannel?.postMessage({type:'PUSH_ACCOUNT_SWITCHED'});}linkedContextPersisted=await saveLinkedToken(token);}
function appServerKeyBytes(value){const padding='='.repeat((4-value.length%4)%4);const base64=(value+padding).replace(/-/g,'+').replace(/_/g,'/');return Uint8Array.from(atob(base64),char=>char.charCodeAt(0));}
async function refreshPushState(){const button=document.querySelector('#enableLiveNotification');if(!linkedSessionToken){pushState='idle';localPushSubscriptionExists=false;button.textContent='개인 링크에서 알림 켜기';return;}if(!linkedContextPersisted){pushState='unsupported';localPushSubscriptionExists=false;button.textContent='기기 저장 미지원 · 탭 열어두기';return;}if(!window.isSecureContext||!('Notification'in window)||!('serviceWorker'in navigator)||!('PushManager'in window)){pushState='unsupported';localPushSubscriptionExists=false;button.textContent='푸시 미지원 · 탭 열어두기';return;}if('Notification'in window&&Notification.permission==='denied'){pushState='denied';button.textContent='권한 거절 · 탭 알림 사용';return;}try{serviceWorkerRegistration ||= await navigator.serviceWorker.ready;const subscription=await serviceWorkerRegistration.pushManager.getSubscription();if(!subscription){localPushSubscriptionExists=false;pushState='idle';button.textContent='수업 알림 켜기';return;}localPushSubscriptionExists=true;const result=await pushApi('status',{endpoint:subscription.endpoint});pushState=result.subscribed?'enabled':'idle';if(!result.subscribed)localPushSubscriptionExists=false;button.textContent=result.subscribed?'수업 알림 끄기':'수업 알림 켜기';}catch{pushState='error';button.textContent='푸시 연결 실패 · 다시 설정';}}
function pushFallbackMessage(){if(pushState==='enabled')return '수업 알림 켜짐 · 탭이 닫혀도 알림을 받을 수 있어요.';if(pushState==='denied')return '브라우저 권한이 거절됐어요 · 이 탭을 열어 두면 수업 배너를 볼 수 있어요.';if(pushState==='unsupported')return '이 브라우저나 접속 환경은 푸시를 지원하지 않아요 · 탭을 열어 두세요.';if(pushState==='error')return '푸시 연결에 실패했어요 · 이 탭의 수업 배너는 계속 확인할 수 있어요.';return '탭을 닫으면 수업 알림을 받을 수 없어요. 원하면 알림을 켜 주세요.';}
async function showLiveNotification(lesson){try{const options={body:`${sequenceLabel(lessons[lesson-1],lesson-1)} 수업에 초록이와 함께해요.`,tag:`choroki-class-start-${currentLinkedLiveId}`,renotify:false,silent:true,data:{type:'class-start',lesson,startedAt:Number(currentLinkedLiveId)}};if(!serviceWorkerRegistration&&'serviceWorker'in navigator)serviceWorkerRegistration=await navigator.serviceWorker.ready;if(serviceWorkerRegistration?.showNotification)await serviceWorkerRegistration.showNotification('수업이 시작됐어요',options);else if('Notification'in window&&Notification.permission==='granted')new Notification('수업이 시작됐어요',options);}catch{}}
const shareButton=document.querySelector('#chatShare');
const shareDialog=document.querySelector('#chatShareDialog');
let shareSession=null;
function chatPlaceholder(){
  return {open:'궁금한 걸 물어봐',lesson:'수업에서 궁금한 걸 물어봐',pause:'퀴즈는 계속 풀 수 있어'}[chatState.mode];
}
function applyStudentChat(policy,startedAt,joined){
  const before=chatState;
  const mode=policy?.mode||'open';
  chatState={mode,sharing:Boolean(joined&&policy?.sharing),epoch:policy?.epoch||0,startedAt:startedAt||null,joined:Boolean(joined)};
  if(before.startedAt!==chatState.startedAt||before.epoch!==chatState.epoch||mode!==before.mode){
    previousFree='';previousExplanation=null;recalledLesson=null;
    if(before.startedAt!==chatState.startedAt)notebook.clear();
    else notebook.refresh();
    if(shareDialog.open)shareDialog.close('cancel');
  }
  const controls=document.querySelector('#studentChatControls');
  controls.dataset.mode=mode;
  document.querySelector('#studentChatMode').textContent={open:'자유 대화',lesson:'수업 질문만',pause:'AI 일시정지'}[mode];
  shareButton.hidden=!chatState.joined;
  shareButton.setAttribute('aria-pressed',String(chatState.sharing));
  shareButton.textContent=chatState.sharing?'대화 공유 중 · 끄기':'선생님과 대화 공유';
  if(before.mode===mode)return;
  const paused=mode==='pause';
  const input=document.querySelector('#studentQuestion');
  if(questionInFlight){
    questionController?.abort();questionController=null;questionInFlight=false;
    document.querySelector('.question-pending')?.remove();
  }
  input.disabled=paused;
  input.placeholder=chatPlaceholder();
  for(const el of document.querySelectorAll('.send-button,#drawQuestion,#askSolarExample'))el.disabled=paused;
  if(paused||before.mode==='pause'){
    if(paused)leaveMystery();
    setSuggestions(initialSuggestions());
  }
}
async function changeChatShare(share){
  const {startedAt,joined}=chatState;
  if(!joined||!startedAt)return;
  if(isDemoStudentWindow){
    if(!sendDemoChatShare(share))showToast('시연 연결을 확인해 주세요.');
    return;
  }
  shareButton.disabled=true;
  try{
    const data=await linkedLiveRequest('chat-share',{startedAt,share});
    if(data.startedAt===chatState.startedAt&&chatState.joined){
      livePollVersion++;applyStudentChat(data.chat,data.startedAt,true);
    }
  }catch(error){showToast(error.message);pollLinkedLive();}
  finally{shareButton.disabled=false;}
}
shareButton.addEventListener('click',()=>{
  if(chatState.sharing)return changeChatShare(false);
  shareSession=chatState.startedAt;shareDialog.returnValue='cancel';shareDialog.showModal();
});
shareDialog.addEventListener('close',()=>{
  if(shareDialog.returnValue==='yes'&&shareSession===chatState.startedAt)changeChatShare(true);
});
async function privateGuardCheck(question){return linkedLiveRequest('guard',{question});}
async function linkedLiveRequest(action,extra={}){if(!linkedSessionToken)throw new Error('개인 링크가 연결되지 않았어요.');const response=await fetch('/api/student/live',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,action,...extra})});const data=await response.json();if(!response.ok)throw new Error(data.error||'수업 상태를 확인하지 못했어요.');return data;}
function setLiveInvite(active,lesson){const banner=document.querySelector('#liveInviteBanner');if(!banner)return;if(isDemoStudentWindow&&chatOpen){banner.classList.add('hidden');return;}banner.classList.toggle('hidden',!active);if(!active)return;if(isDemoStudentWindow){document.querySelector('#liveInviteTitle').textContent='수업이 시작됐어요';document.querySelector('#liveInviteText').textContent=`${sequenceLabel(lessons[lesson-1],lesson-1)} 시연 수업 · 선생님과 이 창에서만 주고받아요.`;document.querySelector('.share-status-choice').classList.add('hidden');document.querySelector('#joinLiveClass').classList.add('hidden');document.querySelector('#enableLiveNotification').classList.add('hidden');document.querySelector('#demoOpenChatFromBanner').classList.remove('hidden');return;}document.querySelector('#liveInviteTitle').textContent=liveJoined?'수업에 함께하고 있어요':'수업이 시작됐어요';document.querySelector('#liveInviteText').textContent=`${sequenceLabel(lessons[lesson-1],lesson-1)} 수업 · 화면 상태 공유는 선택이에요. ${pushFallbackMessage()}`;document.querySelector('#joinLiveClass').textContent=liveJoined?'나가기':'참여하기';document.querySelector('#shareLiveStatus').checked=liveShareStatus;document.querySelector('#demoOpenChatFromBanner').classList.add('hidden');document.querySelector('.share-status-choice').classList.remove('hidden');document.querySelector('#joinLiveClass').classList.remove('hidden');document.querySelector('#enableLiveNotification').classList.remove('hidden');}
  async function pollLinkedLive(){if(!linkedSessionToken)return;const version=++livePollVersion;
    try{const data=await linkedLiveRequest('poll',{visibility:document.visibilityState==='visible'?'visible':'hidden'});
    if(version!==livePollVersion)return;
    if(Number.isInteger(data.lesson)&&(data.lesson!==linkedSessionInfo?.today || (data.materialsAppliedAt??null)!==(linkedSessionInfo?.materialsAppliedAt??null))){
      stopLinkedLivePolling();
      await loadLinkedStudent(linkedSessionToken);
      return;
    }
    if(!data.active){applyStudentChat(null,null,false);const hadSession=Boolean(currentLinkedLiveId);currentLinkedLiveId=null;liveJoined=false;liveShareStatus=false;linkedHelpState=null;setLiveInvite(false);updateStudentHelpPanel();document.querySelector('#teacherNudgeBanner').classList.add('hidden');if(hadSession)setLinkedStatus('수업이 끝났어요. 초록이 대화와 퀴즈는 계속 이용할 수 있어요.');return;}
    applyStudentChat(data.chat,data.startedAt,data.joined);
    const id=String(data.startedAt);if(currentLinkedLiveId!==id){currentLinkedLiveId=id;liveJoined=Boolean(data.joined);liveShareStatus=Boolean(data.shared);setLiveInvite(true,data.lesson);if(notificationOptIn&&pushState!=='enabled'&&!localPushSubscriptionExists&&'Notification'in window&&Notification.permission==='granted'&&lastNotificationSession!==id){lastNotificationSession=id;await showLiveNotification(data.lesson);}}else{liveJoined=Boolean(data.joined);liveShareStatus=Boolean(data.shared);setLiveInvite(true,data.lesson);}linkedHelpState=data.help||null;updateStudentHelpPanel();updateSafetyReceipt(data.safety);if(data.nudge&&data.nudge.id!==lastStudentNudgeId){lastStudentNudgeId=data.nudge.id;showTeacherNudge(data.nudge);}if(liveJoined)setLinkedStatus(liveShareStatus?'수업 참여 중 · 화면 상태와 주제 밖 안내 횟수 공유 중':'수업 참여 중 · 상태는 공유하지 않아요.');}catch{setLinkedStatus('실시간 연결을 확인할 수 없어요. 수업 대화와 퀴즈는 계속 이용할 수 있어요.',true);}}
function startLinkedLivePolling(){stopLinkedLivePolling();if(!linkedSessionToken)return;pollLinkedLive();livePollTimer=setInterval(pollLinkedLive,6500);}
function stopLinkedLivePolling(){livePollVersion++;if(livePollTimer){clearInterval(livePollTimer);livePollTimer=null;}}
// Only the child's deliberate click sends a signal. No message text leaves the device.
function supportSession(){
  if(isDemoStudentWindow)return demoStudentActive?demoStudentPolicy?.startedAt:null;
  return linkedSessionToken&&liveJoined&&currentLinkedLiveId?Number(currentLinkedLiveId):null;
}
let safetyReceipt=null;
function updateSafetyReceipt(signal,accepted=false){
  const receipt=safetyReceipt;
  if(!receipt)return;
  if(!receipt.note.isConnected){safetyReceipt=null;return;}
  if(receipt.session!==supportSession()){
    receipt.note.textContent='수업 연결이 끝나 확인할 수 없어. 가까운 어른에게 직접 말해 줘.';
    receipt.button.hidden=true;
    safetyReceipt=null;
    return;
  }
  // A poll can still carry the previous request while a new one is in flight.
  if(!signal?.id||receipt.seen||(!receipt.id&&!accepted)||(receipt.id&&receipt.id!==signal.id))return;
  receipt.id=signal.id;
  receipt.seen=signal.status==='seen';
  receipt.button.hidden=true;
  receipt.note.textContent=isDemoStudentWindow
    ?(signal.status==='seen'?'시연 교사 화면에서 확인했어.':'시연 교사 화면에 표시됐어.')+' 실제 선생님께는 보내지 않았어.'
    :signal.status==='seen'?'선생님이 요청을 확인했어. 가까운 어른에게도 직접 알려 줘.'
      :'선생님 화면에 요청을 보냈어. 아직 확인 전이야. 기다리지 말고 가까운 어른에게 알려 줘.';
}
async function requestSafety(button,note,session){
  if(button.disabled||!button.isConnected)return;
  if(!session||supportSession()!==session){
    note.textContent='수업 연결이 바뀌어 보내지 않았어. 가까운 어른에게 바로 알려 줘.';
    button.hidden=true;return;
  }
  button.disabled=true;
  const receipt={button,note,session};
  safetyReceipt=receipt;
  note.textContent='연결을 확인하고 있어. 기다리지 말고 가까운 어른에게 알려 줘.';
  const failed=()=>{
    if(safetyReceipt!==receipt||receipt.id||!note.isConnected)return;
    note.textContent=(isDemoStudentWindow?'시연 연결을 확인할 수 없어. 실제 전송은 없어.':'전달 여부를 확인할 수 없어.')+' 가까운 어른에게 직접 알려 줘.';
    button.disabled=false;
  };
  setTimeout(failed,6500);
  try{
    if(isDemoStudentWindow){
      demoStudentChannel.postMessage({type:'demo-safety',studentNumber:demoStudentNumber,
        clientId:demoStudentClientId,sessionId:demoStudentSessionId,startedAt:session});
      return;
    }
    const result=await linkedLiveRequest('safety',{startedAt:session});
    if(safetyReceipt!==receipt||receipt.id)return;
    if(!result.active||!result.safety?.id)return failed();
    updateSafetyReceipt(result.safety,true);
  }catch{failed();}
}
function showStudentSupport(kind){
  if(!chatOpen)enterChat();
  if(!chatOpen)return;
  if(questionInFlight)resetTopic();
  markChatInteracted();
  document.querySelector('.chat-avatar').innerHTML=garden.face('comfort');
  leaveMystery();previousFree='';previousExplanation=null;lastTopic='';previousCoaching=false;
  const bubble=addMessage(supportMessage[kind],'bot',{sproutMood:'comfort'});
  bubble.classList.add('student-support');
  const note=document.createElement('p');
  note.setAttribute('role','status');
  const session=supportSession();
  const safety=kind==='safety';
  const label=safety?'지금 안전 확인이 필요해요':'도와주세요';
  if(session){
    note.textContent=isDemoStudentWindow
      ?'이곳은 시연이야. 가상 교사 화면에만 표시돼. 실제 선생님께는 보내지 않아.'
      :'버튼을 눌러야 선생님의 수업 화면에 네 번호와 “'+label+'”가 떠. 네가 쓴 말은 보내지 않아.';
    const button=document.createElement('button');
    button.type='button';
    button.textContent=isDemoStudentWindow?(safety?'시연 · 안전 확인 요청':'시연 · 도움 요청')
      :(safety?'선생님께 지금 도움 요청':'선생님께 도움 요청');
    button.onclick=async()=>{
      if(safety)return requestSafety(button,note,session);
      if(session!==supportSession()){note.textContent='수업이 바뀌어 보내지 않았어.';return;}
      button.disabled=true;
      const sent=await requestStudentHelp('teacher');
      button.disabled=false;
      note.textContent=isDemoStudentWindow?'시연용 요청이야. 실제 전송은 없어.':
        sent?'선생님 화면에 도움을 요청했어.':'전달 여부를 확인할 수 없어. 선생님께 직접 말해 줘.';
    };
    bubble.append(note,button);
  }else{
    note.textContent=linkedSessionToken
      ?'아직 보내지 않았어. 수업에 참여한 뒤 위의 도움 요청을 누를 수 있어.'
      :'체험 화면에서는 선생님께 보내지 않아. 도움이 필요하면 가까운 어른에게 직접 말해 줘.';
    bubble.append(note);
  }
  if(!document.querySelector('#chatMessages .quiz-option:enabled'))setSuggestions([]);
  scrollChatToLatest();
}
const safetyChoice=document.createElement('button');
safetyChoice.type='button';safetyChoice.textContent='지금 안전이 걱정돼요';
safetyChoice.onclick=()=>{
  helpChoicesExpanded=false;updateStudentHelpPanel();showStudentSupport('safety');
};
document.getElementById('helpChoices').append(safetyChoice);
function updateStudentHelpPanel(){
  const panel=document.querySelector('#studentHelpPanel');if(!panel)return;
  const active=isDemoStudentWindow?demoStudentActive:Boolean(linkedSessionToken&&liveJoined&&currentLinkedLiveId);
  updateSafetyReceipt();
  panel.classList.toggle('hidden',!active);if(!active)return;
  const status=document.querySelector('#studentHelpStatus');const choices=panel.querySelector('.student-help-choices');const toggle=document.querySelector('#studentHelpToggle');
  choices?.classList.toggle('hidden',!helpChoicesExpanded);if(toggle){toggle.textContent=helpChoicesExpanded?'닫기':linkedHelpState?.status==='requested'?'요청 변경':'도움 요청';toggle.setAttribute('aria-expanded',String(helpChoicesExpanded));}
  const cancel=choices?.querySelector('[data-help-reason="alone"]');
  if(cancel)cancel.classList.toggle('hidden',linkedHelpState?.status!=='requested');
  if(linkedHelpState?.status==='requested')status.textContent=isDemoStudentWindow?'시연용 요청 · 실제 전송 없음':'도움을 요청했어. 잘 말해 줬어.';
  else if(linkedHelpState?.status==='completed')status.textContent=isDemoStudentWindow?'시연 교사 확인 · 실제 전송 없음':'선생님이 확인했어.';
  else status.textContent=helpChoicesExpanded?(isDemoStudentWindow?'시연용 · 실제 전송 없음':'네 번호와 선택한 요청만 보여.'):'';
}
async function requestStudentHelp(reason){
  helpChoicesExpanded=false;
  document.querySelector('.chat-avatar').innerHTML=garden.face('comfort');
  if(isDemoStudentWindow){demoStudentChannel?.postMessage({type:'demo-help',sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,clientId:demoStudentClientId,reason});if(reason!=='alone')linkedHelpState={status:'requested',reason};else linkedHelpState=null;updateStudentHelpPanel();return;}
  if(!linkedSessionToken||!liveJoined)return;
  try{const result=await linkedLiveRequest('help',{reason});if(!result.help&&!result.cleared)throw new Error('수업이 끝나 요청하지 못했어.');linkedHelpState=result.help||null;updateStudentHelpPanel();return true;}
  catch(error){
    setLinkedStatus(error.message,true);
    document.querySelector('#studentHelpStatus').textContent=reason==='alone'
      ?'취소 여부를 확인할 수 없어.':'전달 여부를 확인할 수 없어. 선생님께 직접 말해 줘.';
    return false;
  }
}
async function joinLiveClass(){try{if(liveJoined){await linkedLiveRequest('leave');livePollVersion++;
    applyStudentChat({...chatState,sharing:false},chatState.startedAt,false);liveJoined=false;liveShareStatus=false;linkedHelpState=null;updateStudentHelpPanel();setLiveInvite(true,studentState.today);setLinkedStatus('수업 참여를 마쳤어요. 초록이는 계속 이용할 수 있어요.');return;}const result=await linkedLiveRequest('join',{share:document.querySelector('#shareLiveStatus').checked});if(!result.active)return pollLinkedLive();livePollVersion++;
    applyStudentChat(result.chat,result.startedAt,true);liveJoined=true;liveShareStatus=result.shared;setLiveInvite(true,studentState.today);document.querySelector('#liveInviteText').textContent='초록이에게 지난 내용이나 오늘 목표를 물어볼 수 있어요.';setLinkedStatus(liveShareStatus?'수업 참여 중 · 화면 상태 공유 켜짐':'수업 참여 중 · 화면 상태 공유 꺼짐');if(!chatOpen)enterChat();updateStudentHelpPanel();}catch(error){setLinkedStatus(error.message,true);}}
async function toggleLinkedLiveShare(){if(!linkedSessionToken||!liveJoined)return;const shared=document.querySelector('#shareLiveStatus').checked;try{await linkedLiveRequest('share',{shared});liveShareStatus=shared;setLinkedStatus(shared?'수업 참여 중 · 화면 상태 공유 켜짐':'수업 참여 중 · 화면 상태 공유 꺼짐');}catch(error){document.querySelector('#shareLiveStatus').checked=!shared;setLinkedStatus(error.message,true);}}
function showTeacherNudge(nudge){const banner=document.querySelector('#teacherNudgeBanner');banner.dataset.nudgeId=nudge.id;banner.classList.add('hidden');showNudgeInChat(nudge.message,{demo:false,nudgeId:nudge.id});}
async function acknowledgeTeacherNudge(){const banner=document.querySelector('#teacherNudgeBanner');const nudgeId=banner.dataset.nudgeId;if(!nudgeId)return false;try{await linkedLiveRequest('ack',{nudgeId});setLinkedStatus('선생님 안내를 확인했어요. 초록이와 다시 함께해요!');return true;}catch(error){setLinkedStatus(error.message,true);return false;}}
async function enableLiveNotifications(){if(!linkedSessionToken){showToast('개인 링크를 연 뒤에 수업 알림을 설정할 수 있어요.');return;}const button=document.querySelector('#enableLiveNotification');if(pushState==='enabled'){try{serviceWorkerRegistration ||= await navigator.serviceWorker.ready;const subscription=await serviceWorkerRegistration.pushManager.getSubscription();if(subscription){await pushApi('unsubscribe',{endpoint:subscription.endpoint});await subscription.unsubscribe();}}catch{}pushState='idle';notificationOptIn=false;sessionStorage.setItem('choroki-live-notification-opt-in','no');linkedContextChannel?.postMessage({type:'PUSH_ACCOUNT_SWITCHED'});button.textContent='수업 알림 켜기';setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);showToast('수업 푸시 알림을 껐어요.');return;}if('Notification'in window&&Notification.permission==='denied'){pushState='denied';button.textContent='권한 거절 · 탭 알림 사용';notificationOptIn=false;showToast('브라우저 알림 권한이 거절되어 있어요. 설정에서 권한을 바꾸기 전까지는 이 탭의 수업 배너를 이용해 주세요.');setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);return;}if(!linkedContextPersisted||!window.isSecureContext||!('Notification'in window)||!('serviceWorker'in navigator)||!('PushManager'in window)){pushState='unsupported';button.textContent=linkedContextPersisted?'푸시 미지원 · 탭 열어두기':'기기 저장 미지원 · 탭 열어두기';let permissionPromise=null;if('Notification'in window&&Notification.permission!=='granted')permissionPromise=Notification.requestPermission();try{notificationOptIn=permissionPromise?await permissionPromise==='granted':'Notification'in window&&Notification.permission==='granted';}catch{notificationOptIn=false;}sessionStorage.setItem('choroki-live-notification-opt-in',notificationOptIn?'yes':'no');showToast(linkedContextPersisted?'이 환경은 탭을 닫은 뒤 받는 푸시를 지원하지 않아요. 권한을 허용하면 열린 탭에서 알림을 받고, 앱 배너도 계속 볼 수 있어요.':'기기 저장 기능이 없어 탭을 닫은 뒤 수업 대화로 돌아갈 수 없어요. 개인 링크 화면을 열어 두고 수업 배너를 이용해 주세요.');setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);return;}const permissionPromise=Notification.requestPermission();let createdSubscription=null;try{const permission=await permissionPromise;if(permission!=='granted'){pushState='denied';notificationOptIn=false;button.textContent='권한 거절 · 탭 알림 사용';showToast('알림 권한이 허용되지 않았어요. 개인 링크 화면에서는 수업 배너를 계속 볼 수 있어요.');setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);return;}notificationOptIn=true;sessionStorage.setItem('choroki-live-notification-opt-in','yes');serviceWorkerRegistration ||= await navigator.serviceWorker.ready;const config=await pushApi('config');if(!config.available||!config.publicKey)throw new Error('서버 푸시 설정을 사용할 수 없어요.');let subscription=await serviceWorkerRegistration.pushManager.getSubscription();if(!subscription){subscription=await serviceWorkerRegistration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:appServerKeyBytes(config.publicKey)});createdSubscription=subscription;}await pushApi('subscribe',{subscription:subscription.toJSON()});pushState='enabled';button.textContent='수업 알림 끄기';setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);showToast('이 기기에서 탭을 닫아도 수업 시작 알림을 받을 수 있어요.');await pollLinkedLive();}catch{if(createdSubscription)try{await createdSubscription.unsubscribe();}catch{}pushState='error';notificationOptIn=true;sessionStorage.setItem('choroki-live-notification-opt-in','yes');button.textContent='푸시 연결 실패 · 다시 설정';showToast('푸시 연결에 실패했어요. 권한이 허용되어 열린 탭의 알림과 앱 안 시작 배너는 계속 이용할 수 있어요.');setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);}}
function sendClassNudge(number,button){return sendLiveNudge(number,button);}
const DEMO_PRESENTATION_KEY=guidedVisit?'choroki-guided-visit-v1':'choroki-presentation-session-v1';
const demoChannelName=sessionId=>`choroki-presentation-${sessionId}`;
function newDemoSessionId(){return crypto.randomUUID?.().replace(/-/g,'')||`${Date.now().toString(36)}${Math.random().toString(36).slice(2,14)}`;}
function demoStudentLabel(number){return `${String(number).padStart(2,'0')} ${DEMO_ALIASES[number]||`학생 ${String(number).padStart(2,'0')}`}`;}
function bootDemoStudentWindow(){
  if(!isDemoStudentWindow)return;
  const requestedToday=Number(new URLSearchParams(location.search).get('today'));if(Number.isInteger(requestedToday)&&requestedToday>=1&&requestedToday<=lessons.length)studentState.today=requestedToday;
  renderStudent();document.body.classList.add('demo-student-window');if(isDemoStudentEmbedded)document.body.classList.add('demo-student-embedded');
  document.querySelector('#teacherView').classList.add('hidden');document.querySelector('#globalTopbar').classList.add('hidden');
  document.querySelector('#openTeacherChat').classList.add('hidden');document.querySelector('#openLessonDialog').classList.add('hidden');document.querySelector('#newStart').classList.add('hidden');
  document.querySelector('#answerMode').classList.add('hidden');document.querySelector('#privateLinkStatus').classList.add('hidden');
  setDemoStudentStage('수업을 기다리고 있어요.',false);setLiveInvite(false);
  document.querySelector('#demoStudentOpenChat').addEventListener('click',()=>enterChat());
  document.querySelector('#demoOpenChatFromBanner').addEventListener('click',()=>{if(!chatOpen)enterChat();});
  if(isDemoStudentEmbedded){
    const example=document.createElement('button');
    example.type='button';example.id='askSolarExample';
    example.textContent='AI 예시 질문';
    example.title=demoExampleQuestion();
    example.addEventListener('click',()=>onQuestion(demoExampleQuestion()));
    document.querySelector('.chat-header').append(example);
  }
  ensureDemoStudentChannel();
}
function presentationStateSnapshot(){return {demoLayer,demoRun,active:demoLiveActive,lesson:studentState.today,selected:demoPresentationSelectedStudent,students:Object.fromEntries(Object.entries(demoLiveStudents).map(([n,{safety,...student}])=>[n,student])),attempts:Object.fromEntries(Object.entries(DEMO_ATTEMPTS).map(([number,items])=>[number,items]))};}
function saveDemoPresentationState(){if(!demoPresentationSessionId)return;try{sessionStorage.setItem(DEMO_PRESENTATION_KEY,JSON.stringify({sessionId:demoPresentationSessionId,...presentationStateSnapshot()}));}catch{}}
function demoStudentWindowUrl(number,{embedded=false}={}){const url=new URL(location.href);url.search='';url.searchParams.set('today',String(studentState.today));const fragment={'demo-session':demoPresentationSessionId,student:String(number)};if(embedded)fragment['demo-view']='embedded';url.hash=new URLSearchParams(fragment).toString();return url.toString();}
function setSplitDemoMode(enabled){
  const screen=document.querySelector('.classroom-screen');const panel=document.querySelector('#classroomSplitStudentPanel');const frame=document.querySelector('#demoSplitStudentFrame');if(!screen||!panel||!frame)return;
  if(screen.classList.contains('focus-roster'))screen.querySelector('#rosterFocus')?.click();
  const extra=screen.querySelector('.roster-extra');
  if(extra)extra.hidden=enabled;
  screen.classList.toggle('is-split-demo',enabled);panel.classList.toggle('hidden',!enabled);
  const button=document.querySelector('#toggleSplitDemo');if(button)button.textContent=enabled?'학생 화면 닫기':'두 화면 보기';
  const navigation=++splitFrameNavigationId;
  if(enabled){classroomStatusFilter='all';classroomLiveFilter='all';classroomSearchText='';const search=document.querySelector('#rosterSearch');if(search)search.value='';const number=Number(document.querySelector('#demoPresentationStudent')?.value||demoPresentationSelectedStudent);demoPresentationSelectedStudent=number;clearEmbeddedStudentConnections();renderClassroomList?.();const target=demoStudentWindowUrl(number,{embedded:true});frame.src='about:blank';setTimeout(()=>{if(navigation===splitFrameNavigationId&&document.querySelector('.classroom-screen')?.classList.contains('is-split-demo'))frame.src=target;},40);screen.scrollIntoView({block:'start'});}
  else {
    clearEmbeddedStudentConnections();
    frame.src='about:blank';
  }
  refreshDemoStudentControls();
  renderClassroomList?.();
}
function demoPresentationIsConnected(number){const connections=demoPresentationConnected[number]||{};const now=Date.now();return Object.values(connections).some(client=>now-(typeof client==='number'?client:client.at)<7_000);}
function demoNudgeHasLivePeer(number){return demoPresentationIsConnected(number);}
function demoPresentationClientFor(number){const connections=demoPresentationConnected[number]||{};const fresh=Object.entries(connections).filter(([,client])=>Date.now()-(typeof client==='number'?client:client.at)<7_000);const split=Boolean(document.querySelector('.classroom-screen')?.classList.contains('is-split-demo'));return (fresh.find(([,client])=>Boolean(client.embedded)===split)||fresh.at(-1))?.[0]||null;}
function sendDemoToStudent(number,type,extra={}){
  if(!demoPresentationChannel||!demoPresentationSessionId)return;
  const message={type,target:Number(number),sessionId:demoPresentationSessionId,...extra};
  if(type==='session-state'&&demoLayer)message.planned=demoLayer.material;
  if(type==='session-state'||type==='demo-chat-policy'){
    message.startedAt=demoChat.startedAt;
    message.chat=studentChat(demoChat,Number(number));
    // Consent belongs to the one window that gave it, even with two windows for the same pupil.
    if(!demoPresentationConnected[number]?.[message.targetClientId]?.sharing)message.chat.sharing=false;
  }
  demoPresentationChannel.postMessage(message);
}

// Keep question text outside the persisted presentation snapshot and the shared channel.
let demoChat={startedAt:Date.now()};
const demoChatPopups=new Map();
let demoStudentPolicy=null;
let demoStudentOptIn=false;

function readDemoChat(){
  return demoLiveActive?chatOverview(demoChat,Object.keys(demoLiveStudents).map(Number)):chatOverview(null,[]);
}
function publishDemoChat(number){
  for(const targetClientId of Object.keys(demoPresentationConnected[number]||{})){
    sendDemoToStudent(number,'demo-chat-policy',{targetClientId});
  }
}
function revokeDemoChat(number,client){
  client.sharing=false;
  clearChat(demoChat,Number(number));
  publishDemoChat(number);
}
function updateDemoChat(number,mode,startedAt){
  if(!demoLiveActive||demoChat.startedAt!==startedAt)throw new Error('시연 수업이 바뀌었어요.');
  if((number!==0&&!demoLiveStudents[number])||!setChatMode(demoChat,number,mode))throw new Error('대화 설정을 확인해 주세요.');
  if(number===0)Object.keys(demoPresentationConnected).forEach(publishDemoChat);
  else publishDemoChat(number);
  return readDemoChat();
}
function receiveDemoChat(event){
  const message=event.data;
  if(event.origin!==location.origin||!event.source||!demoLiveActive||!message||
     !['demo-chat-share','demo-chat-turn'].includes(message.type)||
     message.sessionId!==demoPresentationSessionId||message.startedAt!==demoChat.startedAt)return;
  const {studentNumber:number,clientId}=message;
  const clients=demoPresentationConnected[number],client=clients?.[clientId];
  if(!Number.isInteger(number)||!demoLiveStudents[number]||!client?.at||Date.now()-client.at>=7000)return;
  const source=client.embedded?document.querySelector('#demoSplitStudentFrame')?.contentWindow:demoChatPopups.get(number);
  if(source!==event.source)return;
  const current=studentChat(demoChat,number);
  if(message.type==='demo-chat-share'){
    if(message.share===false&&client.sharing){
      setChatSharing(demoChat,number,false);
      client.sharing=false;
    }else if(message.share===true&&message.epoch===current.epoch&&demoPresentationClientFor(number)===clientId){
      if(current.sharing&&!client.sharing)clearChat(demoChat,number);
      for(const peer of Object.values(clients))if(peer.sharing)peer.sharing=false;
      setChatSharing(demoChat,number,true);
      client.sharing=true;
    }
    publishDemoChat(number);
    return;
  }
  if(!client.sharing||message.shareable!==true||demoPresentationClientFor(number)!==clientId)return;
  addChatTurn(demoChat,number,{question:message.question,answer:message.answer,mode:message.mode,epoch:message.epoch,at:Date.now()});
}
function postDemoChat(payload){
  if(!isDemoStudentWindow||!demoStudentActive||!demoStudentClientId||!demoStudentPolicy)return false;
  const teacher=isDemoStudentEmbedded?window.parent:window.opener;
  if(!teacher||teacher===window||teacher.closed||location.origin==='null')return false;
  teacher.postMessage({...payload,sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,clientId:demoStudentClientId,
    startedAt:demoStudentPolicy.startedAt,epoch:demoStudentPolicy.epoch},location.origin);
  return true;
}
function sendDemoChatShare(share){
  if(typeof share!=='boolean')return false;
  if(!share)demoStudentOptIn=false;
  if(!postDemoChat({type:'demo-chat-share',share}))return false;
  demoStudentOptIn=share;
  return true;
}
function sendDemoChatTurn(chat,question,data){
  if(!demoStudentOptIn||!chat?.sharing||!demoStudentPolicy?.sharing||data?.shareable!==true||
     chat.startedAt!==demoStudentPolicy.startedAt||chat.epoch!==demoStudentPolicy.epoch||
     chat.mode!==demoStudentPolicy.mode||chat.mode==='pause')return false;
  return postDemoChat({type:'demo-chat-turn',question,answer:data.answer,mode:data.mode,shareable:true});
}
function applyDemoStudentPolicy(message){
  if(!demoStudentActive||demoStudentPolicy?.startedAt!==message.startedAt||(demoStudentPolicy?.sharing&&!message.chat?.sharing)){
    demoStudentOptIn=false;
  }
  demoStudentPolicy=demoStudentActive?{...message.chat,startedAt:message.startedAt}:null;
  applyStudentChat(demoStudentPolicy,demoStudentPolicy?.startedAt??null,demoStudentActive);
}
function clearEmbeddedStudentConnections(){
  for(const [number,clients]of Object.entries(demoPresentationConnected)){
    for(const [clientId,client]of Object.entries(clients)){
      if(!client?.embedded)continue;
      if(client.sharing)revokeDemoChat(number,client);
      delete clients[clientId];
    }
    if(!Object.keys(clients).length)delete demoPresentationConnected[number];
  }
}
function hasEmbeddedStudent(number){
  return Object.values(demoPresentationConnected[number]||{}).some(c=>c.embedded && Date.now()-c.at<7000);
}

// The teacher sees the function relevant to the selected pupil, never a timed script or an answer key.
const demoActivityTips = new Map([
  ['start','학생 화면에서 놓친 수업을 복습하거나 대화를 시작하세요.'],
  ['chat','궁금한 점을 묻거나 퀴즈를 풀어 보세요.'],
  ['catchup','지난 수업을 복습하고 있어요. 오늘 점수는 그대로예요.'],
  ['returned','오늘 수업의 퀴즈에 도전해 보세요.'],
  ['word','낱말을 찾은 뒤 자기 말로 설명해 보세요.'],
  ['mystery','자유롭게 답해요. 퀴즈 점수와 무관해요.'],
  ['found','어떤 단서로 알아냈는지 물어보세요.'],
  ['quiz','최근 답만 집계해요. 미응시는 제외해요.'],
  ['practice','연습 중에는 퀴즈 결과가 바뀌지 않아요.'],
  ['practiced','본 퀴즈에 다시 답하면 결과가 바뀌어요.'],
  ['review','해설을 보고 본 퀴즈에 다시 도전해요.'],
  ['thinking','초록이가 수업 자료를 살펴보고 있어요.'],
  ['coachingPending','도움을 요청하는 표현을 찾고 있어요.'],
  ['coachingSolar','초록이가 제안한 말로 다시 질문해 보세요.'],
  ['coachingLocal','마음을 표현하는 방법을 안내했어요.'],
  ['solar','원문과 비교한 뒤 아이의 설명을 들어 보세요.'],
  ['solarFollow','앞선 설명을 이어서 답했어요.'],
  ['search','수업 자료의 원문을 보여 주고 있어요.'],
  ['noSource','수업에서 본 낱말로 다시 물어보세요.'],
  ['join','오늘 할 일을 자기 말로 정리해요.'],
  ['activity','그렇게 생각한 이유를 물어보세요.']
]);
function demoTeachingTip(active,connected,state,lesson,selected,rows,sequence=lesson){
  if(!active)return '실제 학급 알림 없음';
  if(!connected)return '학생 연결 중 · 지연되면 시연을 다시 여세요.';
  if(state.safety?.status==='requested')return '시연 · 학생의 안전 확인 요청이 왔어요.';
  if(state.help?.status==='requested')return '도운 뒤 ‘도움 완료’를 누르세요.';
  if(state.nudge?.status==='pending')return '답이 오면 ‘학생 확인 완료’로 바뀌어요.';
  if(state.activity==='ack')return '학생이 안내를 확인했어요.';
  if(state.activity==='helped')return '학생에게 도움 확인을 알렸어요.';
  if(state.activity==='correct'||state.activity==='incorrect'){
    if(lesson!==selected)return `‘퀴즈 결과 보기’에서 ${sequence}차시를 고르세요.`;
    if(state.activity==='incorrect')return '학생 이름을 눌러 답을 확인하세요.';
    const answered=rows.filter(row=>row.latest);
    const right=answered.filter(row=>row.latest.correct).length;
    return answered.length?`응답 ${answered.length}명 중 ${right}명 정답(${Math.round(right*100/answered.length)}%)`:'‘퀴즈 분석’에서 응답을 확인하세요.';
  }
  return demoActivityTips.get(state.activity)||demoActivityTips.get('start');
}
function refreshDemoTeachingTip(){
  const tip=document.querySelector('#splitTeachingTip');
  if(!tip||activeClassRef!=='demo'||!tip.closest('.is-split-demo'))return;
  const number=demoPresentationSelectedStudent;
  const state=demoLiveState(number),connected=hasEmbeddedStudent(number);
  const materials=demoMaterials(),today=studentState.today,lesson=quizLessonFor(materials,today);
  const urgent=state.safety?.status==='requested'||state.help?.status==='requested'||state.nudge?.status==='pending';
  const guide=guidedVisit&&!urgent?stepFor(demoLiveActive,connected,state.activity):null;
  if(guidedVisit)showStep(tip,guide);
  let next=guide?.tip||demoTeachingTip(demoLiveActive,connected,state,
    lesson,selectedRosterLesson(),classroomRoster?.students||[],materials[lesson-1]?.plan?.sequence||lesson);
  if(!guide&&demoLiveActive&&connected&&!urgent&&state.activity==='chat'){
    next=!isCustomLesson(materials[today-1],today)&&lessonMysteries(materials[today-1]).length
      ?'수수께끼에 한 단어로 답해 보세요.':'‘낱말 찾기’에서 빈칸에 들어갈 말을 골라 보세요.';
  }
  if(tip.textContent!==next)tip.textContent=next;
}
function refreshDemoStudentControls(){
  const select=document.querySelector('#demoPresentationStudent');if(!select)return;
  const number=Number(select.value||demoPresentationSelectedStudent);demoPresentationSelectedStudent=number;
  const split=document.querySelector('.classroom-screen')?.classList.contains('is-split-demo');
  const connected=split?hasEmbeddedStudent(number):demoPresentationIsConnected(number);
  const status=document.querySelector('#demoPresentationStatus');
  const label=document.querySelector('#splitPupilLabel');
  if(label)label.textContent=demoStudentLabel(number);
  if(status){
    const label=connected?'연결됨':'대기';
    const full=label+' · '+demoStudentLabel(number);
    if(status.title!==full){
      status.title=full;
      const context=document.createElement('span');
      context.className='visually-hidden';context.textContent=' · '+demoStudentLabel(number);
      status.replaceChildren(label,context);
    }
    status.hidden=!connected&&!split;
    status.classList.toggle('is-connected',connected);
  }
  refreshDemoTeachingTip();
  const anchor=document.querySelector('#demoStudentDirectLink');if(anchor){anchor.href=demoStudentWindowUrl(number);anchor.classList.toggle('hidden',!anchor.dataset.blocked);}
}
function persistPresentationState(){saveDemoPresentationState();renderClassroomList?.();refreshDemoStudentControls();}
function receiveDemoPresentationMessage(event){
  const message=event.data;if(!message||message.sessionId!==demoPresentationSessionId)return;
  const number=Number(message.studentNumber||message.target);if(!Number.isInteger(number)||number<1||number>6)return;
  if(message.type==='student-ready'||message.type==='student-heartbeat'){
    const clientId=message.clientId;
    if(!clientId)return;
    const clients=demoPresentationConnected[number]||={};
    const known=clients[clientId] && Date.now()-clients[clientId].at<7000;
    if(!known&&clients[clientId]?.sharing)revokeDemoChat(number,clients[clientId]);
    clients[clientId]={at:Date.now(),embedded:Boolean(message.embedded),sharing:known&&clients[clientId].sharing===true};
    if(message.type==='student-heartbeat'&&known)return;
    if(demoLiveActive){
      const state=demoLiveStudents[number]||={state:'viewing'};
      if(!state.nudge)state.state='viewing';
      if(!known && message.embedded)state.activity='start';
      const nudge=state.nudge;
      let pending=null;
      if(nudge?.status==='pending'){
        const owner=clients[nudge.targetClientId];
        if(!owner||Date.now()-owner.at>=7000)nudge.targetClientId=clientId;
        if(nudge.targetClientId===clientId){
          nudge.sentToWindow=true;
          pending={id:nudge.id,message:nudge.message};
        }
      }
      // 학생을 전환하면 같은 학생도 새 창 ID로 다시 연결된다.
      const help=state.help;
      let helpStatus=null;
      if(help){
        const owner=clients[help.clientId];
        if(!owner||Date.now()-owner.at>=7000)help.clientId=clientId;
        if(help.clientId===clientId)helpStatus=help.status;
      }
      sendDemoToStudent(number,'session-state',{active:true,lesson:studentState.today,targetClientId:clientId,nudge:pending,helpStatus});
      saveDemoPresentationState();
    }
    if(number===demoPresentationSelectedStudent)refreshDemoStudentControls();
    renderClassroomList?.();return;
  }
  if(message.type==='student-closed'){
    const client=demoPresentationConnected[number]?.[message.clientId];
    if(client?.sharing)revokeDemoChat(number,client);
    if(demoPresentationConnected[number])delete demoPresentationConnected[number][String(message.clientId)];
    if(number===demoPresentationSelectedStudent)refreshDemoStudentControls();renderClassroomList?.();return;
  }
  if(message.type==='demo-progress'){
    const client=demoPresentationConnected[number]?.[message.clientId];
    if(!demoLiveActive || !client?.embedded || Date.now()-client.at>=7000 ||
       number!==demoPresentationSelectedStudent || !demoActivityTips.has(message.step))return;
    demoLiveStudents[number].activity=message.step;
    refreshDemoTeachingTip();
    return;
  }
  if(message.type==='student-ack'){
    const state=demoLiveStudents[number];
    if(!demoLiveActive||!message.clientId||!state?.nudge||state.nudge.id!==message.nudgeId||
       state.nudge.status!=='pending'||(state.nudge.targetClientId&&state.nudge.targetClientId!==message.clientId))return;
    state.nudge.status='acknowledged';state.nudge.ackedAt=Date.now();state.activity='ack';persistPresentationState();return;
  }
  if(message.type==='demo-quiz-answer'){
    const targetClientId=demoPresentationClientFor(number);const source=demoMaterials();const expectedLesson=quizLessonFor(source,studentState.today);const assessment=source[expectedLesson-1]?.assessment;
    if(!demoLiveActive||message.startedAt!==demoChat.startedAt||!assessment||message.practice||message.diagnostic||!targetClientId||targetClientId!==message.clientId||message.lesson!==expectedLesson||!Number.isInteger(message.choiceIndex)||message.choiceIndex<0||message.choiceIndex>=assessment?.options?.length)return;
    const attempts=DEMO_ATTEMPTS[number]||(DEMO_ATTEMPTS[number]=[]);
    const quizId=demoQuizId(expectedLesson);
    if(attempts.filter(item=>item.lesson===expectedLesson&&(item.quizId||'')===quizId).length>=20)return;
    attempts.push({run:demoRun?.id,lesson:expectedLesson,quizId,choiceIndex:message.choiceIndex,correct:message.choiceIndex===assessment.answer,at:new Date().toISOString()});
    if(demoRun)archiveDemoAnswers(demoRun);
    demoLiveStudents[number].activity=message.choiceIndex===assessment.answer?'correct':'incorrect';
    if(activeClassRef==='demo')classroomRoster={...(classroomRoster||{}),students:demoRows(selectedRosterLesson()),materialsApplied:true};
    persistPresentationState();return;
  }
  if(message.type==='demo-safety'){
    if(!demoLiveActive||message.startedAt!==demoChat.startedAt||!message.clientId||
      demoPresentationClientFor(number)!==message.clientId)return;
    const pupil=demoLiveStudents[number];
    if(!pupil)return;
    if(pupil.safety?.status!=='requested'){
      pupil.safety={id:newDemoSessionId(),status:'requested',clientId:message.clientId};
    }else pupil.safety.clientId=message.clientId;
    sendDemoToStudent(number,'demo-safety-result',{targetClientId:message.clientId,
      startedAt:demoChat.startedAt,safety:{id:pupil.safety.id,status:'requested'}});
    renderClassroomList();
    return;
  }
  if(message.type==='demo-help'){
    if(!demoLiveActive||!message.clientId||demoPresentationClientFor(number)!==message.clientId)return;
    if(message.reason==='alone')demoLiveStudents[number].help=null;
    else if(['confused','teacher'].includes(message.reason))demoLiveStudents[number].help={status:'requested',reason:message.reason,at:Date.now(),clientId:message.clientId};
    saveDemoPresentationState();renderClassroomList?.();return;
  }
  if(message.type==='demo-help-done'){
    const help=demoLiveStudents[number]?.help;if(help?.status!=='requested'||help.clientId!==message.clientId)return;
    help.status='completed';help.completedAt=Date.now();persistPresentationState();sendDemoToStudent(number,'demo-help-complete',{targetClientId:message.clientId});return;
  }
}
function ensureDemoPresentation(){
  window.addEventListener('message',receiveDemoChat);
  if(!demoPresentationRestored){
    demoPresentationRestored=true;
    const stored=safeParse(sessionStorage.getItem(DEMO_PRESENTATION_KEY),null);
    if(stored&&/^[a-z0-9-]{12,80}$/i.test(stored.sessionId||'')){demoPresentationSessionId=stored.sessionId;demoPresentationSelectedStudent=Number(stored.selected)||1;demoLiveActive=Boolean(stored.active);
      if(demoLiveActive&&stored.demoLayer?.material?.plan){demoLayer=stored.demoLayer;studentState.today=workingLesson;classroomLessonFilter=workingLesson;}
      const run=stored.demoRun;
      if(demoLiveActive&&run&&/^[a-z0-9-]{12,80}$/i.test(run.id)&&Number.isInteger(run.lesson)&&run.lesson>=1&&run.lesson<=lessons.length){
        studentState.today=run.lesson;
        classroomLessonFilter=quizLessonFor(demoMaterials(),run.lesson);
        demoRun=run;
        journalSource='demo';
      }
      demoLiveStudents=stored.students&&typeof stored.students==='object'?stored.students:{};if(stored.attempts)for(const [number,items]of Object.entries(stored.attempts))if(Object.hasOwn(DEMO_ATTEMPTS,number)&&Array.isArray(items))DEMO_ATTEMPTS[number]=restoreDemoAttempts(number,items);}
    else demoPresentationSessionId=newDemoSessionId();
  }
  if(!demoPresentationChannel&&'BroadcastChannel'in window){demoPresentationChannel=new BroadcastChannel(demoChannelName(demoPresentationSessionId));demoPresentationChannel.addEventListener('message',receiveDemoPresentationMessage);}
  if(!demoPresentationHeartbeat)demoPresentationHeartbeat=setInterval(()=>{
    let changed=false;
    for(const [number,clients]of Object.entries(demoPresentationConnected)){
      for(const [clientId,client]of Object.entries(clients)){
        if(Date.now()-(typeof client==='number'?client:client.at)<=7_000)continue;
        if(client?.sharing)revokeDemoChat(number,client);
        delete clients[clientId];
        changed=true;
      }
      if(!Object.keys(clients).length)delete demoPresentationConnected[number];
    }
    if(changed){refreshDemoStudentControls();renderClassroomList?.();}
  },2_500);
  saveDemoPresentationState();
}
function endDemoPresentation(){
  if(demoPresentationChannel&&demoPresentationSessionId)demoPresentationChannel.postMessage({type:'session-end',sessionId:demoPresentationSessionId});
  demoLiveActive=false;demoLiveStudents={};demoRun=null;classroomLiveFilter='all';
  demoChat={startedAt:Math.max(Date.now(),demoChat.startedAt+1)};
  for(const clients of Object.values(demoPresentationConnected)){
    for(const client of Object.values(clients))if(client.sharing)client.sharing=false;
  }
  try{sessionStorage.removeItem(DEMO_PRESENTATION_KEY);}catch{}
  if(demoLayer){
    studentState.today=demoLayer.previous;demoLayer=null;
    classroomLessonFilter=quizLessonFor(lessons,studentState.today);
    if(currentTeacherPanel==='classroom'){
      const split=document.querySelector('.classroom-screen')?.classList.contains('is-split-demo');
      renderTeacherPanel();if(split)setSplitDemoMode(true);
    }
    return;
  }
  document.querySelector('#demoStudentDialog')?.close();if(currentTeacherPanel==='classroom'){renderClassroomList();renderLiveControl();refreshDemoStudentControls();}
}
function startDemoPresentation(){
  if(demoLiveActive)return;
  ensureDemoPresentation();demoLiveActive=true;
  demoChat={startedAt:Math.max(Date.now(),demoChat.startedAt+1)};
  // Sample answers illustrate the initial roster only. A new live rehearsal
  // always starts fresh, even if its subject, slot and tab are unchanged.
  demoRun={id:newDemoSessionId(),startedAt:demoChat.startedAt,lesson:studentState.today};
  for(const number of Object.keys(DEMO_ATTEMPTS))DEMO_ATTEMPTS[number]=[];
  for(const key of Object.keys(demoFollowups))delete demoFollowups[key];
  if(activeClassRef==='demo'&&classroomRoster)classroomRoster.students=demoRows(selectedRosterLesson());
  archiveOnDevice('demo',demoMaterials()[studentState.today-1],studentState.today,demoRun);
  demoLiveStudents={1:{state:'away',seconds:25},2:{state:'viewing'},3:{state:'checking'},4:{state:'not-joined'},5:{state:'viewing',offTopic:1},6:{state:'unknown'}};
  classroomLiveFilter='all';
  demoPresentationChannel?.postMessage({type:'session-start',sessionId:demoPresentationSessionId,lesson:studentState.today,planned:demoLayer?.material,startedAt:demoChat.startedAt,chat:studentChat(demoChat,0)});
  for(const number of Object.keys(demoPresentationConnected))if(demoPresentationIsConnected(Number(number))){
    const state=demoLiveStudents[number];state.state='viewing';sendDemoToStudent(number,'session-state',{active:true,lesson:studentState.today});
  }
  saveDemoPresentationState();renderClassroomList?.();renderLiveControl?.();
}
function ensureDemoStudentChannel(){
  if(!isDemoStudentWindow||demoStudentChannel||!('BroadcastChannel'in window))return;
  demoStudentChannel=new BroadcastChannel(demoChannelName(demoStudentSessionId));
  const clientId=newDemoSessionId();demoStudentClientId=clientId;
  const sendPresence=type=>demoStudentChannel?.postMessage({type,sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,clientId,embedded:isDemoStudentEmbedded});
  demoStudentChannel.addEventListener('message',event=>{
    const message=event.data;if(!message||message.sessionId!==demoStudentSessionId)return;
    if(message.type==='demo-chat-policy'){
      if(demoStudentActive&&message.target===demoStudentNumber&&message.targetClientId===clientId&&
         message.startedAt===demoStudentPolicy?.startedAt)applyDemoStudentPolicy(message);
      return;
    }
    if(message.type==='session-start'||message.type==='session-state'){
      if(message.target&&Number(message.target)!==demoStudentNumber)return;
      if(message.targetClientId && message.targetClientId!==clientId)return;
      if(message.helpStatus==='requested'||message.helpStatus==='completed'){
        linkedHelpState={status:message.helpStatus};
      }
      if(message.active!==false&&(!demoStudentActive||message.startedAt!==demoStudentPolicy?.startedAt)){
        const saved=safeParse(localStorage.getItem(STORAGE_KEY), null);
        lessons=Array.isArray(saved)&&saved.length===5?saved.map(prepareMaterial):structuredClone(DEFAULT_LESSONS);
        if(message.planned?.plan&&message.lesson===workingLesson)lessons[workingLesson-1]=message.planned;
      }
      demoStudentActive=Boolean(message.active??true);studentState.today=Number(message.lesson)||studentState.today;
      applyDemoStudentPolicy(message);
      renderStudent();
      setDemoStudentStage(demoStudentActive?`시연 수업 ${sequenceLabel(lessons[studentState.today-1],studentState.today-1)} · 연결됨`:'수업을 기다리고 있어요.',demoStudentActive);
      if(demoStudentActive){setLiveInvite(true,studentState.today);updateStudentHelpPanel();if(message.nudge)receiveDemoStudentNudge(message.nudge);}
      else{setLiveInvite(false);linkedHelpState=null;updateStudentHelpPanel();resetDemoStudentChat();}
      return;
    }
    if(message.type==='session-end'){
      demoStudentActive=false;applyDemoStudentPolicy(message);linkedHelpState=null;setLiveInvite(false);updateStudentHelpPanel();resetDemoStudentChat();setDemoStudentStage('시연이 끝났어요 · 다음 시작을 기다려요.',false);return;
    }
    if(message.type==='demo-safety-result'&&demoStudentActive&&message.target===demoStudentNumber&&
      message.targetClientId===clientId&&message.startedAt===demoStudentPolicy?.startedAt){
      updateSafetyReceipt(message.safety,message.safety?.status==='requested');return;
    }
    if(message.type==='demo-help-complete'&&(!message.targetClientId||message.targetClientId===clientId)){linkedHelpState={status:'completed'};updateStudentHelpPanel();}
    if(message.type==='student-nudge'&&Number(message.target)===demoStudentNumber&&(!message.targetClientId||message.targetClientId===clientId)){receiveDemoStudentNudge(message.nudge);}
  });
  demoStudentCloseHandler=()=>{try{demoStudentChannel?.postMessage({type:'student-closed',sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,clientId});demoStudentChannel?.close();}catch{}};
  window.addEventListener('pagehide',demoStudentCloseHandler,{once:true});
  const announce=()=>sendPresence('student-ready');
  announce();const heartbeat=setInterval(()=>sendPresence('student-heartbeat'),2_500);window.addEventListener('pagehide',()=>clearInterval(heartbeat),{once:true});
  window.addEventListener('focus',announce);setTimeout(announce,180);setTimeout(announce,650);
}
function setDemoStudentStage(text,active){
  const stage=document.querySelector('#demoStudentStage');if(!stage)return;
  stage.classList.toggle('hidden',chatOpen||isDemoStudentEmbedded);document.querySelector('#demoStudentConnection').textContent=text;
  const button=document.querySelector('#demoStudentOpenChat');button?.classList.toggle('hidden',!active);
  const label=document.querySelector('#demoStudentLabel');if(label)label.textContent=`시연 학생 · ${demoStudentLabel(demoStudentNumber)}`;
  document.querySelector('#chatHeadingName').textContent=(isDemoStudentEmbedded?'':'시연 학생 · ')+demoStudentLabel(demoStudentNumber);
  document.querySelector('#startLessonLabel').textContent=active?`${sequenceLabel(lessons[studentState.today-1],studentState.today-1)} 수업에 참여해요`:'수업을 기다리고 있어요';
  if(isDemoStudentEmbedded){
    document.querySelector('#startChatButton').textContent='대화하기';
    document.querySelector('#startLessonLabel').textContent=active?lessons[studentState.today-1].title:'수업을 기다리고 있어요';
    document.querySelector('.start-speech').textContent=active?'오늘 수업 · '+document.querySelector('#chatLessonNumber').textContent:'초록이';
    document.querySelector('#startChatCharacter').disabled=!active;
  }
  setReviewAvailable(active);
  document.querySelector('#gardenHome').classList.toggle('hidden',!active);
  document.querySelector('#startChatButton').classList.toggle('hidden',!active);
  document.querySelector('#startChatCharacter').setAttribute('aria-label',active?'초록이와 대화하기':'수업 시작을 기다리는 시연 학생');
  document.body.classList.add('demo-student-window');
}
function resetDemoStudentChat(){
  closeCatchup();
  reviewProgress.clear();
  helpChoicesExpanded=false;
  garden.reset();clearThinking();document.querySelector('#activityDialog')?.close();document.querySelector('#sourceDialog')?.close();
  resetTopic();quizLessonIndex=null;summaryCursor=null;quizWaitingRetry=false;
  chatInput.value='';chatInput.dispatchEvent(new Event('input'));
  document.querySelector('#chatMessages')?.replaceChildren();
  document.querySelector('#suggestedQuestions')?.replaceChildren();
  document.querySelector('#chatScreen')?.classList.remove('has-interacted','is-first-turn');
  if(chatOpen)exitChat();chatOpen=false;demoStudentReceivedNudges=new Set();
}
function receiveDemoStudentNudge(nudge){
  if(!demoStudentActive||!nudge?.id||demoStudentReceivedNudges.has(nudge.id))return;
  demoStudentReceivedNudges.add(nudge.id);if(!chatOpen)enterChat();showNudgeInChat(nudge.message,{demo:true,nudgeId:nudge.id});
}
function renderDemoPresentationControls(){
  if(activeClassRef!=='demo')return;
  ensureDemoPresentation();
  const host=document.querySelector('.classroom-controls-row');if(!host||document.querySelector('#demoPresentationControls'))return;
  const controls=document.createElement('div');controls.id='demoPresentationControls';controls.className='demo-presentation-controls';
   controls.innerHTML=`<label class="demo-student-picker" for="demoPresentationStudent"><span>시연 학생</span><select id="demoPresentationStudent">${Object.keys(DEMO_ALIASES).map(number=>`<option value="${number}" ${Number(number)===demoPresentationSelectedStudent?'selected':''}>${String(number).padStart(2,'0')} · ${DEMO_ALIASES[number]}</option>`).join('')}</select></label><div class="demo-presentation-actions"><button id="openDemoStudentWindow" class="class-secondary-button" type="button" aria-label="학생 창 열기" title="학생 창 열기"><svg class="desk-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5H4v15h15v-6M13 4h7v7m0-7-10 10"/></svg></button><button id="toggleSplitDemo" class="class-primary-button" type="button">두 화면 보기</button></div><span id="demoPresentationStatus" class="demo-presentation-status" role="status">대기</span><a id="demoStudentDirectLink" class="demo-direct-link hidden" target="_blank" rel="noopener">학생 창 직접 열기</a>`;
  host.append(controls);
  const select=controls.querySelector('#demoPresentationStudent');select.addEventListener('change',()=>{demoPresentationSelectedStudent=Number(select.value);saveDemoPresentationState();refreshDemoStudentControls();renderClassroomList();if(document.querySelector('.classroom-screen')?.classList.contains('is-split-demo'))setSplitDemoMode(true);});
  controls.querySelector('#openDemoStudentWindow').addEventListener('click',()=>{
    const number=Number(select.value);demoPresentationSelectedStudent=number;saveDemoPresentationState();const url=demoStudentWindowUrl(number);const popup=window.open(url,`choroki-demo-${demoPresentationSessionId}-${number}`,'popup=yes,width=450,height=820,resizable=yes,scrollbars=yes');
    if(!popup){const anchor=controls.querySelector('#demoStudentDirectLink');anchor.href=url;anchor.dataset.blocked='yes';anchor.classList.remove('hidden');return;}
    demoChatPopups.set(number,popup);
    const anchor=controls.querySelector('#demoStudentDirectLink');anchor.dataset.blocked='';anchor.classList.add('hidden');refreshDemoStudentControls();
  });
  controls.querySelector('#toggleSplitDemo').addEventListener('click',()=>setSplitDemoMode(!document.querySelector('.classroom-screen')?.classList.contains('is-split-demo')));
  refreshDemoStudentControls();
}
function demoStudentConnectionChanged(number,clientId,connected){
  demoPresentationConnected[number]||={};if(connected)demoPresentationConnected[number][String(clientId)]=Date.now();else if(demoPresentationConnected[number])delete demoPresentationConnected[number][String(clientId)];
  if(connected&&demoLiveActive){const state=demoLiveStudents[number]||{};if(!state.nudge||state.nudge.status==='acknowledged')state.state='viewing';demoLiveStudents[number]=state;}
}
function renderLiveControl(){
  document.querySelector('#classroomLiveBar')?.remove();
  const entry=activeClassEntry();
  const demo=activeClassRef==='demo'||!entry;
  const active=demo?demoLiveActive:Boolean(classroomRoster?.live?.active);
  const bar=document.createElement('div');
  bar.id='classroomLiveBar';
  bar.className=`classroom-live-bar ${demo?'is-demo':''}`;
  bar.innerHTML=`<div class="live-start-copy"><strong>${demo?'시연':'수업'}</strong><span>${demo?'학생 알림 없음':'학생 링크로 참여'}</span></div><span class="live-connection-state" ${active?'':'hidden'}>${active?'진행 중':'대기'}</span><button id="liveToggle" class="live-toggle-button ${active?'is-live':''}" type="button">${active?(demo?'시연 종료':'수업 종료'):demo?'시연 시작':'수업 시작'}</button>`;
  if(!demo&&!classroomRoster)bar.querySelector('button').disabled=true;
  if(!demo && classroomRoster){
    updateMaterialButton();
    bar.querySelector('.live-start-copy span').textContent=active?'수업 중':classroomRoster.materialsApplied?'':'기본 교안';
  }
  const actionHost=document.querySelector('.classroom-roster-actions');if(actionHost)actionHost.append(bar);else document.querySelector('.classroom-controls-row')?.insertAdjacentElement('afterend',bar);
  bar.querySelector('#liveToggle')?.addEventListener('click',toggleLiveClass);
  if(active){
    const monitor=document.createElement('button');
    monitor.type='button';monitor.className='chat-monitor-open';monitor.textContent='AI 대화';
    monitor.setAttribute('aria-haspopup','dialog');
    bar.querySelector('.live-connection-state').replaceWith(monitor);
    monitor.onclick=()=>{
      const ref=activeClassRef;
      const dialog=openChatMonitor({
        source:demo?'시연':entry.label,number:null,
        alias:n=>demo?demoAlias(n):entry.aliases?.[n]||'',
        valid:()=>activeClassRef===ref&&(demo?demoLiveActive:Boolean(classroomRoster?.live?.active)),
        read:async()=>demo?readDemoChat():classRequest(entry,'/live/chat'),
        update:async(number,mode,startedAt)=>demo?updateDemoChat(number,mode,startedAt):
          classRequest(entry,'/live/chat',{method:'POST',body:JSON.stringify({number,mode,startedAt})})
      });
      keepSafetyRequestsVisible(dialog);
    };
  }
};
function demoLiveState(number){return demoLiveStudents[number]||{state:'unknown'};}
function liveInfoForRow(row,demo){
  if(demo){const state=demoLiveState(row.number);return {state:state.state,shared:['away','viewing','checking'].includes(state.state),joined:['away','viewing','checking'].includes(state.state),guardCounts:{offTopic:state.offTopic||0,injection:0},safety:state.safety,help:state.help?.status||null,helpReason:state.help?.reason||null,nudge:state.nudge?.status==='pending'?'delivered':state.nudge?.status==='acknowledged'?'acknowledged':'none'};}
  return row.live||{state:'not-joined',joined:false,shared:false,guardCounts:{offTopic:0,injection:0},help:null,nudge:'none'};
}
function liveNudgePending(live){return live.nudge==='sent'||live.nudge==='delivered';}
function liveNudgeAllowed(row,demo){const live=liveInfoForRow(row,demo);return Boolean(demo?['away','viewing','checking'].includes(live.state)&&!liveNudgePending(live)&&live.nudge!=='acknowledged':live.joined&&live.shared&&live.state!=='unknown'&&live.state!=='private'&&live.state!=='not-joined'&&!liveNudgePending(live)&&live.nudge!=='acknowledged');}
function liveFilterMatch(row,filter,demo){const live=liveInfoForRow(row,demo);if(filter==='away')return live.state==='away';if(filter==='offTopic')return (live.guardCounts?.offTopic||0)>0;if(filter==='pending')return liveNudgePending(live);if(filter==='help')return live.help==='requested';return true;}
function liveRowStatus(row,demo){
  if(demo&&!demoLiveActive)return '<div class="live-status-stack"><span class="live-row-status demo-only">시연 대기</span></div>';
  const live=liveInfoForRow(row,demo);const count=live.guardCounts?.offTopic||0;
  const splitDemo=demo&&document.querySelector('.classroom-screen')?.classList.contains('is-split-demo');const selectedStudent=Number(document.querySelector('#demoPresentationStudent')?.value||demoPresentationSelectedStudent);const splitTarget=!splitDemo||row.number===selectedStudent;const splitConnected=!splitDemo||hasEmbeddedStudent(row.number);
  let text;
  if(live.state==='away')text=demo?'수업 창 가려짐 · 25초':'수업 창 가려짐 · 15초 이상';
  else if(live.state==='viewing')text='수업 창 열림';
  else if(live.state==='checking')text='확인 중';
  else if(live.state==='private')text='상태 비공개';
  else if(live.state==='unknown')text='연결 확인 불가';
  else text='미참여';
  const note=count?`주제 밖 ${count}회`:'';
  const nudge=live.nudge==='sent'||live.nudge==='delivered'?'확인 대기':live.nudge==='acknowledged'?'학생 확인 완료':'';
  const safetyText=live.safety?.status==='requested'?'안전 확인 요청':live.safety?.status==='seen'?'안전 요청 확인함':'';
  const helpText=live.help==='requested'?(live.helpReason==='teacher'?'선생님 도움 요청':live.helpReason==='confused'?'조금 헷갈려요':'도움 요청'):live.help==='completed'?'도움 완료':'';
  const helpAction=live.help==='requested'?`<button type="button" class="row-action help-complete-button" ${demo?'data-demo-help-done':`data-help-done` }="${row.number}">도움 완료</button>`:'';
  const demoNudge=demoLiveState(row.number).nudge;
  const nudgeAction=live.safety?.status==='requested'||splitDemo&&!splitTarget?'':splitDemo&&!splitConnected?'<small class="demo-connection-wait">학생 창 연결 중</small>':demo&&demoNudge?.status==='pending'&&(!demoNudge.sentToWindow||!demoNudgeHasLivePeer(row.number))?`<button type="button" class="row-action demo-review-button" data-demo-review="${row.number}">다시 보기</button>`:demo&&demoNudge?.status==='pending'&&demoNudge.sentToWindow&&demoNudgeHasLivePeer(row.number)?'<span class="demo-delivered-label">학생 창에 표시됨</span>':liveNudgeAllowed(row,demo)?`<button type="button" class="row-action ${demo?'demo-nudge-button':'real-nudge-button'}" ${demo?`data-demo-nudge="${row.number}"`:`data-real-nudge="${row.number}"`}>안내 보내기</button>`:'';
  return `<div class="live-status-stack"><span class="live-row-status ${live.state==='viewing'?'is-viewing':''}">${text}</span>${note?`<small class="live-row-count">${note}</small>`:''}${safetyText?`<small class="safety-state">${safetyText}</small>`:''}${helpText?`<small class="help-request-state">${helpText}</small>`:''}${helpAction?`<div class="live-nudge-control">${helpAction}</div>`:''}${nudge?`<small class="${liveNudgePending(live)?'demo-nudge-pending':'demo-nudge-done'}">${nudge}</small>`:''}${nudgeAction?`<div class="live-nudge-control">${nudgeAction}</div>`:''}</div>`;
}
function rowNextPrompt(row,material,lessonNumber){
  if(row.status==='supplement'&&!row.followup)return `힌트: ${shortText(material.assessment.hint,64)}`;
  if(row.status==='not-attempted')return `먼저 물어봐요: ${shortText(teacherPrompt(lessonNumber,material),58)}`;
  if(row.status==='hint-success'||row.status==='first-correct')return `더 물어보기: ${shortText(material.nextPrompt||teacherPrompt(lessonNumber,material),58)}`;
  if(row.status==='supplement'&&row.followup)return `다음 질문: ${shortText(material.nextPrompt||teacherPrompt(lessonNumber,material),58)}`;
  return shortText(teacherPrompt(lessonNumber,material),64);
}
// A modal makes the roster inert. Move the same live notice above its content,
// without adding any safety data to chat history or the sharing protocol.
function keepSafetyRequestsVisible(dialog){
  const notice=document.getElementById('safetyRequests');
  if(!notice||dialog.contains(notice))return;
  const slot=document.createComment('safety requests');
  notice.replaceWith(slot);
  dialog.firstElementChild.after(notice);
  dialog.addEventListener('close',()=>{
    if(slot.isConnected)slot.replaceWith(notice);
    else notice.remove();
  },{once:true});
}
// This notice is separate from learning help, analytics and all roster filters.
function renderSafetyRequests(rows,demo){
  const notices=document.getElementById('safetyRequests');
  if(!notices)return;
  const pending=rows.map(row=>({number:row.number,signal:liveInfoForRow(row,demo).safety}))
    .filter(row=>row.signal?.status==='requested');
  const fingerprint=JSON.stringify(pending);
  if(notices.dataset.snapshot===fingerprint)return;
  notices.dataset.snapshot=fingerprint;
  notices.hidden=!pending.length;
  notices.replaceChildren();
  if(!pending.length)return;
  const text=document.createElement('strong');
  text.textContent=(demo?'시연 · ':'')+'안전 확인 요청 · 지금 학생에게 직접 다가가 주세요.';
  notices.append(text);
  for(const {number,signal} of pending){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=number+'번 요청 확인';
    button.onclick=async()=>{
      if(!button.isConnected||button.disabled)return;
      button.disabled=true;
      try{
        if(demo){
          const pupil=demoLiveStudents[number];
          if(!demoLiveActive||pupil?.safety!==signal)return;
          signal.status='seen';
          sendDemoToStudent(number,'demo-safety-result',{targetClientId:signal.clientId,
            startedAt:demoChat.startedAt,safety:{id:signal.id,status:'seen'}});
          renderClassroomList();
        }else{
          const entry=activeClassEntry();
          if(!entry)return;
          await classRequest(entry,'/live/students/'+number+'/safety-seen',
            {method:'POST',body:JSON.stringify({id:signal.id})});
          await refreshClassroomRoster(true);
        }
      }catch{showToast('확인 상태를 반영하지 못했어요. 학생에게 직접 다가가 주세요.');}
      finally{button.disabled=false;}
    };
    notices.append(button);
  }
}
function renderClassroomList(){
  const host=document.querySelector('#classroomRoster');if(!host||!classroomRoster)return;
  const entry=activeClassEntry();const demo=activeClassRef==='demo'||!entry;
  const showLive=demo?demoLiveActive:Boolean(classroomRoster?.live?.active);
  const allRows=(classroomRoster?.students||[]).map(row=>({...row,alias:entry?.aliases?.[String(row.number)]||(!entry?demoAliases[String(row.number)]:null)||row.alias||`학생 ${String(row.number).padStart(2,'0')}`}));
  renderSafetyRequests(showLive?allRows:[],demo);
  for(const row of allRows)row.helpRequested=showLive&&liveInfoForRow(row,demo).help==='requested';
  // Quiz chips clear the live filter but retain the search. Count that same scope.
  const searched=allRows.filter(row=>searchStudent(row,classroomSearchText));
  renderSummary(searched);
  const scope=document.querySelector('.roster-result-scope');
  scope.textContent=sequenceLabel(classroomRoster.materials?.[selectedRosterLesson()-1],selectedRosterLesson()-1)+' · '+allRows.filter(row=>row.status!=='not-attempted').length+'/'+allRows.length+'명 응시';
  const selectedStudent=Number(document.querySelector('#demoPresentationStudent')?.value||demoPresentationSelectedStudent);
  let rows=searched.filter(row=>matchesQuiz(row,classroomStatusFilter));
  const helpCount=allRows.filter(row=>row.helpRequested).length;
  if(classroomLiveFilter==='help'&&helpCount===0)classroomLiveFilter='all';
  document.querySelector('#clearRoster').hidden=!(classroomSearchText||classroomLiveFilter!=='all'||classroomStatusFilter!=='all');
  const filters=[['all','실시간 전체',rows.length],['away','수업 창 가려짐',rows.filter(row=>liveFilterMatch(row,'away',demo)).length],['offTopic','주제 이탈 안내',rows.filter(row=>liveFilterMatch(row,'offTopic',demo)).length],['pending','확인 대기',rows.filter(row=>liveFilterMatch(row,'pending',demo)).length],['help','도움 요청',helpCount]];
  const filterHost=document.querySelector('#liveFilterBar');
  if(filterHost){filterHost.classList.toggle('hidden',!(demo?demoLiveActive:Boolean(classroomRoster?.live?.active)));const filtersMarkup=`<div class="live-filter-buttons" role="group" aria-label="실시간 수업 상태 필터">${filters.map(([key,label,count])=>`<button type="button" data-live-filter="${key}" class="live-filter-chip ${classroomLiveFilter===key?'active':''}" aria-pressed="${classroomLiveFilter===key}">${label}<span>${count}</span></button>`).join('')}</div><p class="live-filter-note">화면 상태와 대화 공유는 별개예요.</p>`;if(filterHost._markup!==filtersMarkup){
    const focused=filterHost.contains(document.activeElement)?document.activeElement.dataset.liveFilter:null;
    filterHost.innerHTML=filtersMarkup;filterHost._markup=filtersMarkup;
    if(focused)filterHost.querySelector('[data-live-filter="'+focused+'"]')?.focus({preventScroll:true});
  }}
  rows=rows.filter(row=>liveFilterMatch(row,classroomLiveFilter,demo));
  const splitDemo=demo&&document.querySelector('.classroom-screen')?.classList.contains('is-split-demo');
  if(splitDemo)refreshDemoTeachingTip();
  const helpButton=document.querySelector('#toggleHelpQuick');if(helpButton){helpButton.textContent=`도움 ${helpCount}`;helpButton.classList.toggle('is-filtered',classroomLiveFilter==='help');helpButton.setAttribute('aria-pressed',String(classroomLiveFilter==='help'));helpButton.disabled=!showLive||!helpCount;helpButton.hidden=!showLive||!helpCount;helpButton.classList.toggle('needs-care',helpCount>0);}
  rows=sortStudents(rows,rosterSort,splitDemo&&rosterSort==='priority'?selectedStudent:0);
  visibleStudents=rows.map(r=>r.number);
  visibleReviews=reviewRows(rows);
  syncOpenDetail();
  const round=document.querySelector('#reviewRound');
  round.hidden=!visibleReviews.length;round.textContent='보충 확인 '+visibleReviews.length;
  renderCanopy(document.querySelector('#canopy'),rows.slice().sort((a,b)=>a.number-b.number),
    splitDemo?selectedStudent:null,number=>openStudentDetail(number));
  if(!rows.length){
    renderClassAnalytics();
    host._markup=null;host.innerHTML='<div class="roster-empty"><p>조건에 맞는 학생이 없어요.</p><button class="row-action clear-roster-filters" type="button">필터 해제</button></div>';return;
  }
  const lessonNumber=selectedRosterLesson();const material=classroomRoster?.materials?.[lessonNumber-1]||lessons[lessonNumber-1];
  const attemptsLabel=row=>`${row.attemptCount||0}회`;
  const recentLabel=row=>row.latest?.at?fmtRecent(row.latest.at):'—';
  const rowDetails=(row)=>`<button type="button" data-student-detail="${row.number}" class="row-action quiet open-record" title="${row.number}번 상세" aria-label="${row.number}번 상세"><svg class="desk-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>`;
  const personalLink=row=>entry?`<button type="button" data-copy-student="${row.number}" class="row-action" title="이 학생에게만 보내세요">학생 링크 복사</button>`:'';
  const followupAction=row=>row.status==='supplement'?`<button type="button" data-toggle-followup="${row.number}" class="row-action followup-row-action">${row.followup?'확인 해제':'교사 확인'}</button>`:'';
  const headers=`<th scope="col">학생</th><th scope="col">퀴즈 결과</th><th scope="col">시도</th><th scope="col">응답 시각</th><th scope="col">다음 질문</th><th scope="col">관리</th>${showLive?'<th scope="col">실시간</th>':''}`;
  const tableRows=rows.map(row=>{const state=classStatusInfo(row.status,row.followup);const live=showLive?`<td class="live-cell">${liveRowStatus(row,demo)}</td>`:'';const selected=demo&&document.querySelector('.classroom-screen')?.classList.contains('is-split-demo')&&row.number===selectedStudent;return `<tr class="roster-row priority-${rowOrder(row)} ${selected?'is-demo-selected':''}" data-student-row="${row.number}"><td class="roster-student-cell"><button class="student-detail-open roster-name" data-student-detail="${row.number}" type="button"><span class="student-number">${String(row.number).padStart(2,'0')}</span><strong>${escapeHTML(row.alias)}</strong></button></td><td><span class="status-pill ${state.className}">${state.label}</span></td><td class="attempt-cell">${attemptsLabel(row)}</td><td class="recent-cell">${recentLabel(row)}</td><td class="next-cell">${escapeHTML(rowNextPrompt(row,material,lessonNumber))}</td><td><div class="row-actions">${followupAction(row)}${personalLink(row)}${rowDetails(row)}</div></td>${live}</tr>`;}).join('');
  const cards=rows.map(row=>{const state=classStatusInfo(row.status,row.followup);const live=showLive?`<div class="roster-mobile-live">${liveRowStatus(row,demo)}</div>`:'';const selected=demo&&document.querySelector('.classroom-screen')?.classList.contains('is-split-demo')&&row.number===selectedStudent;return `<article class="roster-card priority-${rowOrder(row)} ${selected?'is-demo-selected':''}" data-student-card="${row.number}"><div class="roster-card-head"><button class="student-detail-open roster-name" data-student-detail="${row.number}" type="button"><span class="student-number">${String(row.number).padStart(2,'0')}</span><strong>${escapeHTML(row.alias)}</strong></button><span class="status-pill ${state.className}">${state.label}</span></div><div class="roster-card-stats"><span>${attemptsLabel(row)}</span><span>${recentLabel(row)}</span></div><p class="roster-next-prompt">${escapeHTML(rowNextPrompt(row,material,lessonNumber))}</p>${live}<div class="row-actions">${followupAction(row)}${personalLink(row)}${rowDetails(row)}</div></article>`;}).join('');
  const markup=`<div class="roster-table-wrap"><table class="roster-table"><thead><tr>${headers}</tr></thead><tbody>${tableRows}</tbody></table></div><div class="roster-card-list">${cards}</div>`;
  if(host._markup!==markup){
    const scroll=host.querySelector('.roster-table-wrap');
    const x=scroll?.scrollLeft||0,y=scroll?.scrollTop||0;
    host.innerHTML=markup;host._markup=markup;
    const wrap=host.querySelector('.roster-table-wrap');wrap.scrollLeft=x;wrap.scrollTop=y;
  }
  renderClassAnalytics();
}
function renderClassroomPanel(panel){
  rosterRequest++;stopClassPolling();classroomRoster=null;visibleStudents=[];
  const entry=activeClassEntry();const isDemo=activeClassRef==='demo'||!entry;if(isDemo)ensureDemoPresentation();
  const today=entry?.today||studentState.today;
  const displayLessons=isDemo?demoMaterials():lessons;
  const quizLesson=quizLessonFor(displayLessons,today);
  const selectedLesson=Math.min(Math.max(1,classroomLessonFilter||quizLesson),displayLessons.length);classroomLessonFilter=selectedLesson;
  panel.innerHTML=`<section class="classroom-screen"><div class="classroom-controls-row"><div class="classroom-today-context"><small>오늘 수업 · <span>${isDemo?sequenceLabel(displayLessons[today-1],today-1):'…'}</span></small><strong>${isDemo?escapeHTML(displayLessons[today-1].title):'불러오는 중…'}</strong></div><label class="classroom-lesson-picker" for="classroomLesson"><span>퀴즈 결과 보기</span><select id="classroomLesson">${displayLessons.map((lesson,index)=>`<option value="${index+1}" ${index+1===selectedLesson?'selected':''}>${escapeHTML(resultLessonLabel(lesson,index,today,quizLesson))}</option>`).join('')}</select></label><label class="classroom-class-picker" for="classroomClassSelect"><span>학급</span><select id="classroomClassSelect"><option value="demo" ${isDemo?'selected':''}>시연 학급 · 6명</option>${classEntries.map(item=>`<option value="${escapeHTML(item.id)}" ${!isDemo&&item.id===entry.id?'selected':''}>${escapeHTML(item.label||'내 학급')}</option>`).join('')}</select></label><div class="classroom-roster-actions"><button id="makeClass" class="class-primary-button" type="button">＋ 새 학급</button>${!isDemo?'<button id="addStudents" class="class-secondary-button" type="button">학생 추가</button><button id="applyClassMaterials" class="class-secondary-button" type="button" disabled>교안 확인 중</button><button id="refreshClassroom" class="class-secondary-button" type="button">새로고침</button>':''}</div></div><div id="canopy" hidden></div><div class="classroom-summary" id="classroomSummary"></div><div id="liveFilterBar" class="live-filter-bar hidden"></div><div class="roster-toolbar"><div><h3>학생 명단<span id="rosterSortCaption"></span></h3><p class="roster-result-scope">${isDemo?sequenceLabel(displayLessons[selectedLesson-1],selectedLesson-1)+' 자료 기준':'결과 확인 중…'}</p></div><label class="roster-search" for="rosterSearch"><span class="visually-hidden">번호 또는 기기 별칭 검색</span><input id="rosterSearch" type="search" placeholder="번호 또는 별칭" value="${escapeHTML(classroomSearchText)}"/></label></div><div id="classroomRoster" class="classroom-roster" aria-live="polite"></div><details class="classroom-record-note"><summary>기록 보관 안내</summary><p>교사 참고용 익명 기록은 서버 보호 저장소에 보관되며 서버 초기화 시 지워질 수 있어요. 최대 20개 학급, 학급당 80명, 학생별 차시당 20회까지 저장할 수 있어요.</p></details></section>`;
  const notice=document.createElement('section');
  notice.id='safetyRequests';notice.hidden=true;notice.setAttribute('role','alert');
  panel.querySelector('.classroom-controls-row').after(notice);
  const toolbar=panel.querySelector('.roster-toolbar');
  const sizeToggle=document.createElement('button');
  sizeToggle.id='rosterFocus';sizeToggle.type='button';sizeToggle.className='row-action';
  sizeToggle.textContent='목록만 보기';sizeToggle.setAttribute('aria-pressed','false');
  sizeToggle.onclick=()=>{
    const screen=panel.querySelector('.classroom-screen');
    const focused=screen.classList.toggle('focus-roster');
    sizeToggle.setAttribute('aria-pressed',String(focused));
    sizeToggle.textContent=focused?'숲 보기':'목록만 보기';
    flashChange(panel.querySelector('.roster-toolbar'));
  };
  const sorting=document.createElement('select');sorting.id='rosterOrder';sorting.setAttribute('aria-label','학생 정렬');
  sorting.innerHTML='<option value="priority">도움·보충 먼저</option><option value="number">번호순</option>';
  sorting.value=rosterSort;sorting.onchange=()=>{rosterSort=sorting.value;renderClassroomList();};
  toolbar.insertBefore(sorting,toolbar.querySelector('.roster-search'));
  const filterQuiz=value=>{
    classroomLiveFilter='all';
    classroomStatusFilter=value;
    renderClassroomList();
  };
  if(isDemo){
    const compact=document.createElement('select');
    compact.id='splitQuizFilter';compact.setAttribute('aria-label','퀴즈 결과 필터');
    compact.onchange=()=>filterQuiz(compact.value);
    toolbar.insertBefore(compact,sorting);
  }
  const chartHead=panel.querySelector('.roster-toolbar>div');const chartActions=document.createElement('div');chartActions.className='class-chart-actions';chartActions.innerHTML='<button id="toggleClassAnalytics" class="row-action quiet" type="button" aria-expanded="false">퀴즈 분석</button><button id="toggleHelpQuick" class="row-action quiet" type="button" aria-pressed="false" hidden>도움 0</button><button type="button" id="reviewRound" hidden>보충 확인 시작</button><button id="clearRoster" type="button" hidden>필터 해제</button>';chartHead?.append(chartActions);chartActions.prepend(sizeToggle);
  const clearSearch=()=>{classroomStatusFilter='all';classroomSearchText='';panel.querySelector('#rosterSearch').value='';};
  const filterLive=value=>{if(value==='help'){
      if(!classroomRoster?.students.some(row=>liveInfoForRow(row,isDemo).help==='requested'))return;
      clearSearch();
    }classroomLiveFilter=value;renderClassroomList();};
  panel.querySelector('#clearRoster').onclick=()=>{clearSearch();filterLive('all');};
  panel.querySelector('#reviewRound').onclick=()=>{
    if(!classroomRoster)return;
    detailList=visibleReviews.slice();if(!detailList.length)return;
    reviewTour=true;openStudentDetail(detailList[0],true);
  };
  const options=document.createElement('div');
  options.id='rosterOptions';options.hidden=true;
  const filter=document.createElement('button');
  filter.type='button';filter.id='rosterOptionsToggle';
  filter.setAttribute('aria-controls',options.id);
  filter.setAttribute('aria-expanded','false');
  filter.innerHTML='<svg class="desk-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>검색·필터';
  const extra=document.createElement('label');
  extra.className='roster-extra';
  extra.innerHTML='<input type="checkbox"/> 시도 횟수·시간·질문';
  extra.onchange=e=>panel.querySelector('.classroom-screen').classList.toggle('show-prompts',e.target.checked);
  options.append(toolbar.querySelector('.roster-search'),sorting,extra,panel.querySelector('#liveFilterBar'));
  toolbar.append(filter);toolbar.after(options);
  filter.onclick=()=>{
    options.hidden=!options.hidden;
    filter.setAttribute('aria-expanded',String(!options.hidden));
    if(!options.hidden)options.querySelector('#rosterSearch').focus();
  };
  options.onkeydown=e=>{
    if(e.key==='Escape'){filter.click();filter.focus();}
  };
  const chartPanel=document.createElement('div');
  chartPanel.id='classAnalyticsPanel';chartPanel.className='class-analytics-panel hidden';options.after(chartPanel);
  document.querySelector('#toggleClassAnalytics').addEventListener('click',event=>{const open=chartPanel.classList.contains('hidden');chartPanel.classList.toggle('hidden',!open);event.currentTarget.setAttribute('aria-expanded',String(open));event.currentTarget.textContent=open?'분석 닫기':'퀴즈 분석';if(open)renderClassAnalytics();});
  document.querySelector('#toggleHelpQuick').addEventListener('click',()=>filterLive(classroomLiveFilter==='help'?'all':'help'));
  if(isDemo){
    const screen=panel.querySelector('.classroom-screen');const teacherPane=document.createElement('div');teacherPane.className='presentation-teacher-pane';
    const tip=document.createElement('div');
    tip.className='split-teaching-tip';
    tip.innerHTML='<svg class="desk-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17v-1c0-2-4-3-4-8a7 7 0 1 1 14 0c0 5-4 6-4 8v1ZM10 21h4"/></svg><strong class="visually-hidden">교사 안내</strong><span id="splitTeachingTip" role="status"></span>';
    screen.querySelector('.classroom-controls-row').after(tip);
    const splitPane=document.createElement('aside');splitPane.id='classroomSplitStudentPanel';splitPane.className='classroom-split-student-panel hidden';splitPane.innerHTML='<header class="classroom-split-heading"><div><strong>학생 화면</strong><span id="splitPupilLabel"></span></div><button id="closeSplitDemo" type="button" aria-label="학생 화면 닫기" title="학생 화면 닫기">✕</button></header><iframe id="demoSplitStudentFrame" title="테스트 학생 채팅" src="about:blank"></iframe>';
    while(screen.firstChild)teacherPane.append(screen.firstChild);screen.append(teacherPane,splitPane);
    splitPane.querySelector('#closeSplitDemo').addEventListener('click',()=>setSplitDemoMode(false));
  }
  const syncStatus=document.createElement('span');syncStatus.id='classroomSyncStatus';syncStatus.className='classroom-sync-status hidden';syncStatus.setAttribute('aria-live','polite');document.querySelector('.classroom-roster-actions')?.append(syncStatus);
  if(isDemo)renderDemoPresentationControls();
  renderLiveControl();
  const classSelect=document.querySelector('#classroomClassSelect');classSelect.addEventListener('change',()=>{if(activeClassRef==='demo'&&(demoLiveActive||document.querySelector('.classroom-screen')?.classList.contains('is-split-demo')))endDemoPresentation();stopClassPolling();activeClassRef=classSelect.value;plannerView.ref=activeClassRef;plannerView.id=null;localStorage.setItem(CLASS_ACTIVE_KEY,activeClassRef);if(activeClassRef!=='demo'){const selected=activeClassEntry();studentState.today=selected.today||studentState.today;renderStudent();}classroomLessonFilter=quizLessonFor(activeClassRef==='demo'?demoMaterials():lessons,studentState.today);classroomStatusFilter='all';classroomLiveFilter='all';classroomSearchText='';selectedClassStudent=null;renderTeacherPanel();});
  document.querySelector('#classroomLesson').addEventListener('change',event=>{
    event.target.dataset.manual='true';
    classroomLessonFilter=Number(event.target.value);chartPanel._planLesson=null;clearSearch();classroomLiveFilter='all';
    if(isDemo){classroomRoster={materials:demoMaterials(),students:demoRows(classroomLessonFilter),materialsApplied:true};renderClassroomList();}
    else{
      classroomRoster=null;visibleStudents=[];renderSummary([]);
      renderCanopy(panel.querySelector('#canopy'),[],null,null);
      const roster=panel.querySelector('#classroomRoster');
      roster.innerHTML='<div class="roster-loading">기록을 불러오는 중…</div>';roster._markup=null;
      panel.querySelector('#reviewRound').hidden=true;panel.querySelector('#toggleHelpQuick').hidden=true;
      panel.querySelector('#clearRoster').hidden=true;panel.querySelector('#liveFilterBar').classList.add('hidden');
      panel.querySelector('.roster-result-scope').textContent='';chartPanel.replaceChildren();
      panel.querySelector('#liveToggle').disabled=true;refreshClassroomRoster(true);
    }
  });
  document.querySelector('#makeClass').addEventListener('click',()=>openClassDialog('create'));
  document.querySelector('#addStudents')?.addEventListener('click',()=>openClassDialog('add'));
  document.querySelector('#applyClassMaterials')?.addEventListener('click',applyMaterialsToClass);
  document.querySelector('#refreshClassroom')?.addEventListener('click',()=>refreshClassroomRoster());
  document.querySelector('#rosterSearch').addEventListener('input',event=>{classroomSearchText=event.target.value;renderClassroomList();});
  document.querySelector('#classroomSummary').addEventListener('click',event=>{const button=event.target.closest('[data-status-filter]');if(button)filterQuiz(classroomStatusFilter===button.dataset.statusFilter?'all':button.dataset.statusFilter);});
  document.querySelector('#liveFilterBar').addEventListener('click',event=>{const button=event.target.closest('[data-live-filter]');if(!button)return;filterLive(button.dataset.liveFilter);});
  document.querySelector('#classroomRoster').addEventListener('click',onRosterClick);
  document.querySelector('#classroomRoster').addEventListener('change',onRosterChange);
  if(isDemo){classroomRoster={materials:demoMaterials(),students:demoRows(selectedLesson),materialsApplied:true};renderClassroomList();}
  else{classroomRoster=null;document.querySelector('#classroomRoster').innerHTML='<div class="roster-loading">학급 퀴즈 결과를 불러오는 중이에요…</div>';renderSummary([]);refreshClassroomRoster(true);startClassPolling();}
};
async function toggleLiveClass(){
  const entry=activeClassEntry();
  if(!entry||activeClassRef==='demo'){
    if(demoLiveActive)endDemoPresentation();else startDemoPresentation();
    return;
  }
  if(!classroomRoster)return;
  const button=document.querySelector('#liveToggle');if(button)button.disabled=true;
  const ending=Boolean(classroomRoster.live?.active);
  const index=classroomRoster.today-1;
  const label=sequenceLabel(classroomRoster.materials[index],index);
  if(!ending && lessonDiffers(classroomRoster.materials[index],lessons[index])){
    const title=classroomRoster.materials[index].title;
    if(!window.confirm(`학급에 적용된 ‘${title}’ 수업으로 시작할까요?\n저장한 ‘${lessons[index].title}’ 교안을 쓰려면 취소 후 ‘학급에 적용’을 누르세요.`)){
      button.disabled=false;
      document.querySelector('#applyClassMaterials')?.focus();
      return;
    }
  }
  const valid=()=>entry===activeClassEntry()&&currentTeacherPanel==='classroom';
  try{
    const result=await classRequest(entry,ending?'/live/end':'/live/start',{method:'POST',body:ending?'{}':JSON.stringify({lesson:entry.today,materialsAppliedAt:classroomRoster.materialsAppliedAt??null})});
    if(!valid())return;
    if(ending)classroomLiveFilter='all';
    else journalSource=entry.id;
    classroomStatusMessage(ending?'수업을 종료했어요. 학생별 실시간 상태와 안내 메시지가 정리됐어요.':label+' 수업을 시작했어요.',ending?'info':'online');
    await refreshClassroomRoster(true);
  }catch(error){if(valid()){classroomStatusMessage(error.message,'error');if(button)button.disabled=false;}}
}
function openDemoNudgeDialog(number){
  if(!demoLiveActive||activeClassRef!=='demo')return;
  const dialog=document.querySelector('#demoStudentDialog');document.querySelector('#demoStudentTitle').textContent='학생에게 짧은 안내 보내기';
  const eligible=(classroomRoster?.students||[]).filter(row=>liveNudgeAllowed(row,true));
  if(!eligible.some(row=>row.number===number))return;
  document.querySelector('#demoStudentContent').innerHTML=`<form id="demoNudgeForm" class="demo-nudge-form"><label>대상 학생<select id="demoNudgeStudent">${eligible.map(row=>`<option value="${row.number}" ${row.number===number?'selected':''}>${String(row.number).padStart(2,'0')} · ${escapeHTML(demoAlias(row.number))}</option>`).join('')}</select></label><label>짧은 안내<select id="demoNudgeMessage"><option value="return">잠깐, 초록이와 수업으로 돌아올까요?</option><option value="focus">초록이와 지금 배우는 부분을 같이 살펴봐요.</option></select></label><p class="demo-preview-note">시연 전용 · 학생 알림 없음</p><div class="demo-dialog-actions"><button class="row-action quiet" type="button" data-close-dialog>취소</button><button id="demoSend" class="row-action demo-send-button" type="submit">시연 보내기</button></div></form>`;
  dialog.showModal();document.querySelector('#demoNudgeForm').addEventListener('submit',event=>{
    event.preventDefault();
    const target=Number(document.querySelector('#demoNudgeStudent').value);
    const state=demoLiveStudents[target];
    if(!state||!liveNudgeAllowed({number:target},true))return;
    const template=document.querySelector('#demoNudgeMessage').value;
    if(sendDemoNudgeToConnectedStudent(target,template)){dialog.close();return;}
    const messages={return:'잠깐, 초록이와 수업으로 돌아올까요?',focus:'초록이와 지금 배우는 부분을 같이 살펴봐요.'};
    state.nudge={id:newDemoSessionId(),status:'pending',message:messages[template]||messages.return,sentAt:Date.now(),sentToWindow:false};
    saveDemoPresentationState();renderClassroomList();dialog.close();openDemoMessagePreview(target);
  });
}
function sendDemoNudgeToConnectedStudent(number,template='return'){
  const row=classroomRoster?.students.find(item=>item.number===number);const state=demoLiveStudents[number];
  if(!demoLiveActive||activeClassRef!=='demo'||!row||!state||!liveNudgeAllowed(row,true))return false;
  const targetClientId=demoPresentationClientFor(number);if(!targetClientId)return false;
  const messages={return:'잠깐, 초록이와 수업으로 돌아올까요?',focus:'초록이와 지금 배우는 부분을 같이 살펴봐요.'};
  state.nudge={id:newDemoSessionId(),status:'pending',message:messages[template]||messages.return,sentAt:Date.now(),sentToWindow:true,targetClientId};
  sendDemoToStudent(number,'student-nudge',{targetClientId,nudge:{id:state.nudge.id,message:state.nudge.message}});
  saveDemoPresentationState();renderClassroomList();
  if(!state.nudge.sentToWindow)openDemoMessagePreview(number);
  return true;
}
function openDemoMessagePreview(number){
  const state=demoLiveStudents[number];if(!demoLiveActive||!state?.nudge)return;
  if(state.nudge.status==='pending'&&demoNudgeHasLivePeer(number))return;
  const dialog=document.querySelector('#demoStudentDialog');const student=demoAlias(number);const message=state.nudge.message;
  document.querySelector('#demoStudentTitle').textContent=`${student} 학생 화면 미리보기`;
  document.querySelector('#demoStudentContent').innerHTML=`<section class="demo-chat-preview"><div class="demo-preview-chat-head"><span class="demo-preview-sprout is-arriving">${SPROUT_SVG}</span><div><strong>초록이</strong><small>${sequenceLabel(demoMaterials()[studentState.today-1],studentState.today-1)} · 시연용 학생 화면</small></div></div><div class="demo-preview-chat-bubble">안녕! 어떤 게 궁금해?</div><div class="demo-teacher-message"><small>선생님 메시지</small><p>${escapeHTML(message)}</p></div><p class="demo-preview-note">시연 전용 · 학생 알림 없음</p>${state.nudge.status==='pending'?`<button id="demoAck" class="demo-ack-button" type="button" data-demo-ack="${number}">확인했어요</button>`:'<p class="demo-ack-status">이 안내는 이미 확인했어요.</p>'}</section>`;
  if(!dialog.open)dialog.showModal();
  if(state.nudge.status==='pending')dialog.querySelector('[data-demo-ack]')?.addEventListener('click',()=>{if(state.nudge?.status==='pending')state.nudge.status='acknowledged';renderClassroomList();dialog.close();});
};
function openLiveNudgeDialog(number){
  const entry=activeClassEntry();if(!entry||!classroomRoster?.live?.active)return;
  const eligible=(classroomRoster.students||[]).filter(row=>liveNudgeAllowed(row,false));if(!eligible.some(row=>row.number===number))return;
  const dialog=document.querySelector('#liveNudgeDialog');const select=document.querySelector('#liveNudgeStudent');
  select.innerHTML=eligible.map(row=>`<option value="${row.number}" ${row.number===number?'selected':''}>${String(row.number).padStart(2,'0')} · ${escapeHTML(entry.aliases?.[String(row.number)]||`학생 ${String(row.number).padStart(2,'0')}`)}</option>`).join('');
  document.querySelector('#liveNudgeReason').textContent='수업 참여와 상태 공유를 선택한 학생만 보여요. 미참여·비공개·연결 확인 불가 학생에게는 안내하지 않아요.';
  dialog.showModal();
}
async function sendLiveNudge(number,button){
  const entry=activeClassEntry();const row=classroomRoster?.students.find(item=>item.number===number);
  if(!entry||!row||!classroomRoster?.live?.active||!liveNudgeAllowed(row,false)){button?.remove();return;}
  const dialog=document.querySelector('#liveNudgeDialog');document.querySelector('#liveNudgeStudent').value=String(number);document.querySelector('#liveNudgeMessage').value='return';openLiveNudgeDialog(number);
};
function onRosterClick(event){
  const clear=event.target.closest('.clear-roster-filters');if(clear){classroomStatusFilter='all';classroomLiveFilter='all';classroomSearchText='';const search=document.querySelector('#rosterSearch');if(search)search.value='';renderClassroomList();return;}
  const review=event.target.closest('[data-demo-review]');if(review){openDemoMessagePreview(Number(review.dataset.demoReview));return;}
  const demoHelp=event.target.closest('[data-demo-help-done]');if(demoHelp){completeStudentHelp(Number(demoHelp.dataset.demoHelpDone),demoHelp);return;}
  const liveHelp=event.target.closest('[data-help-done]');if(liveHelp){completeStudentHelp(Number(liveHelp.dataset.helpDone),liveHelp);return;}
  const demo=event.target.closest('[data-demo-nudge]');if(demo){const number=Number(demo.dataset.demoNudge);if(document.querySelector('.classroom-screen')?.classList.contains('is-split-demo'))sendDemoNudgeToConnectedStudent(number);else openDemoNudgeDialog(number);return;}
  const real=event.target.closest('[data-real-nudge]');if(real){openLiveNudgeDialog(Number(real.dataset.realNudge));return;}
  const send=event.target.closest('[data-send-nudge]');if(send){sendLiveNudge(Number(send.dataset.sendNudge),send);return;}
  const detail=event.target.closest('[data-student-detail]');if(detail){openStudentDetail(Number(detail.dataset.studentDetail));return;}
  const link=event.target.closest('[data-copy-student]');if(link){copyPersonalLink(Number(link.dataset.copyStudent));return;}
  const follow=event.target.closest('[data-toggle-followup]');if(follow)toggleStudentFollowup(Number(follow.dataset.toggleFollowup));
};
document.querySelector('#liveNudgeForm')?.addEventListener('submit',async event=>{
  event.preventDefault();const entry=activeClassEntry();const number=Number(document.querySelector('#liveNudgeStudent').value);const row=classroomRoster?.students.find(item=>item.number===number);const button=document.querySelector('#liveNudgeSubmit');
  if(!entry||!row||!classroomRoster?.live?.active||!liveNudgeAllowed(row,false)){classroomStatusMessage('이 학생은 현재 안내 대상이 아니에요. 참여·공유 상태를 다시 확인해 주세요.','info');document.querySelector('#liveNudgeDialog').close();return;}
  button.disabled=true;try{await classRequest(entry,`/live/students/${number}/nudge`,{method:'POST',body:JSON.stringify({template:document.querySelector('#liveNudgeMessage').value})});document.querySelector('#liveNudgeDialog').close();await refreshClassroomRoster(true);}catch(error){classroomStatusMessage(error.message,'error');}finally{button.disabled=false;}
});
async function refreshClassroomRoster(silent=false){
  const entry=activeClassEntry();if(!entry)return;
  const lesson=selectedRosterLesson(),sequence=++rosterRequest;
  const valid=()=>sequence===rosterRequest&&entry.id===activeClassRef&&lesson===selectedRosterLesson()&&currentTeacherPanel==='classroom';
  try{
    const data=await classRequest(entry,'/roster?lesson='+lesson);
    if(!valid())return;
    const sync=document.querySelector('#classroomSyncStatus');
    if(!silent||sync?.classList.contains('error'))classroomStatusMessage('명단 갱신 · '+new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}),'online');
    if(entry.today!==data.today){
      entry.today=data.today;saveClassEntries();
    }
    if(studentState.today!==data.today){studentState.today=data.today;renderStudent();}
    const picker=document.querySelector('#classroomLesson');
    const updated=classroomRoster?.materialsAppliedAt!==data.materialsAppliedAt || data.today!==classroomRoster?.today;
    if(updated && data.quizLesson && lesson!==data.quizLesson && !picker.dataset.manual){
      picker.value=String(data.quizLesson);
      classroomLessonFilter=data.quizLesson;
      return refreshClassroomRoster(true);
    }
    const changed=updated||!classroomRoster||Boolean(data.live?.active)!==Boolean(classroomRoster.live?.active);
    classroomRoster=data;if(!data.live?.active)classroomLiveFilter='all';
    if(data.materials){
      const current=data.materials[data.today-1];
      document.querySelector('.classroom-today-context span').textContent=sequenceLabel(current,data.today-1);
      document.querySelector('.classroom-today-context strong').textContent=current.title;
      document.querySelectorAll('#classroomLesson option').forEach((option,i)=>{if(data.materials[i])option.textContent=resultLessonLabel(data.materials[i],i,data.today,data.quizLesson);});
    }
    renderClassroomList();if(changed||!silent||document.querySelector('#liveToggle')?.disabled)renderLiveControl();
  }catch(error){
    if(!valid())return;
    classroomStatusMessage('연결이 끊겼어요. 새로고침해 주세요.','error');
    const button=document.querySelector('#liveToggle');if(button)button.disabled=true;
    if(!classroomRoster)document.querySelector('#classroomRoster').innerHTML='<div class="roster-empty">명단을 불러오지 못했어요. 새로고침을 눌러 주세요.</div>';
  }
}
function classroomStatusMessage(text,kind='info'){const node=document.querySelector('#classroomSyncStatus');if(node){node.textContent=text;node.className=`classroom-sync-status ${kind}`;}};
function teacherCurrentLesson(){
  const index=studentState.today-1;
  if(activeClassRef==='demo')return demoMaterials()[index];
  return classroomRoster?.materials?.[index]||lessons[index];
}
function renderTeacherPanel() {
  if(document.querySelector('#aiDraftTools'))invalidateAiDraftRequest();
  pendingLessonImport=null;
  if(currentTeacherPanel!=='classroom')stopClassPolling();
  document.querySelector('#teacherView').classList.toggle('classroom-active',currentTeacherPanel==='classroom');
  // The editor's local slot is not the sequence of a scheduled lesson.
  const todayChip=document.querySelector('#teacherTodayLabel');
  todayChip.hidden=currentTeacherPanel!=='materials';
  const current=teacherCurrentLesson();
  todayChip.textContent='오늘 수업 · '+sequenceLabel(current,studentState.today-1);
  document.querySelector('.teacher-nav').classList.toggle('prep-nav', currentTeacherPanel === 'materials');
  document.querySelector('.teacher-nav').classList.toggle('hidden', ['classroom','materials','journal','planner'].includes(currentTeacherPanel));
  document.querySelectorAll('[data-main-panel]').forEach(tab=>{
    const active=tab.dataset.mainPanel===currentTeacherPanel;
    tab.classList.toggle('active',active);tab.setAttribute('aria-pressed',String(active));
  });
  document.querySelectorAll('.teacher-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.panel === currentTeacherPanel));
  const panel = document.querySelector('#teacherPanel');
  if (currentTeacherPanel === 'classroom') renderClassroomPanel(panel);
  else if (currentTeacherPanel === 'materials') renderMaterialsPanel(panel);
  else if (currentTeacherPanel === 'planner') openPlanner(panel);
  else if (currentTeacherPanel === 'journal') openJournal(panel);
  else if (currentTeacherPanel === 'plan') panel.innerHTML = `<div class="panel-heading"><div><h2>40분 운영안</h2></div><span class="scope-note">점수와 관계없이 모두 참여</span></div>
    <table class="plan-table"><thead><tr><th>시간</th><th>단계</th><th>활동</th></tr></thead><tbody>
      <tr><td>0–3분</td><td>수업 준비</td><td>초록이와 복습·오늘 목표·퀴즈 중 하나 고르기</td></tr>
      <tr><td>3–8분</td><td>짝 대화</td><td>첫 활동을 짝과 나누고 목표 읽기</td></tr>
      <tr><td>8–18분</td><td>탐색</td><td>${escapeHTML(current.firstActivity||'핵심 문장에서 중요한 낱말 찾기')}</td></tr>
      <tr><td>18–30분</td><td>모둠</td><td>${escapeHTML(current.activity||'자신의 생각과 근거를 모둠에서 나누기')}</td></tr>
      <tr><td>30–36분</td><td>공유</td><td>다른 모둠의 설명에서 근거와 개념 확인하기</td></tr>
      <tr><td>36–40분</td><td>정리</td><td>배운 점과 다음 시간에 다룰 질문 나누기</td></tr>
    </tbody></table>`;
  else renderObservationPanel(panel);
}

function renderChoiceRows(assessment){return assessment.options.map((option,index)=>`<div class="quiz-choice-row"><input type="radio" name="teacherCorrectAnswer" value="${index}" ${index===assessment.answer?'checked':''} aria-label="${index+1}번을 정답으로 선택"/><span class="choice-number">${index+1}</span><input class="choice-text" data-choice-index="${index}" value="${escapeHTML(option)}" aria-label="${index+1}번 보기" required/><button type="button" class="remove-choice" data-remove-choice="${index}" aria-label="${index+1}번 보기 삭제" ${assessment.options.length<=2?'disabled':''}>×</button></div>`).join('');}
function renderMaterialsPanel(panel) {
  const lesson = teacherDrafts[currentTeacherLesson];
  const todayIndex=teacherCurrentLesson().plan?-1:studentState.today-1;
  const dirty = JSON.stringify(lesson) !== JSON.stringify(lessons[currentTeacherLesson]);
  const keepPreview=panel.querySelector('#absencePreview')?.classList.contains('preview-open') && window.matchMedia('(min-width: 1000px)').matches;
  panel.innerHTML = `<div class="prep-toolbar"><div class="prep-heading"><label class="mobile-lesson-select" for="teacherLessonSelect"><span class="visually-hidden">편집할 차시</span><select id="teacherLessonSelect" class="teacher-select">${lessons.map((item,index)=>`<option value="${index}" ${index===currentTeacherLesson?'selected':''}>${index+1}차시 · ${escapeHTML(teacherDrafts[index].title)}</option>`).join('')}</select></label><strong class="prep-lesson-number">${currentTeacherLesson+1}차시</strong>
    <button id="assignToday" class="teacher-tool-button" type="button" ${currentTeacherLesson===studentState.today-1?'disabled':''}>${currentTeacherLesson===studentState.today-1?(todayIndex<0?'계획 수업 적용 중':'오늘 수업'):'오늘로 지정'}</button></div>
    <div class="prep-toolbar-actions">
      <button id="newLesson" class="teacher-tool-button" type="button" title="선택한 차시를 빈 교안으로 편집합니다">새 교안</button>
      <button id="planPrepared" class="teacher-tool-button" type="button" title="편집 내용을 수업 계획으로 복사합니다">계획으로 복사</button>
      <button id="openPasteTools" class="teacher-tool-button" type="button" aria-controls="pastePanel" aria-expanded="false">양식 입력</button>
      <button id="openAiDraftTools" class="teacher-tool-button" type="button" aria-controls="aiDraftTools" aria-expanded="false">AI로 작성</button>
      <button id="togglePreview" class="teacher-tool-button preview-toggle" type="button" aria-controls="absencePreview" aria-expanded="false">미리보기</button>
    </div></div>
  <div class="prep-grid"><aside class="lesson-rail" aria-label="차시 선택">${lessons.map((item,index)=>`<button class="lesson-rail-item ${index===todayIndex?'is-today':''} ${index===currentTeacherLesson?'is-editing':''}" type="button" data-select-lesson="${index}" aria-current="${index===currentTeacherLesson}"><span class="lesson-rail-number">${String(index+1).padStart(2,'0')}</span><span class="lesson-rail-title">${escapeHTML(teacherDrafts[index].title)}</span>${draftIsDirty(index)?'<i class="draft-dot" aria-label="저장 전 변경"></i>':''}${index===todayIndex?'<span class="lesson-tag">오늘</span>':''}</button>`).join('')}</aside>
  <div class="editor-column"><div class="editor-tabs" role="tablist" aria-label="편집 항목"><button type="button" class="editor-tab ${teacherEditTab==='core'?'active':''}" data-editor-tab="core" role="tab" aria-selected="${teacherEditTab==='core'}">핵심</button><button type="button" class="editor-tab ${teacherEditTab==='activity'?'active':''}" data-editor-tab="activity" role="tab" aria-selected="${teacherEditTab==='activity'}">활동</button><button type="button" class="editor-tab ${teacherEditTab==='quiz'?'active':''}" data-editor-tab="quiz" role="tab" aria-selected="${teacherEditTab==='quiz'}">퀴즈</button></div><form id="teacherEditorForm" class="teacher-editor-form" novalidate><section class="editor-section ${teacherEditTab==='core'?'':'tab-hidden'}" data-editor-panel="core"><h3 class="visually-hidden">핵심 내용</h3><div class="editor-grid"><div class="lesson-title-row"><label class="editor-field"><span>교과</span><select id="edSubject"><option value="">선택</option>${[...new Set([...subjects,lesson.subject])].filter(Boolean).map(name=>`<option ${lesson.subject===name?'selected':''}>${escapeHTML(name)}</option>`).join('')}</select></label><label class="editor-field"><span>제목</span><input id="edTitle" maxlength="80" placeholder="수업 제목" value="${escapeHTML(lesson.title)}" required/></label></div><label class="editor-field"><span>목표</span><textarea id="edGoal" rows="2" required>${escapeHTML(lesson.goal)}</textarea></label><label class="editor-field"><span>핵심 문장</span><textarea id="edKey" rows="2" required>${escapeHTML(lesson.keySentence)}</textarea></label></div>
    <details class="lesson-options"><summary>예시·성취기준</summary><div class="editor-grid">
      <label class="editor-field"><span>예시</span><textarea id="edExamples" rows="3">${escapeHTML(lesson.examples)}</textarea></label><label class="editor-field"><span>교육과정·성취기준</span><input id="edCurriculum" maxlength="180" value="${escapeHTML(lesson.curriculum || '')}"/></label></div></details></section>
  <section class="editor-section ${teacherEditTab==='activity'?'':'tab-hidden'}" data-editor-panel="activity"><h3 class="visually-hidden">수업 활동</h3><div class="editor-grid"><label class="editor-field"><span>수업 활동</span><textarea id="edActivity" rows="3">${escapeHTML(lesson.activity)}</textarea></label><label class="editor-field"><span>첫 활동</span><textarea id="edFirst" rows="3">${escapeHTML(lesson.firstActivity)}</textarea></label><label class="editor-field full"><span>거꾸로 설명하기</span><textarea id="edReversePrompt" rows="3" placeholder="비우면 질문을 자동으로 제안해요">${escapeHTML(lesson.reversePrompt || '')}</textarea></label></div></section>
  <section class="editor-section quiz-editor ${teacherEditTab==='quiz'?'':'tab-hidden'}" data-editor-panel="quiz"><h3 class="visually-hidden">확인 퀴즈</h3><label class="editor-field"><span>질문</span><input id="edQuestion" value="${escapeHTML(lesson.assessment.question)}" required/></label><div id="quizChoicesEditor" class="quiz-choice-editor">${renderChoiceRows(lesson.assessment)}</div><div class="quiz-editor-actions"><button id="addChoice" class="small-tool-button" type="button" ${lesson.assessment.options.length>=5?'disabled':''}>＋ 보기 추가</button><span class="correct-hint" id="correctHint">정답 ${lesson.assessment.answer+1}번 선택</span></div><div class="editor-grid"><label class="editor-field"><span>힌트</span><textarea id="edHint" rows="2">${escapeHTML(lesson.assessment.hint)}</textarea></label><label class="editor-field"><span>해설</span><textarea id="edExplain" rows="2" required>${escapeHTML(lesson.assessment.explanation)}</textarea></label></div></section></form>
  <section class="paste-panel" id="pastePanel" aria-labelledby="openPasteTools" hidden><button id="insertPasteTemplate" class="small-tool-button" type="button">양식 넣기</button><textarea id="pasteText" class="paste-area" aria-label="붙여넣을 자료" placeholder="양식에 맞춰 수업 자료를 붙여넣으세요."></textarea><div class="paste-actions"><label class="small-tool-button file-pick" for="txtImport">TXT 파일</label><input id="txtImport" type="file" accept=".txt,text/plain" hidden/><button id="organizeText" class="small-tool-button" type="button">변경 비교</button><button id="applyText" class="small-tool-button" type="button" disabled>교안에 반영</button></div><div id="textPreview" class="preview-box hidden"></div><button id="clearPaste" class="text-button" type="button">지우기</button></section>
  <div class="editor-savebar"><span id="saveState" class="save-state ${dirty?'is-dirty':''}" role="status"><span id="draftState">${dirty?'저장 전':'이 기기에 저장됨'}</span></span><button id="cancelDraft" class="cancel-draft-button" type="button" ${dirty?'':'disabled'}>변경 취소</button><button id="saveLesson" class="save-draft-button" type="button" ${dirty?'':'disabled'}>교안 저장</button></div></div>
   <aside class="absence-preview" id="absencePreview"><button class="preview-back-button" id="previewBack" type="button">← 편집</button><div class="preview-header"><h3>학생 미리보기 · ${currentTeacherLesson+1}차시</h3><span class="preview-live-dot ${dirty?'is-draft':''}" id="previewStatus">${dirty?'초안':''}</span></div><label class="preview-select-label" for="previewLast">마지막으로 배운 차시</label><select id="previewLast" class="teacher-select"></select><div id="previewGapLabel" class="preview-gap-label"></div><div class="preview-conversation" id="previewConversation"></div><div class="reverse-card"><strong>거꾸로 설명하기</strong><p id="reversePromptText"></p><details><summary>정리·적용</summary><p id="reversePromptAnswer"></p></details></div></aside></div>`;
  const core=panel.querySelector('[data-editor-panel="core"]');const adaptiveFields=document.createElement('details');adaptiveFields.className='lesson-options';adaptiveFields.innerHTML=`<summary>학생별 학습 지원</summary><div class="editor-grid ai-draft-fields"><label class="editor-field"><span>쉬운 설명</span><textarea id="edStudentLanguage" rows="2">${escapeHTML(lesson.studentLanguage||'')}</textarea></label><label class="editor-field"><span>예상 오개념</span><textarea id="edMisconceptions" rows="2">${escapeHTML(lesson.misconceptions||'')}</textarea></label><label class="editor-field"><span>보충 문제</span><textarea id="edSupplementProblem" rows="2">${escapeHTML(lesson.supplementProblem||'')}</textarea></label><label class="editor-field"><span>다음 질문</span><textarea id="edNextPrompt" rows="2">${escapeHTML(lesson.nextPrompt||'')}</textarea></label></div>`;core?.append(adaptiveFields);
  const aiTools=document.createElement('section');aiTools.className='ai-lesson-draft';aiTools.id='aiDraftTools';aiTools.hidden=true;aiTools.setAttribute('aria-labelledby','openAiDraftTools');aiTools.innerHTML='<p>원문을 AI에 보냅니다. 개인정보는 빼 주세요.</p><label class="editor-field" for="aiDraftSource"><span>수업 자료 원문</span><textarea id="aiDraftSource" rows="5" maxlength="8000" placeholder="핵심 내용과 예시를 두 문장 이상 붙여넣으세요."></textarea></label><div class="ai-draft-actions"><label class="small-tool-button file-pick" for="aiDraftFile">TXT 파일</label><input id="aiDraftFile" type="file" accept=".txt,text/plain" hidden/><button id="generateAiDraft" class="small-tool-button" type="button">초안 만들기</button><button id="localAiDraft" class="small-tool-button hidden" type="button">AI 없이 만들기</button></div><p id="aiDraftStatus" class="ai-draft-status" aria-live="polite"></p><div id="aiDraftPreview" class="ai-draft-preview hidden"></div><div class="ai-draft-actions"><button id="retryAiDraft" class="small-tool-button hidden" type="button">다시 만들기</button><button id="cancelAiDraft" class="small-tool-button hidden" type="button">취소</button><button id="applyAiDraft" class="small-tool-button hidden" type="button">교안에 반영</button></div>';
  const paste=panel.querySelector('#pastePanel');
  panel.querySelector('.editor-tabs').before(aiTools,paste);
  const panels=[aiTools,paste];
  for (const section of panels) {
    const button=panel.querySelector('#'+section.getAttribute('aria-labelledby'));
    button.addEventListener('click',()=>{
      const expand=section.hidden;
      for (const target of panels) {
        target.hidden=target!==section || !expand;
        panel.querySelector('#'+target.getAttribute('aria-labelledby')).setAttribute('aria-expanded',String(!target.hidden));
      }
      if(expand)section.querySelector('textarea').focus();
    });
  }
  for(const details of panel.querySelectorAll('.lesson-options'))details.addEventListener('toggle',resizeEditorTextareas);
  bindAiLessonDraft(panel);
  bindTeacherEditor(panel);
  setTeacherPreviewOpen(Boolean(keepPreview));
}
function invalidateAiDraftRequest(clearPreview=true){aiDraftRequestGeneration++;aiDraftRequestController?.abort();aiDraftRequestController=null;aiDraftRequestSnapshot=null;const generate=document.querySelector('#generateAiDraft'),retry=document.querySelector('#retryAiDraft');if(generate)generate.disabled=false;if(retry)retry.disabled=false;if(clearPreview){pendingAiLessonDraft=null;const preview=document.querySelector('#aiDraftPreview');preview?.replaceChildren();preview?.classList.add('hidden');for(const id of ['cancelAiDraft','applyAiDraft'])document.querySelector(`#${id}`)?.classList.add('hidden');}}
function discardAiDraftOnLessonSwitch(){invalidateAiDraftRequest();}
function localSourceDraft(source,lessonNumber){
  return sourceDraft(source,lessonNumber);
}
function canBuildLocalDraft(source,lessonNumber=currentTeacherLesson+1){if(!source||source.length>8_000||hasPersonalInfo(source)||containsUnsafeLessonInstruction(source))return false;try{localSourceDraft(source,lessonNumber);return true;}catch{return false;}}
function renderAiDraftPreview(draft){
  const source=draft._request?.source||'';
  const current=teacherDrafts[currentTeacherLesson];
  const editedTitle=current.title && editedTitles.has(current);
  if(editedTitle)draft.title=current.title;
  else draft.title=lessonSource(source).heading || draft.title || lessonSource(source).title;
  const chosen=current.subject && editedSubjects.has(current);
  draft.subject=chosen ? current.subject : sourceSubject(source)||sourceSubject(draft.title)||'';
  draft.standalone=true;
  const host=document.querySelector('#aiDraftPreview');host.replaceChildren();host.classList.remove('hidden');
  const sourceText=Array.isArray(draft.sources)?draft.sources.map(source=>typeof source==='string'?source:`[${source.id}] ${source.text}`).join('\n'):'';
  const fields=[['제목',[draft.subject,draft.title].filter(Boolean).join(' · ')],['배움 목표',draft.goal],['첫 활동',draft.firstActivity],['수업 예시',draft.examples],['설명 활동',draft.activity],['핵심 문장',draft.keySentence],['쉬운 설명',draft.studentLanguage],['예상 오개념',draft.misconceptions],['문항',draft.assessment.question],['보기',draft.assessment.options.map((option,index)=>`${index+1}. ${option}`).join('\n')],['정답 번호',String(draft.assessment.answer+1)],['힌트',draft.assessment.hint],['해설',draft.assessment.explanation],['보충 문제',draft.supplementProblem],['다음 질문',draft.nextPrompt],['원문 근거',sourceText],['생성 방식',draft.origin||'AI 초안 · 교사 검토 필요'],...(draft.reviewRequired?[['교사 검토','보기·목표 근거 부족. 저장 전 확인하세요.']]:[])];
  const opt=document.createElement('label');opt.className='draft-options';
  const check=document.createElement('input');check.id='includeDraftActivities';check.type='checkbox';check.checked=true;
  opt.append(check,document.createTextNode('예시와 활동도 변경'));host.append(opt);
  const extra=document.createElement('details');extra.innerHTML='<summary>활동·퀴즈·근거</summary>';
  for(const [label,value]of fields){const row=document.createElement('p');const title=document.createElement('strong');title.textContent=label+' · ';row.append(title,document.createTextNode(String(value||'')));(['제목','배움 목표','핵심 문장','교사 검토'].includes(label)?host:extra).append(row);}
  host.append(extra);
}
async function requestAiLessonDraft(){
  const source=document.querySelector('#aiDraftSource').value.trim();const status=document.querySelector('#aiDraftStatus');
  if(!source){status.textContent='원문을 붙여넣거나 TXT를 선택하세요.';return;}
  if(hasPersonalInfo(source)||containsUnsafeLessonInstruction(source)){status.textContent='개인정보·지시문이 있어 전송을 멈췄어요. 지우고 다시 시도하세요.';document.querySelector('#localAiDraft').classList.add('hidden');return;}
  invalidateAiDraftRequest();
  const generation=aiDraftRequestGeneration;const capturedLesson=currentTeacherLesson+1;const capturedTitle=teacherDrafts[currentTeacherLesson]?.title||'';const capturedSource=source;const controller=new AbortController();aiDraftRequestController=controller;aiDraftRequestSnapshot={generation,lesson:capturedLesson,title:capturedTitle,source:capturedSource};
  if(canBuildLocalDraft(source))document.querySelector('#localAiDraft').classList.remove('hidden');
  const button=document.querySelector('#generateAiDraft');button.disabled=true;document.querySelector('#retryAiDraft').disabled=true;status.textContent='초안 생성 중…';
  try{const response=await fetch('/api/lesson-draft',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({lesson:capturedLesson,source:capturedSource}),signal:controller.signal});const data=await response.json();if(generation!==aiDraftRequestGeneration)return;if(currentTeacherLesson+1!==capturedLesson||document.querySelector('#aiDraftSource').value.trim()!==capturedSource||(teacherDrafts[currentTeacherLesson]?.title||'')!==capturedTitle){status.textContent='차시 제목이나 원문이 바뀌어 이전 응답을 버렸어요. 다시 생성해 주세요.';return;}if(!response.ok)throw new Error(data.message||data.error||'초안을 만들지 못했어요.');pendingAiLessonDraft={...data.draft,origin:data.draft.origin||'AI 초안',_request:{generation,lesson:capturedLesson,title:capturedTitle,source:capturedSource}};renderAiDraftPreview(pendingAiLessonDraft);status.textContent=pendingAiLessonDraft.origin+' · 원문 확인 후 반영하세요.';for(const id of ['retryAiDraft','cancelAiDraft','applyAiDraft'])document.querySelector(`#${id}`).classList.remove('hidden');}
  catch(error){if(error.name==='AbortError'||generation!==aiDraftRequestGeneration)return;status.textContent=`${error.message} 기본 초안이나 재시도를 선택할 수 있어요.`;document.querySelector('#retryAiDraft').classList.remove('hidden');document.querySelector('#localAiDraft').classList.toggle('hidden',!canBuildLocalDraft(capturedSource,capturedLesson));}
  finally{if(generation===aiDraftRequestGeneration){aiDraftRequestController=null;aiDraftRequestSnapshot=null;button.disabled=false;document.querySelector('#retryAiDraft').disabled=false;}}
}
function cancelAiLessonDraft(){invalidateAiDraftRequest();document.querySelector('#aiDraftPreview').classList.add('hidden');document.querySelector('#aiDraftPreview').replaceChildren();document.querySelector('#aiDraftStatus').textContent='취소했어요. 원문은 그대로예요.';for(const id of ['retryAiDraft','cancelAiDraft','applyAiDraft'])document.querySelector(`#${id}`).classList.add('hidden');}
function showLocalAiDraft(){const source=document.querySelector('#aiDraftSource').value.trim();if(!source||hasPersonalInfo(source)||containsUnsafeLessonInstruction(source)){document.querySelector('#aiDraftStatus').textContent='개인정보나 지시문이 포함된 원문은 기본 초안으로 우회할 수 없어요. 원문을 안전하게 정리해 주세요.';return;}try{
    const lesson=currentTeacherLesson+1;
    pendingAiLessonDraft={...localSourceDraft(source,lesson),_request:{generation:aiDraftRequestGeneration,lesson,title:teacherDrafts[currentTeacherLesson]?.title||'',source}};
    renderAiDraftPreview(pendingAiLessonDraft);document.querySelector('#aiDraftStatus').textContent='기본 초안 · AI 미사용. 검토 항목을 확인하세요.';for(const id of ['cancelAiDraft','applyAiDraft'])document.querySelector(`#${id}`).classList.remove('hidden');document.querySelector('#localAiDraft').classList.add('hidden');}catch(error){document.querySelector('#aiDraftStatus').textContent=error.message;}}
function applyAiLessonDraft(){
  if(!pendingAiLessonDraft)return;const draft=pendingAiLessonDraft;const snapshot=draft._request;if(snapshot&&(snapshot.generation!==aiDraftRequestGeneration||snapshot.lesson!==currentTeacherLesson+1||snapshot.title!==(teacherDrafts[currentTeacherLesson]?.title||'')||snapshot.source!==document.querySelector('#aiDraftSource').value.trim())){cancelAiLessonDraft();document.querySelector('#aiDraftStatus').textContent='차시·제목·원문이 바뀌어 오래된 초안을 적용하지 않았어요. 다시 생성해 주세요.';return;}readEditorIntoDraft();const target=teacherDrafts[currentTeacherLesson];
  if(draft.standalone){
    target.standalone=true;
    target.subject=draft.subject||'';
    document.querySelector('#edSubject').value=target.subject;
    const changed=target.title!==draft.title||target.keySentence!==draft.keySentence;
    if(changed){
      for(const [field,id] of [['curriculum','edCurriculum'],['reversePrompt','edReversePrompt']]){
        if(target[field]===lessons[currentTeacherLesson][field]){
          target[field]='';document.getElementById(id).value='';
        }
      }
      for(const [field,id] of [['examples','edExamples'],['firstActivity','edFirst'],['activity','edActivity']]){
        if(target[field]===DEFAULT_LESSONS[currentTeacherLesson][field]){
          target[field]='';document.getElementById(id).value='';
        }
      }
    }
  }
  for(const field of ['title','goal','keySentence','studentLanguage','misconceptions','supplementProblem','nextPrompt'])target[field]=draft[field]||'';
  target.assessment={...target.assessment,...draft.assessment,options:[...draft.assessment.options]};
  if(document.querySelector('#includeDraftActivities')?.checked){
    for(const [field,id] of [['examples','edExamples'],['firstActivity','edFirst'],['activity','edActivity']]){
      if(!draft[field])continue;
      target[field]=draft[field];const input=document.getElementById(id);if(input)input.value=target[field];
    }
  }
  target.draftSources=draft.sources;
  target.reviewRequired=Boolean(draft.reviewRequired||draft.origin?.startsWith('AI 초안 · 일부'));
  for(const [id,value]of [['edTitle',target.title],['edGoal',target.goal],['edKey',target.keySentence],['edStudentLanguage',target.studentLanguage],['edMisconceptions',target.misconceptions],['edSupplementProblem',target.supplementProblem],['edNextPrompt',target.nextPrompt],['edQuestion',target.assessment.question],['edHint',target.assessment.hint],['edExplain',target.assessment.explanation]]){const input=document.getElementById(id);if(input)input.value=value;}
  teacherPreviewQuizMode='today';
  rebuildChoiceRows();pendingAiLessonDraft=null;refreshDraftStatus();resizeEditorTextareas();document.querySelector('#aiDraftStatus').textContent='교안에 반영했어요. 검토 후 교안을 저장하세요.';document.querySelector('#aiDraftPreview').classList.add('hidden');for(const id of ['retryAiDraft','cancelAiDraft','applyAiDraft'])document.querySelector(`#${id}`).classList.add('hidden');
}
function bindAiLessonDraft(panel){
  panel.querySelector('#generateAiDraft').addEventListener('click',requestAiLessonDraft);panel.querySelector('#retryAiDraft').addEventListener('click',requestAiLessonDraft);panel.querySelector('#cancelAiDraft').addEventListener('click',cancelAiLessonDraft);panel.querySelector('#applyAiDraft').addEventListener('click',applyAiLessonDraft);
  panel.querySelector('#localAiDraft').addEventListener('click',()=>{invalidateAiDraftRequest();showLocalAiDraft();});panel.querySelector('#aiDraftSource').addEventListener('input',event=>{invalidateAiDraftRequest();const source=event.target.value.trim();
    panel.querySelector('#localAiDraft').classList.toggle('hidden',!source || hasPersonalInfo(source) || containsUnsafeLessonInstruction(source));panel.querySelector('#aiDraftStatus').textContent='';});
  panel.querySelector('#aiDraftFile').addEventListener('change',async event=>{const file=event.target.files?.[0];event.target.value='';if(!file)return;invalidateAiDraftRequest();if(file.size>10_000){document.querySelector('#aiDraftStatus').textContent='TXT 파일은 10KB보다 작아야 해요.';return;}const generation=aiDraftRequestGeneration;const text=await file.text();if(generation!==aiDraftRequestGeneration)return;document.querySelector('#aiDraftSource').value=text;panel.querySelector('#localAiDraft').classList.toggle('hidden',!canBuildLocalDraft(text));document.querySelector('#aiDraftStatus').textContent='원문을 불러왔어요.';});
}
function readEditorIntoDraft() {
  const lesson = teacherDrafts[currentTeacherLesson];
  lesson.subject=document.querySelector('#edSubject').value;
  lesson.title = document.querySelector('#edTitle').value.trim(); lesson.curriculum = document.querySelector('#edCurriculum').value.trim(); lesson.goal = document.querySelector('#edGoal').value.trim(); lesson.keySentence = document.querySelector('#edKey').value.trim(); lesson.examples = document.querySelector('#edExamples').value.trim(); lesson.activity = document.querySelector('#edActivity').value.trim(); lesson.firstActivity = document.querySelector('#edFirst').value.trim();
  const reversePrompt=document.querySelector('#edReversePrompt').value.trim();if(reversePrompt)lesson.reversePrompt=reversePrompt;else if(Object.hasOwn(lesson,'reversePrompt'))lesson.reversePrompt='';
  lesson.studentLanguage=document.querySelector('#edStudentLanguage')?.value.trim()||'';lesson.misconceptions=document.querySelector('#edMisconceptions')?.value.trim()||'';lesson.supplementProblem=document.querySelector('#edSupplementProblem')?.value.trim()||'';lesson.nextPrompt=document.querySelector('#edNextPrompt')?.value.trim()||'';
  lesson.assessment.question = document.querySelector('#edQuestion').value.trim(); lesson.assessment.options = [...document.querySelectorAll('.choice-text')].map(input=>input.value.trim()); lesson.assessment.answer = Number(document.querySelector('input[name="teacherCorrectAnswer"]:checked')?.value ?? 0); lesson.assessment.hint = document.querySelector('#edHint').value.trim(); lesson.assessment.explanation = document.querySelector('#edExplain').value.trim();
  return lesson;
}
function draftIsDirty(index=currentTeacherLesson) { return JSON.stringify(teacherDrafts[index]) !== JSON.stringify(lessons[index]); }
function refreshDraftStatus() {
  const dirty = draftIsDirty(); const draft = teacherDrafts[currentTeacherLesson];
  const state=document.querySelector('#draftState'), label=dirty?'저장 전':'이 기기에 저장됨';
  if(state.textContent!==label)state.textContent=label;
  document.querySelector('#saveState').classList.toggle('is-dirty',dirty);
  document.querySelector('#saveLesson').disabled = !dirty; document.querySelector('#cancelDraft').disabled = !dirty;
  document.querySelector('.lesson-rail-item.is-editing .lesson-rail-title').textContent = draft.title || `${currentTeacherLesson+1}차시`;
  const option=document.querySelector(`#teacherLessonSelect option[value="${currentTeacherLesson}"]`);if(option)option.textContent=`${currentTeacherLesson+1}차시 · ${draft.title}`;
  const railItem=document.querySelector(`.lesson-rail-item[data-select-lesson="${currentTeacherLesson}"]`);if(railItem){railItem.querySelector('.lesson-rail-title').textContent=draft.title||`${currentTeacherLesson+1}차시`;let dot=railItem.querySelector('.draft-dot');if(dirty&&!dot){dot=document.createElement('i');dot.className='draft-dot';dot.setAttribute('aria-label','저장 전 변경');railItem.append(dot);}if(!dirty)dot?.remove();}
  document.querySelector('#previewStatus').textContent=dirty?'초안':'';document.querySelector('#previewStatus').classList.toggle('is-draft',dirty);
  renderAbsencePreview();
}
function activateEditorTab(name){
  readEditorIntoDraft();teacherEditTab=name;
  document.querySelectorAll('[data-editor-tab]').forEach(button=>{const active=button.dataset.editorTab===name;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));});
  document.querySelectorAll('[data-editor-panel]').forEach(section=>section.classList.toggle('tab-hidden',section.dataset.editorPanel!==name));
  resizeEditorTextareas();
}
function resizeEditorTextareas(){document.querySelectorAll('#teacherEditorForm textarea').forEach(area=>{if(!area.getClientRects().length)return;area.style.height='auto';area.style.height=`${Math.max(area.scrollHeight+3,58)}px`;});}
function rebuildChoiceRows(){const host=document.querySelector('#quizChoicesEditor');host.innerHTML=renderChoiceRows(teacherDrafts[currentTeacherLesson].assessment);document.querySelector('#correctHint').textContent=`정답 ${teacherDrafts[currentTeacherLesson].assessment.answer+1}번 선택`;document.querySelector('#addChoice').disabled=teacherDrafts[currentTeacherLesson].assessment.options.length>=5;}
function focusEditorError(fieldId,tab){if(teacherEditTab!==tab)activateEditorTab(tab);const field=document.getElementById(fieldId);field?.classList.add('focus-error-field');field?.focus();field?.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>field?.classList.remove('focus-error-field'),1200);}
function setTeacherPreviewOpen(open){
  const preview=document.querySelector('#absencePreview');preview.classList.toggle('preview-open',open);
  const toggle=document.querySelector('#togglePreview');toggle.setAttribute('aria-expanded',String(open));
  toggle.textContent=open?'닫기':'미리보기';
  requestAnimationFrame(resizeEditorTextareas);
}
function bindTeacherEditor(panel) {
  const draft = teacherDrafts[currentTeacherLesson];
  const editor = document.querySelector('#teacherEditorForm');
  panel.querySelector('#planPrepared').onclick=()=>{
    plannerSeed=structuredClone(readEditorIntoDraft());
    plannerView.ref=activeClassEntry()?.id||'demo';
    currentTeacherPanel='planner';renderTeacherPanel();
  };
  panel.querySelector('#newLesson').onclick=()=>editCopy(blankLesson(),currentTeacherLesson);
  panel.querySelector('#edSubject').onchange=event=>{
    const subject=event.target.value;
    editedSubjects.add(draft);
    invalidateAiDraftRequest();
    document.querySelector('#aiDraftStatus').textContent='';
    const sample=DEFAULT_LESSONS[currentTeacherLesson];
    if(subject!==sample.subject && draft.keySentence===sample.keySentence){
      const clean=blankLesson(subject);
      for(const field of ['title','goal','keySentence','examples','firstActivity','activity','curriculum','studentLanguage','misconceptions','supplementProblem','nextPrompt','reversePrompt']){
        if(draft[field] && draft[field]!==sample[field])clean[field]=draft[field];
      }
      if(draft.assessment.question!==sample.assessment.question)clean.assessment=draft.assessment;
      Object.assign(draft,clean);
      delete draft.draftSources;
      teacherPreviewQuizMode='today';renderTeacherPanel();document.querySelector('#edTitle').focus();return;
    }
    draft.subject=subject;draft.standalone=true;
    refreshDraftStatus();
  };
  editor.addEventListener('input', event=>{ if(event.target.matches('input,textarea')) { const active=event.target;readEditorIntoDraft();if(active.id==='edTitle')editedTitles.add(draft);if(active.id==='edTitle'&&aiDraftRequestSnapshot&&(teacherDrafts[currentTeacherLesson]?.title||'')!==aiDraftRequestSnapshot.title){invalidateAiDraftRequest();const status=document.querySelector('#aiDraftStatus');if(status)status.textContent='차시 제목이 바뀌어 진행 중인 초안 요청을 취소했어요.';}if(active.tagName==='TEXTAREA'){active.style.height='auto';active.style.height=`${Math.max(active.scrollHeight,58)}px`;} refreshDraftStatus(); } });
  editor.addEventListener('change', event=>{ if(event.target.name==='teacherCorrectAnswer') { readEditorIntoDraft(); document.querySelector('#correctHint').textContent=`정답 ${draft.assessment.answer+1}번 선택`; refreshDraftStatus(); } });
  document.querySelector('#teacherLessonSelect').value=String(currentTeacherLesson);
   document.querySelector('#teacherLessonSelect').addEventListener('change',event=>{readEditorIntoDraft();discardAiDraftOnLessonSwitch();currentTeacherLesson=Number(event.target.value);teacherPreviewLast=Math.min(teacherPreviewLast,currentTeacherLesson);teacherPreviewQuizMode='review';renderTeacherPanel();});
   panel.querySelectorAll('[data-select-lesson]').forEach(button=>button.addEventListener('click',()=>{readEditorIntoDraft();discardAiDraftOnLessonSwitch();currentTeacherLesson=Number(button.dataset.selectLesson);teacherPreviewLast=Math.min(teacherPreviewLast,currentTeacherLesson);teacherPreviewQuizMode='review';renderTeacherPanel();}));
  document.querySelector('#assignToday').addEventListener('click',async event=>{
    if(draftIsDirty()){showToast('먼저 ‘교안 저장’을 누르세요.');return;}
    const today=currentTeacherLesson+1;
    if(activeClassRef==='demo'&&demoLiveActive&&studentState.today!==today)endDemoPresentation();
    const entry=activeClassEntry();
    const button=event.currentTarget;
    button.disabled=true;
    try{
      if(entry){
        await classRequest(entry,'/today',{method:'PATCH',body:JSON.stringify({today})});
        entry.today=today;saveClassEntries();
        if(entry!==activeClassEntry())return;
      }
      classroomLessonFilter=quizLessonFor(lessons,today);
      classroomStatusFilter='all';classroomSearchText='';classroomLiveFilter='all';
      studentState.today=today;studentState.last=Math.min(studentState.last,today-1);
      teacherPreviewLast=Math.min(teacherPreviewLast,today-1);persistSession();renderStudent();
      renderTeacherPanel();showToast(entry?`${today}차시를 오늘 수업으로 지정했어요. 교안은 ‘우리 반’에서 적용하세요.`:`${today}차시를 오늘 수업으로 지정했어요.`);
    }catch(error){showToast(error.message);}
    finally{button.disabled=false;}
  });
  document.querySelector('#saveLesson').addEventListener('click',saveTeacherDraft);
  document.querySelector('#cancelDraft').addEventListener('click',()=>{teacherDrafts[currentTeacherLesson]=structuredClone(lessons[currentTeacherLesson]);renderTeacherPanel();showToast('변경을 취소했어요.');});
  document.querySelector('#addChoice').addEventListener('click',()=>{if(draft.assessment.options.length>=5)return;readEditorIntoDraft();draft.assessment.options.push('');rebuildChoiceRows();refreshDraftStatus();document.querySelector(`.choice-text[data-choice-index="${draft.assessment.options.length-1}"]`).focus();});
  document.querySelector('#quizChoicesEditor').addEventListener('click',event=>{const remove=event.target.closest('[data-remove-choice]');if(!remove||draft.assessment.options.length<=2)return;const removed=Number(remove.dataset.removeChoice);readEditorIntoDraft();draft.assessment.options.splice(removed,1);if(draft.assessment.answer===removed)draft.assessment.answer=0;else if(draft.assessment.answer>removed)draft.assessment.answer--;rebuildChoiceRows();refreshDraftStatus();});
  panel.querySelectorAll('[data-editor-tab]').forEach(button=>button.addEventListener('click',()=>activateEditorTab(button.dataset.editorTab)));
  document.querySelector('#teacherEditorForm').addEventListener('keydown',event=>{if(event.key==='Tab')requestAnimationFrame(()=>resizeEditorTextareas());});
  const lastSelect=document.querySelector('#previewLast');
  for(let i=0;i<=currentTeacherLesson;i++){const option=document.createElement('option');option.value=String(i);option.textContent=i===0?'첫 수업':`${i}차시`;lastSelect.append(option);}
  teacherPreviewLast=Math.min(teacherPreviewLast,currentTeacherLesson);lastSelect.value=String(teacherPreviewLast);
  lastSelect.addEventListener('change',()=>{teacherPreviewLast=Number(lastSelect.value);teacherPreviewQuizMode='review';renderAbsencePreview();});
  document.querySelector('#togglePreview').addEventListener('click',()=>{
    const open=!panel.querySelector('#absencePreview').classList.contains('preview-open');
    setTeacherPreviewOpen(open);
    if(open)panel.querySelector('#previewLast').focus();
  });
  document.querySelector('#previewBack').addEventListener('click',()=>{
    setTeacherPreviewOpen(false);
    panel.querySelector('#togglePreview').focus();
  });
  document.querySelector('#absencePreview').addEventListener('change',event=>{if(event.target.id==='previewQuizMode'){teacherPreviewQuizMode=event.target.value;renderAbsencePreview();}});
  document.querySelector('#txtImport').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;if(file.size>100_000){showToast('TXT 파일은 100KB보다 작아야 해요.');return;}document.querySelector('#pasteText').value=await file.text();event.target.value='';});
  document.querySelector('#pasteText').addEventListener('input',()=>{
    pendingLessonImport=null;
    document.querySelector('#applyText').disabled=true;
    document.querySelector('#textPreview').classList.add('hidden');
  });
  document.querySelector('#organizeText').addEventListener('click',previewTextImport);
  document.querySelector('#applyText').addEventListener('click',()=>{if(!pendingLessonImport)return;readEditorIntoDraft();const imported={...pendingLessonImport};const {question,options,answer,hint,explanation,...fields}=imported;
    const incoming=fields.subject||sourceSubject([fields.title,fields.keySentence,fields.goal].join(' '));
    if((incoming && incoming!==draft.subject)||(fields.title&&fields.title!==draft.title&&fields.keySentence&&fields.keySentence!==draft.keySentence)){
      Object.assign(draft,blankLesson(incoming),{reversePrompt:'',draftSources:[]});
      if(!fields.title&&fields.keySentence)fields.title=lessonSource(fields.keySentence).title;
    }
    Object.assign(draft,fields);if(question||options||answer!==undefined||hint||explanation)Object.assign(draft.assessment,{...(question?{question}:{}),...(options?{options}:{}),...(answer!==undefined?{answer}:{}),...(hint?{hint}:{}),...(explanation?{explanation}:{})});pendingLessonImport=null;renderTeacherPanel();showToast('교안에 반영했어요. 검토 후 교안을 저장하세요.');});
  document.querySelector('#clearPaste').addEventListener('click',()=>{document.querySelector('#pasteText').value='';document.querySelector('#textPreview').classList.add('hidden');pendingLessonImport=null;document.querySelector('#applyText').disabled=true;});
  document.querySelector('#insertPasteTemplate').addEventListener('click',()=>{document.querySelector('#pasteText').value='교과: \n차시 제목: \n교육과정 안내: \n배움 목표: \n핵심 문장: \n예시: \n활동: \n첫 활동: \n형성 문항: \n선택지: 보기1 / 보기2 / 보기3\n정답 번호: 1\n힌트: \n해설: ';document.querySelector('#pasteText').focus();});
  renderAbsencePreview();
}
function saveTeacherDraft() {
  const draft=readEditorIntoDraft();const required=[['edTitle',draft.title],['edGoal',draft.goal],['edKey',draft.keySentence],['edQuestion',draft.assessment.question],['edExplain',draft.assessment.explanation]];
  const invalid=required.find(([,value])=>!value.trim());
  if(invalid){const tab=['edTitle','edGoal','edKey','edExamples','edCurriculum'].includes(invalid[0])?'core':['edActivity','edFirst','edReversePrompt'].includes(invalid[0])?'activity':'quiz';showToast('필수 항목을 채워 주세요.');focusEditorError(invalid[0],tab);return;}
  if(draft.assessment.options.length<2||draft.assessment.options.some(option=>!option.trim())){showToast('퀴즈 보기를 2개 이상 입력해 주세요.');focusEditorError('quizChoicesEditor','quiz');document.querySelector('.choice-text')?.focus();return;}
  if(draft.assessment.answer<0||draft.assessment.answer>=draft.assessment.options.length){showToast('퀴즈 정답을 보기 중에서 선택해 주세요.');focusEditorError('quizChoicesEditor','quiz');document.querySelector('input[name="teacherCorrectAnswer"]')?.focus();return;}
  if(new Set(draft.assessment.options).size!==draft.assessment.options.length){showToast('서로 다른 보기를 입력해 주세요.');focusEditorError('quizChoicesEditor','quiz');return;}
  if(demoLiveActive && activeClassRef==='demo' && [studentState.today,quizLessonFor(lessons,studentState.today)].includes(currentTeacherLesson+1)){
    if(!window.confirm('시연을 끝내고 저장할까요?'))return;
    endDemoPresentation();
  }
  const prior=lessons[currentTeacherLesson];
  editedTitles.delete(draft);editedSubjects.delete(draft);
  lessons[currentTeacherLesson]=structuredClone(draft);
  try { saveLessons(); } catch {lessons[currentTeacherLesson]=prior;showToast('저장 공간이 부족해요. 초안은 그대로예요.');return;}
  archiveOnDevice('saved',draft,currentTeacherLesson+1);
  for(const number of Object.keys(DEMO_ATTEMPT_SEEDS))delete demoFollowups[number+':'+(currentTeacherLesson+1)];
  classroomLessonFilter=quizLessonFor(lessons,studentState.today);
  renderStudent();renderTeacherPanel();
  showToast(activeClassEntry()?'기기에 저장했어요. ‘우리 반’에서 ‘학급에 적용’을 누르면 학생에게도 보입니다.':'기기에 저장했어요. ‘수업 기록’에서 다시 볼 수 있어요.');
}
function getPreviewLessons(){return lessons.map((lesson,index)=>index===currentTeacherLesson?teacherDrafts[index]:lesson);}
function renderAbsencePreview(){
  const previewLessons=getPreviewLessons();const today=currentTeacherLesson+1;const last=Math.min(teacherPreviewLast,today-1);const todayLesson=previewLessons[currentTeacherLesson];
  let first=today;
  while(first>1 && quizLessonFor(previewLessons,first)!==first)first--;
  const reviewFrom=Math.max(first-1,last);
  const gaps=previewLessons.slice(reviewFrom,today-1);
  const standalone=first===today;
  document.querySelector('#previewLast').hidden=standalone;
  document.querySelector('.preview-select-label').hidden=standalone;
  document.querySelector('#previewGapLabel').textContent=gaps.length?`복습 ${reviewFrom+1}${gaps.length>1?'–'+(today-1):''}차시`:'바로 시작';
  const feed=document.querySelector('#previewConversation');feed.replaceChildren();
  const card=(label,text,sourceIndex)=>{const item=document.createElement('article');item.className='preview-chat-card';const title=document.createElement('strong');title.textContent=label;const p=document.createElement('p');p.textContent=text;item.append(title,p);if(sourceIndex!==undefined){const button=document.createElement('button');button.className='preview-source';button.type='button';button.textContent=`${sourceIndex+1}차시 원문`;button.addEventListener('click',()=>openPreviewSource(previewLessons[sourceIndex],sourceIndex));item.append(button);}feed.append(item);};
  if(gaps.length){gaps.forEach((lesson,index)=>{const n=reviewFrom+index+1;card(`${n}차시 · ${lesson.title}`,concisePreviewSummary(lesson,n),n-1);});}
  card('목표',concisePreviewGoal(todayLesson,today),currentTeacherLesson);
  card('첫 활동',todayLesson.firstActivity||todayLesson.activity);
  const reverse=makeReversePrompt(todayLesson,today);document.querySelector('#reversePromptText').textContent=reverse.prompt;document.querySelector('#reversePromptAnswer').textContent=reverse.answer;document.querySelector('.reverse-card details').open=false;
  const reviewIndex=quizLessonFor(previewLessons,today)-1;const hasSeparateReview=reviewIndex!==currentTeacherLesson;if(!hasSeparateReview)teacherPreviewQuizMode='today';
  const quizIndex=teacherPreviewQuizMode==='review'?reviewIndex:currentTeacherLesson;const quizSource=previewLessons[quizIndex];
  const reviewLabel=`${gaps.length?'복습 퀴즈':'직전 퀴즈'} · ${reviewIndex+1}차시`;
  const quiz=document.createElement('section');quiz.className='preview-quiz';quiz.innerHTML=`<div class="preview-quiz-heading"><select id="previewQuizMode" class="teacher-select" aria-label="미리 볼 퀴즈">${hasSeparateReview?`<option value="review" ${teacherPreviewQuizMode==='review'?'selected':''}>${reviewLabel}</option><option value="today" ${teacherPreviewQuizMode==='today'?'selected':''}>오늘 퀴즈 · ${today}차시</option>`:`<option value="today" selected>오늘 퀴즈 · ${today}차시</option>`}</select></div><p>${escapeHTML(quizSource.assessment.question)}</p><div class="preview-quiz-options">${quizSource.assessment.options.map((option,index)=>`<button type="button" data-preview-answer="${index}">${escapeHTML(option)}</button>`).join('')}</div><p class="preview-quiz-feedback" aria-live="polite"></p>`;feed.append(quiz);
   quiz.querySelectorAll('[data-preview-answer]').forEach(button=>button.addEventListener('click',()=>{const selected=Number(button.dataset.previewAnswer);const correct=selected===quizSource.assessment.answer;quiz.querySelector('.preview-quiz-feedback').textContent=correct?`맞아! ${shortText(removePositivePrefix(quizSource.assessment.explanation),100)}`:`힌트: ${quizSource.assessment.hint} 다시 골라 볼까?`;}));
  const select=document.querySelector('#previewLast');if(select){const currentValue=String(last);select.innerHTML='';for(let i=0;i<today;i++){const option=document.createElement('option');option.value=String(i);option.textContent=i===0?'첫 수업':`${i}차시`;select.append(option);}select.value=currentValue;}
}
function concisePreviewSummary(lesson,index){if(index===2&&lesson.keySentence===DEFAULT_LESSONS[1].keySentence)return '먹이사슬은 누가 누구를 먹는지 한 줄로 보여 줘. 풀 → 메뚜기 → 개구리처럼!';if(index===3&&lesson.keySentence===DEFAULT_LESSONS[2].keySentence)return '먹이사슬은 한 줄, 먹이그물은 여러 줄이 서로 얽혀 있어. 화살표는 먹히는 쪽에서 먹는 쪽으로 가!';return shortText(lesson.keySentence,125);}
function concisePreviewGoal(lesson,index){if(index===3&&lesson.goal===DEFAULT_LESSONS[2].goal)return '오늘은 두 먹이사슬을 이어서 먹이그물을 만들어 볼 거야.';return shortText(lesson.goal,125);}
function makeReversePrompt(lesson,index){if(lesson.reversePrompt)return {prompt:lesson.reversePrompt,answer:lesson.keySentence};const base=DEFAULT_LESSONS[index-1];if(index===3&&lesson.keySentence===base.keySentence&&lesson.examples===base.examples&&lesson.activity===base.activity)return {prompt:'메뚜기 → 개구리. 메뚜기가 개구리를 먹는 걸까? 초록이에게 고쳐 설명해 줘.',answer:'정리: 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.\n적용: 그럼 애벌레 → 개구리는 어떤 뜻일까요?'};return {prompt:lesson.nextPrompt||'오늘 배운 내용을 초록이에게 설명해 줄래?',answer:[lesson.keySentence,lesson.activity].filter(Boolean).join('\n')}}
function openPreviewSource(lesson,index){document.querySelector('#sourceEyebrow').textContent=`${index+1}차시 · 미리보기 원문`;document.querySelector('#sourceTitle').textContent=lesson.title;document.querySelector('#sourceBody').innerHTML=[['핵심 문장',lesson.keySentence],['예시',lesson.examples],['수업 활동',lesson.activity]].map(([title,text])=>`<h3>${escapeHTML(title)}</h3><p>${escapeHTML(text)}</p>`).join('');sourceDialog.showModal();}
function previewTextImport() {
  const text = document.querySelector('#pasteText').value.trim(); if (!text) { showToast('수업 자료를 붙여넣으세요.'); return; }
  const map = { '교과':'subject','과목':'subject','교과목':'subject','수업 제목':'title','주제':'title','차시 제목':'title','제목':'title','교육과정 안내':'curriculum','성취기준':'curriculum','배움 목표':'goal','목표':'goal','핵심 문장':'keySentence','핵심':'keySentence','예시':'examples','예시·설명':'examples','활동':'activity','수업 활동':'activity','첫 활동':'firstActivity','형성 문항':'question','문항':'question','선택지':'options','정답 번호':'answer','정답':'answer','힌트':'hint','해설':'explanation' };
  const result = {}; const unmatched = [];
  text.split(/\r?\n/).forEach(line => { const match = line.match(/^\s*([^:：]{2,18})\s*[:：]\s*(.*)$/); if (!match) { if (line.trim()) unmatched.push(line.trim()); return; } const key = map[match[1].trim()]; if (!key) { unmatched.push(line.trim()); return; } const val = match[2].trim(); if (!val) return; if (key === 'options') result.options = val.split(/(?<!\d)\/|\/(?!\d)|[|、;]/).map(v=>v.trim()).filter(Boolean); else if (key === 'answer') result.answer = Math.max(0, Number.parseInt(val,10)-1); else result[key] = val; });
  if (!Object.keys(result).length) { showToast('항목 이름과 콜론(:)을 사용해 주세요.'); return; }
  if(result.subject && !subjects.includes(result.subject)){ showToast('교과 이름을 확인해 주세요.'); return; }
  if(result.options && (result.options.length<2||result.options.length>5)){showToast('보기를 2~5개로 나눠 주세요.');return;}
  if(result.answer!==undefined&&(!Number.isInteger(result.answer)||result.answer>=(result.options||teacherDrafts[currentTeacherLesson].assessment.options).length)){showToast('정답 번호를 확인해 주세요.');return;}
  pendingLessonImport = result;
  const labels = { subject:'교과',title:'차시 제목',curriculum:'교육과정 안내',goal:'배움 목표',keySentence:'핵심 문장',examples:'예시',activity:'활동',firstActivity:'첫 활동',question:'형성 문항',options:'선택지',answer:'정답 번호',hint:'힌트',explanation:'해설' };
  const draft=teacherDrafts[currentTeacherLesson];
  const currentValue=(key)=>key==='question'?draft.assessment.question:key==='options'?draft.assessment.options:key==='answer'?draft.assessment.answer:key==='hint'?draft.assessment.hint:key==='explanation'?draft.assessment.explanation:draft[key];
  const printable=(key,value)=>Array.isArray(value)?value.join(' / '):key==='answer'?String(Number(value)+1):String(value);
  const preview = Object.entries(result).filter(([key,value])=>JSON.stringify(value)!==JSON.stringify(currentValue(key))).map(([key,value])=>`${labels[key]}\n  ${printable(key,currentValue(key))||'비어 있음'}\n  → ${printable(key,value)}`).join('\n\n');
  document.querySelector('#textPreview').textContent = `바뀌는 항목${preview?'':' 없음'} · 적용하면 교안에 반영\n${preview||'붙여넣은 내용이 현재 초안과 같아요.'}${unmatched.length?`\n\n분류되지 않은 문장(자동 반영 안 됨)\n${unmatched.join('\n')}`:''}`;
  document.querySelector('#textPreview').classList.remove('hidden'); document.querySelector('#applyText').disabled = false;
  document.querySelector('#textPreview').scrollIntoView({behavior:'smooth',block:'nearest'});
}

function renderObservationPanel(panel) {
  const entries = safeParse(localStorage.getItem(FEEDBACK_KEY), []);
  panel.innerHTML = `<div class="panel-heading"><div><h2>수업 관찰 기록</h2><p>이름·연락처 없이 행동만 기록하세요.</p></div><span class="scope-note">이 기기에만 저장</span></div><div class="criteria"><label><input type="checkbox" class="criterion" value="근거 확인"/>원문에서 근거 확인</label><label><input type="checkbox" class="criterion" value="개념 설명"/>핵심 개념을 자기 말로 설명</label><label><input type="checkbox" class="criterion" value="오늘 활동 연결"/>복습과 첫 활동 연결</label></div><label class="editor-field" for="feedbackText" style="font-weight:bold;font-size:13px">동료 피드백</label><textarea id="feedbackText" class="feedback-area" maxlength="1000" placeholder="잘한 점과 다음에 살펴볼 점"></textarea><div class="teacher-actions"><button id="saveFeedback" class="action-button dark-button" type="button">저장</button><button id="exportFeedback" class="action-button pale-button" type="button">내보내기</button></div><div class="feedback-list" id="feedbackList">${entries.length?entries.map(entry=>`<div class="feedback-entry"><time>${escapeHTML(entry.date)} · 확인: ${escapeHTML(entry.criteria.join(', ') || '선택 없음')}</time>${escapeHTML(entry.note || '메모 없음')}</div>`).join(''):'<p class="import-guide">기록 없음</p>'}</div>`;
  document.querySelector('#saveFeedback').addEventListener('click',()=>{const note=document.querySelector('#feedbackText').value.trim();if(hasPersonalInfo(note)){showToast('연락처나 이메일은 기록하지 말아 주세요.');return;}const criteria=[...document.querySelectorAll('.criterion:checked')].map(input=>input.value);entries.unshift({date:new Intl.DateTimeFormat('ko-KR',{dateStyle:'short',timeStyle:'short'}).format(new Date()),criteria,note});localStorage.setItem(FEEDBACK_KEY,JSON.stringify(entries));renderObservationPanel(panel);showToast('관찰과 피드백을 이 기기에 저장했어요.');});
  document.querySelector('#exportFeedback').addEventListener('click',()=>downloadFile('동료-피드백.txt',entries.map(entry=>`${entry.date}\n관찰 기준: ${entry.criteria.join(', ')||'선택 없음'}\n${entry.note||'메모 없음'}`).join('\n\n')||'저장된 피드백이 없습니다.','text/plain;charset=utf-8'));
}
function downloadFile(name, content, type) { const blob = new Blob([content],{type}); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = name; link.click(); URL.revokeObjectURL(link.href); }
function exportLessons() { downloadFile('초록이-수업자료.json', JSON.stringify({ version:1, unit:lessons[studentState.today-1].title, lessons },null,2), 'application/json'); }
async function importLessons(file) {
  if (!file) return; if (file.size > 500_000) { showToast('JSON 파일은 500KB보다 작아야 해요.'); return; }
  try { if(teacherDrafts.some((draft,index)=>JSON.stringify(draft)!==JSON.stringify(lessons[index]))&&!window.confirm('저장하지 않은 초안이 있어요. JSON 자료를 가져오면 초안은 사라집니다. 계속할까요?'))return;const data=JSON.parse(await file.text()); const incoming=Array.isArray(data)?data:data.lessons; if(!Array.isArray(incoming)||incoming.length!==5)throw new Error('5개 차시 자료가 필요해요.'); lessons=incoming.map((lesson,index)=>{const item=prepareMaterial(lesson,index);if(!item.assessment||!Array.isArray(item.assessment.options)||!item.title||!item.keySentence)throw new Error('invalid');return item}); teacherDrafts=lessons.map(lesson=>structuredClone(lesson));saveLessons(); renderStudent(); showToast('자료를 가져와 이 기기에 적용했어요.'); if(currentTeacherPanel==='materials')renderTeacherPanel(); }
  catch(error) { showToast(error.message.includes('5개')?error.message:'파일을 읽지 못했어요. 초록이 JSON 파일인지 확인해 주세요.'); }
}

// The two selects hold a draft until the student chooses 적용하기.
function lessonSelection(){
  return {today:Number(document.querySelector('#todayLesson').value),
    last:Number(document.querySelector('#lastLesson').value)};
}
function updateLessonDialogNote(){
  const {today,last}=lessonSelection();
  const count=lessonGaps(today,last).length;
  const changed=today!==studentState.today||last!==studentState.last;
  const quiz=quizLessonFor(lessons,today);
  const quizLabel=sequenceLabel(lessons[quiz-1],quiz-1)+(quiz===today?' 퀴즈':' 복습 퀴즈');
  const summary=(count?`복습할 수업 ${count}개`:'오늘 수업부터 시작')+' · '+quizLabel;
  document.querySelector('#lessonDialogNote').textContent=summary+(changed?' · 적용하면 새 대화가 열려요.':'');
  document.querySelector('#applyLessonChange').disabled=!changed;
}
function openLessonPicker(){
  renderSelects();
  updateLessonDialogNote();
  document.querySelector('#lessonDialog').showModal();
}
function startFreshChat(){
  garden.reset();
  clearThinking();
  resetTopic();
  diagnosticFlow=null;
  summaryCursor=null;
  chatInput.value='';
  chatInput.dispatchEvent(new Event('input'));
  Object.assign(studentState,{quizPassed:false,joined:false,reflection:'',helpNote:'',webAnswer:''});
  document.querySelector('#chatMessages').replaceChildren();
  renderStudent();
  persistSession();
  enterChat({detail:0});
}
function applyLessonChoice(){
  const {today,last}=lessonSelection();
  document.querySelector('#lessonDialog').close();
  if(today===studentState.today&&last===studentState.last)return;
  if(!Number.isInteger(today)||today<1||today>lessons.length||!Number.isInteger(last)||last<0||last>=today)return;
  Object.assign(studentState,{today,last});
  startFreshChat();
  showToast(`${sequenceLabel(lessons[today-1],today-1)} · ${lessons[today-1].title}`);
}
function newConversation(){
  if(!window.confirm('이 대화와 내 메모를 지우고 새 대화를 시작할까요?\n지금 수업과 잎새, 꾸미기는 그대로예요.'))return;
  startFreshChat();
}
document.querySelector('#todayLesson').addEventListener('change',()=>{
  const {today,last}=lessonSelection();
  renderLastSelect(today,last);
  updateLessonDialogNote();
});
document.querySelector('#lastLesson').addEventListener('change',updateLessonDialogNote);
document.querySelector('#suggestedQuestions').addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;if(button.dataset.intent==='review-lesson'){openSource(Number(button.dataset.lesson)-1);return;}if(button.dataset.intent){handleIntent(button.dataset.intent,button.dataset.prompt || button.querySelector('.suggestion-label')?.textContent || button.textContent);return;}if(button.dataset.question)onQuestion(button.dataset.question);});
const composer=document.querySelector('#questionForm');
const chatInput=document.querySelector('#studentQuestion');
const draw=document.querySelector('#drawQuestion');
let draftIndex=0,questionDraft='';
function resetQuestionDraft(){
  if(questionDraft&&chatInput.value===questionDraft){
    chatInput.value='';composer.classList.remove('writing');
  }
  questionDraft='';draftIndex=0;
  draw.hidden=Boolean(chatInput.value);
}
draw.addEventListener('click',()=>{
  if(questionInFlight||mystery||explanation?.active||(chatInput.value&&chatInput.value!==questionDraft))return;
  const options=questionDrafts(lessons[studentState.today-1]);
  questionDraft=options[draftIndex++%options.length];
  chatInput.value=questionDraft;
  chatInput.dispatchEvent(new Event('input'));
  chatInput.focus({preventScroll:true});
  chatInput.setSelectionRange(chatInput.value.length-1,chatInput.value.length-1);
  draw.title='다른 질문 뽑기';
  flashChange(draw.querySelector('svg'));
});
chatInput.addEventListener('input',()=>{
  if(chatInput.value!==questionDraft)questionDraft='';
  draw.hidden=Boolean(chatInput.value&&!questionDraft);
  if(!chatInput.value)draw.title='질문을 뽑고 내 말로 바꿔 봐';
  const started=Boolean(chatInput.value.trim());
  if(started!==composer.classList.contains('writing')){
    composer.classList.toggle('writing',started);
    document.querySelector('.chat-avatar').innerHTML=garden.face(started?'curious':'idle');
  }
});
document.querySelector('#questionForm').addEventListener('submit',event=>{event.preventDefault();if(questionInFlight)return;const input=document.querySelector('#studentQuestion');const question=input.value.trim();input.value='';
  composer.classList.remove('writing');questionDraft='';draw.hidden=false;draw.title='질문을 뽑고 내 말로 바꿔 봐';
  if(question){
    document.querySelector('.chat-avatar').innerHTML=garden.face('wave');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      composer.querySelector('.send-button svg').animate?.([{transform:'translate(0)'},{transform:'translate(18px,-18px)',opacity:0,offset:.47},{transform:'translate(-9px,9px)',opacity:0,offset:.49},{transform:'translate(0)',opacity:1}],{duration:420});
  }
  onQuestion(question);});
document.querySelector('#startChatCharacter').addEventListener('click',enterChat);document.querySelector('#startChatButton').addEventListener('click',enterChat);
document.querySelector('#backStart').addEventListener('click',exitChat);
document.querySelector('#suggestedQuestions').addEventListener('focusin',event=>{
  const button=event.target.closest('.suggestion-chip');
  if(!button||!button.matches(':focus-visible'))return;
  const nav=event.currentTarget,box=nav.getBoundingClientRect(),r=button.getBoundingClientRect();
  if(r.right>box.right-6)nav.scrollLeft+=r.right-box.right+6;
  else if(r.left<box.left+6)nav.scrollLeft-=box.left-r.left+6;
});
const more=document.querySelector('#moreTools'), toolsPanel=document.querySelector('#chatTools');
function toolsOpen(show){
  more.setAttribute('aria-expanded',String(show));toolsPanel.classList.toggle('is-open',show);
}
more.addEventListener('click',()=>toolsOpen(!toolsPanel.classList.contains('is-open')));
document.addEventListener('click',e=>{if(!more.contains(e.target))toolsOpen(false);});
document.addEventListener('focusin',e=>{if(e.target!==more&&!toolsPanel.contains(e.target))toolsOpen(false);});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&toolsPanel.classList.contains('is-open')){toolsOpen(false);more.focus();}
});
document.querySelector('#openLessonDialog').addEventListener('click',openLessonPicker);
document.querySelector('#applyLessonChange').addEventListener('click',applyLessonChoice);
document.querySelector('#newStart').addEventListener('click',newConversation);
document.querySelector('#openTeacher').addEventListener('click',showTeacher);document.querySelector('#openTeacherChat').addEventListener('click',showTeacher);document.querySelector('#backStudent').addEventListener('click',showStudent);
document.querySelector('#copyDemoLink').addEventListener('click',copyDemoLink);
function setReviewAvailable(ready){
  for(const id of ['startCatchup','openCatchup','reviewInvite','startNotebook','openNotebook']){
    document.getElementById(id).hidden=!ready;
  }
}

// A successful review offers the current lesson's actual first activity.
// Never replace a live question, a draft, or an ongoing conversation.
function showReviewReturn(completed,lesson){
  const nav=document.querySelector('#suggestedQuestions');
  if(!completed||chatState.mode==='pause'||questionInFlight||chatInput.value||
     !document.querySelector('#chatScreen.is-first-turn')||document.querySelector('#chatMessages').children.length)return;
  const panel=document.getElementById('reviewReturn').content.firstElementChild.cloneNode(true);
  panel.querySelector('.return-done').textContent=[completed.subject,completed.title].filter(Boolean).join(' · ')+' 복습 완료';
  panel.querySelector('h2').textContent=lesson.title;
  panel.querySelector('.return-task').textContent=shortText(studentVoice(lesson.firstActivity||lesson.activity||lesson.goal),130);
  const quizIndex=chooseQuizLesson();
  panel.querySelector('[data-intent="quiz"]').textContent=studentQuizLabel(quizIndex);
  const activity=panel.querySelector('.return-activity');
  if(webActivityAvailable()){
    activity.dataset.intent='activity';
    activity.textContent='먹이그물 잇기';
  }
  panel.querySelector('.return-more').addEventListener('click',()=>{
    setSuggestions(initialSuggestions());
    nav.querySelector('button')?.focus();
  });
  nav.replaceChildren(panel);
  nav.scrollTop=0;
}

function beginReview(){
  if(document.getElementById('openCatchup').hidden||(isDemoStudentWindow&&!demoStudentActive))return;
  const token=linkedSessionToken;
  const lesson=lessons[studentState.today-1];
  const current=()=>token===linkedSessionToken&&lesson===lessons[studentState.today-1]&&
    (!isDemoStudentWindow||demoStudentActive);
  let returned=false;
  reportDemoActivity('catchup');
  const dialog=openCatchup({
    ...(token?classReview(token):exampleReview()),
    progress:reviewProgress,
    onReturn(completed){
      returned=true;
      if(!current())return;
      if(!chatOpen)enterChat();
      showReviewReturn(completed,lesson);
      reportDemoActivity('returned');
      const next=document.querySelector('#chatMessages :is(.quiz-option,.quiz-retry):enabled')||
        document.querySelector('#suggestedQuestions [data-intent="quiz"]');
      if(next)next.focus();
      else if(!chatInput.disabled)chatInput.focus({preventScroll:true});
    }
  });
  dialog.addEventListener('close',()=>{
    if(!returned&&current())reportDemoActivity(chatOpen?'chat':'start');
  },{once:true});
}
document.querySelector('#openCatchup').addEventListener('click',beginReview);
document.querySelector('#startCatchup').addEventListener('click',beginReview);
if(guidedVisit){
  const back=document.querySelector('#backStudent');
  back.textContent='시연 나가기';
  back.removeEventListener('click',showStudent);
  back.addEventListener('click',()=>{
    if(demoLiveActive)endDemoPresentation();
    window.location.replace(window.location.pathname);
  });
}
// Native disclosures retain keyboard semantics. Close after choosing a tool or leaving the menu.
document.addEventListener('click',event=>{
  document.querySelectorAll('.teacher-menu[open]').forEach(menu=>{
    if(!menu.contains(event.target)||event.target.closest('button'))menu.open=false;
  });
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const menu=document.querySelector('.teacher-menu[open]');
  if(menu){menu.open=false;menu.querySelector('summary').focus();}
});
document.querySelector('#joinLiveClass').addEventListener('click',joinLiveClass);document.querySelector('#shareLiveStatus').addEventListener('change',toggleLinkedLiveShare);document.querySelector('#enableLiveNotification').addEventListener('click',async()=>{await enableLiveNotifications();localPushSubscriptionExists=pushState==='enabled';});document.querySelector('#ackTeacherNudge').addEventListener('click',acknowledgeTeacherNudge);
document.querySelector('#studentHelpPanel').addEventListener('click',event=>{if(event.target.closest('#studentHelpToggle')){helpChoicesExpanded=!helpChoicesExpanded;updateStudentHelpPanel();return;}const button=event.target.closest('[data-help-reason]');if(button){requestStudentHelp(button.dataset.helpReason);document.querySelector('#studentHelpToggle').focus({preventScroll:true});}});
document.querySelectorAll('.teacher-tab').forEach(tab=>tab.addEventListener('click',()=>{currentTeacherPanel=tab.dataset.panel;renderTeacherPanel();}));
document.querySelectorAll('[data-main-panel]').forEach(tab=>tab.addEventListener('click',()=>{currentTeacherPanel=tab.dataset.mainPanel;renderTeacherPanel();}));
document.querySelectorAll('.teacher-menu [data-panel-link]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('.teacher-menu').forEach(menu=>menu.open=false);currentTeacherPanel=button.dataset.panelLink;renderTeacherPanel();}));
document.querySelector('#classCreateForm').addEventListener('submit',createOrAddClassStudents);
document.querySelector('#exportData').addEventListener('click',exportLessons);document.querySelector('#importTrigger').addEventListener('click',()=>document.querySelector('#jsonImport').click());document.querySelector('#jsonImport').addEventListener('change',event=>{importLessons(event.target.files?.[0]);event.target.value='';});
document.body.addEventListener('click',event=>{const source=event.target.closest('[data-open-source]');if(source)openSource(Number(source.dataset.openSource));const close=event.target.closest('[data-close-dialog]');if(close)close.closest('dialog')?.close();});
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();}));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')stopClassPolling();else if(currentTeacherPanel==='classroom'&&!document.querySelector('#teacherView').classList.contains('hidden'))startClassPolling();});
if(!isDemoStudentWindow && !isolatedDemo)navigator.serviceWorker?.register('/service-worker.js').then(registration=>{serviceWorkerRegistration=registration;}).catch(()=>{});
navigator.serviceWorker?.addEventListener('message',event=>{if(event.data?.type==='CHOROKI_OPEN_CHAT'&&linkedSessionToken){if(!chatOpen)enterChat();document.querySelector('#studentQuestion').focus({preventScroll:true});}if(event.data?.type==='CHOROKI_PUSH_RECEIVED'&&linkedSessionToken){currentLinkedLiveId=String(event.data.startedAt);setLiveInvite(true,event.data.lesson);setLinkedStatus('수업 시작 알림을 받았어요. 초록이와 오늘 내용을 살펴봐요.');}});
linkedContextChannel?.addEventListener('message',event=>{if(event.data?.type!=='PUSH_ACCOUNT_SWITCHED'||!linkedSessionToken)return;pushState='idle';localPushSubscriptionExists=false;notificationOptIn=false;sessionStorage.setItem('choroki-live-notification-opt-in','no');const button=document.querySelector('#enableLiveNotification');button.textContent='수업 알림 켜기';setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);});
document.addEventListener('visibilitychange',()=>{if(linkedSessionToken)pollLinkedLive();});

if(!isDemoStudentWindow && !isolatedDemo)restoreSession();
let desktopPreviewLayout=window.matchMedia('(min-width: 1000px)').matches;
window.addEventListener('resize',()=>{
  resizeEditorTextareas();
  const desktop=window.matchMedia('(min-width: 1000px)').matches;
  if(desktop!==desktopPreviewLayout&&currentTeacherPanel==='materials'&&!document.querySelector('#teacherView').classList.contains('hidden')){
    setTeacherPreviewOpen(document.querySelector('#absencePreview').classList.contains('preview-open'));
  }
  desktopPreviewLayout=desktop;
},{passive:true});
const privateFragment=new URLSearchParams(window.location.hash.replace(/^#/,''));const privateToken=privateFragment.get('token');
if(isDemoStudentWindow){demoStudentNumber=demoWindowRequestedStudent;demoStudentSessionId=demoWindowRequestedSession;bootDemoStudentWindow();}
else if(privateToken){sessionStorage.removeItem('choroki-anonymous-progress-v1');loadLinkedStudent(privateToken);}
else{
  const requestedToday=Number.parseInt(entryURL.searchParams.get('today')||'',10);
  if(Number.isInteger(requestedToday)&&requestedToday>=1&&requestedToday<=lessons.length){
    studentState.today=requestedToday;
    studentState.last=Math.min(studentState.last,requestedToday-1);
    if(requestedToday!==3){studentState.quizPassed=false;studentState.joined=false;}
  }
  renderStudent();
  // Never show sample history while restoring a personal link.
  if(isolatedDemo)setReviewAvailable(true);
  else getSavedLinkedToken().then(token=>{
    if(token)loadLinkedStudent(token);
    else setReviewAvailable(true);
  });
}

// Only open the side-by-side example. Starting a session is a teacher action.
if (isolatedDemo && !isDemoStudentWindow && activeClassRef==='demo') {
  showTeacher();
  setSplitDemoMode(true);
}
