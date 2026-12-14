import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const workerSource = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8');

function makeWorker({ token = null, windows = [] } = {}) {
  const listeners = new Map();
  const notifications = [];
  const opened = [];
  const self = {
    location: { origin: 'https://classroom.example.test' },
    registration: { showNotification: async (title, options) => notifications.push({ title, options }) },
    addEventListener: (name, handler) => listeners.set(name, handler),
    clients: {
      matchAll: async () => windows,
      openWindow: async url => { opened.push(url); return null; }
    }
  };
  const indexedDB = {
    open: () => {
      const request = {};
      queueMicrotask(() => {
        request.result = { transaction: () => ({ objectStore: () => ({ get: () => {
          const result = { result: token };
          queueMicrotask(() => result.onsuccess?.());
          return result;
        } }) }) };
        request.onsuccess?.();
      });
      return request;
    }
  };
  vm.runInNewContext(workerSource, { self, indexedDB, URL, URLSearchParams, Promise });
  return { listeners, notifications, opened };
}

function eventWithWaitUntil(extra = {}) {
  let pending;
  return { ...extra, waitUntil: promise => { pending = promise; }, done: () => pending };
}

test('푸시 payload에는 수업 정보만 표시하고 활성 연결 탭에는 중복 알림을 띄우지 않는다', async () => {
  const received = [];
  const visibleClient = {
    id: 'linked-tab', url: 'https://classroom.example.test/#today=3&token=private-link', visibilityState: 'visible',
    postMessage: message => received.push(message)
  };
  const worker = makeWorker({ token: 'private-link', windows: [visibleClient] });
  const event = eventWithWaitUntil({ data: { json: () => ({ type: 'class-start', lesson: 3, startedAt: 123456 }) } });
  worker.listeners.get('push')(event);
  await event.done();
  assert.equal(received.length, 1);
  assert.equal(received[0].type, 'CHOROKI_PUSH_RECEIVED');
  assert.equal(received[0].lesson, 3);
  assert.equal(received[0].startedAt, 123456);
  assert.equal(worker.notifications.length, 0);
});

test('탭이 닫혔을 때 개인정보 없는 짧은 알림을 보이고 기존 학생 탭을 연다', async () => {
  const hiddenClient = {
    id: 'linked-tab', url: 'https://classroom.example.test/#today=3&token=private-link', visibilityState: 'hidden',
    focused: false, messages: [], focus() { this.focused = true; }, postMessage(message) { this.messages.push(message); }
  };
  const worker = makeWorker({ token: 'private-link', windows: [hiddenClient] });
  const push = eventWithWaitUntil({ data: { json: () => ({ type: 'class-start', lesson: 3, startedAt: 123456 }) } });
  worker.listeners.get('push')(push);
  await push.done();
  assert.equal(worker.notifications.length, 1);
  assert.equal(worker.notifications[0].title, '수업이 시작됐어요');
  assert.deepEqual(Object.keys(worker.notifications[0].options.data).sort(), ['lesson', 'startedAt', 'type']);
  assert.equal(JSON.stringify(worker.notifications).includes('private-link'), false);

  let closed = false;
  const click = eventWithWaitUntil({ notification: { close: () => { closed = true; } } });
  worker.listeners.get('notificationclick')(click);
  await click.done();
  assert.equal(closed, true);
  assert.equal(hiddenClient.focused, true);
  assert.equal(hiddenClient.messages.length, 1);
  assert.equal(hiddenClient.messages[0].type, 'CHOROKI_OPEN_CHAT');
  assert.deepEqual(worker.opened, []);
});

test('올바른 학생 탭이 없으면 인증값 없는 앱 루트만 연다', async () => {
  const worker = makeWorker({ windows: [] });
  const click = eventWithWaitUntil({ notification: { close() {} } });
  worker.listeners.get('notificationclick')(click);
  await click.done();
  assert.deepEqual(worker.opened, ['/']);
});

test('다른 학생 링크 탭을 잘못 포커스하지 않고 앱 루트를 연다', async () => {
  const wrongStudent = {
    id: 'other-linked-tab', url: 'https://classroom.example.test/#today=3&token=student-A', visibilityState: 'hidden',
    focused: false, focus() { this.focused = true; }, postMessage() {}
  };
  const worker = makeWorker({ token: 'student-B', windows: [wrongStudent] });
  const click = eventWithWaitUntil({ notification: { close() {} } });
  worker.listeners.get('notificationclick')(click);
  await click.done();
  assert.equal(wrongStudent.focused, false);
  assert.deepEqual(worker.opened, ['/']);
});
