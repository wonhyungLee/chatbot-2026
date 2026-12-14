import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import router from './api/router.js';

test('Vercel 함수가 상태 조회와 JSON 본문을 처리하고 정적 파일 요청은 거절한다', async t => {
  const server = http.createServer(router).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  for (const path of ['/api/status', '/api/router?route=status']) {
    const result = await fetch(base + path);
    assert.equal(result.status, 200);
    assert.equal((await result.json()).solarConfigured, Boolean(process.env.UPSTAGE_API_KEY));
  }
  const result = await fetch(base + '/api/answer', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ question: '오늘 날씨 알려줘' })
  });
  assert.equal((await result.json()).mode, 'redirect');
  assert.equal((await fetch(base + '/server.mjs')).status, 404);
  assert.equal((await fetch(base + '/api/router?route=../server.mjs')).status, 404);
});
