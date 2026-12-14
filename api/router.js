import { createHash } from 'node:crypto';
import { ipAddress, waitUntil } from '@vercel/functions';
import { classContext, handleRequest } from '../server.mjs';
import { getOrCreateVapid, withClassTransaction } from '../postgres.mjs';

const hash = value => createHash('sha256').update(value).digest('hex');

function classScope(path, method, body) {
  if (path === '/api/classes' && method === 'POST') return { create: true };
  const match = path.match(/^\/api\/classes\/([\w-]{20,40})(?:\/|$)/);
  if (match) return { classId: match[1] };
  if (path.startsWith('/api/student/')) {
    if (typeof body?.token !== 'string' || body.token.length < 40 || body.token.length > 80) return {};
    return { tokenHash: hash(body.token), all: path === '/api/student/push' && body.action === 'subscribe' };
  }
  // Ordinary chat should never hold a database lock while waiting for Solar.
  if (path === '/api/answer' && typeof body?.studentToken === 'string' &&
      body.studentToken.length >= 40 && body.studentToken.length <= 80) {
    return { tokenHash: hash(body.studentToken) };
  }
  return null;
}

async function removeExpired(classId, number, endpoint) {
  return withClassTransaction({ classId }, db => {
    const student = db.classes[classId]?.students.find(item => item.number === number);
    if (student) student.pushSubscriptions = (student.pushSubscriptions || []).filter(s => s.endpoint !== endpoint);
  });
}

// Live sessions and practice questions belong to a class, not a particular warm instance.
async function runWithClass(db, request, response) {
  const context = {
    db, getOrCreateVapid, removeExpired, afterCommit: [],
    liveSessions: new Map(), studentPractices: new Map()
  };
  const now = Date.now();
  for (const record of Object.values(db.classes)) {
    if (record.live?.expiresAt > now) context.liveSessions.set(record.classId, record.live);
    for (const [id, item] of record.practices || []) {
      if (item.expiresAt > now) context.studentPractices.set(id, item);
    }
  }
  await classContext.run(context, () => handleRequest(request, response));
  for (const record of Object.values(db.classes)) {
    const live = context.liveSessions.get(record.classId);
    if (live) record.live = live;
    else delete record.live;
    const hashes = new Set(record.students.map(s => s.tokenHash));
    const practices = [...context.studentPractices].filter(([, item]) => hashes.has(item.tokenHash));
    if (practices.length) record.practices = practices;
    else delete record.practices;
  }
  return () => classContext.run(context, () => {
    for (const notify of context.afterCommit) waitUntil(notify());
  });
}

export default async function router(req, res) {
  const url = new URL(req.url, 'https://localhost');
  if (url.pathname === '/api/router') {
    const route = url.searchParams.get('route') || '';
    if (!/^[\w/-]+$/.test(route)) return res.writeHead(404).end();
    url.pathname = '/api/' + route;
  }
  if (!url.pathname.startsWith('/api/')) return res.writeHead(404).end();
  url.searchParams.delete('route');

  // Vercel may have parsed the body already. Replay it once for the existing Node routes.
  let body, raw;
  try {
    body = req.body;
    if (body === undefined) {
      const chunks = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      raw = Buffer.concat(chunks).toString('utf8');
    } else {
      raw = typeof body === 'string' || Buffer.isBuffer(body) ? String(body) : JSON.stringify(body);
    }
    if (Buffer.byteLength(raw) > 100_000) return res.writeHead(413).end();
    body = JSON.parse(raw || '{}');
  } catch {
    return res.writeHead(400).end();
  }
  const request = {
    method: req.method, url: url.pathname + url.search, headers: req.headers, socket: req.socket,
    clientIp: ipAddress(new Headers(req.headers)), async *[Symbol.asyncIterator]() { yield raw; }
  };
  try {
    const scope = classScope(url.pathname, req.method, body);
    if (!scope) return await handleRequest(request, res);
    // Do not acknowledge a quiz attempt until COMMIT has succeeded.
    const reply = {
      writeHead(status, headers) { this.status = status; this.headers = headers; },
      end(data) { this.data = data; }
    };
    let proposal;
    request.deferPlan=request.deferAnswer=work=>{proposal=work;};
    request.withChat=work=>withClassTransaction(scope,db=>work(db));
    const afterCommit = await withClassTransaction(scope, db => runWithClass(db, request, reply));
    afterCommit();
    if(proposal)await proposal();
    res.writeHead(reply.status, reply.headers);
    res.end(reply.data);
  } catch (error) {
    console.error('Request failed', error.code || error.name);
    res.writeHead(503, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ error: '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.' }));
  }
}
