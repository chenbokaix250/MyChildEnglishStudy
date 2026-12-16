import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const types = new Set(['open', 'checkin', 'demo', 'record', 'score', 'complete', 'word_record', 'word_score', 'word_spell', 'word_translate']);
const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' });
const uuid = /^[0-9a-f-]{36}$/i;

export function activityStore(folder) {
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(resolve(folder, 'activity.sqlite'));
  db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY, day TEXT NOT NULL, time INTEGER NOT NULL, kind TEXT NOT NULL,
      lesson INTEGER, sentence INTEGER, score INTEGER
    );
    CREATE UNIQUE INDEX IF NOT EXISTS single_checkin ON events(day) WHERE kind = 'checkin';
  `);
  if (!db.prepare('PRAGMA table_info(events)').all().some(column => column.name === 'score_version')) {
    db.exec('ALTER TABLE events ADD COLUMN score_version INTEGER');
  }
  const insert = db.prepare(`INSERT OR IGNORE INTO events
    (id, day, time, kind, lesson, sentence, score, score_version) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
  const total = db.prepare(`SELECT COUNT(DISTINCT CASE WHEN kind = 'complete' THEN lesson END) AS completed,
    COUNT(CASE WHEN kind = 'complete' THEN 1 END) AS completionAttempts,
    SUM(kind = 'checkin') AS checkedDays, SUM(kind = 'record') AS recordings,
    SUM(kind = 'demo') AS demos, SUM(kind = 'score') AS scores, ROUND(AVG(CASE WHEN kind = 'score' THEN score END)) AS average,
    SUM(kind = 'word_record') AS wordRecordings, SUM(kind = 'word_score') AS wordScores,
    SUM(kind = 'word_spell') AS spelling, SUM(kind = 'word_translate') AS translations FROM events`);
  const daily = db.prepare(`SELECT day, MAX(kind = 'checkin') AS checked, SUM(kind = 'open') AS opens,
    SUM(kind = 'demo') AS demos, SUM(kind = 'record') AS recordings, SUM(kind = 'score') AS scores,
    ROUND(AVG(CASE WHEN kind = 'score' THEN score END)) AS average,
    SUM(kind IN ('word_record', 'word_spell', 'word_translate')) AS wordAttempts, COUNT(DISTINCT CASE WHEN kind = 'complete' THEN lesson END) AS completed,
    COUNT(CASE WHEN kind = 'complete' THEN 1 END) AS completionAttempts
    FROM events GROUP BY day ORDER BY day DESC LIMIT 30`);
  const scores = db.prepare(`SELECT day, lesson, sentence, score, score_version AS scoreVersion FROM events
    WHERE kind = 'score' ORDER BY time DESC LIMIT 30`);
  const check = db.prepare("SELECT 1 FROM events WHERE day = ? AND kind = 'checkin'");

  return {
    add(event) {
      if (!event || typeof event.id !== 'string' || !uuid.test(event.id) || !types.has(event.kind)) return false;
      const { id, kind, time, lesson, sentence, score, scoreVersion, wordItem } = event;
      if (!Number.isSafeInteger(time) || time < Date.UTC(2026, 0, 1) || time > Date.now() + 300_000) return false;
      const word = kind.startsWith('word_');
      // Standalone word items use the position column with no associated lesson.
      const standalone = word && wordItem !== undefined;
      if (standalone && (lesson !== undefined || sentence !== undefined ||
          !Number.isInteger(wordItem) || wordItem < 1 || wordItem > 10)) return false;
      const hasLesson = !standalone && (word || ['demo', 'record', 'score', 'complete'].includes(kind));
      const hasSentence = word || ['demo', 'record', 'score'].includes(kind);
      const hasScore = kind === 'score' || (word && kind !== 'word_record');
      if (hasLesson && (!Number.isInteger(lesson) || lesson < 1 || lesson > 100)) return false;
      if (hasSentence && !standalone && sentence !== 1 && sentence !== 2) return false;
      if (hasScore && (!Number.isInteger(score) || score < 0 || score > 100)) return false;
      insert.run(id, date.format(time), time, kind, hasLesson ? lesson : null,
        standalone ? wordItem : hasSentence ? sentence : null, hasScore ? score : null,
        (kind === 'score' || kind === 'word_score') && scoreVersion === 2 ? 2 : null);
      return true;
    },
    today: () => !!check.get(date.format(Date.now())),
    summary: () => ({ total: total.get(), daily: daily.all(), scores: scores.all() }),
  };
}
