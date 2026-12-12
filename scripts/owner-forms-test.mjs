// Owner forms and the student view of their results. LOCAL ONLY (creates throwaway data in the local database).
// Usage: BASE_URL=http://localhost:3100 OWNER_USERNAME=jasurbek OWNER_PASSWORD=... node scripts/owner-forms-test.mjs
const base = process.env.BASE_URL || 'http://localhost:3100';
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) { console.error('Refusing to run: BASE_URL must be a local server.'); process.exit(2); }
let failures = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); if (!ok) failures++; };
const cookieOf = (r) => (r.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ');
const call = async (who, method, path, body) => {
  const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(who ? { cookie: who } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { s: r.status, b: await r.json().catch(() => ({})) };
};
const email = `forms-${Date.now()}@test.local`;
const stuRes = await fetch(base + '/api/auth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Forms', surname: 'Test', identifier: email, email, password: 'Str0ng-Pass-123!', region: 'Toshkent' }) });
const S = cookieOf(stuRes);
const ownerRes = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ loginInput: process.env.OWNER_USERNAME || 'jasurbek', password: process.env.OWNER_PASSWORD || '' }) });
const O = cookieOf(ownerRes);
if (!S || !O) { console.error('sign-in failed (set OWNER_PASSWORD)'); process.exit(1); }

// FAQ: save, hidden item stays hidden from students, HTML stays text
const tag = `faq-${Date.now()}`;
const saved = await call(O, 'POST', '/api/owner/faqs', { faqs: [{ question: `Ko'rinadigan ${tag}?`, answer: '<b>Ha</b>', isVisible: true }, { question: `Yashirin ${tag}?`, answer: 'yo\'q', isVisible: false }, { question: '', answer: 'bo\'sh savol tashlanadi' }] });
check('FAQ saved, empty question dropped', saved.s === 200 && saved.b.faqs.length === 2, String(saved.s));
const stuView = (await call(S, 'GET', '/api/db/all')).b.data;
const visible = (stuView.faqs || []).filter((f) => f.question.includes(tag));
check('student gets the visible FAQ', visible.some((f) => f.question.startsWith("Ko'rinadigan")));
check('hidden FAQ still hidden from students', !JSON.stringify(stuView.faqs || []).includes('Yashirin ' + tag) || (stuView.faqs || []).every((f) => f.isVisible !== false));
check('anonymous cannot save FAQ', (await call(null, 'POST', '/api/owner/faqs', { faqs: [] })).s === 401);
check('student cannot save FAQ', (await call(S, 'POST', '/api/owner/faqs', { faqs: [] })).s === 403);
await call(O, 'POST', '/api/owner/faqs', { faqs: [] });

// Tickets: student asks, owner replies, student sees the reply
const t = await call(S, 'POST', '/api/support-tickets', { userName: 'Forms Test', userPhone: '+998901112233', message: 'Savolim bor ' + tag, category: 'kurs' });
check('ticket created', t.s === 200 && t.b.ticket?.id);
const tid = t.b.ticket.id;
check('empty reply refused', (await call(O, 'POST', '/api/support-tickets/reply', { ticketId: tid, replyText: '   ' })).s === 400);
check('object reply refused', (await call(O, 'POST', '/api/support-tickets/reply', { ticketId: tid, replyText: { x: 1 } })).s === 400);
check('student cannot reply to tickets', (await call(S, 'POST', '/api/support-tickets/reply', { ticketId: tid, replyText: 'o‘zimga' })).s === 403);
const rep = await call(O, 'POST', '/api/support-tickets/reply', { ticketId: tid, replyText: 'Javob ' + tag });
check('owner reply saved', rep.s === 200 && rep.b.ticket.status === 'answered');
const mine = (await call(S, 'GET', '/api/db/all')).b.data.supportTickets || [];
check('student sees the reply on their ticket', mine.some((x) => x.id === tid && x.replyText === 'Javob ' + tag));

// Promo codes: format, duplicate, hidden from students, delete
const code = 'TEST' + String(Date.now()).slice(-6);
check('bad promo code refused', (await call(O, 'POST', '/api/owner/promo-codes', { code: 'x y' })).s === 400);
const pc = await call(O, 'POST', '/api/owner/promo-codes', { code, planDiscounts: { start: 10 }, maxUses: 5, active: true });
check('promo created', pc.s === 200 || pc.s === 201, String(pc.s));
check('duplicate promo refused', (await call(O, 'POST', '/api/owner/promo-codes', { code })).s === 409);
check('promo codes are not in the student view', !JSON.stringify((await call(S, 'GET', '/api/db/all')).b.data.promoCodes || []).includes(code));
const ownerView = (await call(O, 'GET', '/api/db/all')).b.data.promoCodes || [];
const created = ownerView.find((p) => p.code === code);
check('owner sees the promo', Boolean(created));
if (created) check('promo deleted', (await call(O, 'POST', '/api/owner/promo-codes/delete', { id: created.id })).s === 200);

// Audit log: owner actions are recorded and students cannot read them
const audit = (await call(O, 'GET', '/api/db/all')).b.data.auditLogs || [];
check('audit log records owner actions', audit.some((a) => /FAQ|REPLY|PROMO/i.test(a.action)));
check('students get no audit log', ((await call(S, 'GET', '/api/db/all')).b.data.auditLogs || []).length === 0);

// XP/EduCoin awards are atomic: a retry with stale observed values must not apply twice.
const ownerDbForAward = (await call(O, 'GET', '/api/db/all')).b.data;
const awardStudent = (ownerDbForAward.users || []).find((user) => user.email === email);
if (awardStudent) {
  const award = { id: awardStudent.id, xpDelta: 7, coinsDelta: 3, expectedXp: awardStudent.xp || 0, expectedPoints: awardStudent.points || 0, expectedCoins: awardStudent.coins || 0, reason: 'Owner form fixture' };
  check('student cannot award own XP or EduCoin', (await call(S, 'POST', '/api/owner/students/award', award)).s === 403);
  const firstAward = await call(O, 'POST', '/api/owner/students/award', award);
  check('owner award updates XP, points and EduCoin once', firstAward.s === 200 && firstAward.b.user?.xp === award.expectedXp + 7 && firstAward.b.user?.points === award.expectedPoints + 7 && firstAward.b.user?.coins === award.expectedCoins + 3);
  check('repeated award with stale values is rejected', (await call(O, 'POST', '/api/owner/students/award', award)).s === 409);
  const restoreAward = await call(O, 'POST', '/api/owner/students/award', { id: awardStudent.id, xpDelta: -7, coinsDelta: -3, expectedXp: award.expectedXp + 7, expectedPoints: award.expectedPoints + 7, expectedCoins: award.expectedCoins + 3, reason: 'Fixture restore' });
  check('award fixture values restored', restoreAward.s === 200 && restoreAward.b.user?.xp === award.expectedXp && restoreAward.b.user?.points === award.expectedPoints && restoreAward.b.user?.coins === award.expectedCoins);
  check('profile rejects object-valued name', (await call(S, 'POST', '/api/student/profile', { id: awardStudent.id, name: { injected: true } })).s === 400);
  check('profile rejects malformed Telegram username', (await call(S, 'POST', '/api/student/profile', { id: awardStudent.id, telegramUsername: 'bad username!' })).s === 400);
  const anotherEmail = (ownerDbForAward.users || []).find((user) => user.id !== awardStudent.id && user.email)?.email;
  if (anotherEmail) check('profile rejects another account email', (await call(S, 'POST', '/api/student/profile', { id: awardStudent.id, email: anotherEmail })).s === 409);
  const profileAfterReject = (await call(S, 'GET', '/api/db/all')).b.data.users.find((user) => user.id === awardStudent.id);
  check('rejected profile input leaves identity unchanged', profileAfterReject?.name === awardStudent.name && profileAfterReject?.telegramUsername === awardStudent.telegramUsername);
  check('owner student editor rejects object name', (await call(O, 'POST', '/api/owner/students/update', { id: awardStudent.id, name: { injected: true } })).s === 400);
  check('owner student editor rejects unknown VIP tier', (await call(O, 'POST', '/api/owner/students/update', { id: awardStudent.id, vipTier: 'fixture-unknown' })).s === 400);
  check('legacy VIP editor rejects unknown tier', (await call(O, 'POST', '/api/users/update-vip', { userId: awardStudent.id, vipTier: 'fixture-unknown', durationDays: 30 })).s === 400);
  check('legacy VIP editor rejects invalid duration', (await call(O, 'POST', '/api/users/update-vip', { userId: awardStudent.id, vipTier: awardStudent.vipTier || 'free', durationDays: -1 })).s === 400);
  check('book editor rejects active-scheme PDF URL', (await call(O, 'POST', '/api/books', { title: 'Unsafe fixture', author: 'Fixture', category: 'ielts', level: 'B2', pageCount: 10, requiredVIP: 'free', coverUrl: 'https://example.com/cover.jpg', pdfUrl: 'javascript:alert(1)', description: 'Fixture only', pages: [] })).s === 400);
  check('book editor rejects credential-bearing HTTPS URL', (await call(O, 'POST', '/api/books', { title: 'Unsafe credential fixture', author: 'Fixture', category: 'ielts', level: 'B2', pageCount: 10, requiredVIP: 'free', coverUrl: 'https://user:pass@example.com/cover.jpg', pdfUrl: '', description: 'Fixture only', pages: [] })).s === 400);
  check('book editor rejects backslash external path', (await call(O, 'POST', '/api/books', { title: 'Unsafe path fixture', author: 'Fixture', category: 'ielts', level: 'B2', pageCount: 10, requiredVIP: 'free', coverUrl: '/\\example.com/cover.jpg', pdfUrl: '', description: 'Fixture only', pages: [] })).s === 400);
  check('book editor rejects malformed internal pages', (await call(O, 'POST', '/api/books', { title: 'Malformed fixture', author: 'Fixture', category: 'ielts', level: 'B2', pageCount: 10, requiredVIP: 'free', coverUrl: 'https://example.com/cover.jpg', pdfUrl: '', description: 'Fixture only', pages: [{ pageNumber: -1, content: '' }] })).s === 400);
  check('shop editor rejects duplicate product IDs', (await call(O, 'POST', '/api/owner/shop-items', { items: [{ id: 'duplicate', title: 'A', category: 'badge', pricePoints: 1, description: '', icon: 'A' }, { id: 'duplicate', title: 'B', category: 'badge', pricePoints: 1, description: '', icon: 'B' }] })).s === 400);
  check('shop editor rejects active-scheme file URL', (await call(O, 'POST', '/api/owner/shop-items', { items: [{ id: 'unsafe-file', title: 'Unsafe', category: 'book', pricePoints: 1, description: '', icon: '📚', fileUrl: 'javascript:alert(1)' }] })).s === 400);
  check('review editor rejects invalid moderation state', (await call(O, 'POST', '/api/owner/reviews', { action: 'status', id: (ownerDbForAward.reviews || [])[0]?.id || 'missing-review', status: 'published-script' })).s >= 400);
  check('FAQ editor rejects object-valued question', (await call(O, 'POST', '/api/owner/faqs', { faqs: [{ id: 'unsafe-faq', question: { injected: true }, answer: 'answer' }] })).s === 400);
  check('course editor rejects object-valued title', (await call(O, 'POST', '/api/courses', { title: { injected: true }, level: 'ielts', track: 'ielts', price: 0 })).s === 400);
  check('course editor rejects invalid price', (await call(O, 'POST', '/api/courses', { title: 'Invalid fixture', level: 'ielts', track: 'ielts', price: -1 })).s === 400);
  const existingCourse = (ownerDbForAward.courses || [])[0];
  if (existingCourse) {
    check('course editor rejects immutable identity fields', (await call(O, 'PUT', `/api/courses/${encodeURIComponent(existingCourse.id)}`, { id: 'forged-course-id', title: existingCourse.title })).s === 400);
    check('course editor rejects invalid update price', (await call(O, 'PUT', `/api/courses/${encodeURIComponent(existingCourse.id)}`, { price: -1 })).s === 400);
    const courseAfterReject = (await call(O, 'GET', '/api/db/all')).b.data.courses.find((course) => course.id === existingCourse.id);
    check('rejected course update preserves catalog record', courseAfterReject?.title === existingCourse.title && courseAfterReject?.price === existingCourse.price);
  }
  const existingLesson = (ownerDbForAward.lessons || [])[0];
  if (existingLesson) {
    check('lesson editor rejects immutable identity fields', (await call(O, 'PUT', `/api/lessons/${encodeURIComponent(existingLesson.id)}`, { id: 'forged-lesson-id' })).s === 400);
    check('lesson editor rejects active-scheme video URL', (await call(O, 'PUT', `/api/lessons/${encodeURIComponent(existingLesson.id)}`, { videoUrl: 'javascript:alert(1)' })).s === 400);
    check('lesson editor rejects negative duration', (await call(O, 'PUT', `/api/lessons/${encodeURIComponent(existingLesson.id)}`, { durationMinutes: -1 })).s === 400);
  }
  check('lesson creator rejects missing course', (await call(O, 'POST', '/api/lessons', { courseId: 'missing-course', title: 'Invalid fixture' })).s === 400);
  const existingTest = (ownerDbForAward.tests || [])[0];
  if (existingTest) {
    check('test editor rejects immutable identity fields', (await call(O, 'PUT', `/api/tests/${encodeURIComponent(existingTest.id)}`, { id: 'forged-test-id' })).s === 400);
    check('test editor rejects negative duration', (await call(O, 'PUT', `/api/tests/${encodeURIComponent(existingTest.id)}`, { durationMinutes: -1 })).s === 400);
    check('question creator rejects duplicate options', (await call(O, 'POST', '/api/questions', { testId: existingTest.id, prompt: 'Duplicate fixture?', options: ['same', 'same'], correctAnswerIndex: 0 })).s === 400);
    check('question creator rejects missing answer option', (await call(O, 'POST', '/api/questions', { testId: existingTest.id, prompt: 'Index fixture?', options: ['A', 'B'], correctAnswerIndex: 2 })).s === 400);
  }
  check('question creator rejects missing test', (await call(O, 'POST', '/api/questions', { testId: 'missing-test', prompt: 'Invalid fixture?', options: ['A', 'B'], correctAnswerIndex: 0 })).s === 400);
  const existingResult = (ownerDbForAward.studentResults || [])[0];
  if (existingResult) {
    check('result editor rejects immutable identity fields', (await call(O, 'PUT', `/api/student-results/${encodeURIComponent(existingResult.id)}`, { id: 'forged-result-id' })).s === 400);
    check('result editor rejects active-scheme photo URL', (await call(O, 'PUT', `/api/student-results/${encodeURIComponent(existingResult.id)}`, { photoUrl: 'javascript:alert(1)' })).s === 400);
    check('result editor rejects object student name', (await call(O, 'PUT', `/api/student-results/${encodeURIComponent(existingResult.id)}`, { studentName: { injected: true } })).s === 400);
  }
  check('missing course delete returns not found', (await call(O, 'DELETE', '/api/courses/fixture-missing-course')).s === 404);
  check('missing lesson delete returns not found', (await call(O, 'DELETE', '/api/lessons/fixture-missing-lesson')).s === 404);
  check('missing test delete returns not found', (await call(O, 'DELETE', '/api/tests/fixture-missing-test')).s === 404);
  check('missing question delete returns not found', (await call(O, 'DELETE', '/api/questions/fixture-missing-question')).s === 404);
  check('missing result delete returns not found', (await call(O, 'DELETE', '/api/student-results/fixture-missing-result')).s === 404);
  check('missing student delete returns not found', (await call(O, 'DELETE', '/api/owner/students/fixture-missing-student')).s === 404);
  check('reading editor rejects empty passage catalog', (await call(O, 'POST', '/api/reading-tests', { title: 'Invalid fixture', track: 'ielts', durationMinutes: 10, passages: [] })).s === 400);
  check('reading editor rejects invalid track', (await call(O, 'POST', '/api/reading-tests', { title: 'Invalid fixture', track: 'paid-track', durationMinutes: 10, passages: [{}] })).s === 400);
  check('missing reading test delete returns not found', (await call(O, 'DELETE', '/api/reading-tests/fixture-missing-reading')).s === 404);
  const observedBalance = awardStudent.balance || 0;
  check('owner student editor rejects stale balance', (await call(O, 'POST', '/api/owner/students/update', { id: awardStudent.id, balance: observedBalance, expectedBalance: observedBalance + 1, balanceReason: 'stale fixture' })).s === 409);
  const studentAfterOwnerReject = (await call(O, 'GET', '/api/db/all')).b.data.users.find((user) => user.id === awardStudent.id);
  check('rejected owner edit preserves student balance and tier', studentAfterOwnerReject?.balance === awardStudent.balance && studentAfterOwnerReject?.vipTier === awardStudent.vipTier);
}

// Site Builder must not delete News/Books and other rows that its editor hides.
const sectionsBefore = (await call(O, 'GET', '/api/db/all')).b.data.siteSections || [];
if (sectionsBefore.length > 1) {
  check('partial Site Builder save rejected', (await call(O, 'PUT', '/api/site-sections', sectionsBefore.slice(0, 1))).s === 400);
  check('student cannot edit Site Builder', (await call(S, 'PUT', '/api/site-sections', sectionsBefore)).s === 403);
  check('all site sections survived rejected save', (await call(O, 'GET', '/api/db/all')).b.data.siteSections.length === sectionsBefore.length);
  const updated = sectionsBefore.map((section, index) => index === 0 ? { ...section, title: section.title + ' fixture' } : section);
  const published = await call(O, 'PUT', '/api/site-sections', updated);
  check('full Site Builder save keeps hidden sections', published.s === 200 && published.b.sections.length === sectionsBefore.length && published.b.sections[0].title.endsWith('fixture'));
  check('original site sections restored in fixture', (await call(O, 'PUT', '/api/site-sections', sectionsBefore)).s === 200);
}

// Appearance and Telegram settings reject unknown references without changing live configuration.
const settingsBefore = (await call(O, 'GET', '/api/db/all')).b.data;
const themeBefore = settingsBefore.siteTheme;
check('unknown platform theme rejected', (await call(O, 'POST', '/api/owner/site-theme', { activeBackground: 'fixture-unknown-theme' })).s === 400);
check('platform theme survives rejected save', JSON.stringify((await call(O, 'GET', '/api/db/all')).b.data.siteTheme) === JSON.stringify(themeBefore));
const botBefore = settingsBefore.telegramBotSettings;
check('unknown Telegram bonus lesson rejected', (await call(O, 'POST', '/api/owner/bot-settings', { botSettings: { channelLessonId: 'fixture-missing-lesson' } })).s === 400);
check('Telegram settings reject mass-assignment fields', (await call(O, 'POST', '/api/owner/bot-settings', { botSettings: { ownerTelegramId: 'forged-owner-id' } })).s === 400);
check('Telegram settings reject object-valued text', (await call(O, 'POST', '/api/owner/bot-settings', { botSettings: { cardHolder: { injected: true } } })).s === 400);
check('Telegram settings reject invalid deposit limits', (await call(O, 'POST', '/api/owner/bot-settings', { botSettings: { minDepositAmount: -1 } })).s === 400);
check('Telegram settings survive rejected save', JSON.stringify((await call(O, 'GET', '/api/db/all')).b.data.telegramBotSettings) === JSON.stringify(botBefore));

const liveBefore = settingsBefore.liveStream;
check('livestream rejects active-scheme URL', (await call(O, 'POST', '/api/owner/livestream', { isLive: true, title: 'Unsafe fixture', telegramChannel: 'https://t.me/edulevel', streamUrl: 'javascript:alert(1)' })).s === 400);
check('livestream rejects string status', (await call(O, 'POST', '/api/owner/livestream', { isLive: 'true', title: 'Invalid fixture', telegramChannel: 'https://t.me/edulevel', streamUrl: 'https://t.me/edulevel' })).s === 400);
check('livestream survives rejected save', JSON.stringify((await call(O, 'GET', '/api/db/all')).b.data.liveStream) === JSON.stringify(liveBefore));
const liveStarted = await call(O, 'POST', '/api/owner/livestream', { isLive: true, title: 'Fixture live', telegramChannel: '@edulevel_english', streamUrl: 'https://t.me/edulevel_english' });
check('livestream accepts a safe Telegram handle and starts', liveStarted.s === 200 && liveStarted.b.liveStream?.telegramChannel === 'https://t.me/edulevel_english' && liveStarted.b.liveStream?.startedAt);
const liveEdited = await call(O, 'POST', '/api/owner/livestream', { isLive: true, title: 'Fixture live edited', telegramChannel: 'https://t.me/edulevel_english', streamUrl: 'https://t.me/edulevel_english' });
check('editing a live broadcast preserves start time', liveEdited.s === 200 && liveEdited.b.liveStream?.startedAt === liveStarted.b.liveStream?.startedAt);
check('livestream can be stopped safely', (await call(O, 'POST', '/api/owner/livestream', { isLive: false, title: 'Fixture live edited', telegramChannel: 'https://t.me/edulevel_english', streamUrl: 'https://t.me/edulevel_english' })).s === 200);

// Thematic pack answer keys must be validated before save and hidden from students before grading.
const packId = `fixture-pack-${Date.now()}`;
const packsBefore = (await call(O, 'GET', '/api/db/all')).b.data.thematicQuizPacks || [];
const packBase = { id: packId, title: 'Fixture grammar pack', category: 'grammar', level: 'B1', description: 'Disposable owner fixture', rewardXp: 0, rewardPoints: 0, icon: '🧩' };
check('thematic editor rejects object title', (await call(O, 'POST', '/api/owner/thematic-packs', { pack: { ...packBase, title: { injected: true }, questions: [] } })).s === 400);
check('thematic editor rejects duplicate options', (await call(O, 'POST', '/api/owner/thematic-packs', { pack: { ...packBase, questions: [{ id: 'fixture-q', prompt: 'Choose', options: ['Same', 'same'], correctAnswerIndex: 0 }] } })).s === 400);
check('thematic editor rejects invalid answer index', (await call(O, 'POST', '/api/owner/thematic-packs', { pack: { ...packBase, questions: [{ id: 'fixture-q', prompt: 'Choose', options: ['A', 'B'], correctAnswerIndex: 2 }] } })).s === 400);
check('student cannot create thematic pack', (await call(S, 'POST', '/api/owner/thematic-packs', { pack: { ...packBase, questions: [] } })).s === 403);
const createdPack = await call(O, 'POST', '/api/owner/thematic-packs', { pack: { ...packBase, questions: [{ id: 'fixture-q', prompt: 'Choose B', options: ['A', 'B'], correctAnswerIndex: 1, explanation: 'B is correct' }] } });
check('owner creates validated thematic pack', createdPack.s === 200 && createdPack.b.pack?.questions?.[0]?.correctAnswerIndex === 1);
const studentPack = ((await call(S, 'GET', '/api/db/all')).b.data.thematicQuizPacks || []).find((pack) => pack.id === packId);
check('student thematic snapshot hides answer key', studentPack && !('correctAnswerIndex' in studentPack.questions[0]) && !('explanation' in studentPack.questions[0]));
const submissionId = `fixture-${Date.now()}`;
const firstGrade = await call(S, 'POST', '/api/thematic-packs/grade', { packId, answers: { 'fixture-q': 1 }, submissionId });
check('student thematic submission is graded by server', firstGrade.s === 200 && firstGrade.b.result?.correctCount === 1 && firstGrade.b.duplicate !== true);
const retriedGrade = await call(S, 'POST', '/api/thematic-packs/grade', { packId, answers: { 'fixture-q': 1 }, submissionId });
check('same thematic submission retries idempotently', retriedGrade.s === 200 && retriedGrade.b.duplicate === true && retriedGrade.b.attemptId === firstGrade.b.attemptId);
const packAttempts = ((await call(S, 'GET', '/api/db/all')).b.data.testAttempts || []).filter((attempt) => attempt.testId === `thematic:${packId}`);
check('idempotent thematic retry stores one attempt', packAttempts.length === 1);
check('owner deletes disposable thematic pack', (await call(O, 'POST', '/api/owner/thematic-packs', { deleteId: packId })).s === 200);
check('thematic fixture restores original catalog size', ((await call(O, 'GET', '/api/db/all')).b.data.thematicQuizPacks || []).length === packsBefore.length);

// VIP tariff configuration is financial: reject unsupported tiers and invalid prices without changing saved plans.
const plansBefore = (await call(O, 'GET', '/api/db/all')).b.data.vipPlans || [];
if (plansBefore.length) {
  const invalidPrice = await call(O, 'PUT', '/api/vip-plans', plansBefore.map((plan, index) => index === 0 ? { ...plan, priceMonthly: -1 } : plan));
  check('negative VIP price is rejected', invalidPrice.s === 400);
  const unknownTier = await call(O, 'PUT', '/api/vip-plans', [...plansBefore, { ...plansBefore[0], id: 'super_vip' }]);
  check('unsupported VIP tier is rejected', unknownTier.s === 400);
  check('student cannot edit VIP plans', (await call(S, 'PUT', '/api/vip-plans', plansBefore)).s === 403);
  const savedPrices = (await call(O, 'GET', '/api/db/all')).b.data.vipPlans.map((plan) => [plan.id, plan.priceMonthly]);
  check('invalid VIP edits do not mutate saved prices', JSON.stringify(savedPrices) === JSON.stringify(plansBefore.map((plan) => [plan.id, plan.priceMonthly])));
  const spareId = ['start', 'plus', 'pro', 'gold', 'platinum', 'premium', 'legend', 'individual'].find((id) => !plansBefore.some((plan) => plan.id === id));
  if (spareId) {
    const created = await call(O, 'PUT', '/api/vip-plans', [...plansBefore, { ...plansBefore[0], id: spareId, name: 'Fixture ' + spareId, priceMonthly: 99000 }]);
    check('supported VIP tier can be saved', created.s === 200 && created.b.vipPlans.some((plan) => plan.id === spareId));
    const restored = await call(O, 'PUT', '/api/vip-plans', plansBefore);
    check('original VIP tariffs restored in fixture', restored.s === 200 && restored.b.vipPlans.length === plansBefore.length);
  }
}
if (failures) { console.error(`${failures} FAILED`); process.exit(1); }
console.log('All owner form checks passed');
