#!/usr/bin/env node
// Mashqlar end-to-end check against a running server (use a test database).
// Usage: BASE=http://localhost:3000 OWNER_PASSWORD=... node scripts/smoke-exercises.mjs
const BASE = (process.env.BASE || 'http://localhost:3000') + '/api';
const OWNER_PASSWORD = process.env.OWNER_PASSWORD;
if (!OWNER_PASSWORD) { console.error('Set OWNER_PASSWORD'); process.exit(1); }
const phone = '+99891' + String(Date.now()).slice(-7);
let failures = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`); if (!ok) failures++; };

async function call(method, path, body, cookie) {
  const res = await fetch(`${BASE}/${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(cookie ? { cookie: `el_session=${cookie}` } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const set = res.headers.get('set-cookie') || '';
  return { status: res.status, json: await res.json().catch(() => ({})), cookie: set.match(/el_session=([^;]+)/)?.[1] };
}

const owner = await call('POST', 'auth/login', { loginInput: process.env.OWNER_USERNAME || 'jasurbek', password: OWNER_PASSWORD });
check('owner logs in', owner.status === 200 && !!owner.cookie);
const oc = owner.cookie;

const questions = [
  { type: 'mcq', prompt: 'What is the capital of Uzbekistan?', options: ['Samarkand', 'Tashkent', 'Bukhara', 'Namangan'], correct: 1, explanation: 'Toshkent — poytaxt.' },
  { type: 'gap', prompt: 'She ___ to school every day.', correct: 'goes', explanation: 'Present simple, third person.' },
  { type: 'short', prompt: 'Describe your daily routine.', correct: '' }
];
let r = await call('POST', 'exercises', { skill: 'reading', level: 'B1', title: 'Smoke mashq', instructions: 'Javob bering', passage: 'Text here.', questions, status: 'draft' }, oc);
check('owner saves a draft', r.status === 200 && r.json.exercise?.status === 'draft', r.json.message);
const exId = r.json.exercise?.id;

r = await call('POST', 'exercises', { skill: 'reading', level: 'B1', title: 'Bad', questions: [{ type: 'mcq', prompt: 'x', options: ['a'], correct: 0 }] }, oc);
check('invalid MCQ (one option) is rejected', r.status === 400, r.json.message);
r = await call('POST', 'exercises', { skill: 'reading', level: 'B1', title: 'Bad2', questions: [{ type: 'gap', prompt: 'no blank here', correct: 'x' }] }, oc);
check('gap without ___ is rejected', r.status === 400, r.json.message);
r = await call('POST', 'exercises', { skill: 'listening', level: 'B1', title: 'Bad3', audioUrl: 'javascript:alert(1)', questions }, oc);
check('non-http audio URL is rejected', r.status === 400, r.json.message);

const student = await call('POST', 'auth/register', { name: 'Mashq', surname: 'Talaba', identifier: phone, password: 'studentpass1', track: 'general' });
check('student registers', student.status === 200 && !!student.cookie, student.json.message);
const sc = student.cookie;

let db = await call('GET', 'db/all', null, sc);
check('draft is hidden from the student', !(db.json.data.exercises || []).some((e) => e.id === exId));

r = await call('POST', 'exercises', { id: exId, skill: 'reading', level: 'B1', title: 'Smoke mashq', instructions: 'Javob bering', passage: 'Text here.', questions, status: 'published' }, oc);
check('owner publishes the exercise', r.status === 200 && r.json.exercise?.status === 'published');

db = await call('GET', 'db/all', null, sc);
const seen = (db.json.data.exercises || []).find((e) => e.id === exId);
check('student sees the published exercise', !!seen);
const leaked = JSON.stringify(seen || {}).includes('correct') || JSON.stringify(seen || {}).includes('explanation');
check('student copy has no answer keys or explanations', !!seen && !leaked);

r = await call('POST', 'exercises/submit', { exerciseId: exId, answers: { q1: 1, q2: 'goes', q3: 'I wake up at seven.' } }, sc);
check('submission is graded on the server', r.status === 200 && r.json.attempt?.score === 2 && r.json.attempt?.maxScore === 2, `score ${r.json.attempt?.score}/${r.json.attempt?.maxScore}`);
check('short answer is not auto-graded', r.json.results?.[2]?.graded === false);
check('ungraded short answer does not expose an owner reference answer or explanation', r.json.results?.[2]?.expected === null && r.json.results?.[2]?.explanation === '');

r = await call('POST', 'exercises/submit', { exerciseId: exId, answers: { q1: 0, q2: 'went' } }, sc);
check('server rejects an incomplete exercise instead of storing a misleading attempt', r.status === 400 && r.json.code === 'INCOMPLETE_EXERCISE');

r = await call('POST', 'exercises/submit', { exerciseId: exId, answers: { q1: 0, q2: 'went', q3: 'I usually study after school.' } }, sc);
check('wrong answers score 0 and reveal the expected answer', r.json.attempt?.score === 0 && r.json.results?.[0]?.expected === 1);

r = await call('POST', 'exercises/submit', { exerciseId: exId, answers: { q1: 0, q2: '  GOES. ', q3: 'I practise English every day.' } }, sc);
check('gap answer ignores case, spaces and final punctuation', r.json.results?.[1]?.correct === true);

const grammar = await call('POST', 'exercises', {
  skill: 'grammar', track: 'general', level: 'B1', title: 'Present perfect amaliyoti', passage: 'Present perfect: have/has + past participle.', status: 'published',
  questions: [{ type: 'gap', prompt: 'She ___ already finished.', correct: 'has', explanation: 'She bilan has ishlatiladi.' }]
}, oc);
check('owner publishes a grammar exercise', grammar.status === 200 && grammar.json.exercise?.skill === 'grammar', grammar.json.message);
const grammarId = grammar.json.exercise?.id;
r = await call('POST', 'exercises/submit', { exerciseId: grammarId, answers: { q1: 'HAS.' } }, sc);
check('grammar answer is normalized and graded server-side', r.status === 200 && r.json.attempt?.skill === 'grammar' && r.json.attempt?.score === 1);
const ieltsStudent = await call('POST', 'auth/register', { name: 'IELTS', surname: 'Talaba', identifier: `ielts-${Date.now()}@test.local`, password: 'studentpass1', track: 'ielts' });
check('IELTS student registers for track isolation', ieltsStudent.status === 200 && !!ieltsStudent.cookie);
const ieltsDb = await call('GET', 'db/all', null, ieltsStudent.cookie);
check('other track cannot see General grammar exercise', !(ieltsDb.json.data.exercises || []).some((e) => e.id === grammarId));
r = await call('POST', 'exercises/submit', { exerciseId: grammarId, answers: { q1: 'has' } }, ieltsStudent.cookie);
check('server blocks direct cross-track exercise submission', r.status === 403);

const translation = await call('POST', 'exercises', {
  skill: 'translation', track: 'general', level: 'B1', title: 'Kundalik tarjima', passage: 'Translate the ideas without changing their meaning.', status: 'published',
  questions: [
    { type: 'gap', prompt: '“Men har kuni o‘qiyman” — I ___ every day.', correct: 'study' },
    { type: 'short', prompt: 'Translate: Learning a language takes patience.', correct: 'Til o‘rganish sabr talab qiladi.' }
  ]
}, oc);
check('owner publishes a translation exercise', translation.status === 200 && translation.json.exercise?.skill === 'translation', translation.json.message);
const translationId = translation.json.exercise?.id;
r = await call('POST', 'exercises/submit', { exerciseId: translationId, answers: { q1: 'study', q2: 'Til o‘rganish sabr talab qiladi.' } }, sc);
check('translation keeps exact items server-graded and open text manual', r.status === 200 && r.json.attempt?.score === 1 && r.json.results?.[1]?.graded === false);
check('open translation does not leak its reference text', r.json.results?.[1]?.expected === null && r.json.results?.[1]?.explanation === '');

db = await call('GET', 'db/all', null, sc);
const mine = (db.json.data.exerciseAttempts || []).filter((a) => a.exerciseId === exId);
check('student sees own attempts', mine.length === 3, `${mine.length} attempts`);

const anon = await call('GET', 'db/all');
check('anonymous visitor sees no attempts and no drafts', (anon.json.data.exerciseAttempts || []).length === 0 && !(anon.json.data.exercises || []).some((e) => e.status === 'draft'));

r = await call('POST', 'exercises/submit', { exerciseId: 'nope', answers: {} }, sc);
check('unknown exercise is rejected', r.status === 404);

r = await call('POST', 'ai/generate-exercises', { sourceText: 'x'.repeat(60), skill: 'reading', level: 'B1' }, oc);
check('AI generation reports missing key clearly', r.status === 503 && r.json.code === 'AI_NOT_CONFIGURED', r.json.message);

const transcript = 'Private listening transcript ' + Date.now();
const listening = await call('POST', 'exercises', {
  skill: 'listening', level: 'B1', title: 'Listening transcript fixture', passage: transcript,
  audioUrl: 'https://example.test/audio.mp3', status: 'published',
  questions: [{ type: 'mcq', prompt: 'What was said?', options: ['One', 'Two'], correct: 0 }]
}, oc);
check('owner creates listening exercise', listening.status === 200);
const listeningId = listening.json.exercise?.id;
const other = await call('POST', 'auth/register', { name: 'Other', surname: 'Listener', identifier: `other-${Date.now()}@test.local`, password: 'studentpass1' });
check('second student registers', other.status === 200 && !!other.cookie);
const projectedListening = async (cookie) => (await call('GET', 'db/all', null, cookie)).json.data.exercises.find((e) => e.id === listeningId);
check('owner sees original transcript', (await projectedListening(oc))?.passage === transcript);
check('student cannot read transcript before submission', (await projectedListening(sc))?.passage === '');
check('other student cannot read transcript before submission', (await projectedListening(other.cookie))?.passage === '');
check('guest cannot read transcript', (await projectedListening(undefined))?.passage === '');
const listened = await call('POST', 'exercises/submit', { exerciseId: listeningId, answers: { q1: 0 } }, sc);
check('listening submission is graded', listened.status === 200 && listened.json.attempt?.score === 1);
check('student can review transcript after submission', (await projectedListening(sc))?.passage === transcript);
check('other student still cannot read transcript', (await projectedListening(other.cookie))?.passage === '');
await call('DELETE', `exercises/${listeningId}`, null, oc);
await call('DELETE', `exercises/${grammarId}`, null, oc);
await call('DELETE', `exercises/${translationId}`, null, oc);

r = await call('DELETE', `exercises/${exId}`, null, oc);
check('owner deletes the exercise', r.status === 200);
db = await call('GET', 'db/all', null, sc);
check('deleted exercise disappears', !(db.json.data.exercises || []).some((e) => e.id === exId));

console.log(failures ? `\n${failures} check(s) failed` : '\nAll Mashqlar checks passed');
process.exit(failures ? 1 : 0);
