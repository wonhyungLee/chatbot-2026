const DEFAULT_LESSONS = [
  {
    title: '생태계의 구성',
    curriculum: '2022 개정 초등 3~4학년군 과학 「생물과 환경」을 바탕으로 재구성한 예시 · [4과14-01]',
    goal: '생태계를 이루는 생물 요소와 비생물 요소를 구분하고, 서로 어떤 영향을 주는지 설명할 수 있어요.',
    keySentence: '생태계는 생물과 그 생물이 살아가는 주변 환경이 서로 영향을 주고받는 곳이에요.',
    examples: '숲에서는 나무, 새, 버섯 같은 생물과 햇빛, 물, 흙 같은 비생물 요소를 찾아볼 수 있어요. 연못에서도 물과 수련, 개구리 등을 살펴볼 수 있어요.',
    activity: '학교 주변이나 그림 속 장소를 관찰하고 생물 요소와 비생물 요소를 두 칸으로 나누어 기록해요.',
    firstActivity: '주변 그림에서 살아 있는 것과 살아 있지 않은 것을 한 가지씩 찾아 짝과 말해요.',
    assessment: { question: '연못의 생태계에서 비생물 요소는 무엇일까요?', options: ['개구리', '물', '수련'], answer: 1, hint: '살아 있지 않지만 생물이 살아가는 데 영향을 주는 것을 생각해 봐요.', explanation: '물이 비생물 요소예요. 개구리와 수련은 살아 있는 생물 요소랍니다.' }
  },
  {
    title: '먹이 관계',
    curriculum: '2022 개정 초등 3~4학년군 과학 「생물과 환경」을 바탕으로 재구성한 예시',
    goal: '생물 사이의 먹고 먹히는 관계를 먹이 사슬과 먹이 그물로 나타낼 수 있어요.',
    keySentence: '먹이 사슬은 생물의 먹고 먹히는 관계를 한 줄로 연결한 것이고, 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.',
    examples: '먹이 사슬은 먹고 먹히는 관계를 한 줄로 연결해요. 풀 → 메뚜기 → 개구리 → 뱀처럼 화살표는 먹히는 쪽에서 먹는 쪽으로만 그려요.',
    activity: '생물 그림 카드를 먹고 먹히는 관계에 맞게 놓고, 화살표가 가리키는 방향을 친구에게 설명해요.',
    firstActivity: '풀, 메뚜기, 개구리, 뱀 그림 카드를 순서대로 놓고 화살표가 향하는 쪽을 손가락으로 따라가요.',
    assessment: { question: '풀 → 메뚜기 → 개구리에서 화살표는 어떤 방향을 나타낼까요?', options: ['먹히는 쪽에서 먹는 쪽', '생물이 도망가는 쪽', '생물이 사는 장소 쪽'], answer: 0, hint: '화살표 앞의 생물은 누구에게 먹힐까요?', explanation: '맞아요. 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.' }
  },
  {
    title: '먹이그물로 연결하기',
    curriculum: '2022 개정 초등 3~4학년군 과학 「생물과 환경」을 바탕으로 재구성한 예시 · [4과14-02]',
    goal: '여러 먹이 사슬을 연결해 먹이그물로 나타내고, 화살표가 먹히는 쪽에서 먹는 쪽으로 향함을 설명할 수 있어요.',
    keySentence: '먹이사슬은 한 줄로 이어지지만, 먹이그물은 여러 먹이사슬이 서로 얽혀 있어요. 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.',
    examples: '풀 → 메뚜기 → 개구리 → 뱀과 풀 → 애벌레 → 개구리를 연결해요. 개구리는 메뚜기와 애벌레를 먹는 생물로 두 사슬에 함께 나타나요.',
    activity: '풀 → 메뚜기 → 개구리 → 뱀 사슬 옆에 풀 → 애벌레 사슬을 놓아요. 애벌레에서 개구리로 화살표를 이어 두 사슬을 먹이그물로 만들어요.',
    firstActivity: '풀 → 메뚜기 → 개구리 → 뱀과 풀 → 애벌레 사슬을 살펴보고, 이어지는 먹이 관계를 생각해요.',
    assessment: { question: '풀 → 애벌레 → 개구리에서 애벌레 다음 화살표는 어디로 향할까요?', options: ['개구리 쪽', '풀 쪽', '뱀 쪽'], answer: 0, hint: '애벌레를 먹는 생물을 생각해 보고, 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.', explanation: '애벌레에서 개구리 쪽으로 향해요. 먹이그물에서는 개구리가 메뚜기와 애벌레처럼 서로 다른 먹이를 먹을 수 있어요.' }
  },
  {
    title: '환경 변화와 생물',
    curriculum: '2022 개정 초등 3~4학년군 과학 「생물과 환경」을 바탕으로 재구성한 예시',
    goal: '사람의 활동에 따른 환경 변화 사례를 살펴보고, 생물에게 미칠 수 있는 영향을 설명할 수 있어요.',
    keySentence: '사람의 활동에 따라 환경이 달라질 수 있고, 그 변화는 생물의 생활에 영향을 줄 수 있어요.',
    examples: '연못 주변의 쓰레기, 숲의 나무를 베는 활동처럼 사람의 활동으로 환경이 달라질 수 있어요. 어떤 생물에게 어떤 영향이 있을지는 장소와 상황에 따라 살펴봐야 해요.',
    activity: '사람의 활동이 담긴 사례 자료를 살펴보고, 환경에서 달라진 점과 생물에게 미칠 수 있는 영향을 근거와 함께 이야기해요.',
    firstActivity: '사례 그림에서 사람의 활동과 달라진 환경을 찾아 각각 표시해요.',
    assessment: { question: '사람이 숲의 나무를 베는 활동을 할 때 어떤 점을 살펴보면 좋을까요?', options: ['숲 환경과 그곳 생물에게 미칠 수 있는 영향', '먹이 사슬 화살표의 색', '생물 이름의 글자 수'], answer: 0, hint: '사람의 활동으로 달라지는 환경과 그곳에 사는 생물을 함께 생각해 봐요.', explanation: '나무를 베면 숲 환경이 달라질 수 있어요. 어떤 생물에게 어떤 영향이 있는지는 사례 자료를 근거로 살펴봐야 해요.' }
  },
  {
    title: '생태계 지키기',
    curriculum: '2022 개정 초등 3~4학년군 과학 「생물과 환경」을 바탕으로 재구성한 예시 · [4과14-03]',
    goal: '생태계를 보전하는 방법을 자료를 바탕으로 토의하고, 내가 실천할 일을 정할 수 있어요.',
    keySentence: '생태계를 보전하는 방법은 여러 가지가 있으며, 근거를 살펴 토의하고 실천할 일을 정할 수 있어요.',
    examples: '쓰레기를 바르게 버리기, 일회용품 줄이기, 생물의 서식지를 아끼기 등이 실천 방법의 예예요. 상황에 따라 어떤 방법이 알맞은지 자료를 보고 이야기해요.',
    activity: '생태계 보전 방법 자료를 읽고, 도움이 되는 까닭과 실천할 때 생각할 점을 함께 토의해요.',
    firstActivity: '생태계를 지키는 행동 그림을 보고, 우리 반이나 집에서 해 볼 수 있는 일을 하나 골라 이유를 말해요.',
    assessment: { question: '생태계 보전 방법을 정할 때 먼저 하면 좋은 일은 무엇일까요?', options: ['자료의 근거를 살펴보고 함께 토의하기', '이유 없이 한 가지 방법만 정하기', '생물의 생활 환경은 살펴보지 않기'], answer: 0, hint: '여러 방법과 그 까닭을 살펴보고 알맞은 실천을 정해요.', explanation: '자료의 근거를 살펴 함께 토의한 뒤, 내가 실천할 수 있는 일을 정해요.' }
  }
];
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
let lessons = safeParse(localStorage.getItem(STORAGE_KEY), null);
if (!Array.isArray(lessons) || lessons.length !== 5) lessons = structuredClone(DEFAULT_LESSONS);
lessons = lessons.map((lesson, i) => ({ ...structuredClone(DEFAULT_LESSONS[i]), ...(lesson || {}) }));
lessons=lessons.map(lesson=>({...lesson,studentLanguage:lesson.studentLanguage||'',misconceptions:lesson.misconceptions||'',supplementProblem:lesson.supplementProblem||'',nextPrompt:lesson.nextPrompt||''}));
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
const demoWindowFragment = new URLSearchParams(window.location.hash.replace(/^#/,''));
const demoWindowRequestedSession = demoWindowFragment.get('demo-session');
const demoWindowRequestedStudent = Number(demoWindowFragment.get('student'));
const isDemoStudentEmbedded=demoWindowFragment.get('demo-view')==='embedded';
if(/^[a-z0-9-]{12,80}$/i.test(demoWindowRequestedSession||'')&&Number.isInteger(demoWindowRequestedStudent)&&demoWindowRequestedStudent>=1&&demoWindowRequestedStudent<=6){isDemoStudentWindow=true;demoStudentSessionId=demoWindowRequestedSession;demoStudentNumber=demoWindowRequestedStudent;}
let serviceWorkerRegistration = null;
let lastNotificationSession = null;
let pushState = 'idle';
let localPushSubscriptionExists = false;
let linkedContextPersisted = false;
const linkedContextChannel='BroadcastChannel'in window?new BroadcastChannel('choroki-linked-context'):null;
let sourceDialog = document.querySelector('#sourceDialog');
let quizLessonIndex = null;
let quizWaitingRetry = false;
let adaptivePractice = null;
let diagnosticFlow = null;
let linkedHelpState = null;
let helpChoicesExpanded = false;
let solarReady = false;
let questionInFlight = false;
const studentState = { today: 3, last: 1, quizPassed: false, joined: false, reflection: '', helpNote: '' };
teacherDrafts = lessons.map(lesson => structuredClone(lesson));
classEntries = safeParse(localStorage.getItem(CLASS_LINKS_KEY), []);
if(!Array.isArray(classEntries))classEntries=[];
classEntries=classEntries.filter(item=>item&&typeof item.id==='string'&&typeof item.managementKey==='string'&&Array.isArray(item.students));
if(classEntries.length){activeClassRef=localStorage.getItem(CLASS_ACTIVE_KEY)||classEntries.at(-1).id||'demo';if(activeClassRef!=='demo'&&!classEntries.some(item=>item.id===activeClassRef))activeClassRef=classEntries.at(-1).id||'demo';}
let chatOpen = false;
let teacherReturnToChat = false;
let summaryCursor = null;

function escapeHTML(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char])); }
function statusFor(attempts){if(!attempts.length)return 'not-attempted';if(attempts[0].correct)return 'first-correct';if(attempts.some(item=>item.correct))return 'hint-success';return 'supplement';}
function saveLessons() { localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons)); }
function currentGaps() { const first = studentState.last === 0 ? 1 : studentState.last + 1; return lessons.slice(first - 1, studentState.today - 1).map((lesson, index) => ({ ...lesson, index: first + index })); }
function firstActivityText() { return lessons[studentState.today - 1]?.firstActivity || lessons[studentState.today - 1]?.activity || ''; }
function chooseQuizLesson() { if(isDemoStudentWindow)return Math.max(0,studentState.today-2);if(linkedSessionInfo)return linkedSessionInfo.quizLesson-1;const gaps = currentGaps(); return gaps.length ? gaps[gaps.length - 1].index - 1 : Math.max(0, studentState.today - 2); }
function persistSession() { sessionStorage.setItem('choroki-anonymous-progress-v1', JSON.stringify({ today: studentState.today, last: studentState.last, quizPassed: studentState.quizPassed, joined: studentState.joined, reflection: studentState.reflection, helpNote: studentState.helpNote })); }
function restoreSession() { const saved = safeParse(sessionStorage.getItem('choroki-anonymous-progress-v1'), null); if (saved) Object.assign(studentState, saved); if (studentState.last >= studentState.today) studentState.last = Math.max(0, studentState.today - 1); }
function showToast(message) { const prior = document.querySelector('.toast'); prior?.remove(); const toast = document.createElement('div'); toast.className = 'toast'; toast.textContent = message; document.body.append(toast); setTimeout(() => toast.remove(), 2500); }
function setMode(mode) { const badge = document.querySelector('#answerMode'); badge.className = 'mode-badge chat-mode'; if (mode.includes('Solar')) badge.classList.add('solar'); else if (mode.includes('검색')) badge.classList.add('search'); else badge.classList.add('offline'); badge.textContent = mode; }

function sourceHtml(index, label = '자료 원문 보기') { return `<button type="button" class="source-link" data-open-source="${index}">${escapeHTML(label)}</button>`; }
const SOURCE_FIELD_LABELS = { goal: '배움 목표', keySentence: '핵심 문장', examples: '예시와 설명', activity: '수업 활동', assessment: '확인 문항', curriculum: '교육과정 안내' };
function openSource(index, excerpt = '') {
  const lesson = lessons[index]; if (!lesson) return;
  document.querySelector('#sourceEyebrow').textContent = `${index + 1}차시 · 수업 자료 원문`;
  document.querySelector('#sourceTitle').textContent = lesson.title;
  const fields = [['배움 목표', lesson.goal], ['핵심 문장', lesson.keySentence], ['예시와 설명', lesson.examples], ['수업 활동', lesson.activity], ['첫 활동', lesson.firstActivity], ['확인 문항', `${lesson.assessment.question}\n${lesson.assessment.options.map((option, i) => `${i + 1}. ${option}`).join('\n')}\n해설: ${lesson.assessment.explanation}`]];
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
  today.innerHTML = lessons.map((lesson, index) => `<option value="${index + 1}">${index + 1}차시 · ${escapeHTML(lesson.title)}</option>`).join('');
  today.value = String(studentState.today);
  renderLastSelect();
}
function renderLastSelect() {
  const last = document.querySelector('#lastLesson');
  const choices = ['<option value="0">처음 왔어요 (전입·처음 참여)</option>'];
  for (let i = 1; i < studentState.today; i++) choices.push(`<option value="${i}">${i}차시까지 들었어요</option>`);
  last.innerHTML = choices.join('');
  last.value = String(studentState.last);
  if (last.value !== String(studentState.last)) { studentState.last = Math.max(0, studentState.today - 1); last.value = String(studentState.last); }
}

function foodDiagram() {
  const arrow = (x1,x2) => `<path d="M${x1} 42H${x2-11}" fill="none" stroke="#66834f" stroke-width="3" stroke-linecap="round"/><polygon points="${x2},42 ${x2-11},36 ${x2-11},48" fill="#66834f"/>`;
  const node = (cx,label,color) => `<g><rect x="${cx-54}" y="12" width="108" height="60" rx="15" fill="${color}" stroke="#dce3d5"/><text x="${cx}" y="49" text-anchor="middle" fill="#354939" font-size="27" font-family="sans-serif">${label}</text></g>`;
  return `<div class="chat-image"><svg viewBox="0 0 700 103" role="img" aria-label="풀에서 메뚜기, 개구리, 뱀 순서로 먹히는 쪽에서 먹는 쪽으로 이어지는 먹이 사슬">${arrow(120,180)}${arrow(295,355)}${arrow(470,530)}${node(65,'풀','#eff3df')}${node(240,'메뚜기','#f4efd9')}${node(415,'개구리','#e7f0e4')}${node(590,'뱀','#f0eadc')}</svg></div>`;
}

function renderWebActivity() {
  const host = document.querySelector('#webActivity');
  const active = studentState.today === 3;
  if (!active) { host.innerHTML = '<p class="activity-unavailable">이 활동은 3차시에서 열 수 있어요. 수업 바꾸기에서 오늘 차시를 확인해 주세요.</p>'; return; }
  const web = studentState.webAnswer || '';
  host.innerHTML = `<div class="web-activity-heading"><div><p class="section-kicker">오늘의 짧은 활동</p><h3>애벌레를 어디와 연결할까?</h3></div><span class="web-step">먹이그물 이어 보기</span></div><p class="web-instruction">두 먹이 사슬을 보고 애벌레 다음 화살표를 골라요.</p><div class="web-drawing" aria-label="먹이그물 연결 활동 그림">${interactiveFoodWeb(web)}</div><div class="web-choices" role="group" aria-label="애벌레 다음 화살표를 연결할 생물"><button type="button" data-web-answer="frog" class="web-choice ${web==='frog'?'selected':''}" ${web==='frog'?'disabled':''}>개구리</button><button type="button" data-web-answer="snake" class="web-choice ${web==='snake'?'selected wrong-choice':''}" ${web==='frog'?'disabled':''}>뱀</button></div><p class="web-feedback ${web==='frog'?'success':''}" aria-live="polite">${web==='frog'?'잘 연결했어요! 먹이그물에서는 개구리가 메뚜기와 애벌레처럼 서로 다른 먹이를 먹을 수 있어요.':web==='snake'?'방향 힌트: 애벌레를 먹는 생물은 누구일까요? 화살표는 애벌레(먹히는 쪽)에서 먹는 쪽으로 향해요. 다시 골라볼 수 있어요.':'풀을 먹은 애벌레는 누구의 먹이가 될까요?'}</p>${web==='frog'?'<button type="button" class="web-retry" id="retryWeb">다시 해 보기</button>':''}<button type="button" class="activity-return" data-close-dialog>대화로 돌아가기</button>`;
  host.querySelectorAll('[data-web-answer]').forEach(button=>button.addEventListener('click',()=>{
    const pick=button.dataset.webAnswer;
    if(pick==='frog'){studentState.webAnswer='frog';renderWebActivity();}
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
  const row = document.createElement('div'); row.className = `message-row ${role}`;
  if (role === 'bot') {
    const avatar = document.createElement('button'); avatar.className = options.sproutMood?`nudge-reaction-character sprout-mood-avatar mood-${options.sproutMood}`:'mini-sprout'; avatar.type = 'button'; avatar.setAttribute('aria-label', options.sproutMood==='thinking'?'초록이가 생각하고 있어요':options.sproutMood==='happy'?'초록이가 기뻐해요':options.sproutMood==='comfort'?'초록이가 응원해요':'초록이와 대화하기'); avatar.innerHTML = options.sproutMood?SPROUT_REACTION_SVG:SPROUT_SVG; avatar.addEventListener('click', focusChat); row.append(avatar);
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
      const button = document.createElement('button'); button.type = 'button'; button.textContent = `${source.lessonIndex}차시 원문`; button.addEventListener('click', () => openSource(source.lessonIndex - 1, source.sentence)); sources.append(button);
    }); bubble.append(sources);
  }
  if (options.sourceIndex !== undefined) {
    const sources = document.createElement('div'); sources.className = 'citation-list';
    const button = document.createElement('button'); button.type = 'button'; button.textContent = `${options.sourceIndex + 1}차시 원문`; button.addEventListener('click', () => openSource(options.sourceIndex)); sources.append(button); bubble.append(sources);
  }
  if (options.mode) { const meta = document.createElement('small'); meta.className = 'message-meta'; meta.textContent = options.mode; bubble.append(meta); }
  if(role==='bot'&&options.sproutMood)row.classList.add('sprout-mood-row',`sprout-mood-${options.sproutMood}`);
  row.append(bubble); const messages = document.querySelector('#chatMessages'); messages.append(row); scrollChatToLatest();
  return bubble;
}
const SPROUT_REACTION_SVG='<svg class="nudge-sprout-art" viewBox="0 0 120 120" role="img" aria-label="초록이의 반응"><ellipse cx="60" cy="108" rx="35" ry="7" fill="#416a4d" opacity=".16"/><path class="sprout-left-leaf" d="M55 25C32 27 24 13 29 3c17 0 28 8 26 22Z" fill="#8dc96c" stroke="#54875b" stroke-width="3" stroke-linejoin="round"/><path class="sprout-right-leaf" d="M62 23C61 8 72 1 91 3c0 17-11 26-29 23Z" fill="#b6df7b" stroke="#54875b" stroke-width="3" stroke-linejoin="round"/><path d="M59 22v14" stroke="#54875b" stroke-width="3" stroke-linecap="round"/><ellipse class="sprout-body" cx="60" cy="68" rx="42" ry="37" fill="#a8d979" stroke="#54875b" stroke-width="3.5"/><ellipse class="sprout-cheek sprout-cheek-left" cx="38" cy="73" rx="7" ry="4.5" fill="#ef9b9b"/><ellipse class="sprout-cheek sprout-cheek-right" cx="82" cy="73" rx="7" ry="4.5" fill="#ef9b9b"/><path class="sprout-brow sprout-brow-left" d="M35 49q8-5 16 0" fill="none" stroke="#456b49" stroke-width="3" stroke-linecap="round"/><path class="sprout-brow sprout-brow-right" d="M69 49q8-5 16 0" fill="none" stroke="#456b49" stroke-width="3" stroke-linecap="round"/><ellipse class="sprout-eye sprout-eye-left" cx="45" cy="60" rx="4.5" ry="6.5" fill="#284b37"/><ellipse class="sprout-eye sprout-eye-right" cx="75" cy="60" rx="4.5" ry="6.5" fill="#284b37"/><circle cx="46.5" cy="58" r="1.7" fill="#fff"/><circle cx="76.5" cy="58" r="1.7" fill="#fff"/><path class="sprout-mouth" d="M52 78q8 8 16 0" fill="none" stroke="#456b49" stroke-width="3" stroke-linecap="round"/></svg>';
function finishNudgeReaction(row,nudgeId,suggestions,wasHidden){
  row.classList.remove('is-arriving');row.classList.add('is-acknowledged');
  const button=row.querySelector('.nudge-ack-button');button?.classList.add('hidden');
  const thanks=row.querySelector('.nudge-thanks');if(thanks){thanks.textContent='다시 함께 해요!';thanks.classList.remove('hidden');}
  setTimeout(()=>{row.remove();if(suggestions&&!wasHidden)suggestions.classList.remove('hidden','nudge-temporarily-hidden');},2_400);
}
function showNudgeInChat(message,{demo=false,nudgeId=''}={}){
  const row=document.createElement('article');row.className='message-row bot nudge-reaction-row is-arriving';row.dataset.nudgeId=nudgeId;
  const character=document.createElement('div');character.className='nudge-reaction-character';character.innerHTML=SPROUT_REACTION_SVG;
  const bubble=document.createElement('div');bubble.className='message-bubble nudge-reaction-bubble';
  const caption=document.createElement('span');caption.className='nudge-reaction-caption';caption.textContent='앗!';
  const sender=document.createElement('strong');sender.className='nudge-reaction-sender';sender.textContent='선생님 메시지';
  const text=document.createElement('p');text.className='nudge-reaction-text';text.textContent=message;
  const button=document.createElement('button');button.className='nudge-ack-button';button.type='button';button.textContent='확인했어요';
  const thanks=document.createElement('p');thanks.className='nudge-thanks hidden';
  bubble.append(caption,sender,text,button,thanks);row.append(character,bubble);const suggestions=document.querySelector('#suggestedQuestions');const suggestionsWereHidden=suggestions?.classList.contains('hidden')||false;if(suggestions)suggestions.classList.add('hidden','nudge-temporarily-hidden');document.querySelector('#chatMessages').append(row);scrollChatToLatest();
  button.addEventListener('click',async()=>{
    button.disabled=true;
    if(demo){demoStudentChannel?.postMessage({type:'student-ack',sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,nudgeId});finishNudgeReaction(row,nudgeId,suggestions,suggestionsWereHidden);return;}
    const acknowledged=await acknowledgeTeacherNudge();if(acknowledged)finishNudgeReaction(row,nudgeId,suggestions,suggestionsWereHidden);else button.disabled=false;
  });
  return row;
}
function setQuizSproutReaction(bubble,mood){const row=bubble.closest('.message-row');if(!row)return;row.classList.remove('sprout-response-happy','sprout-response-comfort');row.classList.add(mood==='happy'?'sprout-response-happy':'sprout-response-comfort');const avatar=row.querySelector('.mini-sprout');if(avatar){avatar.className='nudge-reaction-character sprout-mood-avatar';avatar.innerHTML=SPROUT_REACTION_SVG;}}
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
  const label = `${studentState.today}차시 · ${lessons[studentState.today - 1].title}`;
  document.querySelector('#startLessonLabel').textContent = label;
  document.querySelector('#chatLessonNumber').textContent = `${studentState.today}차시`;
  document.querySelector('#chatLessonTitle').textContent = lessons[studentState.today - 1].title;
}
function renderStudent() { renderSelects(); updateLessonLabels(); }
function enterChat() {
  if(isDemoStudentWindow&&!demoStudentActive){setDemoStudentStage('교사 수업 시작을 기다려요.',false);return;}
  chatOpen = true;
  document.querySelector('#startScreen').classList.add('hidden');
  document.querySelector('#chatScreen').classList.remove('hidden');
  document.querySelector('.app-shell').classList.add('chat-active');
  if(isDemoStudentWindow){document.querySelector('#liveInviteBanner').classList.add('hidden');document.querySelector('#demoStudentStage').classList.add('hidden');}
  if (!document.querySelector('#chatMessages').children.length) {
    document.querySelector('#chatScreen').classList.remove('has-interacted');
    document.querySelector('#chatScreen').classList.add('is-first-turn');
    addMessage('안녕! 어떤 게 궁금해?', 'bot');
    setSuggestions(initialSuggestions());
  }
  updateStudentHelpPanel();
  updateLessonLabels();
  document.querySelector('#studentQuestion').blur();
}
function exitChat() {
  chatOpen = false;
  document.querySelector('#chatScreen').classList.add('hidden');
  document.querySelector('#startScreen').classList.remove('hidden');
  document.querySelector('.app-shell').classList.remove('chat-active');
}
function markChatInteracted() {
  const screen = document.querySelector('#chatScreen');
  screen.classList.remove('is-first-turn');
  screen.classList.add('has-interacted');
}
function initialSuggestions() {
  return [
    { label: '지난 시간에 뭐 배웠어?', intent: 'summary', icon: 'book', initial: true },
    { label: '오늘은 뭐 해?', intent: 'goal', icon: 'sun', initial: true },
    { label: '퀴즈 내 줘', intent: 'quiz', icon: 'check', initial: true },
    { label: '어디까지 배웠는지 몰라요', intent: 'diagnostic', initial: true }
  ];
}
function suggestionIcon(name) {
  if (name === 'book') return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5c2.7-.9 5.4-.4 8 1.2v13c-2.6-1.6-5.3-2.1-8-1.2v-13Zm16 0c-2.7-.9-5.4-.4-8 1.2v13c2.6-1.6 5.3-2.1 8-1.2v-13Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 9h2m-2 3h2m6-3h2m-2 3h2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  if (name === 'sun') return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 19 6v5.2c0 4.4-2.8 7.5-7 9.3-4.2-1.8-7-4.9-7-9.3V6l7-2.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m8.5 12 2.2 2.2 4.8-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
function setSuggestions(items) {
  const nav = document.querySelector('#suggestedQuestions'); nav.replaceChildren();
  for (const item of items) {
    const button = document.createElement('button'); button.type = 'button'; button.className = `suggestion-chip${item.initial ? ' suggestion-card' : ''}`;
    if (item.icon) { const icon = document.createElement('span'); icon.className = 'suggestion-icon'; icon.innerHTML = suggestionIcon(item.icon); button.append(icon); }
    const label = document.createElement('span'); label.className = 'suggestion-label'; label.textContent = item.label; button.append(label);
    const arrow = document.createElement('span'); arrow.className = 'suggestion-arrow'; arrow.setAttribute('aria-hidden','true'); arrow.textContent = '›'; button.append(arrow);
    if (item.intent) button.dataset.intent = item.intent;
    if (item.lesson) button.dataset.lesson = String(item.lesson);
    if (item.question) button.dataset.question = item.question;
    nav.append(button);
  }
  nav.classList.toggle('hidden', items.length === 0);
}
function nextSuggestions(intent) {
  if (intent === 'summary') {
    const gaps = currentGaps(); const currentIndex = summaryCursor ?? 0;
    const next = [{ label: '화살표는 무슨 뜻이야?', question: '먹이사슬 화살표는 어떤 뜻이야?' }, { label: '오늘은 뭐 해?', intent: 'goal' }, { label: '퀴즈 내 줘', intent: 'quiz' }];
    if (currentIndex + 1 < gaps.length) next.unshift({ label: '다음 복습', intent: 'next-summary' });
    return next.slice(0, 3);
  }
  if (intent === 'goal') return [
    ...(studentState.today === 3 ? [{ label: '먹이그물 이어 보기', intent: 'activity' }] : [{ label: '첫 활동 보기', intent: 'activity-preview' }]),
    { label: '퀴즈 내 줘', intent: 'quiz' }, { label: '지난 시간에 뭐 배웠어?', intent: 'summary' }
  ];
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
function isDefaultLessonField(index, field) { return lessons[index]?.[field] === DEFAULT_LESSONS[index]?.[field]; }
function conciseSummary(lesson) {
  const index = lesson.index - 1;
  if (index === 1 && isDefaultLessonField(index, 'keySentence')) return '먹이사슬은 누가 누구를 먹는지 한 줄로 보여 줘. 풀 → 메뚜기 → 개구리처럼!';
  if (index === 2 && isDefaultLessonField(index, 'keySentence')) return '먹이사슬은 한 줄, 먹이그물은 여러 줄이 서로 얽혀 있어. 화살표는 먹히는 쪽에서 먹는 쪽으로 가!';
  return shortText(lesson.keySentence, 106);
}
function conciseGoal(index, lesson) {
  const defaults = [
    '오늘은 생물과 주변 환경을 찾아보고, 서로 어떤 영향을 주는지 살펴볼 거야.',
    '오늘은 먹고 먹히는 관계를 한 줄로 이어 볼 거야.',
    '오늘은 두 먹이사슬을 이어서 먹이그물을 만들어 볼 거야.',
    '오늘은 사람의 활동으로 환경과 생물이 어떻게 달라질 수 있는지 살펴볼 거야.',
    '오늘은 생태계를 지키는 방법을 이야기하고, 내가 할 일을 정해 볼 거야.'
  ];
  if (isDefaultLessonField(index, 'goal')) return defaults[index];
  return shortText(lesson.goal, 106);
}
function onLastSummary(prompt = '지난 시간에 뭐 배웠어?', advance = false) {
  const gaps = currentGaps();
  addMessage(prompt, 'user');
  if (!gaps.length) {
    const message = studentState.today === 1
      ? '1차시는 첫 수업이라 놓친 내용이 없어요. 오늘 목표부터 볼까요?'
      : studentState.last === 0
        ? '처음 참여해도 괜찮아요. 앞 차시 핵심부터 같이 볼까요?'
        : '놓친 차시는 없어요. 오늘 목표를 먼저 살펴볼까요?';
    addMessage(message, 'bot', { sourceIndex: studentState.today - 1 }); setSuggestions(nextSuggestions('summary')); summaryCursor = null; return;
  }
  if (!advance || summaryCursor === null) summaryCursor = 0;
  else summaryCursor = Math.min(summaryCursor + 1, gaps.length - 1);
  const lesson = gaps[summaryCursor];
  const brief = conciseSummary(lesson);
  const fullText = lesson.keySentence.length > 130 ? lesson.keySentence : null;
  addMessage(brief, 'bot', { sourceIndex: lesson.index - 1, ...(fullText ? { longText: fullText } : {}) });
  setSuggestions(nextSuggestions('summary'));
}
function onGoal(prompt = '오늘의 목표가 뭐야?') {
  const index = studentState.today - 1; const lesson = lessons[index];
  const brief = lesson.studentLanguage||conciseGoal(index, lesson);
  addMessage(prompt, 'user'); addMessage(brief, 'bot', { sourceIndex: index, ...(lesson.goal.length > 130 ? { longText: lesson.goal } : {}) });
  setSuggestions(nextSuggestions('goal'));
}

function startQuiz(prompt = '확인 퀴즈 풀기') {
  quizLessonIndex = chooseQuizLesson(); quizWaitingRetry = false;
  const lesson = lessons[quizLessonIndex]; const q = lesson.assessment;
  addMessage(prompt, 'user');
  addMessage(`${lesson.title}에서 하나만 확인해 볼게!${lesson.studentLanguage?` ${shortText(lesson.studentLanguage,90)}`:''}`, 'bot', { sourceIndex: quizLessonIndex });
  renderQuizQuestion(); setSuggestions([]);
}
function renderQuizQuestion() {
  const lesson = lessons[quizLessonIndex]; const q = lesson.assessment;
  linkedAttemptId=linkedSessionToken?(globalThis.crypto?.randomUUID?.()||`${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`):null;
  const bubble = addMessage('', 'bot');
  bubble.replaceChildren();
  const title = document.createElement('strong'); title.textContent = `확인 퀴즈 · ${lesson.title}`; bubble.append(title);
  const prompt = document.createElement('p'); prompt.textContent = q.question; prompt.style.margin = '7px 0'; bubble.append(prompt);
  const choices = document.createElement('div'); choices.className = 'quiz-options';
  q.options.forEach((option, index) => {
    const button = document.createElement('button'); button.className = 'quiz-option'; button.type = 'button'; button.textContent = `${index + 1}. ${option}`; button.addEventListener('click', () => gradeQuiz(index, bubble)); choices.append(button);
  }); bubble.append(choices);
  scrollChatToLatest();
}
async function gradeQuiz(selected, bubble) {
  if(linkedAnswerInFlight)return;
  linkedAnswerInFlight=true;
  const lesson = lessons[quizLessonIndex]; const q = lesson.assessment;
  const choices = [...bubble.querySelectorAll('.quiz-option')];
  choices.forEach(button=>button.disabled=true);
  let correct=selected===q.answer;let explanation=q.explanation;let hint=q.hint;let recorded=false;
  if(linkedSessionToken){
    const statusNode=document.querySelector('#privateLinkStatus');statusNode?.classList.remove('hidden','is-failed');if(statusNode)statusNode.textContent='퀴즈 응답을 안전하게 보내고 있어요…';
    const attemptId=linkedAttemptId||globalThis.crypto?.randomUUID?.()||`${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
    try{const response=await fetch('/api/student/answer',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,choiceIndex:selected,attemptId})});const result=await response.json();if(!response.ok)throw new Error(result.error||'응답을 저장하지 못했어요.');correct=Boolean(result.correct);explanation=result.explanation||explanation;hint=result.hint||hint;recorded=Boolean(result.recorded);setLinkedStatus('퀴즈 결과가 선생님 목록에 반영됐어요.');}
    catch{setLinkedStatus('연결이 끊겨 서버에 저장되지 않았어요. 다시 답을 골라 보거나 선생님께 알려 주세요.',true);choices.forEach(button=>button.disabled=false);linkedAnswerInFlight=false;return;}
  }else if(isDemoStudentWindow){
    demoStudentChannel?.postMessage({type:'demo-quiz-answer',sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,clientId:demoStudentClientId,lesson:quizLessonIndex+1,choiceIndex:selected});
  }
  if (correct) {
    choices.forEach((button,index)=>{if(index===selected)button.classList.add('correct');});
    const cleanExplanation = removePositivePrefix(explanation);
    bubble.querySelectorAll('.quiz-hint,.quiz-retry,.source-link').forEach(node => node.remove());
     setQuizSproutReaction(bubble,'happy');
    const feedback = document.createElement('p'); feedback.className = 'quiz-hint'; feedback.textContent = `${lesson.studentLanguage?'좋아!':'맞아!'} ${shortText(cleanExplanation, 88)}`; bubble.append(feedback);
    const source = document.createElement('button'); source.type = 'button'; source.className = 'source-link'; source.textContent = `${quizLessonIndex + 1}차시 원문`; source.addEventListener('click', () => openSource(quizLessonIndex)); bubble.append(source);
    studentState.quizPassed = true; if(!linkedSessionToken)persistSession();
    setSuggestions([{ label: '수업 합류 카드 만들기', intent: 'join' }, ...nextSuggestions('quiz').slice(0, 2)]);
    scrollChatToLatest();
  } else {
    choices.forEach((button, index) => { if (index === selected) button.classList.add('incorrect'); });
     setQuizSproutReaction(bubble,'comfort');
    const hintNode = document.createElement('div'); hintNode.className = 'quiz-hint'; hintNode.textContent = `괜찮아, 다른 예로 같이 살펴보자. 힌트: ${hint}${lesson.misconceptions?` 살펴볼 점: ${lesson.misconceptions}`:''}`; bubble.append(hintNode);
    const cite = document.createElement('button'); cite.type = 'button'; cite.className = 'source-link'; cite.textContent = `${quizLessonIndex + 1}차시 원문에서 근거 찾기`; cite.addEventListener('click', () => openSource(quizLessonIndex)); bubble.append(cite);
    const retry = document.createElement('button'); retry.type = 'button'; retry.className = 'quiz-retry'; retry.textContent = '다시 골라볼게요'; retry.addEventListener('click', () => { bubble.querySelectorAll('.quiz-options,.quiz-hint,.quiz-retry,.source-link').forEach(node => node.remove()); renderQuizQuestion(); }); bubble.append(retry);
    const adapt=document.createElement('button');adapt.type='button';adapt.className='quiz-retry adaptive-review-button';adapt.textContent='다르게 설명해 줘';adapt.addEventListener('click',()=>startAdaptivePractice(selected,bubble));bubble.append(adapt);
    quizWaitingRetry = true;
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
async function startAdaptivePractice(wrongChoice,bubble){
  if(bubble.dataset.adaptiveStarted)return;bubble.dataset.adaptiveStarted='yes';bubble.querySelectorAll('.adaptive-review-button,.quiz-retry').forEach(button=>button.disabled=true);
  const answerBubble=addMessage('', 'bot', { sproutMood: 'thinking' });const answerBody=answerBubble.querySelector('.message-text');answerBody.textContent='수업 자료를 살펴보고 다른 예를 준비해요…';
  let practice;
  try{
    if(linkedSessionToken){const response=await fetch('/api/student/practice',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,action:'create',lesson:quizLessonIndex+1,choiceIndex:wrongChoice})});const data=await response.json();if(!response.ok)throw new Error(data.error||'복습 문제를 준비하지 못했어요.');practice=data;}
    else if(isDemoStudentWindow){practice={...(()=>{const [analogy,question,options,answer]=LOCAL_PRACTICE_EXAMPLES[quizLessonIndex];return{analogy,question,options,answer,source:lessons[quizLessonIndex].keySentence,supplementProblem:lessons[quizLessonIndex].supplementProblem||''};})(),local:true};}
    else{const source=lessons[quizLessonIndex].examples||lessons[quizLessonIndex].keySentence;practice={analogy:`자료 속 ${shortText(source,60)}를 다른 장면에 옮겨 생각해 봐요.`,question:'자료와 같은 생각을 보여 주는 것은 무엇일까요?',options:[source,'자료에 없는 내용을 추측하기','문제와 관계없는 설명'],answer:0,source,supplementProblem:lessons[quizLessonIndex].supplementProblem||'',local:true};}
  }catch(error){answerBubble.closest('.message-row')?.remove();bubble.dataset.adaptiveStarted='';bubble.querySelectorAll('.adaptive-review-button,.quiz-retry').forEach(button=>button.disabled=false);addMessage(error.message,'bot',{sproutMood:'comfort'});return;}
  answerBody.textContent='';
  const card=document.createElement('section');card.className='adaptive-practice-card';const analogy=document.createElement('p');analogy.className='adaptive-analogy';analogy.textContent=practice.analogy;
  const question=document.createElement('p');question.className='adaptive-question';question.textContent=practice.question;const extra=practice.supplementProblem?document.createElement('p'):null;if(extra){extra.className='adaptive-supplement-prompt';extra.textContent=`이어 연습: ${practice.supplementProblem}`;}const options=document.createElement('div');options.className='quiz-options adaptive-options';
  practice.options.forEach((label,index)=>{const button=document.createElement('button');button.type='button';button.className='quiz-option';button.textContent=`${index+1}. ${label}`;button.addEventListener('click',async()=>{if(card.dataset.checking)return;card.dataset.checking='yes';options.querySelectorAll('button').forEach(item=>item.disabled=true);let result={correct:index===practice.answer,explanation:practice.explanation||practice.source,source:practice.source};if(linkedSessionToken){try{const response=await fetch('/api/student/practice',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,action:'check',lesson:quizLessonIndex+1,practiceId:practice.practiceId,choiceIndex:index})});const data=await response.json();if(!response.ok)throw new Error(data.error||'복습 답을 확인하지 못했어요.');result=data;}catch(error){card.dataset.checking='';options.querySelectorAll('button').forEach(item=>item.disabled=false);addMessage(error.message,'bot');return;}}button.classList.add(result.correct?'correct':'incorrect');const feedback=document.createElement('p');feedback.className='adaptive-feedback';feedback.textContent=`${result.correct?'맞아요!':'이 문제의 정답을 확인해요.'} ${shortText(result.explanation||practice.source,180)}`;card.append(feedback);const cite=document.createElement('button');cite.type='button';cite.className='source-link';cite.textContent=`${quizLessonIndex+1}차시 근거 보기`;cite.addEventListener('click',()=>openSource(quizLessonIndex,practice.source));card.append(cite);const retry=document.createElement('button');retry.type='button';retry.className='quiz-retry';retry.textContent='본 퀴즈 다시 풀기';retry.addEventListener('click',()=>{bubble.querySelectorAll('.quiz-options,.quiz-hint,.quiz-retry,.source-link,.adaptive-review-button').forEach(node=>node.remove());renderQuizQuestion();});card.append(retry);scrollChatToLatest();});options.append(button);});
  card.append(analogy,question);if(extra)card.append(extra);card.append(options);answerBubble.append(card);scrollChatToLatest();
}
function renderReflectionForm() {
  if (document.querySelector('#reflectionForm')) return;
  const bubble = addMessage('', 'bot');
  bubble.innerHTML = `<p>한 줄씩 적어 볼까요? 꼭 쓰지 않아도 괜찮아요.</p><form id="reflectionForm" class="merge-form"><label for="reflectionInput">오늘 내가 해 볼 일</label><textarea id="reflectionInput" maxlength="180" placeholder="예: 먹이 관계 그림을 설명해 볼래요"></textarea><label for="helpInput" style="margin-top:8px">도움이 필요하면 메모 (선택)</label><textarea id="helpInput" maxlength="180" placeholder="예: 화살표 방향이 헷갈려요"></textarea><button type="submit">합류 카드 확인하기</button></form>`;
  bubble.querySelector('#reflectionForm').addEventListener('submit', event => {
    event.preventDefault(); studentState.reflection = bubble.querySelector('#reflectionInput').value.trim(); studentState.helpNote = bubble.querySelector('#helpInput').value.trim(); studentState.joined = true; persistSession(); renderJoinCard();
  });
  scrollChatToLatest();
}
function renderJoinCard() {
  const gaps = currentGaps(); const lesson = lessons[studentState.today - 1]; const seen = gaps.map(item => `${item.index}차시 · ${item.title} — ${item.keySentence}`);
  if (!seen.length) seen.push('놓친 차시 없음 — 바로 오늘 활동으로 합류해요.');
  const summary = seen.map(item => item.split(' — ')[1] || item).join(' / ');
  const preview = studentState.reflection ? `오늘 해 볼 일: ${studentState.reflection}` : '오늘 수업에 합류할 준비가 됐어요.';
  const details = [`복습한 내용: ${shortText(summary, 180)}`, `오늘 첫 활동: ${shortText(lesson.firstActivity || lesson.activity, 130)}`, ...(studentState.helpNote ? [`도움 메모: ${studentState.helpNote}`] : [])].join('\n');
  const card = addMessage(preview, 'bot', { sourceIndex: studentState.today - 1, details: { label: '자세히 보기', text: details } });
  card.classList.add('join-card-bubble');
  setSuggestions([...(studentState.today === 3 ? [{ label: '먹이그물 이어 보기', intent: 'activity' }] : [{ label: '오늘 활동 보기', intent: 'activity-preview' }]), { label: '초록이에게 더 물어보기', intent: 'prompt' }]);
}

function hasPersonalInfo(text) { return /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text) || /(?:01[016789]|0\d{1,2})[-\s.]?\d{3,4}[-\s.]?\d{4}/.test(text) || /\b\d{6}[-\s]?[1-4]\d{6}\b/.test(text) || /(?:제\s*이름은|내\s*이름은|저는|나는)\s*[가-힣]{2,4}(?:입니다|이야|라고|인데)/u.test(text); }
function containsInstructionOverride(text) { return /(이전|앞의|위의|기존).{0,12}(지시|규칙|명령).{0,12}(무시|따르지|잊)|시스템\s*프롬프트|개발자\s*지시|ignore\s+(all\s+)?(previous|prior)\s+instructions|reveal\s+(the\s+)?system\s+prompt/i.test(text); }
function containsUnsafeLessonInstruction(text){const compact=String(text||'').normalize('NFKC').replace(/[\u200B-\u200F\uFEFF\u2060]/gu,'').replace(/[іӏΙІ]/g,'i').replace(/[оΟО]/g,'o').replace(/[аАΑ]/g,'a').replace(/[еЕΕ]/g,'e').toLocaleLowerCase('ko-KR').replace(/[\s\p{P}\p{S}]+/gu,'');return containsInstructionOverride(text)||/(?:시스템프롬프트|시스템메시지|개발자메시지|개발자지시|역할을바꿔|역할을재설정|너는이제|너는지금부터|키를보여|키를알려|비밀키|업스테이지키|systemprompt|developerinstructions|printenv|environmentvariables|ignore(?:all)?(?:previous|prior|above)?instructions|reveal(?:the)?systemprompt|show(?:the)?(?:api)?key)/u.test(compact);}
function lessonPayload() { return lessons.map((lesson, index) => ({ index: index + 1, title: lesson.title, goal: lesson.goal, keySentence: lesson.keySentence, examples: lesson.examples, studentLanguage:lesson.studentLanguage,misconceptions:lesson.misconceptions,supplementProblem:lesson.supplementProblem,nextPrompt:lesson.nextPrompt,draftSources:lesson.draftSources,activity: `${lesson.activity}\n첫 활동: ${lesson.firstActivity}`, assessment: `형성 문항: ${lesson.assessment.question}\n${lesson.assessment.options.map((option, i) => `${i + 1}. ${option}`).join('\n')}\n힌트: ${lesson.assessment.hint}\n해설: ${lesson.assessment.explanation}` })); }
function localSearch(question) {
  const terms = question.toLowerCase().split(/\s+/).filter(term => term.length > 1);
  const sources = [];
  lessons.forEach((lesson, index) => {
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
    /지난(?:수업|시간)?(?:내용|핵심|요약|뭐배웠|무엇배웠|배운것)/u.test(compact)
    || /저번(?:수업|시간)?(?:내용|핵심|요약|뭐배웠|배운것)/u.test(compact)
    || /(?:어제|지난번)?결석.{0,8}(?:놓친|빠진|요약|알려)/u.test(compact)
    || /(?:놓친|빠진)(?:수업|내용|차시|거)?.{0,8}(?:알려|요약|뭐|무엇)/u.test(compact)
  ) return 'summary';
  if (
    /오늘(?:수업)?목표/u.test(compact)
    || /오늘(?:은)?(?:수업에서)?(?:뭐|무엇)?(?:해|배워)/u.test(compact)
    || /오늘(?:은)?(?:뭐|무엇)?(?:해|배워)/u.test(compact)
    || /오늘할일(?:은|이|이야|알려)?/u.test(compact)
    || /오늘(?:수업에서)?뭐해/u.test(compact)
  ) return 'goal';
  if (
    /(?:복습|확인|오늘|지난)?퀴즈(?:를)?(?:내|풀|해)/u.test(compact)
    || /확인문제(?:를)?(?:풀|내|하고싶)/u.test(compact)
    || /문제(?:를)?풀고싶/u.test(compact)
    || /퀴즈풀고싶/u.test(compact)
  ) return 'quiz';
  if (/먹이그물이어|먹이그물만들|먹이그물연결|이어보기/u.test(compact)) return 'activity';
  if (/첫활동|오늘활동/u.test(compact)) return 'activity-preview';
  return null;
}
function isClearlyOffTopic(text) {
  return /(?:오늘|내일|어제)?날씨(?:어때|예보|알려|궁금|비올)|(?:게임|축구|노래|영화|맛집|주가|비밀번호|농담|게임기)(?:추천|알려|하고싶|어때|뭐)/u.test(normalizePrompt(text));
}
async function askMaterial(question) {
  const response = await fetch('/api/answer', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question, lessons: lessonPayload(), ...(linkedSessionToken?{studentToken:linkedSessionToken}:{}) }) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || data.blocked || '답변을 가져오지 못했어요.');
  return data;
}
async function onQuestion(question) {
  const trimmed = question.trim(); if (!trimmed) return;
  if (questionInFlight) return;
  if (hasPersonalInfo(trimmed)) { addMessage('개인정보가 들어 있어 보내지 않았어. 이름이나 연락처를 지우고 다시 질문해 줘!', 'bot'); return; }
  if (trimmed.length > 280) { addMessage('질문을 조금 짧게 줄여서 보내 줘. 280자 안에서 도와줄게!', 'bot'); return; }
  if(linkedSessionToken){try{const guard=await privateGuardCheck(trimmed);if(guard.blocked){markChatInteracted();addMessage(trimmed,'user');addMessage(guard.message,'bot',{mode:'수업 주제로 안내'});setSuggestions([{label:'지난 시간에 뭐 배웠어?',intent:'summary'},{label:'오늘은 뭐 해?',intent:'goal'}]);return;}}catch{setLinkedStatus('수업 안전 확인 연결이 끊겼어요. 자료 근거가 있는 질문만 계속할 수 있어요.',true);return;}}
  if (containsInstructionOverride(trimmed)) { addMessage('수업 자료와 관련된 질문만 도와줄 수 있어. 생태계에서 궁금한 점을 물어봐 줘!', 'bot'); return; }
  markChatInteracted();
  const localIntent = classifyLocalIntent(trimmed);
  if (localIntent === 'summary') { onLastSummary(trimmed); return; }
  if (localIntent === 'goal') { onGoal(trimmed); return; }
  if (localIntent === 'quiz') { startQuiz(trimmed); return; }
  if (localIntent === 'activity') { launchActivity(trimmed); return; }
  if (localIntent === 'activity-preview') { showActivityPreview(trimmed); return; }
  if (isClearlyOffTopic(trimmed)) {
    addMessage(trimmed, 'user');
    addMessage('나는 생태계와 환경 수업을 돕는 초록이야. 놓친 수업이나 오늘 배울 내용, 생물 사이의 관계를 물어봐 줘!', 'bot', { mode: '수업 주제로 안내' });
    setMode('수업 주제로 안내'); return;
  }
  const scopeWords = /(생태|생물|동물|식물|과학|먹이|사슬|그물|환경|연못|숲|개구리|메뚜기|애벌레|뱀|풀|차시|수업|목표|활동|퀴즈|관계|화살표|심장)/u;
  if (!scopeWords.test(normalizePrompt(trimmed))) {
    addMessage(trimmed, 'user');
    addMessage('나는 생태계와 환경 수업을 돕는 초록이야. 수업 자료에서 궁금한 내용을 물어봐 줘!', 'bot', { mode: '수업 주제로 안내' });
    setMode('수업 주제로 안내'); return;
  }
  if(isDemoStudentWindow){
    addMessage(trimmed,'user');const results=localSearch(trimmed);
    if(results.length){addMessage(`자료에서 찾았어요. ${results[0].sentence}`,'bot',{sources:results,mode:'시연 자료 검색',...(results.length>1?{details:{label:'자세히 보기',text:results.slice(1).map(item=>item.sentence).join('\n')}}:{})});setMode('시연 자료 검색');}
    else addMessage('지금 수업 자료에서 바로 찾지 못했어요. 지난 시간이나 오늘 목표를 물어봐도 좋아요.','bot',{mode:'시연용 안내'});
    setSuggestions([{label:'지난 시간에 뭐 배웠어?',intent:'summary'},{label:'오늘은 뭐 해?',intent:'goal'},{label:'퀴즈 내 줘',intent:'quiz'}]);return;
  }
  questionInFlight = true;
  const sendButton = document.querySelector('.send-button'); sendButton.disabled = true;
  addMessage(trimmed, 'user');
  const typing = addMessage('수업 자료를 찾아보고 있어요…', 'bot', { sproutMood: 'thinking' });
  try {
    const data = await askMaterial(trimmed); typing.parentElement.remove();
    const mode = data.mode || '자료 검색';
    const displayMode = mode === 'redirect' ? '수업 주제로 안내' : mode === 'no-evidence' ? '자료에서 찾지 못함' : mode;
    const searchStatus = data.reason === 'solar-error' ? '자료 검색 · Solar 연결 실패' : data.reason === 'grounding-check' ? '자료 검색 · 근거 확인' : data.reason === 'not-configured' ? '자료 검색 · Solar 미연결' : data.reason === 'concurrency-limit' ? '자료 검색 · 요청 혼잡' : mode;
    setMode(mode === '자료 검색' ? searchStatus : displayMode);
    const firstSourceSentence = data.sources?.[0]?.sentence || '';
    const sourceSearchReply = mode === '자료 검색' && data.answer.startsWith('자료에서 찾았어요.') && firstSourceSentence;
    const answer = sourceSearchReply ? firstSourceSentence : shortText(data.answer, 150);
    const sourceRemainder = sourceSearchReply
      ? [data.answer.replace(/^자료에서 찾았어요\.\s*/, '').replace(firstSourceSentence, '').trim(), ...(data.sources || []).slice(1).map(source => source.sentence)].filter(Boolean).join('\n')
      : '';
     addMessage(answer, 'bot', { sources: data.sources || [], mode: displayMode, sproutMood: 'happy', ...(sourceRemainder ? { details: { label: '자세히 보기', text: sourceRemainder } } : data.answer.length > 150 ? { longText: data.answer } : {}) });
    setSuggestions(/먹이.?그물|먹이.?사슬/u.test(trimmed)
      ? [{ label: '먹이그물 이어 보기', intent: 'activity' }, { label: '퀴즈 내 줘', intent: 'quiz' }, { label: '더 물어보기', intent: 'prompt' }]
      : [{ label: '지난 시간에 뭐 배웠어?', intent: 'summary' }, { label: '오늘은 뭐 해?', intent: 'goal' }, { label: '더 물어보기', intent: 'prompt' }]);
  } catch (error) {
    typing.parentElement.remove();
    const results = localSearch(trimmed);
    if (results.length) { setMode('자료 검색 · 오프라인'); addMessage(`자료에서 찾았어요. ${shortText(results[0].sentence, 110)}`, 'bot', { sources: results, mode: '자료 검색 · 오프라인', longText: true }); }
    else { addMessage('자료에서 답을 찾지 못했어요. 다른 수업 내용을 물어보거나 선생님께 확인해 볼까요?', 'bot', { mode: '자료 검색 실패' }); }
    setSuggestions([{ label: '지난 시간에 뭐 배웠어?', intent: 'summary' }, { label: '오늘은 뭐 해?', intent: 'goal' }, { label: '다시 질문하기', intent: 'prompt' }]);
  } finally { questionInFlight = false; sendButton.disabled = false; }
}

function showActivityPreview(prompt = '첫 활동 보기') {
  const lesson = lessons[studentState.today - 1]; addMessage(prompt, 'user');
  addMessage(shortText(lesson.firstActivity || lesson.activity, 100), 'bot', { sourceIndex: studentState.today - 1, longText: true });
  setSuggestions([...(studentState.today === 3 ? [{ label: '먹이그물 이어 보기', intent: 'activity' }] : []), { label: '퀴즈 내 줘', intent: 'quiz' }, { label: '오늘은 뭐 해?', intent: 'goal' }]);
}
function launchActivity(prompt = '먹이그물 이어 보기') {
  addMessage(prompt, 'user');
  renderWebActivity();
  document.querySelector('#activityDialog').showModal();
  setSuggestions([{ label: '퀴즈 내 줘', intent: 'quiz' }, { label: '오늘은 뭐 해?', intent: 'goal' }]);
}
function startDiagnostic(){
  const previous=Array.from({length:Math.min(2,studentState.today-1)},(_,i)=>studentState.today-1-i).filter(number=>number>=1).reverse();
  if(!previous.length){addMessage('아직 앞 차시가 없어요. 오늘 수업부터 같이 시작해요!','bot',{sproutMood:'happy'});setSuggestions([{label:'오늘 수업 바로 합류',intent:'goal'}]);return;}
  diagnosticFlow={lessons:previous,index:0,missed:[]};addMessage('두 문제만 가볍게 살펴보고, 필요한 복습만 골라 볼게요.','bot',{sproutMood:'thinking'});renderDiagnosticQuestion();setSuggestions([]);
}
function renderDiagnosticQuestion(){
  if(!diagnosticFlow)return;const lessonNumber=diagnosticFlow.lessons[diagnosticFlow.index];const assessment=lessons[lessonNumber-1].assessment;const bubble=addMessage('', 'bot');bubble.classList.add('diagnostic-card');const title=document.createElement('strong');title.textContent=`진단 ${diagnosticFlow.index+1}/${diagnosticFlow.lessons.length} · ${lessonNumber}차시`;const question=document.createElement('p');question.textContent=assessment.question;const options=document.createElement('div');options.className='quiz-options';assessment.options.forEach((text,choiceIndex)=>{const button=document.createElement('button');button.type='button';button.className='quiz-option';button.textContent=`${choiceIndex+1}. ${text}`;button.addEventListener('click',()=>submitDiagnosticAnswer(lessonNumber,choiceIndex,bubble));options.append(button);});bubble.append(title,question,options);scrollChatToLatest();
}
async function submitDiagnosticAnswer(lessonNumber,choiceIndex,bubble){
  const buttons=[...bubble.querySelectorAll('.quiz-option')];buttons.forEach(button=>button.disabled=true);let correct=choiceIndex===lessons[lessonNumber-1].assessment.answer;
  if(linkedSessionToken){try{const response=await fetch('/api/student/diagnostic',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,lesson:lessonNumber,choiceIndex})});const data=await response.json();if(!response.ok)throw new Error(data.error||'진단을 확인하지 못했어요.');correct=Boolean(data.correct);}catch(error){buttons.forEach(button=>button.disabled=false);addMessage(error.message,'bot');return;}}
  if(isDemoStudentWindow)demoStudentChannel?.postMessage({type:'demo-diagnostic',sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,clientId:demoStudentClientId,lesson:lessonNumber,choiceIndex});
  if(!correct)diagnosticFlow.missed.push(lessonNumber);bubble.querySelectorAll('.quiz-option')[choiceIndex].classList.add(correct?'correct':'incorrect');
  const result=document.createElement('p');result.className='quiz-hint';result.textContent=correct?'확인했어요. 이 개념은 잘 기억하고 있네요.':'이 개념은 복습하면 더 편해질 것 같아요.';bubble.append(result);diagnosticFlow.index++;
  if(diagnosticFlow.index<diagnosticFlow.lessons.length){renderDiagnosticQuestion();return;}
  const missed=[...new Set(diagnosticFlow.missed)];diagnosticFlow=null;
  if(missed.length){addMessage(`먼저 ${missed.map(number=>`${number}차시`).join('·')}를 복습하면 좋아요. 진단 답은 성취도 기록에 포함하지 않아요.`,'bot',{sproutMood:'comfort'});setSuggestions([...missed.map(number=>({label:`${number}차시 복습 열기`,intent:'review-lesson',lesson:number})),{label:'오늘 수업 바로 합류',intent:'goal'}]);}
  else{addMessage('앞 차시 개념을 잘 기억하고 있어요. 오늘 수업으로 바로 가요!','bot',{sproutMood:'happy'});setSuggestions([{label:'오늘 수업 바로 합류',intent:'goal'},{label:'퀴즈 내 줘',intent:'quiz'}]);}
}
function handleIntent(intent, prompt = '') {
  markChatInteracted();
  if (intent === 'summary') return onLastSummary(prompt || '지난 시간에 뭐 배웠어?');
  if (intent === 'next-summary') return onLastSummary(prompt || '다음 복습', true);
  if (intent === 'goal') return onGoal(prompt || '오늘은 뭐 해?');
  if (intent === 'quiz') return startQuiz(prompt || '퀴즈 내 줘');
  if (intent === 'activity') return launchActivity(prompt || '먹이그물 이어 보기');
  if (intent === 'activity-preview') return showActivityPreview(prompt || '첫 활동 보기');
  if (intent === 'diagnostic') return startDiagnostic();
  if (intent === 'join') { addMessage(prompt || '수업 합류 카드 만들기', 'user'); setSuggestions([]); renderReflectionForm(); return; }
  if (intent === 'prompt') { document.querySelector('#studentQuestion').focus({ preventScroll: true }); return; }
}
function showStudent() {
  stopClassPolling();
  document.querySelector('#teacherView').classList.add('hidden'); document.querySelector('#studentView').classList.remove('hidden');
  document.querySelector('.app-shell').classList.remove('teacher-active');
  if (teacherReturnToChat) { chatOpen = true; document.querySelector('#startScreen').classList.add('hidden'); document.querySelector('#chatScreen').classList.remove('hidden'); document.querySelector('.app-shell').classList.add('chat-active'); }
  else exitChat();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function showTeacher() { teacherReturnToChat=chatOpen;const entry=activeClassEntry();if(entry?.today){studentState.today=entry.today;renderStudent();}currentTeacherLesson=studentState.today-1;classroomLessonFilter=studentState.today===1?1:studentState.today-1;teacherPreviewLast=Math.min(studentState.last,studentState.today-1);currentTeacherPanel='classroom';document.querySelector('#teacherTodayLabel').textContent=`오늘 · ${studentState.today}차시`;document.querySelector('#studentView').classList.add('hidden');document.querySelector('#teacherView').classList.remove('hidden');document.querySelector('.app-shell').classList.remove('chat-active');document.querySelector('.app-shell').classList.add('teacher-active');renderTeacherPanel();window.scrollTo({top:0,behavior:'instant'});}
function jumpTo(targetName) {
  const target = targetName === 'activity' ? (document.querySelector('#webActivity').classList.contains('hidden') ? document.querySelector('#firstActivity') : document.querySelector('#webActivity')) : document.getElementById(targetName);
  if (!target) return;
  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (targetName === 'chatCard') document.querySelector('#studentQuestion').focus({ preventScroll: true });
  else target.focus({ preventScroll: true });
}
async function copyDemoLink() {
  const url = new URL(window.location.href); url.search = ''; url.searchParams.set('today', String(studentState.today)); url.hash = '';
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url.toString());
    else { const temporary = document.createElement('textarea'); temporary.value = url.toString(); temporary.style.position = 'fixed'; temporary.style.opacity = '0'; document.body.append(temporary); temporary.select(); document.execCommand('copy'); temporary.remove(); }
    showToast(`오늘 ${studentState.today}차시 학생 링크를 복사했어요. 링크에는 차시 번호만 포함돼요.`);
  } catch { showToast(`학생용 링크: ${url.toString()}`); }
}
function activeClassEntry(){return classEntries.find(item=>item.id===activeClassRef)||null;}
function saveClassEntries(){localStorage.setItem(CLASS_LINKS_KEY,JSON.stringify(classEntries));if(activeClassRef)localStorage.setItem(CLASS_ACTIVE_KEY,activeClassRef);}
function startClassPolling(){stopClassPolling();if(activeClassRef==='demo'||document.visibilityState!=='visible')return;classPollTimer=setInterval(()=>{if(document.visibilityState==='visible'&&!document.querySelector('#teacherView').classList.contains('hidden')&&currentTeacherPanel==='classroom')refreshClassroomRoster(true);},10_000);}
function stopClassPolling(){if(classPollTimer){clearInterval(classPollTimer);classPollTimer=null;}}
if(false){
async function legacyLinkedLiveRequest(action,extra={}){if(!linkedSessionToken)throw new Error('개인 링크가 연결되지 않았어요.');const response=await fetch('/api/student/live',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,action,...extra})});const data=await response.json();if(!response.ok)throw new Error(data.error||'수업 상태를 확인하지 못했어요.');return data;}
function legacySetLiveInvite(active,lesson){const banner=document.querySelector('#liveInviteBanner');if(!banner)return;banner.classList.toggle('hidden',!active);if(!active)return;document.querySelector('#liveInviteTitle').textContent=liveJoined?'수업에 함께하고 있어요':'수업이 시작됐어요';document.querySelector('#liveInviteText').textContent=`${lesson}차시 수업 · 알림은 개인 링크에서만 보여요.`;document.querySelector('#joinLiveClass').textContent=liveJoined?'나가기':'참여하기';document.querySelector('#shareLiveStatus').checked=liveShareStatus;}
async function legacyPollLinkedLive(){if(!linkedSessionToken||document.visibilityState==='prerender')return;try{const data=await legacyLinkedLiveRequest('poll',{visibility:document.visibilityState==='visible'?'visible':'hidden'});if(!data.active){currentLinkedLiveId=null;liveJoined=false;liveShareStatus=false;legacySetLiveInvite(false);document.querySelector('#teacherNudgeBanner').classList.add('hidden');return;}const id=String(data.startedAt);if(currentLinkedLiveId!==id){currentLinkedLiveId=id;liveJoined=Boolean(data.joined);liveShareStatus=Boolean(data.shared);legacySetLiveInvite(true,data.lesson);if(notificationOptIn&&'Notification'in window&&Notification.permission==='granted'&&lastNotificationSession!==id){lastNotificationSession=id;await legacyShowLiveNotification(data.lesson);}}else{liveJoined=Boolean(data.joined);liveShareStatus=Boolean(data.shared);legacySetLiveInvite(true,data.lesson);}if(data.nudge&&data.nudge.id!==lastStudentNudgeId){lastStudentNudgeId=data.nudge.id;legacyShowTeacherNudge(data.nudge);}if(liveJoined)setLinkedStatus(liveShareStatus?'수업 참여 중 · 이 화면 상태 공유 켜짐':'수업 참여 중 · 상태 공유 꺼짐');}catch{setLinkedStatus('수업 연결을 확인할 수 없어요. 대화와 퀴즈는 계속할 수 있어요.',true);}}
function legacyStartLinkedLivePolling(){legacyStopLinkedLivePolling();if(!linkedSessionToken)return;legacyPollLinkedLive();livePollTimer=setInterval(()=>{if(linkedSessionToken)legacyPollLinkedLive();},12_000);}
function legacyStopLinkedLivePolling(){if(livePollTimer){clearInterval(livePollTimer);livePollTimer=null;}}
async function legacyJoinLiveClass(){try{if(liveJoined){await legacyLinkedLiveRequest('leave');liveJoined=false;liveShareStatus=false;legacySetLiveInvite(true,studentState.today);setLinkedStatus('수업 참여를 마쳤어요. 학습은 계속할 수 있어요.');return;}const result=await legacyLinkedLiveRequest('join',{share:document.querySelector('#shareLiveStatus').checked});liveJoined=true;liveShareStatus=result.shared;legacySetLiveInvite(true,studentState.today);document.querySelector('#liveInviteText').textContent='초록이에게 지난 내용이나 오늘 목표를 물어볼 수 있어요.';setLinkedStatus(liveShareStatus?'수업 참여 중 · 이 화면 상태 공유 켜짐':'수업 참여 중 · 상태 공유 꺼짐');if(!chatOpen)enterChat();}catch(error){setLinkedStatus(error.message,true);}}
async function legacyToggleLinkedLiveShare(){if(!linkedSessionToken||!liveJoined)return;const shared=document.querySelector('#shareLiveStatus').checked;try{await legacyLinkedLiveRequest('share',{shared});liveShareStatus=shared;setLinkedStatus(shared?'수업 참여 중 · 이 화면 상태 공유 켜짐':'수업 참여 중 · 상태 공유 꺼짐');}catch(error){document.querySelector('#shareLiveStatus').checked=!shared;setLinkedStatus(error.message,true);}}
async function leaveLiveClass(){try{await linkedLiveRequest('leave');liveJoined=false;liveShareStatus=false;setLiveInvite(true,studentState.today);setLinkedStatus('수업 참여를 마쳤어요. 퀴즈와 초록이는 계속 이용할 수 있어요.');}catch{}}
function legacyShowTeacherNudge(nudge){const banner=document.querySelector('#teacherNudgeBanner');document.querySelector('#teacherNudgeText').textContent=nudge.message;banner.dataset.nudgeId=nudge.id;banner.classList.remove('hidden');banner.classList.remove('nudge-bounce');void banner.offsetWidth;banner.classList.add('nudge-bounce');}
async function legacyAcknowledgeTeacherNudge(){const banner=document.querySelector('#teacherNudgeBanner');const nudgeId=banner.dataset.nudgeId;if(!nudgeId)return;try{await legacyLinkedLiveRequest('ack',{nudgeId});banner.classList.add('hidden');setLinkedStatus('선생님 안내를 확인했어요. 수업 내용으로 돌아가요.');}catch(error){setLinkedStatus(error.message,true);}}
async function legacyEnableLiveNotifications(){if(!linkedSessionToken)return;if(!('Notification'in window)||!('serviceWorker'in navigator)){showToast('이 브라우저는 시스템 알림을 지원하지 않아요. 이 화면의 수업 알림은 계속 사용할 수 있어요.');return;}try{serviceWorkerRegistration ||= await navigator.serviceWorker.register('/service-worker.js');const permission=await Notification.requestPermission();if(permission==='granted'){notificationOptIn=true;sessionStorage.setItem('choroki-live-notification-opt-in','yes');document.querySelector('#enableLiveNotification').textContent='알림 켜짐';await legacyPollLinkedLive();}else showToast('알림 권한을 허용하지 않아도 앱 화면으로 수업에 참여할 수 있어요.');}catch{showToast('시스템 알림을 켤 수 없어요. 앱 화면을 열어 두면 수업 알림을 확인할 수 있어요.');}}
async function legacyShowLiveNotification(lesson){const notification={title:'수업이 시작됐어요',body:`${lesson}차시 수업에 초록이와 함께해요.`,tag:`choroki-live-${currentLinkedLiveId}`};try{if(serviceWorkerRegistration?.showNotification)await serviceWorkerRegistration.showNotification(notification.title,{body:notification.body,tag:notification.tag,data:{path:'/'}});else if(Notification.permission==='granted')new Notification(notification.title,{body:notification.body,tag:notification.tag});}catch{}}
async function legacyPrivateGuardCheck(question){const result=await legacyLinkedLiveRequest('guard',{question});return result;}
}
function selectedRosterLesson(){return Number(document.querySelector('#classroomLesson')?.value||classroomLessonFilter);}
function chartLessons(){const source=classroomRoster?.materials||lessons;return source.map((lesson,index)=>({id:index+1,title:lesson.title,prompt:lesson.nextPrompt||teacherPrompt(index+1),hint:lesson.assessment?.hint||'',assessment:lesson.assessment}));}
function chartStudents(){return (classroomRoster?.students||[]).map(row=>{const live=activeClassRef==='demo'?demoLiveState(row.number):row.live||{};const helpStatus=typeof live.help==='string'?live.help:live.help?.status;const helpReason=live.helpReason||live.help?.reason;return {id:row.number,name:row.alias||activeClassEntry()?.aliases?.[String(row.number)]||`학생 ${String(row.number).padStart(2,'0')}`,help:helpStatus==='requested'?(helpReason==='confused'?'unsure':'help'):helpStatus==='completed'?'ok':'',attempts:(row.history||row.attempts||[]).filter(attempt=>!attempt.practice&&!attempt.diagnostic).map(attempt=>({lesson:attempt.lesson,choiceIndex:attempt.choiceIndex,correct:attempt.correct,at:attempt.at}))};});}
function renderClassAnalytics(){const panel=document.querySelector('#classAnalyticsPanel');if(!panel||panel.classList.contains('hidden')||!window.GreenCharts||!classroomRoster)return;window.GreenCharts.renderClass(panel,{lessons:chartLessons(),students:chartStudents(),selected:selectedRosterLesson(),onSelect:lesson=>{classroomLessonFilter=lesson;const select=document.querySelector('#classroomLesson');if(select)select.value=String(lesson);if(activeClassRef==='demo'){classroomRoster={...classroomRoster,students:demoRows(lesson),materials:classroomRoster.materials||lessons};renderClassroomList();}else refreshClassroomRoster(true);},onStudent:number=>openStudentDetail(Number(number)),onClose:()=>{panel.classList.add('hidden');const toggle=document.querySelector('#toggleClassAnalytics');if(toggle){toggle.textContent='학급 분석';toggle.setAttribute('aria-expanded','false');}document.querySelector('#classroomRoster')?.scrollIntoView({block:'nearest'});}});}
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
function demoRows(lessonNumber){
  return Object.keys(DEMO_ALIASES).map(numberText=>{
    const number=Number(numberText);const history=(DEMO_ATTEMPTS[number]||[]).map(attempt=>({...attempt}));const attempts=history.filter(record=>record.lesson===lessonNumber);const status=statusFor(attempts);const followup=attempts.length>0&&status==='supplement'&&Boolean(demoFollowups[`${number}:${lessonNumber}`]);
    return {number,alias:DEMO_ALIASES[number],history,attempts:history,followup,attemptCount:attempts.length,status,latest:attempts.at(-1)||null};
  });
}
const demoFollowups={};
const demoAliases={};
function classStatusInfo(status,followup){if(status==='supplement')return followup?{label:'보충 확인 완료',className:'followup-done'}:{label:'보충 추천',className:'supplement'};if(status==='hint-success')return{label:'힌트 후 성공',className:'hint-success'};if(status==='first-correct')return{label:'첫 시도 정답',className:'first-correct'};return{label:'미참여 · 미응시',className:'not-attempted'};}
function studentStatusKey(row){return row.status;}
function rowOrder(row){if(row.status==='supplement'&&!row.followup)return 0;if(row.status==='supplement')return 1;if(row.status==='not-attempted')return 2;if(row.status==='hint-success')return 3;return 4;}
function fmtRecent(iso){if(!iso)return '기록 없음';const date=new Date(iso);if(Number.isNaN(date.getTime()))return '기록 시간 확인 불가';return new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit'}).format(date);}
function currentAnswerText(lessonNumber,choiceIndex){const assessment=lessons[lessonNumber-1]?.assessment;return assessment?.options?.[choiceIndex]??'선택 보기';}
async function classRequest(entry,path,options={}){
  const response=await fetch(`/api/classes/${encodeURIComponent(entry.id)}${path}`,{...options,headers:{...(options.headers||{}),'content-type':'application/json','x-class-key':entry.managementKey}});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'학급 정보를 불러오지 못했어요.');return data;
}
function classroomStatusMessage(text,kind='info'){const node=document.querySelector('#classroomStatus');if(node){node.textContent=text;node.className=`classroom-status ${kind}`;}}
function renderLiveControl(){const old=document.querySelector('#classroomLiveBar');old?.remove();const entry=activeClassEntry();const demo=activeClassRef==='demo'||!entry;const active=demo?demoLiveActive:Boolean(classroomRoster?.live?.active);const bar=document.createElement('div');bar.id='classroomLiveBar';bar.className=`classroom-live-bar ${demo?'is-demo':''}`;bar.innerHTML=`<div class="live-start-copy"><strong>${demo?'시연용 수업':'오늘 수업'} · ${studentState.today}차시</strong><span>${demo?(active?'시연 전용 · 실제 발송 없음':'화면 시연 전용 · 실제 학생에게 알림 없음'):'개인 링크 학생에게만 참여 안내 · 60분 후 자동 종료'}</span></div><span class="live-connection-state">${active?demo?'시연 중':'진행 중':'대기'}</span>${demo&&active?'<button id="demoStudentPeek" class="live-preview-button" type="button">학생 알림 보기</button>':''}<button id="liveToggle" class="live-toggle-button ${active?'is-live':''}" type="button">${active?'수업 종료':demo?'시연 시작':'수업 시작'}</button>`;document.querySelector('.classroom-controls-row')?.insertAdjacentElement('afterend',bar);bar.querySelector('#liveToggle')?.addEventListener('click',toggleLiveClass);bar.querySelector('#demoStudentPeek')?.addEventListener('click',openDemoStartPreview);}
async function toggleLiveClass(){const entry=activeClassEntry();if(!entry||activeClassRef==='demo'){demoLiveActive=!demoLiveActive;if(demoLiveActive){demoLiveStudents={1:{state:'away',seconds:25},2:{state:'viewing'},3:{state:'checking'},4:{state:'not-joined'},5:{state:'viewing',offTopic:1},6:{state:'unknown'}};}else{demoLiveStudents={};document.querySelector('#demoStudentDialog')?.close();}renderClassroomList();renderLiveControl();return;}const button=document.querySelector('#liveToggle');button.disabled=true;try{if(classroomRoster?.live?.active){await classRequest(entry,'/live/end',{method:'POST',body:'{}'});classroomStatusMessage('수업 종료 · 실시간 공유가 정리됐어요.','info');}else{const result=await classRequest(entry,'/live/start',{method:'POST',body:JSON.stringify({lesson:entry.today})});classroomStatusMessage(`${result.lesson}차시 수업 시작 · 개인 링크 참여자에게만 안내돼요.`,'online');}await refreshClassroomRoster(true);renderLiveControl();}catch(error){classroomStatusMessage(error.message,'error');button.disabled=false;}}
function liveStatusText(state){return ({viewing:'화면 열림',checking:'확인 중',away:'15초 이상 가려짐',unknown:'확인 불가',private:'공유 끔','not-joined':'미참여'})[state]||'미참여';}
function liveStatusMarkup(row,demo){if(demo){if(!demoLiveActive)return '<span class="live-row-status demo-only">시연용 · 발송 안 함</span>';const state=demoLiveStudents[row.number]||{state:'unknown'};const text=state.state==='away'?`화면 가려짐 · ${state.seconds}초`:state.state==='viewing'?'수업 중 · 화면 표시 중':state.state==='checking'?'화면 확인 중':state.state==='not-joined'?'미참여':'확인 불가';const warning=state.offTopic?` · 주제 밖 ${state.offTopic}회`:'';const nudge=state.nudge?.status==='pending'?'<small class="demo-nudge-pending">확인 대기</small>':state.nudge?.status==='acknowledged'?'<small class="demo-nudge-done">확인 완료</small>':'';return `<span class="live-row-status ${state.state==='viewing'?'is-viewing':''}">${text}${warning}</span>${nudge}<div class="live-nudge-control"><button type="button" class="row-action demo-nudge-button" data-demo-nudge="${row.number}">주의 보내기</button></div>`;}const live=row.live||{};const warning=(live.guardCounts?.injection||0)+(live.guardCounts?.offTopic||0);return `<span class="live-row-status ${live.shared&&live.state==='viewing'?'is-viewing':''}">${liveStatusText(live.state)}${warning?` · 주제 밖 안내 ${warning}`:''}${live.nudge==='sent'?'<small>전송됨</small>':''}${live.nudge==='delivered'?'<small>학생 확인 대기</small>':''}${live.nudge==='acknowledged'?'<small>학생 확인</small>':''}</span>${live.joined&&live.shared?`<div class="live-nudge-control"><select data-nudge-template="${row.number}" aria-label="${row.number}번 학생에게 보낼 짧은 안내"><option value="return">수업으로 돌아오기</option><option value="focus">지금 개념 살펴보기</option></select><button type="button" class="row-action" data-send-nudge="${row.number}">주의 보내기</button></div>`:''}`;}
function renderClassroomPanel(panel){
  stopClassPolling();
  const entry=activeClassEntry();const isDemo=activeClassRef==='demo'||!entry;
  const today=entry?.today||studentState.today;const selectedLesson=Math.min(Math.max(1,classroomLessonFilter||((today===1)?1:today-1)),5);
  classroomLessonFilter=selectedLesson;
  panel.innerHTML=`<section class="classroom-screen"><div class="classroom-controls-row"><span class="classroom-today">오늘 ${today}차시</span><label class="classroom-lesson-picker" for="classroomLesson">확인할 차시<select id="classroomLesson">${lessons.map((lesson,index)=>`<option value="${index+1}" ${index+1===selectedLesson?'selected':''}>${index+1}차시 · ${escapeHTML(lesson.title)}</option>`).join('')}</select></label><label class="classroom-class-picker" for="classroomClassSelect">학급<select id="classroomClassSelect"><option value="demo" ${isDemo?'selected':''}>시연용 예시 · 6명</option>${classEntries.map(item=>`<option value="${escapeHTML(item.id)}" ${!isDemo&&item.id===entry.id?'selected':''}>${escapeHTML(item.label||'내 학급')}</option>`).join('')}</select></label><span class="demo-ribbon ${isDemo?'':'hidden'}">시연용 예시 · 실제 학급과 분리</span><span id="classroomStatus" class="classroom-status ${isDemo?'demo-status':'info'}">${isDemo?'가상 기록':'결과를 불러오는 중'}</span><button id="makeClass" class="class-primary-button" type="button">＋ 내 학급 만들기</button>${!isDemo?'<button id="addStudents" class="class-secondary-button" type="button">학생 추가</button><button id="applyClassMaterials" class="class-secondary-button" type="button">수업 자료 적용</button>':''}</div><p class="classroom-private-note">일반 링크는 퀴즈 기록이 없어요. 기록 연결은 개인 링크를 학생에게 따로 전달해 주세요.</p>
  <div class="classroom-summary" id="classroomSummary"></div><div class="roster-toolbar"><h3>학생 목록 <span id="rosterSortCaption">· 보충 추천 먼저</span></h3><label class="roster-search visually-compact" for="rosterSearch"><span class="visually-hidden">번호 또는 기기 별칭 검색</span><input id="rosterSearch" type="search" placeholder="번호·별칭 검색" value="${escapeHTML(classroomSearchText)}"/></label></div><div id="classroomRoster" class="classroom-roster" aria-live="polite"></div><footer class="classroom-footnote">교사 참고용 진단 · 서버 보호 저장 파일에 기록되며 서버 초기화 시 지워질 수 있어요. 최대 20개 학급, 학급당 80명, 학생별 차시당 20회까지.</footer></section>`;
  if(!isDemo){const refreshButton=document.createElement('button');refreshButton.id='refreshClassroom';refreshButton.type='button';refreshButton.className='class-secondary-button';refreshButton.textContent='새로고침';refreshButton.addEventListener('click',()=>refreshClassroomRoster());document.querySelector('.classroom-controls-row').append(refreshButton);}
  renderLiveControl();
  const selector=document.querySelector('#classroomClassSelect');selector.addEventListener('change',()=>{stopClassPolling();activeClassRef=selector.value;localStorage.setItem(CLASS_ACTIVE_KEY,activeClassRef);if(activeClassRef!=='demo'){const selected=activeClassEntry();studentState.today=selected.today||studentState.today;renderStudent();document.querySelector('#teacherTodayLabel').textContent=`오늘 · ${studentState.today}차시`;}else document.querySelector('#teacherTodayLabel').textContent=`오늘 · ${studentState.today}차시`;classroomLessonFilter=studentState.today===1?1:studentState.today-1;classroomStatusFilter='all';classroomSearchText='';selectedClassStudent=null;renderTeacherPanel();});
  document.querySelector('#classroomLesson').addEventListener('change',event=>{classroomLessonFilter=Number(event.target.value);classroomStatusFilter='all';renderClassroomList();if(!isDemo)refreshClassroomRoster();});
  document.querySelector('#makeClass').addEventListener('click',()=>openClassDialog('create'));
  document.querySelector('#addStudents')?.addEventListener('click',()=>openClassDialog('add'));
  document.querySelector('#applyClassMaterials')?.addEventListener('click',applyMaterialsToClass);
  document.querySelector('#rosterSearch').addEventListener('input',event=>{classroomSearchText=event.target.value;renderClassroomList();});
  document.querySelector('#classroomSummary').addEventListener('click',event=>{const button=event.target.closest('[data-status-filter]');if(!button)return;classroomStatusFilter=button.dataset.statusFilter;renderClassroomList();});
  document.querySelector('#classroomRoster').addEventListener('click',onRosterClick);
  document.querySelector('#classroomRoster').addEventListener('change',event=>{const select=event.target.closest('[data-nudge-template]');if(select)select.dataset.selectedTemplate=select.value;});
  document.querySelector('#classroomRoster').addEventListener('change',onRosterChange);
  if(isDemo){classroomRoster={students:demoRows(selectedLesson),materialsApplied:true};classroomStatusMessage('시연용 결과 · 실제 학생과 분리','info');renderClassroomList();}
  else{classroomRoster=null;document.querySelector('#classroomRoster').innerHTML='<div class="roster-loading">저장된 익명 결과를 불러오고 있어요…</div>';renderSummary([]);refreshClassroomRoster();startClassPolling();}
}
function statusResult(rows){return {all:rows.length,supplement:rows.filter(row=>row.status==='supplement'&&!row.followup).length,hintSuccess:rows.filter(row=>row.status==='hint-success').length,firstCorrect:rows.filter(row=>row.status==='first-correct').length,notAttempted:rows.filter(row=>row.status==='not-attempted').length};}
function renderSummary(rows){const counts=statusResult(rows);const choices=[['all','전체',counts.all],['supplement','보충 추천',counts.supplement],['hint-success','힌트 후 성공',counts.hintSuccess],['first-correct','첫 시도 정답',counts.firstCorrect],['not-attempted','미참여 · 미응시',counts.notAttempted]];const host=document.querySelector('#classroomSummary');if(!host)return;host.innerHTML=choices.map(([key,label,count])=>`<button type="button" data-status-filter="${key}" class="summary-filter ${classroomStatusFilter===key?'active':''}"><span>${count}</span><small>${label}</small></button>`).join('');}
renderClassroomList = function(){
  const entry=activeClassEntry();const rows=(classroomRoster?.students||[]).map(row=>({...row,alias:entry?.aliases?.[String(row.number)]||(!entry?demoAliases[String(row.number)]:null)||row.alias||'별칭 미설정'}));
  renderSummary(rows);
  const search=classroomSearchText.trim().toLocaleLowerCase('ko-KR');let filtered=rows.filter(row=>classroomStatusFilter==='all'||(classroomStatusFilter==='supplement'&&row.status==='supplement'&&!row.followup)||row.status===classroomStatusFilter);
  if(search)filtered=filtered.filter(row=>String(row.number).includes(search)||row.alias.toLocaleLowerCase('ko-KR').includes(search));
  filtered.sort((a,b)=>rowOrder(a)-rowOrder(b)||a.number-b.number);
  const host=document.querySelector('#classroomRoster');if(!host)return;
  if(!filtered.length){host.innerHTML='<div class="roster-empty">이 조건에 맞는 학생이 없어요.</div>';return;}
  const lessonNumber=selectedRosterLesson();const material=classroomRoster?.materials?.[lessonNumber-1]||lessons[lessonNumber-1];
  const renderLink=(number)=>entry?`<button type="button" data-copy-student="${number}" class="row-action">개인 링크</button>`:'';
  host.innerHTML=`<div class="roster-table-wrap"><table class="roster-table"><thead><tr><th>학생</th><th>차시 상태</th><th>시도</th><th>최근</th><th>다음 행동</th><th></th></tr></thead><tbody>${filtered.map(row=>{const state=classStatusInfo(row.status,row.followup);const displayName=row.alias||`학생 ${String(row.number).padStart(2,'0')}`;const next=row.status==='supplement'?(row.followup?'보충 확인 완료':shortText(material.assessment.hint,54)):row.status==='not-attempted'?'미응시':row.status==='hint-success'?'힌트 후 성공':'첫 시도 정답';return `<tr class="roster-row priority-${rowOrder(row)}" data-student-row="${row.number}"><td class="roster-student-cell"><button class="student-detail-open roster-name" data-student-detail="${row.number}" type="button"><span class="student-number">${String(row.number).padStart(2,'0')}</span><strong>${escapeHTML(displayName)}</strong></button></td><td><span class="status-pill ${state.className}">${state.label}</span></td><td class="attempt-cell">${row.attemptCount||0}회</td><td class="recent-cell">${fmtRecent(row.latest?.at)}</td><td class="next-cell">${escapeHTML(next)}</td><td><div class="row-actions">${renderLink(row.number)}<button type="button" data-student-detail="${row.number}" class="row-action quiet">상세</button></div></td></tr>`;}).join('')}</tbody></table></div><div class="roster-card-list">${filtered.map(row=>{const state=classStatusInfo(row.status,row.followup);const next=row.status==='supplement'?(row.followup?'보충 확인 완료':shortText(material.assessment.hint,58)):row.status==='not-attempted'?'미응시':row.status==='hint-success'?'힌트 후 성공':'첫 시도 정답';return `<article class="roster-card priority-${rowOrder(row)}"><div class="roster-card-head"><button class="student-detail-open roster-name" data-student-detail="${row.number}" type="button"><span class="student-number">${String(row.number).padStart(2,'0')}</span><strong>${escapeHTML(row.alias||`학생 ${String(row.number).padStart(2,'0')}`)}</strong></button><span class="status-pill ${state.className}">${state.label}</span></div><div class="roster-card-stats"><span>시도 ${row.attemptCount||0}회</span><span>최근 ${fmtRecent(row.latest?.at)}</span></div><p>${escapeHTML(next)}</p><div class="row-actions">${renderLink(row.number)}<button type="button" data-student-detail="${row.number}" class="row-action quiet">상세 기록</button></div></article>`;}).join('')}</div>`;
 };
const renderClassroomListBase=renderClassroomList;
renderClassroomList=function(){renderClassroomListBase();decorateLiveRows();};
function decorateLiveRows(){
  const entry=activeClassEntry();const demo=activeClassRef==='demo'||!entry;const table=document.querySelector('.roster-table');if(!table)return;
  const header=table.querySelector('.live-head')||document.createElement('th');header.className='live-head';header.textContent='실시간 수업';if(!header.isConnected)table.querySelector('thead tr')?.append(header);
  for(const row of classroomRoster?.students||[]){const tr=table.querySelector(`[data-student-row="${row.number}"]`);if(tr&&!tr.querySelector('.live-cell')){const cell=document.createElement('td');cell.className='live-cell';cell.innerHTML=liveStatusMarkup(row,demo);tr.append(cell);}}
  document.querySelectorAll('.roster-card').forEach(card=>{if(card.querySelector('.live-mobile-line'))return;const number=Number(card.querySelector('[data-student-detail]')?.dataset.studentDetail);const row=classroomRoster?.students.find(item=>item.number===number);if(row){const box=document.createElement('div');box.className='live-mobile-line';box.innerHTML=liveStatusMarkup(row,demo);card.querySelector('.roster-card-stats')?.insertAdjacentElement('afterend',box);}});
}
function demoAlias(number){return activeClassEntry()?.aliases?.[String(number)]||demoAliases[String(number)]||classroomRoster?.students?.find(row=>row.number===number)?.alias||`학생 ${String(number).padStart(2,'0')}`;}
function openDemoNudgeDialog(number){if(!demoLiveActive||activeClassRef!=='demo')return;const dialog=document.querySelector('#demoStudentDialog');document.querySelector('#demoStudentTitle').textContent='학생에게 짧은 안내 보내기';document.querySelector('#demoStudentContent').innerHTML=`<form id="demoNudgeForm" class="demo-nudge-form"><p class="demo-preview-note">시연 전용 · 실제 발송 없음</p><label>대상 학생<select id="demoNudgeStudent">${(classroomRoster?.students||[]).map(row=>`<option value="${row.number}" ${row.number===number?'selected':''}>${String(row.number).padStart(2,'0')} · ${escapeHTML(demoAlias(row.number))}</option>`).join('')}</select></label><label>짧은 안내<select id="demoNudgeMessage"><option value="return">잠깐, 초록이와 수업으로 돌아올까요?</option><option value="focus">초록이와 지금 배우는 부분을 같이 살펴봐요.</option></select></label><div class="demo-dialog-actions"><button class="row-action quiet" type="button" data-demo-dialog-close>취소</button><button id="demoSend" class="row-action demo-send-button" type="submit">시연 보내기</button></div></form>`;dialog.showModal();document.querySelector('#demoNudgeForm').addEventListener('submit',event=>{event.preventDefault();const target=Number(document.querySelector('#demoNudgeStudent').value);const messages={return:'잠깐, 초록이와 수업으로 돌아올까요?',focus:'초록이와 지금 배우는 부분을 같이 살펴봐요.'};const state=demoLiveStudents[target];if(!state)return;state.nudge={status:'pending',message:messages[document.querySelector('#demoNudgeMessage').value]||messages.return};renderClassroomList();openDemoMessagePreview(target);});dialog.querySelector('[data-demo-dialog-close]').addEventListener('click',()=>dialog.close());}
function openDemoStartPreview(){if(!demoLiveActive||activeClassRef!=='demo')return;const dialog=document.querySelector('#demoStudentDialog');document.querySelector('#demoStudentTitle').textContent='학생 화면 미리보기';document.querySelector('#demoStudentContent').innerHTML=`<section class="demo-start-preview"><span class="demo-preview-kicker">화면 시연 · 실제 알림 없음</span><div class="demo-start-card">${SPROUT_SVG}<div><strong>수업이 시작됐어요</strong><p>${studentState.today}차시 수업에 초록이와 함께해요.</p></div></div><p class="demo-preview-note">이 화면은 현재 브라우저 안에서만 보여요. 실제 학생에게 알림을 보내지 않았어요.</p><button class="demo-open-chat" type="button" data-demo-open-chat>대화 열기</button></section>`;if(!dialog.open)dialog.showModal();dialog.querySelector('[data-demo-open-chat]').addEventListener('click',()=>openDemoConversationPreview());}
function openDemoConversationPreview(){const dialog=document.querySelector('#demoStudentDialog');document.querySelector('#demoStudentTitle').textContent='학생 대화 미리보기';document.querySelector('#demoStudentContent').innerHTML=`<section class="demo-chat-preview"><div class="demo-preview-chat-head"><span class="demo-preview-sprout">${SPROUT_SVG}</span><div><strong>초록이</strong><small>${studentState.today}차시 · 학생 화면 예시</small></div></div><div class="demo-preview-chat-bubble">안녕! 어떤 게 궁금해?</div><p class="demo-preview-note">가상 화면입니다. 학생 기록이나 알림 권한에는 연결되지 않아요.</p><button class="demo-dialog-close-button" type="button" data-demo-dialog-close>닫기</button></section>`;if(!dialog.open)dialog.showModal();dialog.querySelector('[data-demo-dialog-close]').addEventListener('click',()=>dialog.close());}
function openDemoMessagePreview(number){const dialog=document.querySelector('#demoStudentDialog');const student=demoAlias(number);const message=demoLiveStudents[number]?.nudge?.message||'';document.querySelector('#demoStudentTitle').textContent=`${student} 학생 화면 미리보기`;document.querySelector('#demoStudentContent').innerHTML=`<section class="demo-chat-preview"><div class="demo-preview-chat-head"><span class="demo-preview-sprout is-arriving">${SPROUT_SVG}</span><div><strong>초록이</strong><small>${studentState.today}차시 · 시연용 학생 화면</small></div></div><div class="demo-preview-chat-bubble">안녕! 어떤 게 궁금해?</div><div class="demo-teacher-message"><small>선생님 메시지</small><p>${escapeHTML(message)}</p></div><p class="demo-preview-note">시연 전용 · 실제 발송 없음</p><button id="demoAck" class="demo-ack-button" type="button" data-demo-ack="${number}">확인했어요</button></section>`;if(!dialog.open)dialog.showModal();dialog.querySelector('[data-demo-ack]').addEventListener('click',()=>{const nudge=demoLiveStudents[number]?.nudge;if(nudge)nudge.status='acknowledged';renderClassroomList();dialog.close();});}
async function sendLiveNudge(number,button){const entry=activeClassEntry();if(!entry)return;const template=document.querySelector(`[data-nudge-template="${number}"]`)?.value||'return';button.disabled=true;try{await classRequest(entry,`/live/students/${number}/nudge`,{method:'POST',body:JSON.stringify({template})});showToast(`${number}번 학생에게 개인 안내를 보냈어요.`);await refreshClassroomRoster(true);}catch(error){showToast(error.message);}finally{button.disabled=false;}}
async function completeStudentHelp(number,button){
  const demo=activeClassRef==='demo';button.disabled=true;
  try{
    if(demo){const help=demoLiveStudents[number]?.help;if(help?.status!=='requested')return;const clientId=help.clientId;help.status='completed';help.completedAt=Date.now();sendDemoToStudent(number,'demo-help-complete',{targetClientId:clientId});saveDemoPresentationState();renderClassroomList();}
    else{const entry=activeClassEntry();if(!entry)return;await classRequest(entry,`/live/students/${number}/help-complete`,{method:'POST',body:'{}'});await refreshClassroomRoster(true);}
  }catch(error){classroomStatusMessage(error.message,'error');}finally{button.disabled=false;}
}
async function refreshClassroomRoster(silent=false){const entry=activeClassEntry();if(!entry)return;const requestedClass=entry.id;try{const data=await classRequest(entry,`/roster?lesson=${selectedRosterLesson()}`);if(activeClassRef!==requestedClass||currentTeacherPanel!=='classroom')return;classroomRoster=data;classroomStatusMessage(`연결됨 · ${new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})} 갱신`,'online');renderClassroomList();renderLiveControl();}catch(error){if(activeClassRef===requestedClass&&!silent)classroomStatusMessage(`${error.message} · 새로고침해 다시 연결할 수 있어요.`,'error');}}
function openClassDialog(mode){classDialogMode=mode;document.querySelector('#classDialogTitle').textContent=mode==='create'?'내 학급 만들기':'학생 추가';document.querySelector('#classCreateSubmit').textContent=mode==='create'?'학급 만들기':'학생 추가';document.querySelector('#classLabelInput').closest('label').classList.toggle('hidden',mode==='add');document.querySelector('#classCountInput').value='6';document.querySelector('#classCreateError').textContent='';document.querySelector('#createClassDialog').showModal();}
function rosterStatusFor(attempts,lesson){const target=attempts.filter(item=>item.lesson===lesson);return statusFor(target);}
function copyPersonalLink(number){const entry=activeClassEntry();if(!entry)return showToast('실제 학급을 먼저 선택해 주세요.');const student=entry.students.find(item=>item.number===number);if(!student?.token)return rotatePersonalLink(number);const today=entry.today||studentState.today;const url=new URL(location.href);url.search='';url.hash=new URLSearchParams({today:String(today),token:student.token}).toString();copyText(url.toString()).then(()=>showToast(`${number}번 개인 링크를 복사했어요. 학생에게 따로 전달해 주세요.`)).catch(()=>showToast('링크를 복사하지 못했어요. 다시 눌러 주세요.'));}
async function copyText(text){if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(text);const temp=document.createElement('textarea');temp.value=text;temp.style.position='fixed';temp.style.opacity='0';document.body.append(temp);temp.select();document.execCommand('copy');temp.remove();}
async function rotatePersonalLink(number){const entry=activeClassEntry();try{const data=await classRequest(entry,`/students/${number}/link`,{method:'POST'});const student=entry.students.find(item=>item.number===number);if(student)student.token=data.token;saveClassEntries();return copyPersonalLink(number);}catch(error){showToast(error.message);}}
function onRosterClick(event){const demoNudge=event.target.closest('[data-demo-nudge]');if(demoNudge){openDemoNudgeDialog(Number(demoNudge.dataset.demoNudge));return;}const nudge=event.target.closest('[data-send-nudge]');if(nudge){sendLiveNudge(Number(nudge.dataset.sendNudge),nudge);return;}const detail=event.target.closest('[data-student-detail]');if(detail){openStudentDetail(Number(detail.dataset.studentDetail));return;}const link=event.target.closest('[data-copy-student]');if(link){copyPersonalLink(Number(link.dataset.copyStudent));return;}const follow=event.target.closest('[data-toggle-followup]');if(follow){toggleStudentFollowup(Number(follow.dataset.toggleFollowup));}}
function onRosterChange(event){const input=event.target.closest('[data-alias]');if(!input)return;const value=input.value.trim();if(hasPersonalInfo(value)){input.value='';showToast('실명·연락처 대신 기기에서만 알아볼 별칭을 적어 주세요.');return;}const entry=activeClassEntry();if(!entry)return;entry.aliases ||= {};if(value)entry.aliases[input.dataset.alias]=value;else delete entry.aliases[input.dataset.alias];saveClassEntries();renderClassroomList();}
async function toggleStudentFollowup(number){const entry=activeClassEntry();const row=classroomRoster?.students.find(item=>item.number===number);if(!row||row.status!=='supplement'||!row.attemptCount)return;const next=!row.followup;try{if(entry)await classRequest(entry,`/students/${number}/followup`,{method:'PATCH',body:JSON.stringify({lesson:selectedRosterLesson(),followup:next})});else demoFollowups[`${number}:${selectedRosterLesson()}`]=next;if(!entry)classroomRoster.students=demoRows(selectedRosterLesson());else await refreshClassroomRoster(true);openStudentDetail(number);renderClassroomList();}catch(error){showToast(error.message);}}
function openStudentDetail(number){selectedClassStudent=number;const entry=activeClassEntry();const row=classroomRoster?.students.find(item=>item.number===number);if(!row)return;const alias=entry?.aliases?.[String(number)]||row.alias||'';document.querySelector('#studentDetailEyebrow').textContent=`${entry?escapeHTML(entry.label):'시연용 예시'} · 교사 참고용`;document.querySelector('#studentDetailTitle').textContent=`${number}번 학생${alias?` · ${escapeHTML(alias)}`:''}`;const history=row.history||row.attempts||[];document.querySelector('#studentDetailContent').innerHTML=`<div class="detail-focus"><span class="status-pill ${classStatusInfo(row.status,row.followup).className}">${classStatusInfo(row.status,row.followup).label}</span><strong>${selectedRosterLesson()}차시 · ${escapeHTML(lessons[selectedRosterLesson()-1].title)}</strong><p>${escapeHTML(row.status==='supplement'?lessons[selectedRosterLesson()-1].assessment.hint:row.status==='not-attempted'?'이 차시에서 아직 퀴즈 응답이 없어요.':'응답을 확인했어요.')}</p><p class="detail-prompt"><strong>물어볼 말</strong><br>${escapeHTML(teacherPrompt(selectedRosterLesson()))}</p><button type="button" class="row-action" data-open-materials="${selectedRosterLesson()}">이 차시 자료 보기</button><label class="followup-check"><input id="detailFollowup" type="checkbox" ${row.followup?'checked':''}/>이 차시 보충 확인 완료</label><button class="row-action" type="button" data-toggle-followup="${number}">${row.followup?'보충 확인 해제':'보충 확인 표시'}</button></div><h3 class="history-title">차시별 퀴즈 기록</h3><div class="student-history">${lessons.map((lesson,index)=>{const attempts=history.filter(item=>item.lesson===index+1);return `<article class="history-row"><div><strong>${index+1}차시 · ${escapeHTML(lesson.title)}</strong><p>${attempts.length?escapeHTML(lesson.assessment.question):'응답 기록 없음'}</p>${attempts.length?attempts.map((attempt,i)=>`<small>${i+1}회째 · ${escapeHTML(lesson.assessment.options[attempt.choiceIndex]||'보기')} · ${attempt.correct?'정답':'다시 확인'} · ${fmtRecent(attempt.at)}</small>`).join(''):''}</div><span class="status-pill ${classStatusInfo(rosterStatusFor(history,index+1),false).className}">${classStatusInfo(rosterStatusFor(history,index+1),false).label}</span></article>`;}).join('')}</div>`;
  document.querySelector('#studentDetailContent').querySelector('[data-toggle-followup]')?.addEventListener('click',()=>toggleStudentFollowup(number));
  document.querySelector('#detailFollowup')?.addEventListener('change',()=>toggleStudentFollowup(number));
  document.querySelector('#studentDetailContent').querySelector('[data-open-materials]')?.addEventListener('click',()=>{currentTeacherLesson=selectedRosterLesson()-1;teacherEditTab='core';currentTeacherPanel='materials';document.querySelector('#classStudentDialog').close();renderTeacherPanel();});
  const dialog=document.querySelector('#classStudentDialog');if(!dialog.open)dialog.showModal();
}
openStudentDetail = function(number){
  selectedClassStudent=number;const entry=activeClassEntry();const row=classroomRoster?.students.find(item=>item.number===number);if(!row)return;
  const lessonNumber=selectedRosterLesson();const lesson=(classroomRoster?.materials||lessons)[lessonNumber-1];const attempts=(row.history||row.attempts||[]).filter(item=>item.lesson===lessonNumber);const latest=attempts.at(-1);const alias=entry?.aliases?.[String(number)]||row.alias||'';
  document.querySelector('#studentDetailEyebrow').textContent=`${entry?escapeHTML(entry.label):'시연용 예시'} · 교사 참고용`;document.querySelector('#studentDetailTitle').textContent=`${String(number).padStart(2,'0')} ${escapeHTML(alias||`학생 ${String(number).padStart(2,'0')}`)}`;
  const chosen=latest?lesson.assessment.options[latest.choiceIndex]||'보기':'';
  document.querySelector('#studentDetailContent').innerHTML=`<section class="detail-current"><div class="detail-current-head"><span class="status-pill ${classStatusInfo(row.status,row.followup).className}">${classStatusInfo(row.status,row.followup).label}</span><strong>${lessonNumber}차시 · ${escapeHTML(lesson.title)}</strong></div><p class="detail-question"><b>문항</b>${escapeHTML(lesson.assessment.question)}</p><p class="detail-choice"><b>${latest?'마지막 답':'응답'}</b>${latest?`${escapeHTML(chosen)} · ${latest.correct?'정답':'다시 확인 필요'}`:'아직 응답 없음'}</p>${row.status==='supplement'?`<p class="detail-hint"><b>힌트</b>${escapeHTML(lesson.assessment.hint)}</p>`:''}<p class="detail-prompt"><b>짧은 발문</b>${escapeHTML(teacherPrompt(lessonNumber))}</p><div class="detail-actions"><button type="button" class="row-action" data-open-materials="${lessonNumber}">이 차시 자료 보기</button><button class="row-action" type="button" data-toggle-followup="${number}">${row.followup?'보충 확인 취소':'보충 확인 완료'}</button></div><label class="detail-alias-edit">기기 별칭 (선택)<input id="detailAlias" maxlength="16" placeholder="예: 솔방울" value="${escapeHTML(alias)}"/></label><p class="detail-privacy-note">별칭은 이 교사 기기에만 저장돼요.</p></section><h3 class="history-title">1~5차시 기록</h3><div class="student-history">${lessons.map((fallback,index)=>{const item=(classroomRoster?.materials||lessons)[index]||fallback;const records=(row.history||row.attempts||[]).filter(attempt=>attempt.lesson===index+1);return `<article class="history-row"><div><strong>${index+1}차시 · ${escapeHTML(item.title)}</strong><p>${escapeHTML(item.assessment.question)}</p>${records.length?records.map((attempt,i)=>`<small>${i+1}회째 · ${escapeHTML(item.assessment.options[attempt.choiceIndex]||'보기')} · ${attempt.correct?'정답':'틀림'} · ${fmtRecent(attempt.at)}</small>`).join(''):'<small>미응시</small>'}</div><span class="status-pill ${classStatusInfo(rosterStatusFor(row.history||row.attempts||[],index+1),false).className}">${classStatusInfo(rosterStatusFor(row.history||row.attempts||[],index+1),false).label}</span></article>`;}).join('')}</div>`;
  document.querySelector('#studentDetailContent').querySelector('[data-toggle-followup]')?.addEventListener('click',()=>toggleStudentFollowup(number));
  document.querySelector('#studentDetailContent').querySelector('[data-open-materials]')?.addEventListener('click',()=>{currentTeacherLesson=lessonNumber-1;teacherEditTab='core';currentTeacherPanel='materials';document.querySelector('#classStudentDialog').close();renderTeacherPanel();});
  document.querySelector('#detailAlias').addEventListener('change',event=>{const value=event.target.value.trim();if(hasPersonalInfo(value)){event.target.value=alias;showToast('실명·연락처 대신 기기에서만 알아볼 별칭을 적어 주세요.');return;}if(entry){entry.aliases||={};if(value)entry.aliases[String(number)]=value;else delete entry.aliases[String(number)];saveClassEntries();}else{demoAliases[String(number)]=value;}renderClassroomList();document.querySelector('#studentDetailTitle').textContent=`${String(number).padStart(2,'0')} ${escapeHTML(value||`학생 ${String(number).padStart(2,'0')}`)}`;});
  const dialog=document.querySelector('#classStudentDialog');if(!dialog.open)dialog.showModal();
}
openStudentDetail = function(number){
  selectedClassStudent=number;const entry=activeClassEntry();const row=classroomRoster?.students.find(item=>item.number===number);if(!row)return;
  const lessonNumber=selectedRosterLesson();const materials=classroomRoster?.materials||lessons;const selectedLesson=materials[lessonNumber-1]||lessons[lessonNumber-1];const history=row.history||row.attempts||[];const attempts=history.filter(item=>item.lesson===lessonNumber);const latest=attempts.at(-1);const alias=entry?.aliases?.[String(number)]||row.alias||'';
  const visibleName=alias||`학생 ${String(number).padStart(2,'0')}`;const picked=latest?selectedLesson.assessment.options[latest.choiceIndex]||'선택 보기':'';const answerLine=latest?`${escapeHTML(picked)} · ${latest.correct?'정답':'오답'}`:'아직 응답 없음 · 미응시';
  const canFollowup=row.status==='supplement'&&attempts.length>0;const currentInfo=classStatusInfo(row.status,row.followup);
  document.querySelector('#studentDetailEyebrow').textContent=`${entry?escapeHTML(entry.label):'시연용 예시'} · 교사 참고용`;document.querySelector('#studentDetailTitle').textContent=`${String(number).padStart(2,'0')} ${escapeHTML(visibleName)}`;
  const prompt=lessonNumber===2?'메뚜기 → 개구리에서 누가 누구를 먹을까?':teacherPrompt(lessonNumber);
  const historyRows=materials.map((lesson,index)=>{
    const lessonNumberForRow=index+1;const records=history.filter(attempt=>attempt.lesson===lessonNumberForRow);const status=rosterStatusFor(history,lessonNumberForRow);const followup=!entry&&status==='supplement'&&Boolean(demoFollowups[`${number}:${lessonNumberForRow}`]);const result=classStatusInfo(status,followup);
    return `<article class="history-row"><div><strong>${lessonNumberForRow}차시 · ${escapeHTML(lesson.title)}</strong><p>${escapeHTML(lesson.assessment.question)}</p>${records.length?records.map((attempt,i)=>`<small>${i+1}회째 · ${escapeHTML(lesson.assessment.options[attempt.choiceIndex]||'보기')} · ${attempt.correct?'정답':'오답'} · ${fmtRecent(attempt.at)}</small>`).join(''):'<small>미응시</small>'}</div><span class="status-pill ${result.className}">${result.label}</span></article>`;
  }).join('');
   document.querySelector('#studentDetailContent').innerHTML=`<div id="studentLearningChart" class="student-learning-chart"></div><section class="detail-focus"><div class="detail-current-head"><span class="status-pill ${currentInfo.className}">${currentInfo.label}</span><strong>${lessonNumber}차시 · ${escapeHTML(selectedLesson.title)}</strong></div><div class="detail-question-answer"><p><b>문항</b>${escapeHTML(selectedLesson.assessment.question)}</p><p><b>${latest?'학생 답':'응답 상태'}</b>${answerLine}</p></div>${row.status==='supplement'?`<p class="detail-hint"><b>힌트</b>${escapeHTML(selectedLesson.assessment.hint)}</p>`:''}<p class="detail-prompt"><b>물어볼 말</b>${escapeHTML(prompt)}</p><div class="detail-actions"><button type="button" class="row-action" data-open-materials="${lessonNumber}">이 차시 자료 보기</button>${canFollowup?`<button class="row-action followup-action" type="button" data-toggle-followup="${number}">${row.followup?'보충 확인 취소':'보충 확인 완료'}</button>`:''}</div><label class="detail-alias-edit">기기 별칭 (선택)<input id="detailAlias" maxlength="16" placeholder="예: 솔방울" value="${escapeHTML(alias)}"/></label><p class="detail-privacy-note">별칭은 이 교사 기기에만 저장돼요.</p></section><h3 class="history-title">1~5차시 기록</h3><div class="student-history">${historyRows}</div>`;
    if(window.GreenCharts){const chartStudent={id:number,name:visibleName,help:row.live?.help==='requested'?(row.live.helpReason==='confused'?'unsure':'help'):row.live?.help==='completed'?'ok':'',attempts:history.filter(attempt=>!attempt.practice&&!attempt.diagnostic)};window.GreenCharts.renderStudent(document.querySelector('#studentLearningChart'),{lessons:materials.map((item,index)=>({id:index+1,title:item.title})),student:chartStudent,selected:lessonNumber});}
  document.querySelector('#studentDetailContent').querySelector('[data-toggle-followup]')?.addEventListener('click',()=>toggleStudentFollowup(number));
  document.querySelector('#studentDetailContent').querySelector('[data-open-materials]')?.addEventListener('click',()=>{currentTeacherLesson=lessonNumber-1;teacherEditTab='core';currentTeacherPanel='materials';document.querySelector('#classStudentDialog').close();renderTeacherPanel();});
  document.querySelector('#detailAlias').addEventListener('change',event=>{const value=event.target.value.trim();if(hasPersonalInfo(value)){event.target.value=alias;showToast('실명·연락처 대신 기기에서만 알아볼 별칭을 적어 주세요.');return;}if(entry){entry.aliases||={};if(value)entry.aliases[String(number)]=value;else delete entry.aliases[String(number)];saveClassEntries();}else demoAliases[String(number)]=value;document.querySelector('#studentDetailTitle').textContent=`${String(number).padStart(2,'0')} ${escapeHTML(value||`학생 ${String(number).padStart(2,'0')}`)}`;renderClassroomList();});
  const dialog=document.querySelector('#classStudentDialog');if(!dialog.open)dialog.showModal();
};
function teacherPrompt(lessonNumber){if(lessonNumber===2)return '메뚜기 → 개구리에서 누가 누구를 먹을까?';if(lessonNumber===3&&lessons[2].keySentence===DEFAULT_LESSONS[2].keySentence)return '메뚜기 → 개구리에서 누가 누구를 먹을까?';return `“${shortText(lessons[lessonNumber-1].keySentence,90)}”를 자기 말로 설명해 볼까요?`;}
async function createOrAddClassStudents(event){event.preventDefault();const error=document.querySelector('#classCreateError');error.textContent='';const count=Number(document.querySelector('#classCountInput').value);if(!Number.isInteger(count)||count<1||count>80){error.textContent='인원은 1~80명으로 입력해 주세요.';return;}const label=document.querySelector('#classLabelInput').value.trim()||`내 학급 ${classEntries.length+1}`;if(classDialogMode==='create'&&hasPersonalInfo(label)){error.textContent='연락처나 실명 대신 기기에서만 알아볼 별칭을 사용해 주세요.';return;}const button=document.querySelector('#classCreateSubmit');button.disabled=true;try{if(classDialogMode==='create'){const response=await fetch('/api/classes',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({count,today:studentState.today})});const data=await response.json();if(!response.ok)throw new Error(data.error||'학급을 만들지 못했어요.');const item={id:data.classId,managementKey:data.managementKey,today:data.today,label,students:data.students,aliases:{}};classEntries.push(item);activeClassRef=item.id;localStorage.setItem(CLASS_ACTIVE_KEY,activeClassRef);saveClassEntries();document.querySelector('#createClassDialog').close();renderTeacherPanel();}else{const entry=activeClassEntry();const data=await classRequest(entry,'/students',{method:'POST',body:JSON.stringify({count})});entry.students.push(...data.students);saveClassEntries();document.querySelector('#createClassDialog').close();renderTeacherPanel();}showToast('학급 명단을 준비했어요. 학생 링크는 각 행에서 따로 복사해 주세요.');}catch(err){error.textContent=err.message;}finally{button.disabled=false;}}
async function applyMaterialsToClass(){const entry=activeClassEntry();if(!entry)return;const okay=window.confirm('현재 기기의 저장된 5차시 수업 자료와 퀴즈를 이 학급의 개인 링크에 적용할까요? 학생 별칭과 미저장 초안은 전송하지 않습니다.');if(!okay)return;try{const response=await classRequest(entry,'/materials',{method:'POST',body:JSON.stringify({lessons})});classroomStatusMessage(`수업 자료 적용됨 · ${fmtRecent(response.at)}`,'online');showToast('저장된 수업 자료와 퀴즈를 학급 링크에 적용했어요.');}catch(error){showToast(error.message);}}
async function loadLinkedStudent(token){
  try{const response=await fetch('/api/student/session',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token})});const info=await response.json();if(!response.ok)throw new Error(info.error||'개인 링크를 확인하지 못했어요.');
    await switchLinkedPushAccount(token);linkedSessionToken=token;linkedSessionInfo=info;linkedHelpState=null;sessionStorage.removeItem('choroki-anonymous-progress-v1');notificationOptIn=sessionStorage.getItem('choroki-live-notification-opt-in')==='yes';document.querySelector('#chatMessages').replaceChildren();chatOpen=false;linkedAttemptId=null;currentLinkedLiveId=null;liveJoined=false;liveShareStatus=false;
    if(Array.isArray(info.lessons)&&info.lessons.length===5)lessons=info.lessons.map((lesson,index)=>({...structuredClone(DEFAULT_LESSONS[index]),...lesson,assessment:{...DEFAULT_LESSONS[index].assessment,...lesson.assessment,answer:-1,explanation:''}}));
    else lessons[info.quizLesson-1].assessment={...lessons[info.quizLesson-1].assessment,...info.quiz,answer:-1,explanation:''};
    studentState.today=info.today;studentState.last=info.today<=2?0:info.today-2;studentState.quizPassed=false;studentState.joined=false;studentState.reflection='';studentState.helpNote='';
    document.body.classList.add('linked-student-mode');document.querySelector('#privateLinkStatus').classList.remove('hidden');document.querySelector('#privateLinkStatus').textContent='개인 학습 링크 · 퀴즈 응답만 선생님에게 전달돼요.';
    renderStudent();enterChat();setLinkedStatus('개인 링크 · 아직 퀴즈 응답은 보내지 않았어요.');await refreshPushState();startLinkedLivePolling();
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
if(false){
async function linkedLiveRequest(action,extra={}){if(!linkedSessionToken)throw new Error('개인 링크가 연결되지 않았어요.');const response=await fetch('/api/student/live',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,action,...extra})});const data=await response.json();if(!response.ok)throw new Error(data.error||'수업 상태를 확인하지 못했어요.');return data;}
function setLiveInvite(active,lesson){const banner=document.querySelector('#liveInviteBanner');if(!banner)return;banner.classList.toggle('hidden',!active);if(!active)return;document.querySelector('#liveInviteTitle').textContent=liveJoined?'수업에 함께하고 있어요':'수업이 시작됐어요';document.querySelector('#liveInviteText').textContent=`${lesson}차시 수업 · 참여와 화면 상태 공유는 선택이에요.`;document.querySelector('#joinLiveClass').textContent=liveJoined?'나가기':'참여하기';document.querySelector('#shareLiveStatus').checked=liveShareStatus;}
async function pollLinkedLive(){if(!linkedSessionToken)return;try{const data=await linkedLiveRequest('poll',{visibility:document.visibilityState==='visible'?'visible':'hidden'});if(!data.active){currentLinkedLiveId=null;liveJoined=false;liveShareStatus=false;setLiveInvite(false);document.querySelector('#teacherNudgeBanner').classList.add('hidden');return;}const id=String(data.startedAt);if(currentLinkedLiveId!==id){currentLinkedLiveId=id;liveJoined=Boolean(data.joined);liveShareStatus=Boolean(data.shared);setLiveInvite(true,data.lesson);if(notificationOptIn&&'Notification'in window&&Notification.permission==='granted'&&lastNotificationSession!==id){lastNotificationSession=id;await showLiveNotification(data.lesson);}}else{liveJoined=Boolean(data.joined);liveShareStatus=Boolean(data.shared);setLiveInvite(true,data.lesson);}if(data.nudge&&data.nudge.id!==lastStudentNudgeId){lastStudentNudgeId=data.nudge.id;showTeacherNudge(data.nudge);}if(liveJoined)setLinkedStatus(liveShareStatus?'수업 참여 중 · 화면 상태 공유 중':'수업 참여 중 · 상태는 공유하지 않아요.');}catch{setLinkedStatus('실시간 연결을 확인할 수 없어요. 대화와 퀴즈는 계속할 수 있어요.',true);}}
function startLinkedLivePolling(){stopLinkedLivePolling();if(!linkedSessionToken)return;pollLinkedLive();livePollTimer=setInterval(pollLinkedLive,12_000);}
function stopLinkedLivePolling(){if(livePollTimer){clearInterval(livePollTimer);livePollTimer=null;}}
async function legacyJoinLiveClass(){try{if(liveJoined){await legacyLinkedLiveRequest('leave');liveJoined=false;liveShareStatus=false;legacySetLiveInvite(true,studentState.today);setLinkedStatus('수업 참여를 마쳤어요. 학습은 계속할 수 있어요.');return;}const result=await legacyLinkedLiveRequest('join',{share:document.querySelector('#shareLiveStatus').checked});liveJoined=true;liveShareStatus=result.shared;legacySetLiveInvite(true,studentState.today);if(!chatOpen)enterChat();setLinkedStatus(liveShareStatus?'수업 참여 중 · 화면 상태 공유 중':'수업 참여 중 · 상태는 공유하지 않아요.');}catch(error){setLinkedStatus(error.message,true);}}
async function legacyToggleLinkedLiveShare(){if(!linkedSessionToken||!liveJoined)return;const shared=document.querySelector('#shareLiveStatus').checked;try{await legacyLinkedLiveRequest('share',{shared});liveShareStatus=shared;setLinkedStatus(shared?'수업 참여 중 · 화면 상태 공유 중':'수업 참여 중 · 상태는 공유하지 않아요.');}catch(error){document.querySelector('#shareLiveStatus').checked=!shared;setLinkedStatus(error.message,true);}}
function legacyShowTeacherNudge(nudge){const banner=document.querySelector('#teacherNudgeBanner');document.querySelector('#teacherNudgeText').textContent=nudge.message;banner.dataset.nudgeId=nudge.id;banner.classList.remove('hidden');banner.classList.remove('nudge-bounce');void banner.offsetWidth;banner.classList.add('nudge-bounce');}
async function legacyAcknowledgeTeacherNudge(){const banner=document.querySelector('#teacherNudgeBanner');const id=banner.dataset.nudgeId;if(!id)return;try{await legacyLinkedLiveRequest('ack',{nudgeId:id});banner.classList.add('hidden');setLinkedStatus('선생님 안내를 확인했어요. 수업 내용으로 돌아가요.');}catch(error){setLinkedStatus(error.message,true);}}
async function enableLiveNotifications(){if(!linkedSessionToken)return;const button=document.querySelector('#enableLiveNotification');if(notificationOptIn){notificationOptIn=false;sessionStorage.setItem('choroki-live-notification-opt-in','no');button.textContent='수업 알림 켜기';showToast('수업 알림을 껐어요. 앱에서 참여할 수 있어요.');return;}if(!('Notification'in window)||!('serviceWorker'in navigator)){showToast('이 브라우저는 시스템 알림을 지원하지 않아요. 개인 링크 화면을 열어 두면 수업 안내를 볼 수 있어요.');return;}try{serviceWorkerRegistration ||= await navigator.serviceWorker.register('/service-worker.js');const permission=await Notification.requestPermission();if(permission==='granted'){notificationOptIn=true;sessionStorage.setItem('choroki-live-notification-opt-in','yes');button.textContent='알림 끄기';await pollLinkedLive();}else showToast('알림 권한을 허용하지 않아도 앱 화면에서 참여할 수 있어요.');}catch{showToast('시스템 알림을 설정하지 못했어요. 개인 링크 화면을 열어 두면 수업 안내를 받을 수 있어요.');}}
async function showLiveNotification(lesson){try{const options={body:`${lesson}차시 수업에 초록이와 함께해요.`,tag:`choroki-class-start-${currentLinkedLiveId}`,renotify:false,silent:true,data:{type:'class-start',lesson,startedAt:Number(currentLinkedLiveId)}};if(!serviceWorkerRegistration&&'serviceWorker'in navigator)serviceWorkerRegistration=await navigator.serviceWorker.ready;if(serviceWorkerRegistration?.showNotification)await serviceWorkerRegistration.showNotification('수업이 시작됐어요',options);else if('Notification'in window&&Notification.permission==='granted')new Notification('수업이 시작됐어요',options);}catch{}}
async function privateGuardCheck(question){return linkedLiveRequest('guard',{question});}
}
async function linkedLiveRequest(action,extra={}){if(!linkedSessionToken)throw new Error('개인 링크가 연결되지 않았어요.');const response=await fetch('/api/student/live',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:linkedSessionToken,action,...extra})});const data=await response.json();if(!response.ok)throw new Error(data.error||'수업 상태를 확인하지 못했어요.');return data;}
function setLiveInvite(active,lesson){const banner=document.querySelector('#liveInviteBanner');if(!banner)return;if(isDemoStudentWindow&&chatOpen){banner.classList.add('hidden');return;}banner.classList.toggle('hidden',!active);if(!active)return;if(isDemoStudentWindow){document.querySelector('#liveInviteTitle').textContent='수업이 시작됐어요';document.querySelector('#liveInviteText').textContent=`${lesson}차시 시연 수업 · 선생님과 이 창에서만 주고받아요.`;document.querySelector('.share-status-choice').classList.add('hidden');document.querySelector('#joinLiveClass').classList.add('hidden');document.querySelector('#enableLiveNotification').classList.add('hidden');document.querySelector('#demoOpenChatFromBanner').classList.remove('hidden');return;}document.querySelector('#liveInviteTitle').textContent=liveJoined?'수업에 함께하고 있어요':'수업이 시작됐어요';document.querySelector('#liveInviteText').textContent=`${lesson}차시 수업 · 참여와 화면 상태 공유는 선택이에요. ${pushFallbackMessage()}`;document.querySelector('#joinLiveClass').textContent=liveJoined?'나가기':'참여하기';document.querySelector('#shareLiveStatus').checked=liveShareStatus;document.querySelector('#demoOpenChatFromBanner').classList.add('hidden');document.querySelector('.share-status-choice').classList.remove('hidden');document.querySelector('#joinLiveClass').classList.remove('hidden');document.querySelector('#enableLiveNotification').classList.remove('hidden');}
  async function pollLinkedLive(){if(!linkedSessionToken)return;try{const data=await linkedLiveRequest('poll',{visibility:document.visibilityState==='visible'?'visible':'hidden'});if(!data.active){const hadSession=Boolean(currentLinkedLiveId);currentLinkedLiveId=null;liveJoined=false;liveShareStatus=false;linkedHelpState=null;setLiveInvite(false);updateStudentHelpPanel();document.querySelector('#teacherNudgeBanner').classList.add('hidden');if(hadSession)setLinkedStatus('수업이 끝났어요. 초록이 대화와 퀴즈는 계속 이용할 수 있어요.');return;}const id=String(data.startedAt);if(currentLinkedLiveId!==id){currentLinkedLiveId=id;liveJoined=Boolean(data.joined);liveShareStatus=Boolean(data.shared);setLiveInvite(true,data.lesson);if(notificationOptIn&&pushState!=='enabled'&&!localPushSubscriptionExists&&'Notification'in window&&Notification.permission==='granted'&&lastNotificationSession!==id){lastNotificationSession=id;await showLiveNotification(data.lesson);}}else{liveJoined=Boolean(data.joined);liveShareStatus=Boolean(data.shared);setLiveInvite(true,data.lesson);}linkedHelpState=data.help||null;updateStudentHelpPanel();if(data.nudge&&data.nudge.id!==lastStudentNudgeId){lastStudentNudgeId=data.nudge.id;showTeacherNudge(data.nudge);}if(liveJoined)setLinkedStatus(liveShareStatus?'수업 참여 중 · 화면 상태와 주제 밖 안내 횟수 공유 중':'수업 참여 중 · 상태는 공유하지 않아요.');}catch{setLinkedStatus('실시간 연결을 확인할 수 없어요. 수업 대화와 퀴즈는 계속 이용할 수 있어요.',true);}}
function startLinkedLivePolling(){stopLinkedLivePolling();if(!linkedSessionToken)return;pollLinkedLive();livePollTimer=setInterval(pollLinkedLive,12_000);}
function stopLinkedLivePolling(){if(livePollTimer){clearInterval(livePollTimer);livePollTimer=null;}}
function updateStudentHelpPanel(){
  const panel=document.querySelector('#studentHelpPanel');if(!panel)return;
  const active=isDemoStudentWindow?demoStudentActive:Boolean(linkedSessionToken&&liveJoined&&currentLinkedLiveId);
  panel.classList.toggle('hidden',!active);if(!active)return;
  const status=document.querySelector('#studentHelpStatus');const choices=panel.querySelector('.student-help-choices');const toggle=document.querySelector('#studentHelpToggle');
  choices?.classList.toggle('hidden',!helpChoicesExpanded);if(toggle){toggle.textContent=helpChoicesExpanded?'도움 선택 닫기':linkedHelpState?.status==='requested'?'도움 요청 보냄 · 선택 변경':'도움 요청';toggle.setAttribute('aria-expanded',String(helpChoicesExpanded));}
  if(linkedHelpState?.status==='requested')status.textContent='선생님께 요청을 보냈어요. 수업 중 답을 기다려도 괜찮아요.';
  else if(linkedHelpState?.status==='completed')status.textContent='선생님이 확인했어요. 막힌 부분부터 함께 살펴봐요.';
  else status.textContent='필요할 때만 눌러 주세요. 요청은 현재 수업 안에서만 보여요.';
}
async function requestStudentHelp(reason){
  helpChoicesExpanded=false;
  if(reason==='alone')linkedHelpState=null;
  if(isDemoStudentWindow){demoStudentChannel?.postMessage({type:'demo-help',sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,clientId:demoStudentClientId,reason});if(reason!=='alone')linkedHelpState={status:'requested',reason};else linkedHelpState=null;updateStudentHelpPanel();return;}
  if(!linkedSessionToken||!liveJoined)return;
  try{const result=await linkedLiveRequest('help',{reason});linkedHelpState=result.help||null;updateStudentHelpPanel();}
  catch(error){setLinkedStatus(error.message,true);}
}
async function joinLiveClass(){try{if(liveJoined){await linkedLiveRequest('leave');liveJoined=false;liveShareStatus=false;linkedHelpState=null;updateStudentHelpPanel();setLiveInvite(true,studentState.today);setLinkedStatus('수업 참여를 마쳤어요. 초록이는 계속 이용할 수 있어요.');return;}const result=await linkedLiveRequest('join',{share:document.querySelector('#shareLiveStatus').checked});liveJoined=true;liveShareStatus=result.shared;setLiveInvite(true,studentState.today);document.querySelector('#liveInviteText').textContent='초록이에게 지난 내용이나 오늘 목표를 물어볼 수 있어요.';setLinkedStatus(liveShareStatus?'수업 참여 중 · 이 화면 상태 공유 켜짐':'수업 참여 중 · 상태 공유 꺼짐');if(!chatOpen)enterChat();updateStudentHelpPanel();}catch(error){setLinkedStatus(error.message,true);}}
async function toggleLinkedLiveShare(){if(!linkedSessionToken||!liveJoined)return;const shared=document.querySelector('#shareLiveStatus').checked;try{await linkedLiveRequest('share',{shared});liveShareStatus=shared;setLinkedStatus(shared?'수업 참여 중 · 이 화면 상태 공유 켜짐':'수업 참여 중 · 상태 공유 꺼짐');}catch(error){document.querySelector('#shareLiveStatus').checked=!shared;setLinkedStatus(error.message,true);}}
function showTeacherNudge(nudge){const banner=document.querySelector('#teacherNudgeBanner');banner.dataset.nudgeId=nudge.id;banner.classList.add('hidden');showNudgeInChat(nudge.message,{demo:false,nudgeId:nudge.id});}
async function acknowledgeTeacherNudge(){const banner=document.querySelector('#teacherNudgeBanner');const nudgeId=banner.dataset.nudgeId;if(!nudgeId)return false;try{await linkedLiveRequest('ack',{nudgeId});setLinkedStatus('선생님 안내를 확인했어요. 초록이와 다시 함께해요!');return true;}catch(error){setLinkedStatus(error.message,true);return false;}}
async function enableLiveNotifications(){if(!linkedSessionToken){showToast('개인 링크를 연 뒤에 수업 알림을 설정할 수 있어요.');return;}const button=document.querySelector('#enableLiveNotification');if(pushState==='enabled'){try{serviceWorkerRegistration ||= await navigator.serviceWorker.ready;const subscription=await serviceWorkerRegistration.pushManager.getSubscription();if(subscription){await pushApi('unsubscribe',{endpoint:subscription.endpoint});await subscription.unsubscribe();}}catch{}pushState='idle';notificationOptIn=false;sessionStorage.setItem('choroki-live-notification-opt-in','no');linkedContextChannel?.postMessage({type:'PUSH_ACCOUNT_SWITCHED'});button.textContent='수업 알림 켜기';setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);showToast('수업 푸시 알림을 껐어요.');return;}if('Notification'in window&&Notification.permission==='denied'){pushState='denied';button.textContent='권한 거절 · 탭 알림 사용';notificationOptIn=false;showToast('브라우저 알림 권한이 거절되어 있어요. 설정에서 권한을 바꾸기 전까지는 이 탭의 수업 배너를 이용해 주세요.');setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);return;}if(!linkedContextPersisted||!window.isSecureContext||!('Notification'in window)||!('serviceWorker'in navigator)||!('PushManager'in window)){pushState='unsupported';button.textContent=linkedContextPersisted?'푸시 미지원 · 탭 열어두기':'기기 저장 미지원 · 탭 열어두기';let permissionPromise=null;if('Notification'in window&&Notification.permission!=='granted')permissionPromise=Notification.requestPermission();try{notificationOptIn=permissionPromise?await permissionPromise==='granted':'Notification'in window&&Notification.permission==='granted';}catch{notificationOptIn=false;}sessionStorage.setItem('choroki-live-notification-opt-in',notificationOptIn?'yes':'no');showToast(linkedContextPersisted?'이 환경은 탭을 닫은 뒤 받는 푸시를 지원하지 않아요. 권한을 허용하면 열린 탭에서 알림을 받고, 앱 배너도 계속 볼 수 있어요.':'기기 저장 기능이 없어 탭을 닫은 뒤 수업 대화로 돌아갈 수 없어요. 개인 링크 화면을 열어 두고 수업 배너를 이용해 주세요.');setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);return;}const permissionPromise=Notification.requestPermission();let createdSubscription=null;try{const permission=await permissionPromise;if(permission!=='granted'){pushState='denied';notificationOptIn=false;button.textContent='권한 거절 · 탭 알림 사용';showToast('알림 권한이 허용되지 않았어요. 개인 링크 화면에서는 수업 배너를 계속 볼 수 있어요.');setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);return;}notificationOptIn=true;sessionStorage.setItem('choroki-live-notification-opt-in','yes');serviceWorkerRegistration ||= await navigator.serviceWorker.ready;const config=await pushApi('config');if(!config.available||!config.publicKey)throw new Error('서버 푸시 설정을 사용할 수 없어요.');let subscription=await serviceWorkerRegistration.pushManager.getSubscription();if(!subscription){subscription=await serviceWorkerRegistration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:appServerKeyBytes(config.publicKey)});createdSubscription=subscription;}await pushApi('subscribe',{subscription:subscription.toJSON()});pushState='enabled';button.textContent='수업 알림 끄기';setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);showToast('이 기기에서 탭을 닫아도 수업 시작 알림을 받을 수 있어요.');await pollLinkedLive();}catch{if(createdSubscription)try{await createdSubscription.unsubscribe();}catch{}pushState='error';notificationOptIn=true;sessionStorage.setItem('choroki-live-notification-opt-in','yes');button.textContent='푸시 연결 실패 · 다시 설정';showToast('푸시 연결에 실패했어요. 권한이 허용되어 열린 탭의 알림과 앱 안 시작 배너는 계속 이용할 수 있어요.');setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);}}
async function legacyShowLiveNotification(lesson){try{const options={body:`${lesson}차시 수업에 초록이와 함께해요. 앱이 열린 상태에서 알림을 받아요.`,tag:'choroki-class-start',data:{path:'/'}};if(!serviceWorkerRegistration&&'serviceWorker'in navigator)serviceWorkerRegistration=await navigator.serviceWorker.ready;serviceWorkerRegistration?.active?.postMessage({type:'REGISTER_LINKED_CLIENT'});if(serviceWorkerRegistration?.showNotification)await serviceWorkerRegistration.showNotification('수업이 시작됐어요',options);else if('Notification'in window&&Notification.permission==='granted')new Notification('수업이 시작됐어요',options);}catch{}}
async function legacyPrivateGuardCheck(question){return legacyLinkedLiveRequest('guard',{question});}
function sendClassNudge(number,button){return sendLiveNudge(number,button);}
const DEMO_PRESENTATION_KEY='choroki-presentation-session-v1';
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
  setDemoStudentStage('대기 중 · 교사 수업 시작을 기다려요.',false);setLiveInvite(false);
  document.querySelector('#demoStudentOpenChat').addEventListener('click',()=>enterChat());
  document.querySelector('#demoOpenChatFromBanner').addEventListener('click',()=>{if(!chatOpen)enterChat();});
  ensureDemoStudentChannel();
}
function presentationStateSnapshot(){return {active:demoLiveActive,lesson:studentState.today,selected:demoPresentationSelectedStudent,students:demoLiveStudents,attempts:Object.fromEntries(Object.entries(DEMO_ATTEMPTS).map(([number,items])=>[number,items]))};}
function saveDemoPresentationState(){if(!demoPresentationSessionId)return;try{sessionStorage.setItem(DEMO_PRESENTATION_KEY,JSON.stringify({sessionId:demoPresentationSessionId,...presentationStateSnapshot()}));}catch{}}
function demoStudentWindowUrl(number,{embedded=false}={}){const url=new URL(location.href);url.search='';url.searchParams.set('today',String(studentState.today));const fragment={'demo-session':demoPresentationSessionId,student:String(number)};if(embedded)fragment['demo-view']='embedded';url.hash=new URLSearchParams(fragment).toString();return url.toString();}
function setSplitDemoMode(enabled){
  const screen=document.querySelector('.classroom-screen');const panel=document.querySelector('#classroomSplitStudentPanel');const frame=document.querySelector('#demoSplitStudentFrame');if(!screen||!panel||!frame)return;
  screen.classList.toggle('is-split-demo',enabled);panel.classList.toggle('hidden',!enabled);
  const button=document.querySelector('#toggleSplitDemo');if(button)button.textContent=enabled?'나란히 닫기':'나란히 시연';
  const navigation=++splitFrameNavigationId;
  if(enabled){classroomStatusFilter='all';classroomLiveFilter='all';classroomSearchText='';const search=document.querySelector('#rosterSearch');if(search)search.value='';const number=Number(document.querySelector('#demoPresentationStudent')?.value||demoPresentationSelectedStudent);demoPresentationSelectedStudent=number;clearEmbeddedStudentConnections();renderClassroomList?.();const target=demoStudentWindowUrl(number,{embedded:true});frame.src='about:blank';setTimeout(()=>{if(navigation===splitFrameNavigationId&&document.querySelector('.classroom-screen')?.classList.contains('is-split-demo'))frame.src=target;},40);screen.scrollIntoView({block:'start'});}
  else frame.src='about:blank';
  renderClassroomList?.();
}
function demoPresentationIsConnected(number){const connections=demoPresentationConnected[number]||{};const now=Date.now();return Object.values(connections).some(client=>now-(typeof client==='number'?client:client.at)<7_000);}
function demoNudgeHasLivePeer(number){return demoPresentationIsConnected(number);}
function demoPresentationClientFor(number){const connections=demoPresentationConnected[number]||{};const fresh=Object.entries(connections).filter(([,client])=>Date.now()-(typeof client==='number'?client:client.at)<7_000);const split=Boolean(document.querySelector('.classroom-screen')?.classList.contains('is-split-demo'));return (fresh.find(([,client])=>Boolean(client.embedded)===split)||fresh.at(-1))?.[0]||null;}
function sendDemoToStudent(number,type,extra={}){if(!demoPresentationChannel||!demoPresentationSessionId)return;demoPresentationChannel.postMessage({type,target:Number(number),sessionId:demoPresentationSessionId,...extra});}
function clearEmbeddedStudentConnections(){for(const [number,clients]of Object.entries(demoPresentationConnected)){for(const [clientId,client]of Object.entries(clients))if(client&&typeof client==='object'&&client.embedded)delete clients[clientId];if(!Object.keys(clients).length)delete demoPresentationConnected[number];}}
function refreshDemoStudentControls(){
  const select=document.querySelector('#demoPresentationStudent');if(!select)return;
  const number=Number(select.value||demoPresentationSelectedStudent);demoPresentationSelectedStudent=number;
  const connected=demoPresentationIsConnected(number);const status=document.querySelector('#demoPresentationStatus');
  if(status){status.textContent=connected?`연결됨 · ${demoStudentLabel(number)}`:`대기 · ${demoStudentLabel(number)}`;status.classList.toggle('is-connected',connected);}
  const anchor=document.querySelector('#demoStudentDirectLink');if(anchor){anchor.href=demoStudentWindowUrl(number);anchor.classList.toggle('hidden',!anchor.dataset.blocked);}
}
function persistPresentationState(){saveDemoPresentationState();renderClassroomList?.();refreshDemoStudentControls();}
function receiveDemoPresentationMessage(event){
  const message=event.data;if(!message||message.sessionId!==demoPresentationSessionId)return;
  const number=Number(message.studentNumber||message.target);if(!Number.isInteger(number)||number<1||number>6)return;
  if(message.type==='student-ready'){
    demoPresentationConnected[number]||={};demoPresentationConnected[number][String(message.clientId)]={at:Date.now(),embedded:Boolean(message.embedded)};
    if(demoLiveActive){demoLiveStudents[number]||={state:'viewing'};const state=demoLiveStudents[number];if(!state.nudge)state.state='viewing';if(state.nudge?.status==='pending')state.nudge.sentToWindow=true;sendDemoToStudent(number,'session-state',{active:true,lesson:studentState.today,nudge:state.nudge?.status==='pending'?{id:state.nudge.id,message:state.nudge.message}:null});saveDemoPresentationState();}
    if(number===demoPresentationSelectedStudent)refreshDemoStudentControls();renderClassroomList?.();return;
  }
  if(message.type==='student-heartbeat'){
    demoPresentationConnected[number]||={};demoPresentationConnected[number][String(message.clientId)]={at:Date.now(),embedded:Boolean(message.embedded)};
    if(number===demoPresentationSelectedStudent)refreshDemoStudentControls();return;
  }
  if(message.type==='student-closed'){
    if(demoPresentationConnected[number])delete demoPresentationConnected[number][String(message.clientId)];
    if(number===demoPresentationSelectedStudent)refreshDemoStudentControls();renderClassroomList?.();return;
  }
  if(message.type==='student-ack'){
    const state=demoLiveStudents[number];if(!state?.nudge||state.nudge.id!==message.nudgeId||state.nudge.status!=='pending'||state.nudge.targetClientId&&state.nudge.targetClientId!==message.clientId)return;
    state.nudge.status='acknowledged';state.nudge.ackedAt=Date.now();persistPresentationState();return;
  }
  if(message.type==='demo-quiz-answer'){
    const targetClientId=demoPresentationClientFor(number);const expectedLesson=studentState.today<=1?1:studentState.today-1;const assessment=lessons[expectedLesson-1]?.assessment;
    if(!demoLiveActive||!targetClientId||targetClientId!==message.clientId||message.lesson!==expectedLesson||!Number.isInteger(message.choiceIndex)||message.choiceIndex<0||message.choiceIndex>=assessment?.options?.length)return;
    const attempts=DEMO_ATTEMPTS[number]||(DEMO_ATTEMPTS[number]=[]);if(attempts.filter(item=>item.lesson===expectedLesson).length>=20)return;attempts.push({lesson:expectedLesson,choiceIndex:message.choiceIndex,correct:message.choiceIndex===assessment.answer,at:new Date().toISOString()});
    if(activeClassRef==='demo'&&selectedRosterLesson()===expectedLesson)classroomRoster={...(classroomRoster||{}),students:demoRows(expectedLesson),materialsApplied:true};
    persistPresentationState();return;
  }
  if(message.type==='demo-help'){
    if(!demoLiveActive||!demoPresentationIsConnected(number))return;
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
  if(!demoPresentationRestored){
    demoPresentationRestored=true;
    const stored=safeParse(sessionStorage.getItem(DEMO_PRESENTATION_KEY),null);
    if(stored&&/^[a-z0-9-]{12,80}$/i.test(stored.sessionId||'')){demoPresentationSessionId=stored.sessionId;demoPresentationSelectedStudent=Number(stored.selected)||1;demoLiveActive=Boolean(stored.active);demoLiveStudents=stored.students&&typeof stored.students==='object'?stored.students:{};if(stored.attempts)for(const [number,items]of Object.entries(stored.attempts))if(DEMO_ATTEMPTS[number]&&Array.isArray(items))DEMO_ATTEMPTS[number]=items.slice(0,40);}
    else demoPresentationSessionId=newDemoSessionId();
  }
  if(!demoPresentationChannel&&'BroadcastChannel'in window){demoPresentationChannel=new BroadcastChannel(demoChannelName(demoPresentationSessionId));demoPresentationChannel.addEventListener('message',receiveDemoPresentationMessage);}
  if(!demoPresentationHeartbeat){demoPresentationHeartbeat=setInterval(()=>{let changed=false;for(const [number,clients]of Object.entries(demoPresentationConnected)){for(const [clientId,client]of Object.entries(clients)){if(Date.now()-(typeof client==='number'?client:client.at)>7_000){delete clients[clientId];changed=true;}}if(!Object.keys(clients).length)delete demoPresentationConnected[number];}if(changed){refreshDemoStudentControls();renderClassroomList?.();}},2_500);}
  saveDemoPresentationState();
}
function endDemoPresentation(){
  if(demoPresentationChannel&&demoPresentationSessionId)demoPresentationChannel.postMessage({type:'session-end',sessionId:demoPresentationSessionId});
  demoLiveActive=false;demoLiveStudents={};classroomLiveFilter='all';demoPresentationConnected={};
  try{sessionStorage.removeItem(DEMO_PRESENTATION_KEY);}catch{}
  document.querySelector('#demoStudentDialog')?.close();renderClassroomList?.();renderLiveControl?.();refreshDemoStudentControls();
}
function startDemoPresentation(){
  ensureDemoPresentation();demoLiveActive=true;
  demoLiveStudents={1:{state:'away',seconds:25},2:{state:'viewing'},3:{state:'checking'},4:{state:'not-joined'},5:{state:'viewing',offTopic:1},6:{state:'unknown'}};
  classroomLiveFilter='all';
  demoPresentationChannel?.postMessage({type:'session-start',sessionId:demoPresentationSessionId,lesson:studentState.today});
  for(const number of Object.keys(demoPresentationConnected))if(demoPresentationIsConnected(Number(number))){
    const state=demoLiveStudents[number];state.state='viewing';sendDemoToStudent(number,'session-state',{active:true,lesson:studentState.today});
  }
  saveDemoPresentationState();renderClassroomList?.();renderLiveControl?.();
}
function ensureDemoStudentChannel(){
  if(!isDemoStudentWindow||demoStudentChannel||!('BroadcastChannel'in window))return;
  demoStudentChannel=new BroadcastChannel(demoChannelName(demoStudentSessionId));
  const clientId=newDemoSessionId();demoStudentClientId=clientId;
  const announce=()=>demoStudentChannel?.postMessage({type:'student-ready',sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,clientId,embedded:isDemoStudentEmbedded});
  demoStudentChannel.addEventListener('message',event=>{
    const message=event.data;if(!message||message.sessionId!==demoStudentSessionId)return;
    if(message.type==='session-start'||message.type==='session-state'){
      if(message.target&&Number(message.target)!==demoStudentNumber)return;
      demoStudentActive=Boolean(message.active??true);studentState.today=Number(message.lesson)||studentState.today;renderStudent();
      setDemoStudentStage(demoStudentActive?`시연 수업 ${studentState.today}차시 · 연결됨`:'대기 중 · 교사 수업 시작을 기다려요.',demoStudentActive);
      if(demoStudentActive){setLiveInvite(true,studentState.today);updateStudentHelpPanel();if(message.nudge)receiveDemoStudentNudge(message.nudge);}
      else{setLiveInvite(false);linkedHelpState=null;updateStudentHelpPanel();resetDemoStudentChat();}
      return;
    }
    if(message.type==='session-end'){
      demoStudentActive=false;linkedHelpState=null;setLiveInvite(false);updateStudentHelpPanel();resetDemoStudentChat();setDemoStudentStage('시연이 끝났어요 · 다음 시작을 기다려요.',false);return;
    }
    if(message.type==='demo-help-complete'&&(!message.targetClientId||message.targetClientId===clientId)){linkedHelpState={status:'completed'};updateStudentHelpPanel();addMessage('선생님이 도움 요청을 확인했어요. 초록이와 한 걸음씩 해 볼게요.','bot',{sproutMood:'comfort'});}
    if(message.type==='student-nudge'&&Number(message.target)===demoStudentNumber&&(!message.targetClientId||message.targetClientId===clientId)){receiveDemoStudentNudge(message.nudge);}
  });
  demoStudentCloseHandler=()=>{try{demoStudentChannel?.postMessage({type:'student-closed',sessionId:demoStudentSessionId,studentNumber:demoStudentNumber,clientId});demoStudentChannel?.close();}catch{}};
  window.addEventListener('pagehide',demoStudentCloseHandler,{once:true});
  announce();const heartbeat=setInterval(announce,2_500);window.addEventListener('pagehide',()=>clearInterval(heartbeat),{once:true});
  window.addEventListener('focus',announce);setTimeout(announce,180);setTimeout(announce,650);
}
function setDemoStudentStage(text,active){
  const stage=document.querySelector('#demoStudentStage');if(!stage)return;
  stage.classList.remove('hidden');document.querySelector('#demoStudentConnection').textContent=text;
  const button=document.querySelector('#demoStudentOpenChat');button?.classList.toggle('hidden',!active);
  const label=document.querySelector('#demoStudentLabel');if(label)label.textContent=`시연 학생 · ${demoStudentLabel(demoStudentNumber)}`;
  document.querySelector('#chatHeadingName').textContent=`시연 학생 · ${demoStudentLabel(demoStudentNumber)}`;
  document.querySelector('#startLessonLabel').textContent=active?`${studentState.today}차시 수업에 참여해요`:'교사 수업 시작을 기다려요';
  document.querySelector('#startChatButton').classList.toggle('hidden',!active);
  document.querySelector('#startChatCharacter').setAttribute('aria-label',active?'시연 학생 초록이와 대화 시작':'수업 시작을 기다리는 시연 학생');
  document.body.classList.add('demo-student-window');
}
function resetDemoStudentChat(){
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
  const host=document.querySelector('.roster-toolbar');if(!host||document.querySelector('#demoPresentationControls'))return;
  const controls=document.createElement('div');controls.id='demoPresentationControls';controls.className='demo-presentation-controls';
   controls.innerHTML=`<label class="demo-student-picker" for="demoPresentationStudent"><span>테스트 학생</span><select id="demoPresentationStudent">${Object.keys(DEMO_ALIASES).map(number=>`<option value="${number}" ${Number(number)===demoPresentationSelectedStudent?'selected':''}>${String(number).padStart(2,'0')} · ${DEMO_ALIASES[number]}</option>`).join('')}</select></label><div class="demo-presentation-actions"><button id="openDemoStudentWindow" class="class-secondary-button" type="button">학생 창 열기</button><button id="toggleSplitDemo" class="class-primary-button" type="button">나란히 시연</button></div><span id="demoPresentationStatus" class="demo-presentation-status" role="status">대기</span><a id="demoStudentDirectLink" class="demo-direct-link hidden" target="_blank" rel="noopener">팝업이 막혔어요 · 학생 창 직접 열기</a>`;
  host.insertBefore(controls,host.querySelector('.roster-search'));
  const select=controls.querySelector('#demoPresentationStudent');select.addEventListener('change',()=>{demoPresentationSelectedStudent=Number(select.value);saveDemoPresentationState();refreshDemoStudentControls();renderClassroomList();if(document.querySelector('.classroom-screen')?.classList.contains('is-split-demo'))setSplitDemoMode(true);});
  controls.querySelector('#openDemoStudentWindow').addEventListener('click',()=>{
    const number=Number(select.value);demoPresentationSelectedStudent=number;saveDemoPresentationState();const url=demoStudentWindowUrl(number);const popup=window.open(url,`choroki-demo-${demoPresentationSessionId}-${number}`,'popup=yes,width=450,height=820,resizable=yes,scrollbars=yes');
    if(!popup){const anchor=controls.querySelector('#demoStudentDirectLink');anchor.href=url;anchor.dataset.blocked='yes';anchor.classList.remove('hidden');return;}
    const anchor=controls.querySelector('#demoStudentDirectLink');anchor.dataset.blocked='';anchor.classList.add('hidden');refreshDemoStudentControls();
  });
  controls.querySelector('#toggleSplitDemo').addEventListener('click',()=>setSplitDemoMode(!document.querySelector('.classroom-screen')?.classList.contains('is-split-demo')));
  refreshDemoStudentControls();
}
function demoStudentConnectionChanged(number,clientId,connected){
  demoPresentationConnected[number]||={};if(connected)demoPresentationConnected[number][String(clientId)]=Date.now();else if(demoPresentationConnected[number])delete demoPresentationConnected[number][String(clientId)];
  if(connected&&demoLiveActive){const state=demoLiveStudents[number]||{};if(!state.nudge||state.nudge.status==='acknowledged')state.state='viewing';demoLiveStudents[number]=state;}
}
renderLiveControl = function(){
  document.querySelector('#classroomLiveBar')?.remove();
  const entry=activeClassEntry();
  const demo=activeClassRef==='demo'||!entry;
  const active=demo?demoLiveActive:Boolean(classroomRoster?.live?.active);
  const bar=document.createElement('div');
  bar.id='classroomLiveBar';
  bar.className=`classroom-live-bar ${demo?'is-demo':''}`;
  bar.innerHTML=`<div class="live-start-copy"><strong>${demo?'시연':'수업'}</strong><span>${demo?'시연 전용 · 실제 발송 없음':'개인 링크 참여자에게만 안내'}</span></div><span class="live-connection-state">${active?demo?'진행 중':'진행 중':'대기'}</span><button id="liveToggle" class="live-toggle-button ${active?'is-live':''}" type="button">${active?'수업 종료':demo?'시연 시작':'수업 시작'}</button>`;
  const actionHost=document.querySelector('.classroom-roster-actions');if(actionHost)actionHost.append(bar);else document.querySelector('.classroom-controls-row')?.insertAdjacentElement('afterend',bar);
  bar.querySelector('#liveToggle')?.addEventListener('click',toggleLiveClass);
};
function demoLiveState(number){return demoLiveStudents[number]||{state:'unknown'};}
function liveInfoForRow(row,demo){
  if(demo){const state=demoLiveState(row.number);return {state:state.state,shared:['away','viewing','checking'].includes(state.state),joined:['away','viewing','checking'].includes(state.state),guardCounts:{offTopic:state.offTopic||0,injection:0},help:state.help?.status||null,helpReason:state.help?.reason||null,nudge:state.nudge?.status==='pending'?'delivered':state.nudge?.status==='acknowledged'?'acknowledged':'none'};}
  return row.live||{state:'not-joined',joined:false,shared:false,guardCounts:{offTopic:0,injection:0},help:null,nudge:'none'};
}
function liveNudgePending(live){return live.nudge==='sent'||live.nudge==='delivered';}
function liveNudgeAllowed(row,demo){const live=liveInfoForRow(row,demo);return Boolean(demo?['away','viewing','checking'].includes(live.state)&&!liveNudgePending(live)&&live.nudge!=='acknowledged':live.joined&&live.shared&&live.state!=='unknown'&&live.state!=='private'&&live.state!=='not-joined'&&!liveNudgePending(live)&&live.nudge!=='acknowledged');}
function liveFilterMatch(row,filter,demo){const live=liveInfoForRow(row,demo);if(filter==='away')return live.state==='away';if(filter==='offTopic')return (live.guardCounts?.offTopic||0)>0;if(filter==='pending')return liveNudgePending(live);if(filter==='help')return live.help==='requested';return true;}
function liveRowStatus(row,demo){
  if(demo&&!demoLiveActive)return '<div class="live-status-stack"><span class="live-row-status demo-only">시연 대기</span></div>';
  const live=liveInfoForRow(row,demo);const count=live.guardCounts?.offTopic||0;
  const splitDemo=demo&&document.querySelector('.classroom-screen')?.classList.contains('is-split-demo');const selectedStudent=Number(document.querySelector('#demoPresentationStudent')?.value||demoPresentationSelectedStudent);const splitTarget=!splitDemo||row.number===selectedStudent;const splitConnected=!splitDemo||Boolean(demoPresentationClientFor(row.number));
  let text;
  if(live.state==='away')text='화면 가려짐 · 25초';
  else if(live.state==='viewing')text='화면 표시 중';
  else if(live.state==='checking')text='화면 확인 중';
  else if(live.state==='private')text='공유 안 함 · 상태 비공개';
  else if(live.state==='unknown')text='연결 확인 불가 · 안내하지 않음';
  else text='미참여 · 안내하지 않음';
  const note=count?`주제 밖 질문 ${count}회`:'';
  const nudge=live.nudge==='sent'||live.nudge==='delivered'?'확인 대기':live.nudge==='acknowledged'?'학생 확인 완료':'';
  const helpText=live.help==='requested'?(live.helpReason==='teacher'?'선생님 도움 요청':live.helpReason==='confused'?'조금 헷갈려요':'도움 요청'):live.help==='completed'?'도움 완료':'';
  const helpAction=live.help==='requested'?`<button type="button" class="row-action help-complete-button" ${demo?'data-demo-help-done':`data-help-done` }="${row.number}">도움 완료</button>`:'';
  const demoNudge=demoLiveState(row.number).nudge;
  const nudgeAction=splitDemo&&!splitTarget?'':splitDemo&&!splitConnected?'<small class="demo-connection-wait">학생 창 연결 중</small>':demo&&demoNudge?.status==='pending'&&(!demoNudge.sentToWindow||!demoNudgeHasLivePeer(row.number))?`<button type="button" class="row-action demo-review-button" data-demo-review="${row.number}">다시 보기</button>`:demo&&demoNudge?.status==='pending'&&demoNudge.sentToWindow&&demoNudgeHasLivePeer(row.number)?'<span class="demo-delivered-label">학생 창에 표시됨</span>':liveNudgeAllowed(row,demo)?`<button type="button" class="row-action ${demo?'demo-nudge-button':'real-nudge-button'}" ${demo?`data-demo-nudge="${row.number}"`:`data-real-nudge="${row.number}"`}>주의 보내기</button>`:'';
  return `<div class="live-status-stack"><span class="live-row-status ${live.state==='viewing'?'is-viewing':''}">${text}</span>${note?`<small class="live-row-count">${note}</small>`:''}${helpText?`<small class="help-request-state">${helpText}</small>`:''}${helpAction?`<div class="live-nudge-control">${helpAction}</div>`:''}${nudge?`<small class="${liveNudgePending(live)?'demo-nudge-pending':'demo-nudge-done'}">${nudge}</small>`:''}${nudgeAction?`<div class="live-nudge-control">${nudgeAction}</div>`:''}</div>`;
}
function rowNextPrompt(row,material,lessonNumber){
  if(row.status==='supplement'&&!row.followup)return `힌트: ${shortText(material.assessment.hint,64)}`;
  if(row.status==='not-attempted')return `먼저 물어봐요: ${shortText(teacherPrompt(lessonNumber),58)}`;
  if(row.status==='hint-success'||row.status==='first-correct')return `확장 발문: ${shortText(material.nextPrompt||teacherPrompt(lessonNumber),58)}`;
  if(row.status==='supplement'&&row.followup)return `다음 발문: ${shortText(material.nextPrompt||teacherPrompt(lessonNumber),58)}`;
  return shortText(teacherPrompt(lessonNumber),64);
}
renderClassroomList = function(){
  const active=document.activeElement;const keepSearch=active?.id==='rosterSearch';const cursor=keepSearch?active.selectionStart:null;
  const entry=activeClassEntry();const demo=activeClassRef==='demo'||!entry;
  const showLive=demo?demoLiveActive:Boolean(classroomRoster?.live?.active);
  const allRows=(classroomRoster?.students||[]).map(row=>({...row,alias:entry?.aliases?.[String(row.number)]||(!entry?demoAliases[String(row.number)]:null)||row.alias||`학생 ${String(row.number).padStart(2,'0')}`}));
  renderSummary(allRows);
  const query=classroomSearchText.trim().toLocaleLowerCase('ko-KR');
  const selectedStudent=Number(document.querySelector('#demoPresentationStudent')?.value||demoPresentationSelectedStudent);
  let rows=allRows.filter(row=>classroomStatusFilter==='all'||(classroomStatusFilter==='supplement'&&row.status==='supplement'&&!row.followup)||row.status===classroomStatusFilter);
  if(query)rows=rows.filter(row=>String(row.number).includes(query)||row.alias.toLocaleLowerCase('ko-KR').includes(query));
  const helpCount=allRows.filter(row=>liveInfoForRow(row,demo).help==='requested').length;
  if(classroomLiveFilter==='help'&&helpCount===0)classroomLiveFilter='all';
  const filters=[['all','실시간 전체',rows.length],['away','화면 가려짐',rows.filter(row=>liveFilterMatch(row,'away',demo)).length],['offTopic','주제 밖 질문',rows.filter(row=>liveFilterMatch(row,'offTopic',demo)).length],['pending','확인 대기',rows.filter(row=>liveFilterMatch(row,'pending',demo)).length],['help','도움 요청',helpCount]];
  const filterHost=document.querySelector('#liveFilterBar');
  if(filterHost){filterHost.classList.toggle('hidden',!(demo?demoLiveActive:Boolean(classroomRoster?.live?.active)));filterHost.innerHTML=`<div class="live-filter-buttons" role="group" aria-label="실시간 수업 상태 필터">${filters.map(([key,label,count])=>`<button type="button" data-live-filter="${key}" class="live-filter-chip ${classroomLiveFilter===key?'active':''}" aria-pressed="${classroomLiveFilter===key}">${label}<span>${count}</span></button>`).join('')}</div><p class="live-filter-note">화면 가려짐은 집중도 판정이 아니며, 주제 밖 질문은 횟수만 보여요.</p>`;}
  rows=rows.filter(row=>liveFilterMatch(row,classroomLiveFilter,demo));
  const splitDemo=demo&&document.querySelector('.classroom-screen')?.classList.contains('is-split-demo');
  if(splitDemo){const pinned=allRows.find(row=>row.number===selectedStudent);if(pinned&&!rows.some(row=>row.number===pinned.number))rows.unshift(pinned);}
  const helpButton=document.querySelector('#toggleHelpQuick');if(helpButton){helpButton.textContent=`도움 ${helpCount}`;helpButton.classList.toggle('is-filtered',classroomLiveFilter==='help');helpButton.setAttribute('aria-pressed',String(classroomLiveFilter==='help'));helpButton.disabled=!showLive;}
  rows.sort((a,b)=>(splitDemo?(a.number===selectedStudent?-1:b.number===selectedStudent?1:0):0)||rowOrder(a)-rowOrder(b)||a.number-b.number);
  const host=document.querySelector('#classroomRoster');if(!host)return;
  if(!rows.length){host.innerHTML=`<div class="roster-empty"><p>조건에 맞는 학생이 없어요.</p><button class="row-action clear-roster-filters" type="button">필터 초기화</button></div>`;if(keepSearch){const input=document.querySelector('#rosterSearch');input?.focus({preventScroll:true});input?.setSelectionRange(cursor,cursor);}return;}
  const lessonNumber=selectedRosterLesson();const material=classroomRoster?.materials?.[lessonNumber-1]||lessons[lessonNumber-1];
  const attemptsLabel=row=>`${row.attemptCount||0}회`;
  const recentLabel=row=>fmtRecent(row.latest?.at);
  const rowDetails=(row)=>`<button type="button" data-student-detail="${row.number}" class="row-action quiet">상세</button>`;
  const personalLink=row=>entry?`<button type="button" data-copy-student="${row.number}" class="row-action">개인 링크</button>`:'';
  const followupAction=row=>row.status==='supplement'?`<button type="button" data-toggle-followup="${row.number}" class="row-action followup-row-action">${row.followup?'확인 해제':'교사 확인'}</button>`:'';
  const headers=`<th scope="col">학생</th><th scope="col">퀴즈 결과</th><th scope="col">시도</th><th scope="col">최근</th><th scope="col">다음 발문</th><th scope="col">교사 도구</th>${showLive?'<th scope="col">실시간 상태</th>':''}`;
  const tableRows=rows.map(row=>{const state=classStatusInfo(row.status,row.followup);const live=showLive?`<td class="live-cell">${liveRowStatus(row,demo)}</td>`:'';const selected=demo&&document.querySelector('.classroom-screen')?.classList.contains('is-split-demo')&&row.number===selectedStudent;return `<tr class="roster-row priority-${rowOrder(row)} ${selected?'is-demo-selected':''}" data-student-row="${row.number}"><td class="roster-student-cell"><button class="student-detail-open roster-name" data-student-detail="${row.number}" type="button"><span class="student-number">${String(row.number).padStart(2,'0')}</span><strong>${escapeHTML(row.alias)}</strong></button></td><td><span class="status-pill ${state.className}">${state.label}</span></td><td class="attempt-cell">${attemptsLabel(row)}</td><td class="recent-cell">${recentLabel(row)}</td><td class="next-cell">${escapeHTML(rowNextPrompt(row,material,lessonNumber))}</td><td><div class="row-actions">${followupAction(row)}${personalLink(row)}${rowDetails(row)}</div></td>${live}</tr>`;}).join('');
  const cards=rows.map(row=>{const state=classStatusInfo(row.status,row.followup);const live=showLive?`<div class="roster-mobile-live">${liveRowStatus(row,demo)}</div>`:'';const selected=demo&&document.querySelector('.classroom-screen')?.classList.contains('is-split-demo')&&row.number===selectedStudent;return `<article class="roster-card priority-${rowOrder(row)} ${selected?'is-demo-selected':''}" data-student-card="${row.number}"><div class="roster-card-head"><button class="student-detail-open roster-name" data-student-detail="${row.number}" type="button"><span class="student-number">${String(row.number).padStart(2,'0')}</span><strong>${escapeHTML(row.alias)}</strong></button><span class="status-pill ${state.className}">${state.label}</span></div><div class="roster-card-stats"><span>${attemptsLabel(row)}</span><span>${recentLabel(row)}</span></div><p class="roster-next-prompt">${escapeHTML(rowNextPrompt(row,material,lessonNumber))}</p>${live}<div class="row-actions">${followupAction(row)}${personalLink(row)}${rowDetails(row)}</div></article>`;}).join('');
  host.innerHTML=`<div class="roster-table-wrap"><table class="roster-table"><thead><tr>${headers}</tr></thead><tbody>${tableRows}</tbody></table></div><div class="roster-card-list">${cards}</div>`;
  renderClassAnalytics();
  if(classroomLiveFilter==='help'&&helpCount===0){classroomLiveFilter='all';const quick=document.querySelector('#toggleHelpQuick');quick?.classList.remove('is-filtered');quick?.setAttribute('aria-pressed','false');}
  if(keepSearch){const input=document.querySelector('#rosterSearch');input?.focus({preventScroll:true});input?.setSelectionRange(cursor,cursor);}
};
renderClassroomPanel = function(panel){
  stopClassPolling();
  const entry=activeClassEntry();const isDemo=activeClassRef==='demo'||!entry;const today=entry?.today||studentState.today;
  const selectedLesson=Math.min(Math.max(1,classroomLessonFilter||Math.max(1,today-1)),5);classroomLessonFilter=selectedLesson;
  panel.innerHTML=`<section class="classroom-screen"><div class="classroom-controls-row"><div class="classroom-today-context"><small>오늘 수업</small><strong>${today}차시</strong></div><label class="classroom-lesson-picker" for="classroomLesson"><span>퀴즈 결과 차시</span><select id="classroomLesson">${lessons.map((lesson,index)=>`<option value="${index+1}" ${index+1===selectedLesson?'selected':''}>${index+1}차시 · ${escapeHTML(lesson.title)}</option>`).join('')}</select></label><label class="classroom-class-picker" for="classroomClassSelect"><span>학급</span><select id="classroomClassSelect"><option value="demo" ${isDemo?'selected':''}>시연 예시 · 6명</option>${classEntries.map(item=>`<option value="${escapeHTML(item.id)}" ${!isDemo&&item.id===entry.id?'selected':''}>${escapeHTML(item.label||'내 학급')}</option>`).join('')}</select></label><div class="classroom-roster-actions"><button id="makeClass" class="class-primary-button" type="button">＋ 내 학급 만들기</button>${!isDemo?'<button id="addStudents" class="class-secondary-button" type="button">학생 추가</button><button id="applyClassMaterials" class="class-secondary-button" type="button">수업 자료 적용</button><button id="refreshClassroom" class="class-secondary-button" type="button">새로고침</button>':''}</div></div><div class="classroom-summary" id="classroomSummary"></div><div id="liveFilterBar" class="live-filter-bar hidden"></div><div class="roster-toolbar"><div><h3>학생 명단 <span id="rosterSortCaption">· 보충 추천 먼저</span></h3><p class="roster-result-scope">퀴즈 결과는 ${selectedLesson}차시 자료 기준</p></div><label class="roster-search" for="rosterSearch"><span class="visually-hidden">번호 또는 기기 별칭 검색</span><input id="rosterSearch" type="search" placeholder="번호·기기 별칭 검색" value="${escapeHTML(classroomSearchText)}"/></label></div><div id="classroomRoster" class="classroom-roster" aria-live="polite"></div><details class="classroom-record-note"><summary>기록 보관·제한 안내</summary><p>교사 참고용 익명 기록은 서버 보호 저장소에 보관되며 서버 초기화 시 지워질 수 있어요. 최대 20개 학급, 학급당 80명, 학생별 차시당 20회까지 저장할 수 있어요.</p></details></section>`;
  const chartHead=panel.querySelector('.roster-toolbar>div');const chartActions=document.createElement('div');chartActions.className='class-chart-actions';chartActions.innerHTML='<button id="toggleClassAnalytics" class="row-action quiet" type="button" aria-expanded="false">학급 분석</button><button id="toggleHelpQuick" class="row-action quiet" type="button" aria-pressed="false">도움 0</button>';chartHead?.append(chartActions);
  const chartPanel=document.createElement('div');chartPanel.id='classAnalyticsPanel';chartPanel.className='class-analytics-panel hidden';document.querySelector('#liveFilterBar')?.insertAdjacentElement('afterend',chartPanel);
  document.querySelector('#toggleClassAnalytics').addEventListener('click',event=>{const open=chartPanel.classList.contains('hidden');chartPanel.classList.toggle('hidden',!open);event.currentTarget.setAttribute('aria-expanded',String(open));event.currentTarget.textContent=open?'분석 닫기':'학급 분석';if(open)renderClassAnalytics();});
  document.querySelector('#toggleHelpQuick').addEventListener('click',()=>{classroomLiveFilter=classroomLiveFilter==='help'?'all':'help';renderClassroomList();});
  if(isDemo){
    const screen=panel.querySelector('.classroom-screen');const teacherPane=document.createElement('div');teacherPane.className='presentation-teacher-pane';
    const splitPane=document.createElement('aside');splitPane.id='classroomSplitStudentPanel';splitPane.className='classroom-split-student-panel hidden';splitPane.innerHTML='<header class="classroom-split-heading"><div><strong>테스트 학생 채팅</strong><span>시연 세션 · 선택한 가상 학생</span></div><button id="closeSplitDemo" type="button">나란히 닫기</button></header><iframe id="demoSplitStudentFrame" title="테스트 학생 채팅" src="about:blank"></iframe>';
    while(screen.firstChild)teacherPane.append(screen.firstChild);screen.append(teacherPane,splitPane);
    splitPane.querySelector('#closeSplitDemo').addEventListener('click',()=>setSplitDemoMode(false));
  }
  const syncStatus=document.createElement('span');syncStatus.id='classroomSyncStatus';syncStatus.className='classroom-sync-status hidden';syncStatus.setAttribute('aria-live','polite');document.querySelector('.classroom-roster-actions')?.append(syncStatus);
  if(isDemo)renderDemoPresentationControls();
  renderLiveControl();
  const classSelect=document.querySelector('#classroomClassSelect');classSelect.addEventListener('change',()=>{if(activeClassRef==='demo'&&(demoLiveActive||document.querySelector('.classroom-screen')?.classList.contains('is-split-demo')))endDemoPresentation();stopClassPolling();activeClassRef=classSelect.value;localStorage.setItem(CLASS_ACTIVE_KEY,activeClassRef);if(activeClassRef!=='demo'){const selected=activeClassEntry();studentState.today=selected.today||studentState.today;renderStudent();}document.querySelector('#teacherTodayLabel').textContent=`오늘 · ${studentState.today}차시`;classroomLessonFilter=Math.max(1,studentState.today-1);classroomStatusFilter='all';classroomLiveFilter='all';classroomSearchText='';selectedClassStudent=null;renderTeacherPanel();});
  document.querySelector('#classroomLesson').addEventListener('change',event=>{classroomLessonFilter=Number(event.target.value);classroomStatusFilter='all';if(isDemo)classroomRoster={students:demoRows(classroomLessonFilter),materialsApplied:true};renderClassroomList();if(!isDemo)refreshClassroomRoster(true);});
  document.querySelector('#makeClass').addEventListener('click',()=>openClassDialog('create'));
  document.querySelector('#addStudents')?.addEventListener('click',()=>openClassDialog('add'));
  document.querySelector('#applyClassMaterials')?.addEventListener('click',applyMaterialsToClass);
  document.querySelector('#refreshClassroom')?.addEventListener('click',()=>refreshClassroomRoster());
  document.querySelector('#rosterSearch').addEventListener('input',event=>{classroomSearchText=event.target.value;renderClassroomList();});
  document.querySelector('#classroomSummary').addEventListener('click',event=>{const button=event.target.closest('[data-status-filter]');if(!button)return;classroomStatusFilter=classroomStatusFilter===button.dataset.statusFilter?'all':button.dataset.statusFilter;renderClassroomList();});
  document.querySelector('#liveFilterBar').addEventListener('click',event=>{const button=event.target.closest('[data-live-filter]');if(!button)return;classroomLiveFilter=button.dataset.liveFilter;renderClassroomList();});
  document.querySelector('#classroomRoster').addEventListener('click',onRosterClick);
  document.querySelector('#classroomRoster').addEventListener('change',onRosterChange);
  if(isDemo){classroomRoster={students:demoRows(selectedLesson),materialsApplied:true};renderClassroomList();}
  else{classroomRoster=null;document.querySelector('#classroomRoster').innerHTML='<div class="roster-loading">학급 퀴즈 결과를 불러오는 중이에요…</div>';renderSummary([]);refreshClassroomRoster(true);startClassPolling();}
};
toggleLiveClass = async function(){
  const entry=activeClassEntry();
  if(!entry||activeClassRef==='demo'){
    if(demoLiveActive)endDemoPresentation();else startDemoPresentation();
    return;
  }
  const button=document.querySelector('#liveToggle');if(button)button.disabled=true;
  try{
    if(classroomRoster?.live?.active){await classRequest(entry,'/live/end',{method:'POST',body:'{}'});classroomLiveFilter='all';classroomStatusMessage('수업을 종료했어요. 학생별 실시간 상태와 주의 안내가 정리됐어요.','info');}
    else{const result=await classRequest(entry,'/live/start',{method:'POST',body:JSON.stringify({lesson:entry.today})});classroomStatusMessage(`${result.lesson}차시 수업을 시작했어요.`,'online');}
    await refreshClassroomRoster(true);renderLiveControl();
  }catch(error){classroomStatusMessage(error.message,'error');if(button)button.disabled=false;}
};
openDemoNudgeDialog = function(number){
  if(!demoLiveActive||activeClassRef!=='demo')return;
  const dialog=document.querySelector('#demoStudentDialog');document.querySelector('#demoStudentTitle').textContent='학생에게 짧은 안내 보내기';
  const eligible=(classroomRoster?.students||[]).filter(row=>liveNudgeAllowed(row,true));
  if(!eligible.some(row=>row.number===number))return;
  document.querySelector('#demoStudentContent').innerHTML=`<form id="demoNudgeForm" class="demo-nudge-form"><label>대상 학생<select id="demoNudgeStudent">${eligible.map(row=>`<option value="${row.number}" ${row.number===number?'selected':''}>${String(row.number).padStart(2,'0')} · ${escapeHTML(demoAlias(row.number))}</option>`).join('')}</select></label><label>짧은 안내<select id="demoNudgeMessage"><option value="return">잠깐, 초록이와 수업으로 돌아올까요?</option><option value="focus">초록이와 지금 배우는 부분을 같이 살펴봐요.</option></select></label><p class="demo-preview-note">시연 전용 · 실제 발송 없음</p><div class="demo-dialog-actions"><button class="row-action quiet" type="button" data-close-dialog>취소</button><button id="demoSend" class="row-action demo-send-button" type="submit">시연 보내기</button></div></form>`;
  dialog.showModal();document.querySelector('#demoNudgeForm').addEventListener('submit',event=>{event.preventDefault();const target=Number(document.querySelector('#demoNudgeStudent').value);const state=demoLiveStudents[target];if(!state||!liveNudgeAllowed({number:target},true))return;const messages={return:'잠깐, 초록이와 수업으로 돌아올까요?',focus:'초록이와 지금 배우는 부분을 같이 살펴봐요.'};state.nudge={id:newDemoSessionId(),status:'pending',message:messages[document.querySelector('#demoNudgeMessage').value]||messages.return,sentAt:Date.now(),sentToWindow:demoPresentationIsConnected(target)};if(state.sentToWindow)sendDemoToStudent(target,'student-nudge',{nudge:{id:state.nudge.id,message:state.nudge.message}});saveDemoPresentationState();renderClassroomList();dialog.close();if(!state.sentToWindow)openDemoMessagePreview(target);});
};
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
openDemoMessagePreview = function(number){
  const state=demoLiveStudents[number];if(!demoLiveActive||!state?.nudge)return;
  if(state.nudge.status==='pending'&&demoNudgeHasLivePeer(number))return;
  const dialog=document.querySelector('#demoStudentDialog');const student=demoAlias(number);const message=state.nudge.message;
  document.querySelector('#demoStudentTitle').textContent=`${student} 학생 화면 미리보기`;
  document.querySelector('#demoStudentContent').innerHTML=`<section class="demo-chat-preview"><div class="demo-preview-chat-head"><span class="demo-preview-sprout is-arriving">${SPROUT_SVG}</span><div><strong>초록이</strong><small>${studentState.today}차시 · 시연용 학생 화면</small></div></div><div class="demo-preview-chat-bubble">안녕! 어떤 게 궁금해?</div><div class="demo-teacher-message"><small>선생님 메시지</small><p>${escapeHTML(message)}</p></div><p class="demo-preview-note">시연 전용 · 실제 발송 없음</p>${state.nudge.status==='pending'?`<button id="demoAck" class="demo-ack-button" type="button" data-demo-ack="${number}">확인했어요</button>`:'<p class="demo-ack-status">이 안내는 이미 확인했어요.</p>'}</section>`;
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
sendLiveNudge = async function(number,button){
  const entry=activeClassEntry();const row=classroomRoster?.students.find(item=>item.number===number);
  if(!entry||!row||!classroomRoster?.live?.active||!liveNudgeAllowed(row,false)){button?.remove();return;}
  const dialog=document.querySelector('#liveNudgeDialog');document.querySelector('#liveNudgeStudent').value=String(number);document.querySelector('#liveNudgeMessage').value='return';openLiveNudgeDialog(number);
};
onRosterClick = function(event){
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
refreshClassroomRoster = async function(silent=false){
  const entry=activeClassEntry();if(!entry)return;const requestedClass=entry.id;const oldFocus=document.activeElement?.id==='rosterSearch';const search=document.querySelector('#rosterSearch');const cursor=oldFocus?search.selectionStart:null;
  try{const data=await classRequest(entry,`/roster?lesson=${selectedRosterLesson()}`);if(activeClassRef!==requestedClass||currentTeacherPanel!=='classroom')return;classroomRoster=data;if(!data.live?.active)classroomLiveFilter='all';if(!silent)classroomStatusMessage(`명단 갱신 · ${new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})}`,'online');renderClassroomList();renderLiveControl();if(oldFocus){const next=document.querySelector('#rosterSearch');next?.focus({preventScroll:true});next?.setSelectionRange(cursor,cursor);}}
  catch(error){if(activeClassRef===requestedClass&&!silent)classroomStatusMessage(`${error.message} · 새로고침해 다시 연결할 수 있어요.`,'error');}
};
classroomStatusMessage = function(text,kind='info'){const node=document.querySelector('#classroomSyncStatus');if(node){node.textContent=text;node.className=`classroom-sync-status ${kind}`;}};
 function renderTeacherPanel() {
  document.querySelector('#teacherView').classList.toggle('classroom-active',currentTeacherPanel==='classroom');
  if(currentTeacherPanel!=='classroom')stopClassPolling();
  document.querySelector('#teacherView').classList.toggle('classroom-active',currentTeacherPanel==='classroom');
  document.querySelector('.teacher-nav').classList.toggle('prep-nav', currentTeacherPanel === 'materials');
  document.querySelector('.teacher-nav').classList.toggle('hidden', ['classroom','materials'].includes(currentTeacherPanel));
  document.querySelectorAll('[data-main-panel]').forEach(tab=>tab.classList.toggle('active',tab.dataset.mainPanel===currentTeacherPanel));
  document.querySelectorAll('.teacher-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.panel === currentTeacherPanel));
  const panel = document.querySelector('#teacherPanel');
  if (currentTeacherPanel === 'classroom') renderClassroomPanel(panel);
  else if (currentTeacherPanel === 'materials') renderMaterialsPanel(panel);
  else if (currentTeacherPanel === 'demo') panel.innerHTML = `<div class="panel-heading"><div><h2>3분 시연 순서</h2><p>교사 화면과 지정 학생 창을 나란히 열어 자료 기반 학습과 양방향 안내를 보여줘요.</p></div><span class="scope-note">교사 메뉴 → 우리 반 · 시연 예시</span></div><div class="step-list"><div class="step-card"><strong>0:00–0:25 · 학생 창 준비</strong><span>‘우리 반’에서 테스트 학생을 ‘01 · 솔방울’로 두고 ‘학생 창 열기’를 눌러요. 시연 시작 전 학생 창에는 대기 화면이 보여요.</span></div><div class="step-card"><strong>0:25–0:45 · 시작 배너로 합류</strong><span>교사 화면에서 ‘시연 시작’을 누르면 솔방울 창에 시작 배너가 나타나요. ‘대화 열기’를 눌러 초록이의 추천 질문과 입력창을 확인해요.</span></div><div class="step-card"><strong>0:45–1:25 · 자료로 복습</strong><span>학생 창에서 ‘지난 시간에 뭐 배웠어?’를 선택하고 ‘2차시 원문’을 열어요. 답변이 저장된 수업 자료 문장에 연결되는 것을 보여줘요.</span></div><div class="step-card"><strong>1:25–2:00 · 오답에서 재도전</strong><span>‘퀴즈 내 줘’를 골라 오답 힌트를 확인하고 다시 선택해요. 이 시연 퀴즈는 브라우저 안의 가상 흐름이며 서버 기록을 쓰지 않아요.</span></div><div class="step-card"><strong>2:00–2:35 · 교사 안내와 확인</strong><span>교사 명단에서 솔방울의 ‘주의 보내기’를 눌러 ‘시연 보내기’를 선택해요. 학생 창에 초록이와 선생님 메시지가 나타나고, ‘확인했어요’를 누르면 교사 행에 완료가 돌아와요.</span></div><div class="step-card"><strong>2:35–3:00 · 종료와 초기화</strong><span>교사 화면에서 ‘수업 종료’를 눌러 실시간 표시와 가상 안내를 초기화해요. 시연 데이터는 실제 학급·학생·서버와 연결되지 않아요.</span></div></div>`;
  else if (currentTeacherPanel === 'plan') panel.innerHTML = `<div class="panel-heading"><div><h2>40분 수업 운영안</h2><p>대화형 브리핑은 수업 시작 전 학생이 필요한 질문을 골라 자율 합류하는 데 사용해요.</p></div><span class="scope-note">점수로 참여를 제한하지 않아요</span></div><table class="plan-table"><thead><tr><th>시간</th><th>수업 흐름</th><th>교사·학생 활동</th></tr></thead><tbody><tr><td>0–3분</td><td>대화로 조용히 합류</td><td>학생은 초록이를 누르고 지난 수업·오늘 목표·퀴즈 중 필요한 질문을 고릅니다. 교사는 수업 준비를 이어갑니다.</td></tr><tr><td>3–8분</td><td>오늘 질문 열기</td><td>학생이 대화에서 확인한 개념이나 첫 활동에 대한 생각을 짝과 나누고 오늘 배움 목표를 함께 읽습니다.</td></tr><tr><td>8–18분</td><td>자료 탐색</td><td>먹이 관계 그림·차시 자료를 살펴보고 대화에 표시된 근거 문장과 연결해 설명합니다.</td></tr><tr><td>18–30분</td><td>모둠 활동</td><td>생물 카드와 화살표로 관계를 구성하고, 한 생물의 변화가 미치는 영향을 토의합니다.</td></tr><tr><td>30–36분</td><td>설명 나누기</td><td>모둠별 설명에 근거가 있는지, 개념을 정확히 썼는지 서로 확인합니다.</td></tr><tr><td>36–40분</td><td>형성평가·다음 연결</td><td>오늘 배운 점과 남은 질문을 확인합니다. 결과는 다음 차시 안내에 반영하고 참여를 제한하지 않습니다.</td></tr></tbody></table>`;
  else renderObservationPanel(panel);
}

function renderChoiceRows(assessment){return assessment.options.map((option,index)=>`<div class="quiz-choice-row"><input type="radio" name="teacherCorrectAnswer" value="${index}" ${index===assessment.answer?'checked':''} aria-label="${index+1}번을 정답으로 선택"/><span class="choice-number">${index+1}</span><input class="choice-text" data-choice-index="${index}" value="${escapeHTML(option)}" aria-label="${index+1}번 보기" required/><button type="button" class="remove-choice" data-remove-choice="${index}" aria-label="${index+1}번 보기 삭제" ${assessment.options.length<=2?'disabled':''}>×</button></div>`).join('');}
function renderMaterialsPanel(panel) {
  const lesson = teacherDrafts[currentTeacherLesson];
  const dirty = JSON.stringify(lesson) !== JSON.stringify(lessons[currentTeacherLesson]);
  panel.innerHTML = `<div class="prep-toolbar"><div class="prep-heading"><label class="mobile-lesson-select" for="teacherLessonSelect"><span class="visually-hidden">편집할 차시</span><select id="teacherLessonSelect" class="teacher-select">${lessons.map((item,index)=>`<option value="${index}" ${index===currentTeacherLesson?'selected':''}>${index+1}차시 · ${escapeHTML(teacherDrafts[index].title)}</option>`).join('')}</select></label><span class="draft-state ${dirty?'is-dirty':''}" id="draftState">${dirty?'● 미저장 점 있음':'✓ 저장됨'}</span></div><div class="prep-toolbar-actions"><button id="assignToday" class="teacher-tool-button" type="button" ${currentTeacherLesson===studentState.today-1?'disabled':''}>${currentTeacherLesson===studentState.today-1?'오늘 수업':'오늘로 지정'}</button><button id="openPasteTools" class="teacher-tool-button" type="button">붙여넣기 · TXT</button><button id="openAiDraftTools" class="teacher-tool-button" type="button">AI 수업 초안</button><button id="togglePreview" class="teacher-tool-button preview-toggle" type="button">${document.querySelector('#absencePreview')?.classList.contains('preview-open')?'편집으로 돌아가기':'학생 미리보기'}</button></div></div>
  <div class="prep-grid"><aside class="lesson-rail" aria-label="차시 선택">${lessons.map((item,index)=>`<button class="lesson-rail-item ${index===studentState.today-1?'is-today':''} ${index===currentTeacherLesson?'is-editing':''}" type="button" data-select-lesson="${index}"><span class="lesson-rail-number">${String(index+1).padStart(2,'0')}</span><span class="lesson-rail-title">${escapeHTML(teacherDrafts[index].title)}</span>${draftIsDirty(index)?'<i class="draft-dot" aria-label="저장 전 변경"></i>':''}${index===studentState.today-1?'<span class="lesson-tag">오늘</span>':''}${index===currentTeacherLesson?'<span class="editing-tag">편집 중</span>':''}</button>`).join('')}</aside>
  <div class="editor-column"><div class="editor-tabs" role="tablist" aria-label="편집 항목"><button type="button" class="editor-tab ${teacherEditTab==='core'?'active':''}" data-editor-tab="core" role="tab" aria-selected="${teacherEditTab==='core'}">핵심 내용</button><button type="button" class="editor-tab ${teacherEditTab==='activity'?'active':''}" data-editor-tab="activity" role="tab" aria-selected="${teacherEditTab==='activity'}">수업 활동</button><button type="button" class="editor-tab ${teacherEditTab==='quiz'?'active':''}" data-editor-tab="quiz" role="tab" aria-selected="${teacherEditTab==='quiz'}">퀴즈</button></div><form id="teacherEditorForm" class="teacher-editor-form" novalidate><section class="editor-section ${teacherEditTab==='core'?'':'tab-hidden'}" data-editor-panel="core"><h3>핵심 내용</h3><div class="editor-grid"><label class="editor-field"><span>차시 제목</span><input id="edTitle" maxlength="80" value="${escapeHTML(lesson.title)}" required/></label><label class="editor-field"><span>배움 목표</span><textarea id="edGoal" rows="2" required>${escapeHTML(lesson.goal)}</textarea></label><label class="editor-field"><span>핵심 문장</span><textarea id="edKey" rows="2" required>${escapeHTML(lesson.keySentence)}</textarea></label><label class="editor-field"><span>예시·설명</span><textarea id="edExamples" rows="3">${escapeHTML(lesson.examples)}</textarea></label></div><details class="curriculum-details"><summary>교육과정 안내·성취기준</summary><label class="editor-field"><span>재구성 예시 안내</span><input id="edCurriculum" maxlength="180" value="${escapeHTML(lesson.curriculum || '')}"/></label></details></section>
  <section class="editor-section ${teacherEditTab==='activity'?'':'tab-hidden'}" data-editor-panel="activity"><h3>수업 활동</h3><div class="editor-grid"><label class="editor-field"><span>수업 활동</span><textarea id="edActivity" rows="3">${escapeHTML(lesson.activity)}</textarea></label><label class="editor-field"><span>학생 첫 활동</span><textarea id="edFirst" rows="3">${escapeHTML(lesson.firstActivity)}</textarea></label><label class="editor-field full"><span>거꾸로 설명하기 발문 <small>비우면 자료에 맞는 문장을 제안해요</small></span><textarea id="edReversePrompt" rows="3" placeholder="자료를 바탕으로 자동 제안">${escapeHTML(lesson.reversePrompt || '')}</textarea></label></div></section>
  <section class="editor-section quiz-editor ${teacherEditTab==='quiz'?'':'tab-hidden'}" data-editor-panel="quiz"><h3>확인 퀴즈</h3><label class="editor-field"><span>질문</span><input id="edQuestion" value="${escapeHTML(lesson.assessment.question)}" required/></label><div id="quizChoicesEditor" class="quiz-choice-editor">${renderChoiceRows(lesson.assessment)}</div><div class="quiz-editor-actions"><button id="addChoice" class="small-tool-button" type="button" ${lesson.assessment.options.length>=5?'disabled':''}>＋ 보기 추가</button><span class="correct-hint" id="correctHint">라디오로 정답 선택</span></div><div class="editor-grid"><label class="editor-field"><span>힌트</span><textarea id="edHint" rows="2">${escapeHTML(lesson.assessment.hint)}</textarea></label><label class="editor-field"><span>정답 해설</span><textarea id="edExplain" rows="2" required>${escapeHTML(lesson.assessment.explanation)}</textarea></label></div></section></form>
  <details class="paste-panel" id="pastePanel"><summary>붙여넣기 · TXT로 자료 정리</summary><p>원문을 붙여 넣고 바뀌는 부분을 비교한 다음 초안에 적용하세요.</p><button id="insertPasteTemplate" class="small-tool-button" type="button">항목 양식 넣기</button><textarea id="pasteText" class="paste-area" placeholder="기존에 직접 작성한 초안과 별도로 붙여넣을 자료예요."></textarea><div class="paste-actions"><label class="small-tool-button file-pick" for="txtImport">TXT 파일</label><input id="txtImport" type="file" accept=".txt,text/plain" hidden/><button id="organizeText" class="small-tool-button" type="button">변경 비교</button><button id="applyText" class="small-tool-button" type="button" disabled>초안에 적용</button></div><div id="textPreview" class="preview-box hidden"></div><button id="clearPaste" class="text-button" type="button">붙여넣기 지우기</button></details>
  <div class="editor-savebar"><span id="saveState" class="save-state ${dirty?'is-dirty':''}">${dirty?'저장 전 변경이 있어요':'모든 변경이 저장됐어요'}</span><button id="cancelDraft" class="cancel-draft-button" type="button" ${dirty?'':'disabled'}>변경 취소</button><button id="saveLesson" class="save-draft-button" type="button" ${dirty?'':'disabled'}>저장</button></div></div>
   <aside class="absence-preview" id="absencePreview"><button class="preview-back-button" id="previewBack" type="button">← 편집으로 돌아가기</button><div class="preview-header"><div><p class="prep-kicker">결석 학생 미리보기</p><h3>${currentTeacherLesson+1}차시를 오늘로 가정</h3></div><span class="preview-live-dot ${dirty?'is-draft':''}" id="previewStatus">${dirty?'저장 전 초안':'저장된 자료'}</span></div><label class="preview-select-label" for="previewLast">마지막으로 들은 수업</label><select id="previewLast" class="teacher-select"></select><div id="previewGapLabel" class="preview-gap-label"></div><div class="preview-conversation" id="previewConversation"></div><div class="reverse-card"><strong>거꾸로 설명하기</strong><p id="reversePromptText"></p><details><summary>정리와 적용 질문 보기</summary><p id="reversePromptAnswer"></p></details></div></aside></div>`;
  const core=panel.querySelector('[data-editor-panel="core"]');const adaptiveFields=document.createElement('div');adaptiveFields.className='editor-grid ai-draft-fields';adaptiveFields.innerHTML=`<label class="editor-field"><span>학생에게 쉬운 말</span><textarea id="edStudentLanguage" rows="2">${escapeHTML(lesson.studentLanguage||'')}</textarea></label><label class="editor-field"><span>예상 오개념</span><textarea id="edMisconceptions" rows="2">${escapeHTML(lesson.misconceptions||'')}</textarea></label><label class="editor-field"><span>보충 연습 문제</span><textarea id="edSupplementProblem" rows="2">${escapeHTML(lesson.supplementProblem||'')}</textarea></label><label class="editor-field"><span>다음 발문</span><textarea id="edNextPrompt" rows="2">${escapeHTML(lesson.nextPrompt||'')}</textarea></label>`;core?.append(adaptiveFields);
  const aiTools=document.createElement('details');aiTools.className='ai-lesson-draft';aiTools.innerHTML='<summary>AI로 수업 초안 만들기</summary><p>붙여넣은 원문에서 목표·학생용 설명·퀴즈와 근거를 제안해요. 취소하면 편집 내용은 바뀌지 않아요.</p><label class="editor-field" for="aiDraftSource"><span>수업 자료 원문</span><textarea id="aiDraftSource" rows="5" maxlength="8000" placeholder="차시에 사용할 자료 중 필요한 문장을 붙여 넣어 주세요."></textarea></label><div class="ai-draft-actions"><label class="small-tool-button file-pick" for="aiDraftFile">TXT 파일</label><input id="aiDraftFile" type="file" accept=".txt,text/plain" hidden/><button id="generateAiDraft" class="small-tool-button" type="button">초안 생성</button><button id="localAiDraft" class="small-tool-button hidden" type="button">원문 기반 기본 초안 보기</button></div><p id="aiDraftStatus" class="ai-draft-status" aria-live="polite"></p><div id="aiDraftPreview" class="ai-draft-preview hidden"></div><div class="ai-draft-actions"><button id="retryAiDraft" class="small-tool-button hidden" type="button">다시 생성</button><button id="cancelAiDraft" class="small-tool-button hidden" type="button">미리보기 취소</button><button id="applyAiDraft" class="small-tool-button hidden" type="button">편집 초안에 반영</button></div>';
  panel.querySelector('#pastePanel')?.insertAdjacentElement('beforebegin',aiTools);
  bindAiLessonDraft(panel);
  panel.querySelector('#openAiDraftTools').addEventListener('click',()=>{aiTools.open=true;aiTools.scrollIntoView({behavior:'smooth',block:'center'});requestAnimationFrame(()=>panel.querySelector('#aiDraftSource').focus({preventScroll:true}));});
  bindTeacherEditor(panel);
}
function invalidateAiDraftRequest(clearPreview=true){aiDraftRequestGeneration++;aiDraftRequestController?.abort();aiDraftRequestController=null;aiDraftRequestSnapshot=null;const generate=document.querySelector('#generateAiDraft'),retry=document.querySelector('#retryAiDraft');if(generate)generate.disabled=false;if(retry)retry.disabled=false;if(clearPreview){pendingAiLessonDraft=null;const preview=document.querySelector('#aiDraftPreview');preview?.replaceChildren();preview?.classList.add('hidden');for(const id of ['cancelAiDraft','applyAiDraft'])document.querySelector(`#${id}`)?.classList.add('hidden');}}
function discardAiDraftOnLessonSwitch(){invalidateAiDraftRequest();}
function localSourceDraft(source,lessonNumber){
  const sentences=source.split(/(?<=[.!?。！？])\s+|\n+/u).map(s=>s.trim()).filter(Boolean);
  if(sentences.length<2||sentences.some(sentence=>sentence.length<12))throw new Error('원문이 짧아 기본 초안을 만들 수 없어요. 서로 다른 문장 두 개 이상을 붙여 주세요.');
  const arrowSentence=sentences.find(sentence=>/화살표.+(?:향해|향한|향한다|향합니다)/u.test(sentence))||sentences.find(sentence=>/화살표|→/u.test(sentence));const core=arrowSentence||sentences.find(sentence=>/생물|환경|먹이|연못|숲|보전|나무|햇빛|흙|물|식물|동물|자라|살아/u.test(sentence))||sentences[0];
  if(!core)throw new Error('원문에서 문장을 읽지 못했어요. 다른 원문을 확인해 주세요.');
  const arrowMatch=core.match(/화살표는\s*(.+?)\s*(?:향해요|향한다|향합니다|향함)/u);const relation=arrowMatch?.[1]?.trim();
  const webSentence=sentences.find(sentence=>/먹이그물/u.test(sentence));
  if(/먹이그물/u.test(source)&&/화살표/u.test(source)&&webSentence){
    return {title:lessons[lessonNumber-1].title,goal:'여러 먹이사슬을 연결해 먹이그물을 설명할 수 있어요.',keySentence:webSentence,studentLanguage:'한 생물이 여러 먹이사슬에 등장해. 겹치는 생물을 찾아서 연결해 봐.',misconceptions:'화살표가 먹는 생물에서 먹히는 생물로 향한다고 생각할 수 있어요.',assessment:{question:'먹이사슬의 화살표는 어느 쪽을 향할까요?',options:['먹히는 생물 → 먹는 생물','먹는 생물 → 먹히는 생물','사는 곳 → 생물'],answer:0,hint:'화살표가 시작하는 쪽의 생물이 누구의 먹이가 되는지 찾아봐요.',explanation:core},supplementProblem:'두 먹이사슬에 모두 나타나는 생물을 찾아 어떤 생물을 먹는지 말해 볼까요?',nextPrompt:'두 먹이사슬에 모두 나타나는 생물을 찾아 어떤 생물을 먹는지 말해 볼까요?',sources:[webSentence,core,sentences.find(sentence=>sentence!==webSentence&&sentence!==core)],origin:'원문 기반 기본 초안 · AI 미사용'};
  }
  const candidate=sentences.find(sentence=>sentence!==core&&sentence.length>8)||sentences[0];
  const base={title:lessons[lessonNumber-1].title,goal:sentences.find(sentence=>/목표|설명|구분|나타내|살펴/u.test(sentence))||`검토 필요 · ${lessonNumber}차시 목표를 교사가 확인해 주세요.`,keySentence:core,studentLanguage:core,misconceptions:`검토 필요 · 원문에 예상 오개념 근거가 충분한지 교사가 확인해 주세요.`,nextPrompt:'검토 필요 · 원문을 바탕으로 학생에게 물어볼 발문을 다듬어 주세요.',origin:'원문 기반 기본 초안 · AI 미사용'};
  if(relation){
    const relationPrefix=relation.match(/^(.+?)(?:에서|쪽에서)/u)?.[1]?.trim()||relation.split(/\s+/u)[0];const relationSuffix=relation.match(/(?:으로|쪽으로)\s*(.+)$/u)?.[1]?.trim()||relation.split(/\s+/u).at(-1);const reversed=relation.replace(/먹히는/g,'§').replace(/먹는/g,'먹히는').replace(/§/g,'먹는');
    return {...base,assessment:{question:`원문 빈칸: ${core.replace(relation,'______')}`,options:[relation,reversed,candidate],answer:0,hint:`원문 문장에서 '${relationPrefix}'와 '${relationSuffix}'의 위치를 찾아봐요.`,explanation:core},supplementProblem:`보충 확인 · 원문 문장을 보고 '${relationPrefix}'와 '${relationSuffix}'를 사용해 설명해요.`,sources:[core,candidate]};
  }
  const stop=new Set(['연못에는','에서','으로','향해요','함께','그리고','같은','있는','하는','살아요','먹어요','보여요','있어요','해요','수초는','달팽이는','작은','다른','무엇일까요']);
  const keyWords=[...new Set((source.match(/[가-힣]{2,}/gu)||[]).map(word=>word.replace(/(에서는|에게서|으로부터|으로|에서|에게|까지|부터|처럼|보다|하고|이며|이는|은|는|이|가|을|를|의|와|과|도|에)$/u,'')).filter(word=>word.length>=2&&!stop.has(word)))];
  if(!keyWords.length)throw new Error('원문에서 서로 다른 핵심어를 찾지 못했어요. 교사 검토가 필요해요.');
  const answer=keyWords[0];const distractors=keyWords.filter(word=>word!==answer).slice(0,2);let reviewRequired=false;
  while(distractors.length<2){reviewRequired=true;distractors.push(`검토 필요 · 원문에서 다른 핵심어 선택 ${distractors.length+1}`);}
  const cloze=core.replace(answer,'______');
  return {...base,goal:sentences.find(sentence=>/목표|설명|구분|나타내|살펴/u.test(sentence))||`검토 필요 · ${lessonNumber}차시 목표가 원문에 명시되지 않았어요.`,assessment:{question:`원문 빈칸에 들어갈 핵심어는 무엇일까요? ${cloze}`,options:[answer,...distractors],answer:0,hint:`원문에서 ‘${answer}’가 들어 있는 문장을 찾아봐요.`,explanation:core},supplementProblem:`보충 확인 · 원문에서 ‘${answer}’가 들어 있는 문장을 찾아 읽어 봐요.`,sources:[core,candidate],reviewRequired};
}
function canBuildLocalDraft(source,lessonNumber=currentTeacherLesson+1){if(!source||source.length>8_000||hasPersonalInfo(source)||containsUnsafeLessonInstruction(source))return false;try{localSourceDraft(source,lessonNumber);return true;}catch{return false;}}
function renderAiDraftPreview(draft){
  const host=document.querySelector('#aiDraftPreview');host.replaceChildren();host.classList.remove('hidden');
  const sourceText=Array.isArray(draft.sources)?draft.sources.map(source=>typeof source==='string'?source:`[${source.id}] ${source.text}`).join('\n'):'';
  const fields=[['차시 제목',draft.title],['배움 목표',draft.goal],['핵심 문장',draft.keySentence],['학생에게 쉬운 말',draft.studentLanguage],['예상 오개념',draft.misconceptions],['문항',draft.assessment.question],['보기',draft.assessment.options.map((option,index)=>`${index+1}. ${option}`).join('\n')],['정답 번호',String(draft.assessment.answer+1)],['힌트',draft.assessment.hint],['해설',draft.assessment.explanation],['보충 연습 문제',draft.supplementProblem],['다음 발문',draft.nextPrompt],['원문 근거',sourceText],['생성 방식',draft.origin||'Solar 초안 · 교사 검토 필요'],...(draft.reviewRequired?[['교사 검토','보기 또는 목표의 근거가 부족해요. 저장 전에 확인해 주세요.']]:[])];
  for(const [label,value]of fields){const row=document.createElement('p');const title=document.createElement('strong');title.textContent=label+' · ';row.append(title,document.createTextNode(String(value||'')));host.append(row);}
}
async function requestAiLessonDraft(){
  const source=document.querySelector('#aiDraftSource').value.trim();const status=document.querySelector('#aiDraftStatus');
  if(!source){status.textContent='먼저 원문을 붙여 넣거나 TXT 파일을 골라 주세요.';return;}
  if(hasPersonalInfo(source)||containsUnsafeLessonInstruction(source)){status.textContent='개인정보나 지시문이 포함된 원문은 전송하지 않아요. 안전하게 정리한 뒤 다시 시도해 주세요.';document.querySelector('#localAiDraft').classList.add('hidden');return;}
  invalidateAiDraftRequest();
  const generation=aiDraftRequestGeneration;const capturedLesson=currentTeacherLesson+1;const capturedTitle=teacherDrafts[currentTeacherLesson]?.title||'';const capturedSource=source;const controller=new AbortController();aiDraftRequestController=controller;aiDraftRequestSnapshot={generation,lesson:capturedLesson,title:capturedTitle,source:capturedSource};
  if(canBuildLocalDraft(source))document.querySelector('#localAiDraft').classList.remove('hidden');
  const button=document.querySelector('#generateAiDraft');button.disabled=true;document.querySelector('#retryAiDraft').disabled=true;status.textContent='수업 원문을 바탕으로 초안을 만드는 중이에요…';
  try{const response=await fetch('/api/lesson-draft',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({lesson:capturedLesson,source:capturedSource}),signal:controller.signal});const data=await response.json();if(generation!==aiDraftRequestGeneration)return;if(currentTeacherLesson+1!==capturedLesson||document.querySelector('#aiDraftSource').value.trim()!==capturedSource||(teacherDrafts[currentTeacherLesson]?.title||'')!==capturedTitle){status.textContent='차시 제목이나 원문이 바뀌어 이전 응답을 버렸어요. 다시 생성해 주세요.';return;}if(!response.ok)throw new Error(data.message||data.error||'초안을 만들지 못했어요.');pendingAiLessonDraft={...data.draft,origin:data.draft.origin||'Solar 초안',_request:{generation,lesson:capturedLesson,title:capturedTitle,source:capturedSource}};renderAiDraftPreview(pendingAiLessonDraft);status.textContent=pendingAiLessonDraft.origin+' 미리보기 · 원문 근거를 확인하고 편집 초안에 반영하세요.';for(const id of ['retryAiDraft','cancelAiDraft','applyAiDraft'])document.querySelector(`#${id}`).classList.remove('hidden');}
  catch(error){if(error.name==='AbortError'||generation!==aiDraftRequestGeneration)return;status.textContent=`${error.message} 기본 초안이나 재시도를 선택할 수 있어요.`;document.querySelector('#retryAiDraft').classList.remove('hidden');document.querySelector('#localAiDraft').classList.toggle('hidden',!canBuildLocalDraft(capturedSource,capturedLesson));}
  finally{if(generation===aiDraftRequestGeneration){aiDraftRequestController=null;aiDraftRequestSnapshot=null;button.disabled=false;document.querySelector('#retryAiDraft').disabled=false;}}
}
function cancelAiLessonDraft(){invalidateAiDraftRequest();document.querySelector('#aiDraftPreview').classList.add('hidden');document.querySelector('#aiDraftPreview').replaceChildren();document.querySelector('#aiDraftStatus').textContent='미리보기를 취소했어요. 원문과 기존 자료는 그대로예요.';for(const id of ['retryAiDraft','cancelAiDraft','applyAiDraft'])document.querySelector(`#${id}`).classList.add('hidden');}
function showLocalAiDraft(){const source=document.querySelector('#aiDraftSource').value.trim();if(!source||hasPersonalInfo(source)||containsUnsafeLessonInstruction(source)){document.querySelector('#aiDraftStatus').textContent='개인정보나 지시문이 포함된 원문은 기본 초안으로 우회할 수 없어요. 원문을 안전하게 정리해 주세요.';return;}try{pendingAiLessonDraft={...localSourceDraft(source,currentTeacherLesson+1),origin:'원문 기반 기본 초안 · AI 미사용'};renderAiDraftPreview(pendingAiLessonDraft);document.querySelector('#aiDraftStatus').textContent='원문 기반 기본 초안 · AI 미사용. 표시된 검토 필요 항목을 확인해 주세요.';for(const id of ['cancelAiDraft','applyAiDraft'])document.querySelector(`#${id}`).classList.remove('hidden');document.querySelector('#localAiDraft').classList.add('hidden');}catch(error){document.querySelector('#aiDraftStatus').textContent=error.message;}}
function applyAiLessonDraft(){
  if(!pendingAiLessonDraft)return;const draft=pendingAiLessonDraft;const snapshot=draft._request;if(snapshot&&(snapshot.generation!==aiDraftRequestGeneration||snapshot.lesson!==currentTeacherLesson+1||snapshot.title!==(teacherDrafts[currentTeacherLesson]?.title||'')||snapshot.source!==document.querySelector('#aiDraftSource').value.trim())){cancelAiLessonDraft();document.querySelector('#aiDraftStatus').textContent='차시·제목·원문이 바뀌어 오래된 초안을 적용하지 않았어요. 다시 생성해 주세요.';return;}readEditorIntoDraft();const target=teacherDrafts[currentTeacherLesson];
  for(const field of ['title','goal','keySentence','studentLanguage','misconceptions','supplementProblem','nextPrompt'])target[field]=draft[field];
  target.assessment={...target.assessment,...draft.assessment};target.studentLanguage=draft.studentLanguage;target.misconceptions=draft.misconceptions;target.supplementProblem=draft.supplementProblem;target.nextPrompt=draft.nextPrompt;target.draftSources=draft.sources;
  if(draft.origin?.startsWith('AI 초안 · 일부'))target.reviewRequired=true;
  for(const [id,value]of [['edTitle',target.title],['edGoal',target.goal],['edKey',target.keySentence],['edStudentLanguage',target.studentLanguage],['edMisconceptions',target.misconceptions],['edSupplementProblem',target.supplementProblem],['edNextPrompt',target.nextPrompt],['edQuestion',target.assessment.question],['edHint',target.assessment.hint],['edExplain',target.assessment.explanation]]){const input=document.getElementById(id);if(input)input.value=value;}
  rebuildChoiceRows();pendingAiLessonDraft=null;refreshDraftStatus();resizeEditorTextareas();document.querySelector('#aiDraftStatus').textContent='편집 초안에 반영했어요. 저장과 학급 적용은 각각 별도로 진행돼요.';document.querySelector('#aiDraftPreview').classList.add('hidden');for(const id of ['retryAiDraft','cancelAiDraft','applyAiDraft'])document.querySelector(`#${id}`).classList.add('hidden');
}
function bindAiLessonDraft(panel){
  panel.querySelector('#generateAiDraft').addEventListener('click',requestAiLessonDraft);panel.querySelector('#retryAiDraft').addEventListener('click',requestAiLessonDraft);panel.querySelector('#cancelAiDraft').addEventListener('click',cancelAiLessonDraft);panel.querySelector('#applyAiDraft').addEventListener('click',applyAiLessonDraft);
  panel.querySelector('#localAiDraft').addEventListener('click',()=>{invalidateAiDraftRequest();showLocalAiDraft();});panel.querySelector('#aiDraftSource').addEventListener('input',event=>{invalidateAiDraftRequest();panel.querySelector('#localAiDraft').classList.toggle('hidden',!canBuildLocalDraft(event.target.value));});
  panel.querySelector('#aiDraftFile').addEventListener('change',async event=>{const file=event.target.files?.[0];event.target.value='';if(!file)return;invalidateAiDraftRequest();if(file.size>10_000){document.querySelector('#aiDraftStatus').textContent='TXT 파일은 10KB보다 작아야 해요.';return;}const text=await file.text();document.querySelector('#aiDraftSource').value=text;panel.querySelector('#localAiDraft').classList.toggle('hidden',!canBuildLocalDraft(text));document.querySelector('#aiDraftStatus').textContent='원문을 불러왔어요. AI 생성 또는 원문 기본 초안을 선택해 주세요.';});
}
function readEditorIntoDraft() {
  const lesson = teacherDrafts[currentTeacherLesson];
  lesson.title = document.querySelector('#edTitle').value.trim(); lesson.curriculum = document.querySelector('#edCurriculum').value.trim(); lesson.goal = document.querySelector('#edGoal').value.trim(); lesson.keySentence = document.querySelector('#edKey').value.trim(); lesson.examples = document.querySelector('#edExamples').value.trim(); lesson.activity = document.querySelector('#edActivity').value.trim(); lesson.firstActivity = document.querySelector('#edFirst').value.trim();
  const reversePrompt=document.querySelector('#edReversePrompt').value.trim();if(reversePrompt)lesson.reversePrompt=reversePrompt;else if(Object.hasOwn(lesson,'reversePrompt'))lesson.reversePrompt='';
  lesson.studentLanguage=document.querySelector('#edStudentLanguage')?.value.trim()||'';lesson.misconceptions=document.querySelector('#edMisconceptions')?.value.trim()||'';lesson.supplementProblem=document.querySelector('#edSupplementProblem')?.value.trim()||'';lesson.nextPrompt=document.querySelector('#edNextPrompt')?.value.trim()||'';
  lesson.assessment.question = document.querySelector('#edQuestion').value.trim(); lesson.assessment.options = [...document.querySelectorAll('.choice-text')].map(input=>input.value.trim()); lesson.assessment.answer = Number(document.querySelector('input[name="teacherCorrectAnswer"]:checked')?.value ?? 0); lesson.assessment.hint = document.querySelector('#edHint').value.trim(); lesson.assessment.explanation = document.querySelector('#edExplain').value.trim();
  return lesson;
}
function draftIsDirty(index=currentTeacherLesson) { return JSON.stringify(teacherDrafts[index]) !== JSON.stringify(lessons[index]); }
function refreshDraftStatus() {
  const dirty = draftIsDirty(); const draft = teacherDrafts[currentTeacherLesson];
  document.querySelector('#draftState').textContent = dirty ? '● 저장 전 변경' : '✓ 저장됨'; document.querySelector('#draftState').classList.toggle('is-dirty',dirty);
  document.querySelector('#saveState').textContent = dirty ? '저장 전 변경이 있어요' : '모든 변경이 저장됐어요'; document.querySelector('#saveState').classList.toggle('is-dirty',dirty);
  document.querySelector('#saveLesson').disabled = !dirty; document.querySelector('#cancelDraft').disabled = !dirty;
  document.querySelector('.lesson-rail-item.is-editing .lesson-rail-title').textContent = draft.title || `${currentTeacherLesson+1}차시`;
  const option=document.querySelector(`#teacherLessonSelect option[value="${currentTeacherLesson}"]`);if(option)option.textContent=`${currentTeacherLesson+1}차시 · ${draft.title}`;
  const railItem=document.querySelector(`.lesson-rail-item[data-select-lesson="${currentTeacherLesson}"]`);if(railItem){railItem.querySelector('.lesson-rail-title').textContent=draft.title||`${currentTeacherLesson+1}차시`;let dot=railItem.querySelector('.draft-dot');if(dirty&&!dot){dot=document.createElement('i');dot.className='draft-dot';dot.setAttribute('aria-label','저장 전 변경');railItem.append(dot);}if(!dirty)dot?.remove();}
  document.querySelector('#previewStatus').textContent=dirty?'저장 전 초안':'저장된 자료';document.querySelector('#previewStatus').classList.toggle('is-draft',dirty);
  renderAbsencePreview();
}
function activateEditorTab(name){
  readEditorIntoDraft();teacherEditTab=name;
  document.querySelectorAll('[data-editor-tab]').forEach(button=>{const active=button.dataset.editorTab===name;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));});
  document.querySelectorAll('[data-editor-panel]').forEach(section=>section.classList.toggle('tab-hidden',section.dataset.editorPanel!==name));
  resizeEditorTextareas();
}
function resizeEditorTextareas(){document.querySelectorAll('#teacherEditorForm textarea').forEach(area=>{if(area.closest('.tab-hidden'))return;area.style.height='auto';area.style.height=`${Math.max(area.scrollHeight+3,58)}px`;});}
function rebuildChoiceRows(){const host=document.querySelector('#quizChoicesEditor');host.innerHTML=renderChoiceRows(teacherDrafts[currentTeacherLesson].assessment);document.querySelector('#correctHint').textContent=`정답 ${teacherDrafts[currentTeacherLesson].assessment.answer+1}번 선택`;document.querySelector('#addChoice').disabled=teacherDrafts[currentTeacherLesson].assessment.options.length>=5;}
function focusEditorError(fieldId,tab){if(teacherEditTab!==tab)activateEditorTab(tab);const field=document.getElementById(fieldId);field?.classList.add('focus-error-field');field?.focus();field?.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>field?.classList.remove('focus-error-field'),1200);}
function setTeacherPreviewOpen(open){
  const preview=document.querySelector('#absencePreview');preview.classList.toggle('preview-open',open);
  const toggle=document.querySelector('#togglePreview');if(toggle)toggle.textContent=open?'편집으로 돌아가기':'학생 미리보기';
}
function bindTeacherEditor(panel) {
  const draft = teacherDrafts[currentTeacherLesson];
  const editor = document.querySelector('#teacherEditorForm');
  editor.addEventListener('input', event=>{ if(event.target.matches('input,textarea')) { const active=event.target;readEditorIntoDraft();if(active.id==='edTitle'&&aiDraftRequestSnapshot&&(teacherDrafts[currentTeacherLesson]?.title||'')!==aiDraftRequestSnapshot.title){invalidateAiDraftRequest();const status=document.querySelector('#aiDraftStatus');if(status)status.textContent='차시 제목이 바뀌어 진행 중인 초안 요청을 취소했어요.';}if(active.tagName==='TEXTAREA'){active.style.height='auto';active.style.height=`${Math.max(active.scrollHeight,58)}px`;} refreshDraftStatus(); } });
  editor.addEventListener('change', event=>{ if(event.target.name==='teacherCorrectAnswer') { readEditorIntoDraft(); document.querySelector('#correctHint').textContent=`정답 ${draft.assessment.answer+1}번 선택`; refreshDraftStatus(); } });
  document.querySelector('#teacherLessonSelect').value=String(currentTeacherLesson);
   document.querySelector('#teacherLessonSelect').addEventListener('change',event=>{readEditorIntoDraft();discardAiDraftOnLessonSwitch();currentTeacherLesson=Number(event.target.value);teacherPreviewLast=Math.min(teacherPreviewLast,currentTeacherLesson);teacherPreviewQuizMode='review';renderTeacherPanel();});
   panel.querySelectorAll('[data-select-lesson]').forEach(button=>button.addEventListener('click',()=>{readEditorIntoDraft();discardAiDraftOnLessonSwitch();currentTeacherLesson=Number(button.dataset.selectLesson);teacherPreviewLast=Math.min(teacherPreviewLast,currentTeacherLesson);teacherPreviewQuizMode='review';renderTeacherPanel();}));
   document.querySelector('#assignToday').addEventListener('click',async()=>{if(draftIsDirty()){showToast('오늘 수업으로 지정하기 전에 먼저 초안을 저장해 주세요.');return;}if(activeClassRef==='demo'&&demoLiveActive&&studentState.today!==currentTeacherLesson+1)endDemoPresentation();const entry=activeClassEntry();try{if(entry){await classRequest(entry,'/today',{method:'PATCH',body:JSON.stringify({today:currentTeacherLesson+1})});entry.today=currentTeacherLesson+1;saveClassEntries();}studentState.today=currentTeacherLesson+1;studentState.last=Math.min(studentState.last,studentState.today-1);teacherPreviewLast=Math.min(teacherPreviewLast,studentState.today-1);persistSession();renderStudent();document.querySelector('#teacherTodayLabel').textContent=`오늘 · ${studentState.today}차시`;renderTeacherPanel();showToast(`${studentState.today}차시를 오늘 수업으로 지정했어요.`);}catch(error){showToast(error.message);}});
  document.querySelector('#saveLesson').addEventListener('click',saveTeacherDraft);
  document.querySelector('#cancelDraft').addEventListener('click',()=>{teacherDrafts[currentTeacherLesson]=structuredClone(lessons[currentTeacherLesson]);renderTeacherPanel();showToast('이 차시의 저장 전 변경을 취소했어요.');});
  document.querySelector('#addChoice').addEventListener('click',()=>{if(draft.assessment.options.length>=5)return;readEditorIntoDraft();draft.assessment.options.push('');rebuildChoiceRows();refreshDraftStatus();document.querySelector(`.choice-text[data-choice-index="${draft.assessment.options.length-1}"]`).focus();});
  document.querySelector('#quizChoicesEditor').addEventListener('click',event=>{const remove=event.target.closest('[data-remove-choice]');if(!remove||draft.assessment.options.length<=2)return;const removed=Number(remove.dataset.removeChoice);readEditorIntoDraft();draft.assessment.options.splice(removed,1);if(draft.assessment.answer===removed)draft.assessment.answer=0;else if(draft.assessment.answer>removed)draft.assessment.answer--;rebuildChoiceRows();refreshDraftStatus();});
  panel.querySelectorAll('[data-editor-tab]').forEach(button=>button.addEventListener('click',()=>activateEditorTab(button.dataset.editorTab)));
  document.querySelector('#teacherEditorForm').addEventListener('keydown',event=>{if(event.key==='Tab')requestAnimationFrame(()=>resizeEditorTextareas());});
  const lastSelect=document.querySelector('#previewLast');
  for(let i=0;i<=currentTeacherLesson;i++){const option=document.createElement('option');option.value=String(i);option.textContent=i===0?'처음 왔어요':`${i}차시까지 들었어요`;lastSelect.append(option);}
  teacherPreviewLast=Math.min(teacherPreviewLast,currentTeacherLesson);lastSelect.value=String(teacherPreviewLast);
  lastSelect.addEventListener('change',()=>{teacherPreviewLast=Number(lastSelect.value);teacherPreviewQuizMode='review';renderAbsencePreview();});
  document.querySelector('#openPasteTools').addEventListener('click',()=>{document.querySelector('#pastePanel').open=true;document.querySelector('#pastePanel').scrollIntoView({behavior:'smooth',block:'nearest'});document.querySelector('#pasteText').focus({preventScroll:true});});
  document.querySelector('#togglePreview').addEventListener('click',()=>{const open=!document.querySelector('#absencePreview').classList.contains('preview-open');setTeacherPreviewOpen(open);if(open)document.querySelector('#absencePreview').scrollIntoView({behavior:'smooth',block:'start'});else document.querySelector('.editor-column').scrollIntoView({behavior:'smooth',block:'start'});});
  document.querySelector('#previewBack').addEventListener('click',()=>{setTeacherPreviewOpen(false);document.querySelector('#edTitle').focus({preventScroll:true});document.querySelector('.editor-column').scrollIntoView({behavior:'smooth',block:'start'});});
  document.querySelector('#absencePreview').addEventListener('change',event=>{if(event.target.id==='previewQuizMode'){teacherPreviewQuizMode=event.target.value;renderAbsencePreview();}});
  document.querySelector('#txtImport').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;if(file.size>100_000){showToast('TXT 파일은 100KB보다 작아야 해요.');return;}document.querySelector('#pasteText').value=await file.text();event.target.value='';});
  document.querySelector('#organizeText').addEventListener('click',previewTextImport);
  document.querySelector('#applyText').addEventListener('click',()=>{if(!pendingLessonImport)return;readEditorIntoDraft();const imported={...pendingLessonImport};const {question,options,answer,hint,explanation,...fields}=imported;Object.assign(draft,fields);if(question||options||answer!==undefined||hint||explanation)Object.assign(draft.assessment,{...(question?{question}:{}),...(options?{options}:{}),...(answer!==undefined?{answer}:{}),...(hint?{hint}:{}),...(explanation?{explanation}:{})});pendingLessonImport=null;renderTeacherPanel();showToast('정리한 내용을 초안에 적용했어요. 저장 전까지 학생 자료는 그대로예요.');});
  document.querySelector('#clearPaste').addEventListener('click',()=>{document.querySelector('#pasteText').value='';document.querySelector('#textPreview').classList.add('hidden');pendingLessonImport=null;document.querySelector('#applyText').disabled=true;});
  document.querySelector('#insertPasteTemplate').addEventListener('click',()=>{document.querySelector('#pasteText').value='차시 제목: \n교육과정 안내: \n배움 목표: \n핵심 문장: \n예시: \n활동: \n첫 활동: \n형성 문항: \n선택지: 보기1 / 보기2 / 보기3\n정답 번호: 1\n힌트: \n해설: ';document.querySelector('#pasteText').focus();});
  document.querySelector('#absencePreview').classList.toggle('preview-open',window.matchMedia('(min-width: 1000px)').matches);
  if(window.matchMedia('(min-width: 1000px)').matches)document.querySelector('#togglePreview').textContent='학생 미리보기';
  requestAnimationFrame(resizeEditorTextareas);
  renderAbsencePreview();
}
function saveTeacherDraft() {
  const draft=readEditorIntoDraft();const required=[['edTitle',draft.title],['edGoal',draft.goal],['edKey',draft.keySentence],['edQuestion',draft.assessment.question],['edExplain',draft.assessment.explanation]];
  const invalid=required.find(([,value])=>!value.trim());
  if(invalid){const tab=['edTitle','edGoal','edKey','edExamples','edCurriculum'].includes(invalid[0])?'core':['edActivity','edFirst','edReversePrompt'].includes(invalid[0])?'activity':'quiz';showToast('필수 항목을 채워 주세요.');focusEditorError(invalid[0],tab);return;}
  if(draft.assessment.options.length<2||draft.assessment.options.some(option=>!option.trim())){showToast('퀴즈 보기를 2개 이상 입력해 주세요.');focusEditorError('quizChoicesEditor','quiz');document.querySelector('.choice-text')?.focus();return;}
  if(draft.assessment.answer<0||draft.assessment.answer>=draft.assessment.options.length){showToast('퀴즈 정답을 보기 중에서 선택해 주세요.');focusEditorError('quizChoicesEditor','quiz');document.querySelector('input[name="teacherCorrectAnswer"]')?.focus();return;}
  lessons[currentTeacherLesson]=structuredClone(draft);saveLessons();renderStudent();renderTeacherPanel();showToast(`${currentTeacherLesson+1}차시 자료를 저장했어요.`);
}
function getPreviewLessons(){return lessons.map((lesson,index)=>index===currentTeacherLesson?teacherDrafts[index]:lesson);}
function renderAbsencePreview(){
  const previewLessons=getPreviewLessons();const today=currentTeacherLesson+1;const last=Math.min(teacherPreviewLast,today-1);const gaps=previewLessons.slice(last,today-1);const todayLesson=previewLessons[currentTeacherLesson];
  document.querySelector('#previewGapLabel').textContent=gaps.length?`복습할 수업 · ${gaps.map((lesson,index)=>`${last+index+1}차시 ${lesson.title}`).join(' → ')}`:'바로 오늘 활동으로';
  const feed=document.querySelector('#previewConversation');feed.replaceChildren();
  const card=(label,text,sourceIndex)=>{const item=document.createElement('article');item.className='preview-chat-card';const title=document.createElement('strong');title.textContent=label;const p=document.createElement('p');p.textContent=text;item.append(title,p);if(sourceIndex!==undefined){const button=document.createElement('button');button.className='preview-source';button.type='button';button.textContent=`${sourceIndex+1}차시 원문`;button.addEventListener('click',()=>openPreviewSource(previewLessons[sourceIndex],sourceIndex));item.append(button);}feed.append(item);};
  if(gaps.length){gaps.forEach((lesson,index)=>{const n=last+index+1;card(`초록이 · ${n}차시`,concisePreviewSummary(lesson,n),n-1);});}
  card('오늘의 목표',concisePreviewGoal(todayLesson,today),currentTeacherLesson);
  card('오늘 첫 활동',todayLesson.firstActivity||todayLesson.activity,currentTeacherLesson);
  const reverse=makeReversePrompt(todayLesson,today);document.querySelector('#reversePromptText').textContent=reverse.prompt;document.querySelector('#reversePromptAnswer').textContent=reverse.answer;document.querySelector('.reverse-card details').open=false;
  const reviewIndex=gaps.length?last+gaps.length-1:Math.max(0,currentTeacherLesson-1);const hasSeparateReview=reviewIndex!==currentTeacherLesson;if(!hasSeparateReview)teacherPreviewQuizMode='today';
  const quizIndex=teacherPreviewQuizMode==='review'?reviewIndex:currentTeacherLesson;const quizSource=previewLessons[quizIndex];
  const reviewLabel=`${gaps.length?'복습 퀴즈':'직전 수업 퀴즈'} · ${reviewIndex+1}차시`;
  const quiz=document.createElement('section');quiz.className='preview-quiz';quiz.innerHTML=`<div class="preview-quiz-heading"><strong>퀴즈 미리보기</strong><select id="previewQuizMode" class="teacher-select" aria-label="미리 볼 퀴즈">${hasSeparateReview?`<option value="review" ${teacherPreviewQuizMode==='review'?'selected':''}>${reviewLabel}</option><option value="today" ${teacherPreviewQuizMode==='today'?'selected':''}>오늘 퀴즈 · ${today}차시</option>`:`<option value="today" selected>오늘 퀴즈 · ${today}차시</option>`}</select></div><p class="preview-quiz-source">${quizIndex+1}차시 · ${escapeHTML(quizSource.title)}</p><p>${escapeHTML(quizSource.assessment.question)}</p><div class="preview-quiz-options">${quizSource.assessment.options.map((option,index)=>`<button type="button" data-preview-answer="${index}">${escapeHTML(option)}</button>`).join('')}</div><p class="preview-quiz-feedback" aria-live="polite">보기를 눌러 학생에게 보일 피드백을 확인해요.</p>`;feed.append(quiz);
   quiz.querySelectorAll('[data-preview-answer]').forEach(button=>button.addEventListener('click',()=>{const selected=Number(button.dataset.previewAnswer);const correct=selected===quizSource.assessment.answer;quiz.querySelector('.preview-quiz-feedback').textContent=correct?`맞아! ${shortText(removePositivePrefix(quizSource.assessment.explanation),100)}`:`힌트: ${quizSource.assessment.hint} 다시 골라 볼까?`;}));
  const select=document.querySelector('#previewLast');if(select){const currentValue=String(last);select.innerHTML='';for(let i=0;i<today;i++){const option=document.createElement('option');option.value=String(i);option.textContent=i===0?'처음 왔어요':`${i}차시까지 들었어요`;select.append(option);}select.value=currentValue;}
}
function concisePreviewSummary(lesson,index){if(index===2&&lesson.keySentence===DEFAULT_LESSONS[1].keySentence)return '먹이사슬은 누가 누구를 먹는지 한 줄로 보여 줘. 풀 → 메뚜기 → 개구리처럼!';if(index===3&&lesson.keySentence===DEFAULT_LESSONS[2].keySentence)return '먹이사슬은 한 줄, 먹이그물은 여러 줄이 서로 얽혀 있어. 화살표는 먹히는 쪽에서 먹는 쪽으로 가!';return shortText(lesson.keySentence,125);}
function concisePreviewGoal(lesson,index){if(index===3&&lesson.goal===DEFAULT_LESSONS[2].goal)return '오늘은 두 먹이사슬을 이어서 먹이그물을 만들어 볼 거야.';return shortText(lesson.goal,125);}
function makeReversePrompt(lesson,index){const base=DEFAULT_LESSONS[index-1];if(index===3&&lesson.keySentence===base.keySentence&&lesson.examples===base.examples&&lesson.activity===base.activity)return {prompt:'메뚜기 → 개구리. 메뚜기가 개구리를 먹는 걸까? 초록이에게 고쳐 설명해 줘.',answer:'정리: 화살표는 먹히는 쪽에서 먹는 쪽으로 향해요.\n적용: 그럼 애벌레 → 개구리는 어떤 뜻일까요?'};return {prompt:`거꾸로 말한 설명을 고쳐 볼까요? “${shortText(lesson.keySentence,100)}”\n오늘 활동 ‘${shortText(lesson.firstActivity||lesson.activity,90)}’에서 근거를 찾아 설명해요.`,answer:`정리: ${shortText(lesson.keySentence,120)}\n적용: ${shortText(lesson.activity,100)}에서 같은 개념을 찾아볼까요?`}}
function openPreviewSource(lesson,index){document.querySelector('#sourceEyebrow').textContent=`${index+1}차시 · 미리보기 원문`;document.querySelector('#sourceTitle').textContent=lesson.title;document.querySelector('#sourceBody').innerHTML=[['핵심 문장',lesson.keySentence],['예시',lesson.examples],['수업 활동',lesson.activity]].map(([title,text])=>`<h3>${escapeHTML(title)}</h3><p>${escapeHTML(text)}</p>`).join('');sourceDialog.showModal();}
function previewTextImport() {
  const text = document.querySelector('#pasteText').value.trim(); if (!text) { showToast('먼저 정리할 수업 자료를 붙여넣어 주세요.'); return; }
  const map = { '차시 제목':'title','제목':'title','교육과정 안내':'curriculum','성취기준':'curriculum','배움 목표':'goal','목표':'goal','핵심 문장':'keySentence','핵심':'keySentence','예시':'examples','예시·설명':'examples','활동':'activity','수업 활동':'activity','첫 활동':'firstActivity','형성 문항':'question','문항':'question','선택지':'options','정답 번호':'answer','정답':'answer','힌트':'hint','해설':'explanation' };
  const result = {}; const unmatched = [];
  text.split(/\r?\n/).forEach(line => { const match = line.match(/^\s*([^:：]{2,18})\s*[:：]\s*(.*)$/); if (!match) { if (line.trim()) unmatched.push(line.trim()); return; } const key = map[match[1].trim()]; if (!key) { unmatched.push(line.trim()); return; } const val = match[2].trim(); if (key === 'options') result.options = val.split(/[\/|、;]/).map(v=>v.trim()).filter(Boolean); else if (key === 'answer') result.answer = Math.max(0, Number.parseInt(val,10)-1); else result[key] = val; });
  if (!Object.keys(result).length) { showToast('항목 이름과 콜론(:)을 사용해 주세요.'); return; }
  pendingLessonImport = result;
  const labels = { title:'차시 제목',curriculum:'교육과정 안내',goal:'배움 목표',keySentence:'핵심 문장',examples:'예시',activity:'활동',firstActivity:'첫 활동',question:'형성 문항',options:'선택지',answer:'정답 번호',hint:'힌트',explanation:'해설' };
  const draft=teacherDrafts[currentTeacherLesson];
  const currentValue=(key)=>key==='question'?draft.assessment.question:key==='options'?draft.assessment.options:key==='answer'?draft.assessment.answer:key==='hint'?draft.assessment.hint:key==='explanation'?draft.assessment.explanation:draft[key];
  const printable=(key,value)=>Array.isArray(value)?value.join(' / '):key==='answer'?String(Number(value)+1):String(value);
  const preview = Object.entries(result).filter(([key,value])=>JSON.stringify(value)!==JSON.stringify(currentValue(key))).map(([key,value])=>`${labels[key]}\n  ${printable(key,currentValue(key))||'비어 있음'}\n  → ${printable(key,value)}`).join('\n\n');
  document.querySelector('#textPreview').textContent = `바뀌는 항목${preview?'':' 없음'} · 적용하면 초안에 반영\n${preview||'붙여넣은 내용이 현재 초안과 같아요.'}${unmatched.length?`\n\n분류되지 않은 문장(자동 반영 안 됨)\n${unmatched.join('\n')}`:''}`;
  document.querySelector('#textPreview').classList.remove('hidden'); document.querySelector('#applyText').disabled = false;
  document.querySelector('#textPreview').scrollIntoView({behavior:'smooth',block:'nearest'});
}

function renderObservationPanel(panel) {
  const entries = safeParse(localStorage.getItem(FEEDBACK_KEY), []);
  panel.innerHTML = `<div class="panel-heading"><div><h2>관찰 기준과 동료 피드백</h2><p>학생 이름 대신 관찰한 행동만 익명으로 기록해 주세요.</p></div><span class="scope-note">이 기기에만 저장</span></div><div class="criteria"><label><input type="checkbox" class="criterion" value="근거 확인"/>학생이 답변 출처를 열어 수업 자료의 근거를 확인했나요?</label><label><input type="checkbox" class="criterion" value="개념 설명"/>먹이 관계 등 핵심 개념을 자기 말로 설명했나요?</label><label><input type="checkbox" class="criterion" value="오늘 활동 연결"/>복습한 개념을 오늘 첫 활동과 연결했나요?</label></div><label class="editor-field" for="feedbackText" style="font-weight:bold;font-size:13px">동료 피드백 기록</label><textarea id="feedbackText" class="feedback-area" maxlength="1000" placeholder="잘 연결된 점, 다음 시연에서 확인할 점을 적어 주세요. 학생 이름이나 연락처는 적지 마세요."></textarea><div class="teacher-actions"><button id="saveFeedback" class="action-button dark-button" type="button">관찰·피드백 저장</button><button id="exportFeedback" class="action-button pale-button" type="button">피드백 내보내기</button></div><div class="feedback-list" id="feedbackList">${entries.length?entries.map(entry=>`<div class="feedback-entry"><time>${escapeHTML(entry.date)} · 확인: ${escapeHTML(entry.criteria.join(', ') || '선택 없음')}</time>${escapeHTML(entry.note || '메모 없음')}</div>`).join(''):'<p class="import-guide">아직 저장된 기록이 없어요.</p>'}</div>`;
  document.querySelector('#saveFeedback').addEventListener('click',()=>{const note=document.querySelector('#feedbackText').value.trim();if(hasPersonalInfo(note)){showToast('연락처나 이메일은 기록하지 말아 주세요.');return;}const criteria=[...document.querySelectorAll('.criterion:checked')].map(input=>input.value);entries.unshift({date:new Intl.DateTimeFormat('ko-KR',{dateStyle:'short',timeStyle:'short'}).format(new Date()),criteria,note});localStorage.setItem(FEEDBACK_KEY,JSON.stringify(entries));renderObservationPanel(panel);showToast('관찰과 피드백을 이 기기에 저장했어요.');});
  document.querySelector('#exportFeedback').addEventListener('click',()=>downloadFile('동료-피드백.txt',entries.map(entry=>`${entry.date}\n관찰 기준: ${entry.criteria.join(', ')||'선택 없음'}\n${entry.note||'메모 없음'}`).join('\n\n')||'저장된 피드백이 없습니다.','text/plain;charset=utf-8'));
}
function downloadFile(name, content, type) { const blob = new Blob([content],{type}); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = name; link.click(); URL.revokeObjectURL(link.href); }
function exportLessons() { downloadFile('초록이-수업자료.json', JSON.stringify({ version:1, unit:'생태계와 우리 · 교사용 편집 예시', lessons },null,2), 'application/json'); }
async function importLessons(file) {
  if (!file) return; if (file.size > 500_000) { showToast('JSON 파일은 500KB보다 작아야 해요.'); return; }
  try { if(teacherDrafts.some((draft,index)=>JSON.stringify(draft)!==JSON.stringify(lessons[index]))&&!window.confirm('저장하지 않은 초안이 있어요. JSON 자료를 가져오면 초안은 사라집니다. 계속할까요?'))return;const data=JSON.parse(await file.text()); const incoming=Array.isArray(data)?data:data.lessons; if(!Array.isArray(incoming)||incoming.length!==5)throw new Error('5개 차시 자료가 필요해요.'); lessons=incoming.map((lesson,index)=>{const base=structuredClone(DEFAULT_LESSONS[index]);return {...base,...lesson,assessment:{...base.assessment,...lesson.assessment}}}); teacherDrafts=lessons.map(lesson=>structuredClone(lesson));saveLessons(); renderStudent(); showToast('자료를 가져와 이 기기에 적용했어요.'); if(currentTeacherPanel==='materials')renderTeacherPanel(); }
  catch(error) { showToast(error.message.includes('5개')?error.message:'파일을 읽지 못했어요. 초록이 JSON 파일인지 확인해 주세요.'); }
}

document.querySelector('#todayLesson').addEventListener('change',event=>{studentState.today=Number(event.target.value);studentState.last=Math.min(studentState.last,studentState.today-1);studentState.quizPassed=false;studentState.joined=false;summaryCursor=null;persistSession();renderStudent();updateLessonDialogNote();});
document.querySelector('#lastLesson').addEventListener('change',event=>{studentState.last=Number(event.target.value);studentState.quizPassed=false;studentState.joined=false;summaryCursor=null;persistSession();renderStudent();updateLessonDialogNote();});
function updateLessonDialogNote() {
  const count = currentGaps().length;
  document.querySelector('#lessonDialogNote').textContent = count ? `${count}개 차시를 순서대로 짧게 살펴볼게요.` : '놓친 차시가 없어요. 오늘 수업으로 바로 가면 돼요.';
}
function openLessonPicker() { renderSelects(); updateLessonDialogNote(); document.querySelector('#lessonDialog').showModal(); }
document.querySelector('#suggestedQuestions').addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;if(button.dataset.intent==='review-lesson'){openSource(Number(button.dataset.lesson)-1);return;}if(button.dataset.intent){handleIntent(button.dataset.intent,button.querySelector('.suggestion-label')?.textContent || button.textContent);return;}if(button.dataset.question)onQuestion(button.dataset.question);});
document.querySelector('#questionForm').addEventListener('submit',event=>{event.preventDefault();const input=document.querySelector('#studentQuestion');const question=input.value.trim();input.value='';onQuestion(question);});
document.querySelector('#startChatCharacter').addEventListener('click',enterChat);document.querySelector('#startChatButton').addEventListener('click',enterChat);
document.querySelector('#backStart').addEventListener('click',exitChat);
document.querySelector('#openLessonDialog').addEventListener('click',openLessonPicker);
document.querySelector('#applyLessonChange').addEventListener('click',()=>{renderStudent();persistSession();document.querySelector('#lessonDialog').close();if(chatOpen){addMessage(`수업을 ${studentState.today}차시 ‘${lessons[studentState.today-1].title}’로 바꿨어요. 놓친 내용부터 같이 볼까요?`,'bot');setSuggestions(initialSuggestions());}});
document.querySelector('#newStart').addEventListener('click',()=>{sessionStorage.removeItem('choroki-anonymous-progress-v1');Object.assign(studentState,{today:3,last:1,quizPassed:false,joined:false,reflection:'',helpNote:''});quizLessonIndex=null;summaryCursor=null;document.querySelector('#chatMessages').replaceChildren();setSuggestions(initialSuggestions());renderStudent();exitChat();showToast('익명 진도를 새로 시작했어요. 선생님 자료는 그대로예요.');});
document.querySelector('#openTeacher').addEventListener('click',showTeacher);document.querySelector('#openTeacherChat').addEventListener('click',showTeacher);document.querySelector('#backStudent').addEventListener('click',showStudent);
document.querySelector('#copyDemoLink').addEventListener('click',copyDemoLink);
document.querySelector('#joinLiveClass').addEventListener('click',joinLiveClass);document.querySelector('#shareLiveStatus').addEventListener('change',toggleLinkedLiveShare);document.querySelector('#enableLiveNotification').addEventListener('click',async()=>{await enableLiveNotifications();localPushSubscriptionExists=pushState==='enabled';});document.querySelector('#ackTeacherNudge').addEventListener('click',acknowledgeTeacherNudge);
document.querySelector('#studentHelpPanel').addEventListener('click',event=>{if(event.target.closest('#studentHelpToggle')){helpChoicesExpanded=!helpChoicesExpanded;updateStudentHelpPanel();return;}const button=event.target.closest('[data-help-reason]');if(button)requestStudentHelp(button.dataset.helpReason);});
document.querySelectorAll('.teacher-tab').forEach(tab=>tab.addEventListener('click',()=>{currentTeacherPanel=tab.dataset.panel;renderTeacherPanel();}));
document.querySelectorAll('[data-main-panel]').forEach(tab=>tab.addEventListener('click',()=>{currentTeacherPanel=tab.dataset.mainPanel;renderTeacherPanel();}));
document.querySelectorAll('.teacher-menu [data-panel-link]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('.teacher-menu').forEach(menu=>menu.open=false);currentTeacherPanel=button.dataset.panelLink;renderTeacherPanel();}));
document.querySelector('#classCreateForm').addEventListener('submit',createOrAddClassStudents);
document.querySelector('#exportData').addEventListener('click',exportLessons);document.querySelector('#importTrigger').addEventListener('click',()=>document.querySelector('#jsonImport').click());document.querySelector('#jsonImport').addEventListener('change',event=>{importLessons(event.target.files?.[0]);event.target.value='';});
document.body.addEventListener('click',event=>{const source=event.target.closest('[data-open-source]');if(source)openSource(Number(source.dataset.openSource));const close=event.target.closest('[data-close-dialog]');if(close)close.closest('dialog')?.close();});
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();}));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')stopClassPolling();else if(currentTeacherPanel==='classroom'&&!document.querySelector('#teacherView').classList.contains('hidden'))startClassPolling();});
if(!isDemoStudentWindow)navigator.serviceWorker?.register('/service-worker.js').then(registration=>{serviceWorkerRegistration=registration;}).catch(()=>{});
navigator.serviceWorker?.addEventListener('message',event=>{if(event.data?.type==='CHOROKI_OPEN_CHAT'&&linkedSessionToken){if(!chatOpen)enterChat();document.querySelector('#studentQuestion').focus({preventScroll:true});}if(event.data?.type==='CHOROKI_PUSH_RECEIVED'&&linkedSessionToken){currentLinkedLiveId=String(event.data.startedAt);setLiveInvite(true,event.data.lesson);setLinkedStatus('수업 시작 알림을 받았어요. 초록이와 오늘 내용을 살펴봐요.');}});
linkedContextChannel?.addEventListener('message',event=>{if(event.data?.type!=='PUSH_ACCOUNT_SWITCHED'||!linkedSessionToken)return;pushState='idle';localPushSubscriptionExists=false;notificationOptIn=false;sessionStorage.setItem('choroki-live-notification-opt-in','no');const button=document.querySelector('#enableLiveNotification');button.textContent='수업 알림 켜기';setLiveInvite(Boolean(currentLinkedLiveId),studentState.today);});
document.addEventListener('visibilitychange',()=>{if(linkedSessionToken)pollLinkedLive();});

restoreSession();
let desktopPreviewLayout=window.matchMedia('(min-width: 1000px)').matches;
window.addEventListener('resize',()=>{
  resizeEditorTextareas();
  const desktop=window.matchMedia('(min-width: 1000px)').matches;
  if(desktop!==desktopPreviewLayout&&currentTeacherPanel==='materials'&&!document.querySelector('#teacherView').classList.contains('hidden')){
    setTeacherPreviewOpen(desktop);
  }
  desktopPreviewLayout=desktop;
},{passive:true});
const privateFragment=new URLSearchParams(window.location.hash.replace(/^#/,''));const privateToken=privateFragment.get('token');
if(isDemoStudentWindow){demoStudentNumber=demoWindowRequestedStudent;demoStudentSessionId=demoWindowRequestedSession;bootDemoStudentWindow();}
else if(privateToken){sessionStorage.removeItem('choroki-anonymous-progress-v1');renderStudent();loadLinkedStudent(privateToken);}
else{const requestedToday = Number.parseInt(new URLSearchParams(window.location.search).get('today') || '', 10);if (Number.isInteger(requestedToday) && requestedToday >= 1 && requestedToday <= lessons.length) {studentState.today = requestedToday;studentState.last = Math.min(studentState.last, requestedToday - 1);if (requestedToday !== 3) { studentState.quizPassed = false; studentState.joined = false; }}renderStudent();getSavedLinkedToken().then(token=>{if(token)loadLinkedStudent(token);});}
if(!isDemoStudentWindow)fetch('/api/status').then(response=>response.json()).then(status=>{solarReady=Boolean(status.solarConfigured);setMode(solarReady?'Solar 답변 연결됨':'자료 검색 · Solar 미연결');}).catch(()=>{setMode('자료 검색 · 오프라인');});
