import pg from 'pg';
import { attachDatabasePool } from '@vercel/functions';

let pool;
let schemaReady;

function connectionOptions() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is required');
  return { connectionString, connectionTimeoutMillis: 10_000 };
}

async function transaction(work) {
  const client = await pool.connect();
  let discard = false;
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch { discard = true; }
    throw error;
  } finally {
    client.release(discard);
  }
}

async function init() {
  if (!pool) {
    pool = new pg.Pool({ ...connectionOptions(), max: 5, allowExitOnIdle: true });
    attachDatabasePool(pool);
    pool.on('error', () => console.warn('Idle database connection closed'));
  }
  schemaReady ??= transaction(async client => {
    // Cold starts may race to create the same tables.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('choroki.schema'))");
    await client.query(`CREATE TABLE IF NOT EXISTS choroki_classes (
      class_id text PRIMARY KEY,
      data jsonb NOT NULL,
      student_hashes jsonb GENERATED ALWAYS AS
        (jsonb_path_query_array(data, '$.students[*].tokenHash')) STORED
    )`);
    // Live polling locks only the current class. Lesson history grows independently.
    await client.query(`CREATE TABLE IF NOT EXISTS choroki_lesson_history (
      class_id text NOT NULL REFERENCES choroki_classes(class_id) ON DELETE CASCADE,
      session_id text NOT NULL,
      sequence_no bigint GENERATED ALWAYS AS IDENTITY,
      started_at bigint NOT NULL,
      lesson smallint NOT NULL CHECK (lesson BETWEEN 1 AND 5),
      material jsonb NOT NULL,
      PRIMARY KEY (class_id, session_id)
    )`);
    // Keep quiz totals separate from immutable lesson materials. An absent
    // row means we did not track that run, not "nobody answered".
    await client.query(`CREATE TABLE IF NOT EXISTS choroki_lesson_results (
      class_id text NOT NULL,
      session_id text NOT NULL,
      summary jsonb NOT NULL,
      PRIMARY KEY (class_id, session_id),
      FOREIGN KEY (class_id, session_id) REFERENCES choroki_lesson_history(class_id, session_id) ON DELETE CASCADE
    )`);
    // Future plans stay out of live student polling. Defer the two timetable
    // constraints until commit so a teacher can swap periods in one request.
    await client.query(`CREATE TABLE IF NOT EXISTS choroki_plans (
      class_id text NOT NULL REFERENCES choroki_classes(class_id) ON DELETE CASCADE,
      plan_id text NOT NULL,
      data jsonb NOT NULL,
      school_day text GENERATED ALWAYS AS (NULLIF(data->>'date','')) STORED,
      period smallint GENERATED ALWAYS AS ((data->>'period')::smallint) STORED,
      subject text GENERATED ALWAYS AS (data->>'subject') STORED NOT NULL,
      sequence_no smallint GENERATED ALWAYS AS ((data->>'sequence')::smallint) STORED NOT NULL,
      PRIMARY KEY (class_id, plan_id),
      UNIQUE (class_id, school_day, period) DEFERRABLE INITIALLY DEFERRED,
      UNIQUE (class_id, subject, sequence_no) DEFERRABLE INITIALLY DEFERRED,
      CHECK ((school_day IS NULL) = (period IS NULL)),
      CHECK (period BETWEEN 1 AND 12 AND sequence_no BETWEEN 1 AND 9999)
    )`);
    // Keep the existing anonymous scores separate from the teaching material.
    await client.query(`CREATE TABLE IF NOT EXISTS choroki_saved_quizzes (
      class_id text NOT NULL REFERENCES choroki_classes(class_id) ON DELETE CASCADE,
      quiz_key text NOT NULL,
      scores jsonb NOT NULL,
      PRIMARY KEY (class_id, quiz_key)
    )`);
    await client.query(`CREATE TABLE IF NOT EXISTS choroki_vapid (
      singleton boolean PRIMARY KEY CHECK (singleton),
      key_pair jsonb NOT NULL
    )`);
  }).catch(error => {
    schemaReady = undefined;
    throw error;
  });
  await schemaReady;
}

// Only used after authentication within the locked class transaction.
function classArchive(client, classId) {
  return {
    async add({ id, startedAt, lesson, material }) {
      await client.query(`INSERT INTO choroki_lesson_history
        (class_id, session_id, started_at, lesson, material)
        VALUES ($1, $2, $3, $4, $5)`, [classId, id, startedAt, lesson, JSON.stringify(material)]);
    },
    async list() {
      const result = await client.query(`SELECT session_id AS id, started_at AS "startedAt",
        lesson, material->>'title' AS title, COALESCE(material->>'subject', '') AS subject,
        material->'plan' AS plan
        FROM choroki_lesson_history WHERE class_id = $1
        ORDER BY started_at DESC, sequence_no DESC`, [classId]);
      return result.rows.map(({plan,...row}) => ({
        ...row, startedAt: Number(row.startedAt), ...(plan ? {plan} : {})
      }));
    },
    async detail(id) {
      const { rows: [row] } = await client.query(`SELECT session_id AS id, started_at AS "startedAt",
        lesson, material, summary FROM choroki_lesson_history
        LEFT JOIN choroki_lesson_results USING (class_id, session_id)
        WHERE class_id = $1 AND session_id = $2`,
        [classId, id]);
      return row && { ...row, startedAt: Number(row.startedAt) };
    },
    async saveSummary(id,summary) {
      await client.query(`INSERT INTO choroki_lesson_results (class_id, session_id, summary)
        VALUES ($1, $2, $3)
        ON CONFLICT (class_id, session_id) DO UPDATE SET summary = EXCLUDED.summary`,
        [classId, id, JSON.stringify(summary)]);
    },
    async reviewPage({exclude,from,until,subject,offset,limit}) {
      const {rows}=await client.query(`SELECT session_id AS id, started_at AS "startedAt",
        lesson, material->>'title' AS title, COALESCE(NULLIF(material->>'subject',''), '기타') AS subject,
        material->'plan' AS plan
        FROM choroki_lesson_history WHERE class_id = $1 AND session_id IS DISTINCT FROM $2
        AND ($3::bigint IS NULL OR (started_at >= $3 AND started_at < $4))
        AND ($5::text = '' OR COALESCE(NULLIF(material->>'subject',''), '기타') = $5)
        ORDER BY started_at DESC, sequence_no DESC LIMIT $6 OFFSET $7`,
        [classId,exclude,from,until,subject,limit,offset]);
      const choices=await client.query(`SELECT DISTINCT COALESCE(NULLIF(material->>'subject',''), '기타') AS subject
        FROM choroki_lesson_history WHERE class_id = $1 AND session_id IS DISTINCT FROM $2`,[classId,exclude]);
      return {history:rows.map(row=>({...row,startedAt:Number(row.startedAt)})),
        subjects:choices.rows.map(row=>row.subject)};
    },
    async planList({indexOnly=false}={}) {
      // Conflicts only need metadata. Avoid fetching every quiz on each save.
      const { rows } = await client.query(`SELECT CASE WHEN $2::boolean THEN jsonb_build_object(
        'id', plan_id, 'date', COALESCE(school_day, ''), 'period', period,
        'subject', subject, 'title', data->>'title',
        'sequence', sequence_no, 'revision', data->'revision', 'lastStartedAt', data->'lastStartedAt'
      ) ELSE data END AS plan
        FROM choroki_plans WHERE class_id = $1
        ORDER BY school_day NULLS LAST, period, subject, sequence_no`, [classId, indexOnly]);
      return rows.map(row => row.plan);
    },
    async planById(id) {
      const { rows } = await client.query(
        'SELECT data FROM choroki_plans WHERE class_id = $1 AND plan_id = $2', [classId, id]);
      return rows[0]?.data;
    },
    async planSave(plans) {
      await client.query(`INSERT INTO choroki_plans (class_id, plan_id, data)
        SELECT $1, item->>'id', item FROM jsonb_array_elements($2::jsonb) AS batch(item)
        ON CONFLICT (class_id, plan_id) DO UPDATE SET data = EXCLUDED.data`,
        [classId, JSON.stringify(plans)]);
    },
    async planDelete(id) {
      await client.query('DELETE FROM choroki_plans WHERE class_id = $1 AND plan_id = $2', [classId, id]);
    },
    async saveScores(key, scores) {
      await client.query(`INSERT INTO choroki_saved_quizzes (class_id, quiz_key, scores)
        VALUES ($1, $2, $3)
        ON CONFLICT (class_id, quiz_key) DO UPDATE SET scores = EXCLUDED.scores`,
        [classId, key, JSON.stringify(scores)]);
    },
    async takeScores(key) {
      // Move matching attempts back to the active class in this same transaction.
      const { rows } = await client.query(
        'DELETE FROM choroki_saved_quizzes WHERE class_id = $1 AND quiz_key = $2 RETURNING scores',
        [classId, key]);
      return rows[0]?.scores;
    }
  };
}

export async function withClassTransaction({ classId, tokenHash, create, all }, callback) {
  await init();
  return transaction(async client => {
    // A row lock alone cannot protect the class limit when there are no rows yet.
    if (create) await client.query("SELECT pg_advisory_xact_lock(hashtext('choroki.create'))");
    let rows = [];
    if (all || create) {
      ({ rows } = await client.query('SELECT class_id, data FROM choroki_classes ORDER BY class_id FOR UPDATE'));
    } else if (classId) {
      ({ rows } = await client.query('SELECT class_id, data FROM choroki_classes WHERE class_id = $1 FOR UPDATE', [classId]));
    } else if (tokenHash) {
      ({ rows } = await client.query('SELECT class_id, data FROM choroki_classes WHERE student_hashes ? $1 ORDER BY class_id FOR UPDATE', [tokenHash]));
    }

    const classes = Object.create(null);
    const before = new Map();
    for (const { class_id, data } of rows) {
      classes[class_id] = data;
      before.set(class_id, JSON.stringify(data));
    }
    // A student never supplies a class id. Bind only to the record matched
    // by their link in this transaction and expose only required operations.
    function studentArchive(record) {
      if (!tokenHash || !record || classes[record.classId] !== record ||
          !record.students.some(student => student.tokenHash === tokenHash)) throw new Error('Invalid student archive');
      const { reviewPage, detail, saveSummary } = classArchive(client, record.classId);
      return { reviewPage, detail, saveSummary };
    }
    const result = await callback({ version: 1, classes, archive: classId && classArchive(client, classId), studentArchive });
    for (const id of before.keys()) {
      if (!Object.hasOwn(classes, id)) await client.query('DELETE FROM choroki_classes WHERE class_id = $1', [id]);
    }
    for (const [id, record] of Object.entries(classes)) {
      const data = JSON.stringify(record);
      if (before.get(id) === data) continue;
      if (before.has(id)) {
        await client.query('UPDATE choroki_classes SET data = $2 WHERE class_id = $1', [id, data]);
      } else {
        if (!create || record.classId !== id) throw new Error('Unexpected class insertion');
        await client.query('INSERT INTO choroki_classes (class_id, data) VALUES ($1, $2)', [id, data]);
      }
    }
    return result;
  });
}

export async function getOrCreateVapid(createKeys) {
  await init();
  // This cold-start lookup can run inside a class transaction. A separate connection
  // avoids waiting on a full pool of requests that already hold class locks.
  const client = new pg.Client(connectionOptions());
  try {
    await client.connect();
    const read = async () => (await client.query('SELECT key_pair FROM choroki_vapid WHERE singleton')).rows[0]?.key_pair;
    const existing = await read();
    if (existing) return existing;
    await client.query('INSERT INTO choroki_vapid (singleton, key_pair) VALUES (true, $1) ON CONFLICT DO NOTHING', [createKeys()]);
    return await read();
  } finally {
    await client.end();
  }
}
