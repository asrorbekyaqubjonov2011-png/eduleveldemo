// Telegram bot regression test against a LOCAL server and the fake Telegram API (scripts/fake-telegram.mjs): no real chat or channel is touched.
// Start (3 terminals or background):
//   node scripts/fake-telegram.mjs
//   DATABASE_URL=... TELEGRAM_BOT_TOKEN=test:token TELEGRAM_WEBHOOK_SECRET=hooksecret TELEGRAM_CRON_SECRET=cronsecret TELEGRAM_API_BASE=http://localhost:4555 npx next start -p 3101
//   PGHOST=/tmp PGPORT=5433 PGUSER=postgres PGDATABASE=edulevel node scripts/telegram-bot-test.mjs
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';

const BASE = process.env.BASE_URL || 'http://localhost:3101';
const FAKE = process.env.FAKE_TELEGRAM || 'http://localhost:4555';
const isLocal = value => ['localhost', '127.0.0.1'].includes(new URL(value).hostname);
if (!isLocal(BASE) || !isLocal(FAKE) || !['localhost', '127.0.0.1', '/tmp'].includes(process.env.PGHOST) || process.env.PGDATABASE !== 'edulevel') {
  console.error('Refusing to run: local server, fake Telegram and disposable edulevel database only.');
  process.exit(2);
}
const SECRET = process.env.TELEGRAM_WEBHOOK_SECRET || 'hooksecret';
const psql = (sql) => execFileSync('psql', ['-At', '-c', sql], { env: process.env }).toString().trim();
let failures = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); if (!ok) failures++; };

psql("insert into public.site_settings(key,value) values ('payment_settings','{\"botUsername\":\"edu_test_bot\",\"botName\":\"Test\",\"isActive\":true,\"ownerTelegram\":\"ownertg\",\"channelUsername\":\"\",\"cardNumber\":\"8600000000000000\",\"minDepositAmount\":1000}') on conflict (key) do update set value = excluded.value");
// The server keeps a read snapshot for 15 s: wait so it sees the settings written above.
await new Promise((r) => setTimeout(r, 16000));
let updateId = Date.now();
const send = async (update, secret = SECRET) => {
  const before = (await (await fetch(FAKE + '/_state')).json()).length;
  const r = await fetch(BASE + '/api/telegram/webhook', { method: 'POST', headers: { 'content-type': 'application/json', ...(secret ? { 'x-telegram-bot-api-secret-token': secret } : {}) }, body: JSON.stringify({ update_id: ++updateId, ...update }) });
  const calls = (await (await fetch(FAKE + '/_state')).json()).slice(before);
  return { s: r.status, calls, texts: calls.filter((c) => c.method.startsWith('sendMessage')).map((c) => String(c.body?.text || '')) };
};
const msg = (id, username, text, type = 'private') => ({ message: { message_id: 1, date: 1, chat: { id: type === 'private' ? id : -100200, type }, from: { id, username, first_name: username }, text } });

check('no secret: 403', (await send(msg(1, 'x', '/start'), '')).s === 403);
check('wrong secret: 403', (await send(msg(1, 'x', '/start'), 'wrong')).s === 403);

const start = await send(msg(5001, 'student_a', '/start'));
check('/start is answered with an accepted message', start.s === 200 && start.calls.some((c) => c.method === 'sendMessage'));
check('no message was rejected for bad HTML', !start.calls.some((c) => /html-rejected/.test(c.method)));
check('coloured buttons fall back to plain ones when Telegram refuses the style', !start.calls.some((c) => /style-rejected/.test(c.method)) || start.calls.some((c) => c.method === 'sendMessage' && !JSON.stringify(c.body).includes('"style"')));

const fixedUpdateId = ++updateId;
const firstDelivery = await send({ update_id: fixedUpdateId, ...msg(5010, 'retry_user', '/start') });
const repeatedDelivery = await send({ update_id: fixedUpdateId, ...msg(5010, 'retry_user', '/start') });
check('a retried Telegram update performs its side effect once', firstDelivery.texts.length === 1 && [200, 503].includes(repeatedDelivery.s) && repeatedDelivery.texts.length === 0);

const post = await send(msg(5001, 'student_a', '/post IELTS maslahat'));
check('student: owner command /post refused', post.texts.some((t) => /faqat ustoz/i.test(t)));
const reja = await send(msg(5001, 'student_a', '/reja'));
check('student: owner command /reja refused', reja.texts.some((t) => /faqat ustoz/i.test(t)));
const cb = await send({ callback_query: { id: 'cb1', from: { id: 5001, username: 'student_a' }, data: 'admin:stats', message: { message_id: 2, chat: { id: 5001, type: 'private' } } } });
check('student: admin button refused', cb.texts.some((t) => /faqat ustoz/i.test(t)));
const menuCallback = await send({ callback_query: { id: 'cb-menu', from: { id: 5001, username: 'student_a' }, data: 'menu:learn', message: { message_id: 3, chat: { id: 5001, type: 'private' }, text: 'Menyu' } } });
check('inline menu reuses the existing message instead of cluttering chat', menuCallback.calls.some((c) => c.method === 'editMessageText'));
const remindersOff = await send(msg(5001, 'student_a', '/eslatma off'));
check('student can disable daily reminders and receives persisted state',
  remindersOff.texts.some((t) => /eslatma o‘chirildi/i.test(t))
  && psql("select reminders_off::text from public.telegram_chats where chat_id='5001'") === 'true');
await send(msg(5001, 'student_a', '/eslatma on'));
check('student can re-enable daily reminders', psql("select reminders_off::text from public.telegram_chats where chat_id='5001'") === 'false');
const broadcastsOff = await send(msg(5001, 'student_a', '/obuna_bekor'));
check('student can opt out of broadcasts and receives persisted state',
  broadcastsOff.texts.some((t) => /endi kelmaydi/i.test(t))
  && psql("select opted_out::text from public.telegram_chats where chat_id='5001'") === 'true');
await send(msg(5001, 'student_a', '/obuna_qayta'));
check('student can opt back into broadcasts', psql("select opted_out::text from public.telegram_chats where chat_id='5001'") === 'false');

const ownerFirst = await send(msg(7001, 'ownertg', '/reja'));
check('owner (right username, first use) is accepted', ownerFirst.s === 200 && !ownerFirst.texts.some((t) => /faqat ustoz/i.test(t)));
check('owner id was saved after first use', psql("select value->>'ownerTelegramId' from public.site_settings where key='payment_settings'") === '7001');
const impostor = await send(msg(8002, 'ownertg', '/post IELTS'));
check('same username but another account: refused', impostor.texts.some((t) => /faqat ustoz/i.test(t)));
const owner2 = await send(msg(7001, 'ownertg', '/reja'));
check('real owner still accepted', !owner2.texts.some((t) => /faqat ustoz/i.test(t)));

const directMessage = await send(msg(7001, 'ownertg', '/admin_xabar student_a Salom, darsingiz tayyor.'));
check('owner direct message reports success only after Telegram accepts it',
  directMessage.texts.some((t) => /Ustozdan/.test(t)) && directMessage.texts.some((t) => /student_a ga yuborildi/.test(t)));
await fetch(FAKE + '/_fail-next', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ method: 'sendMessage' })
});
const failedDirectMessage = await send(msg(7001, 'ownertg', '/admin_xabar student_a Bu xabar yetib bormaydi.'));
check('owner direct message never reports a rejected Telegram send as successful',
  failedDirectMessage.texts.some((t) => /xabar yuborilmadi/i.test(t))
  && !failedDirectMessage.texts.some((t) => /student_a ga yuborildi/.test(t)));

await send({ callback_query: { id: 'cb-broadcast', from: { id: 7001, username: 'ownertg' }, data: 'admin:broadcast', message: { message_id: 4, chat: { id: 7001, type: 'private' } } } });
await fetch(FAKE + '/_fail-next', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ method: 'sendMessage' })
});
const partialBroadcast = await send(msg(7001, 'ownertg', 'Bugungi yangi dars tayyor.'));
check('owner broadcast reports partial Telegram delivery instead of hiding failures',
  partialBroadcast.texts.some((t) => /yuborildi, 1 tasiga yuborilmadi/i.test(t)));

const call = async (path, data, cookie) => fetch(BASE + '/api/' + path, {
  method: data === undefined ? 'GET' : 'POST',
  headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
  body: JSON.stringify(data)
});
const sessionCookie = response => response.headers.getSetCookie().find(value => value.startsWith('el_session='))?.split(';')[0];
const email = randomUUID() + '@test.local';
const registration = await call('auth/register', { name: 'Telegram', surname: 'Fixture', email, identifier: email, password: 'OnlyFixture123!' });
const studentCookie = sessionCookie(registration);
const ownerCookie = sessionCookie(await call('auth/login', { loginInput: process.env.OWNER_USERNAME, password: process.env.OWNER_PASSWORD }));
if (!studentCookie || !ownerCookie) throw new Error('Finance fixture sessions are unavailable');
const student = async () => (await (await call('auth/me', undefined, studentCookie)).json()).user;
const before = await student();
psql(`insert into public.telegram_link_codes(code,user_id,expires_at) values ('LINK01','${before.id}',now() + interval '30 minutes')`);
const linkedAccount = await send(msg(5021, 'linked_student', '/start link_LINK01'));
check('one-time account code atomically links the Telegram chat',
  linkedAccount.texts.some((t) => /Hisob ulandi/.test(t))
  && psql("select user_id from public.telegram_chats where chat_id='5021'") === before.id);
const reusedLink = await send(msg(5022, 'link_reuse', '/start link_LINK01'));
check('a consumed account code cannot be reused by another chat',
  reusedLink.texts.some((t) => /noto‘g‘ri yoki muddati tugagan/i.test(t))
  && psql("select coalesce(user_id,'') from public.telegram_chats where chat_id='5022'") === '');
const deposit = async amount => {
  const response = await call('deposits/request', { userId: before.id, amount, method: 'manual' }, ownerCookie);
  if (!response.ok) throw new Error('Finance fixture deposit could not be created: ' + response.status);
  return (await response.json()).transaction.id;
};
const approve = id => send({
  callback_query: { id: randomUUID(), from: { id: 7001, username: 'ownertg' }, data: 'dep:ok:' + id, message: { message_id: 2, chat: { id: 7001, type: 'private' } }
  }
});
const duplicateId = await deposit(4000);
const [botApproval, webApproval] = await Promise.all([
  approve(duplicateId),
  call('owner/deposits/approve/' + duplicateId, {}, ownerCookie)
]);
const afterDuplicate = await student();
check('parallel site and Telegram approvals credit balance and XP once',
  botApproval.s === 200 && [200, 400].includes(webApproval.status)
  && afterDuplicate.balance - (before.balance || 0) === 4000 && afterDuplicate.xp - (before.xp || 0) === 4);

const botId = await deposit(2000);
const webId = await deposit(3000);
const [botSecond, webSecond] = await Promise.all([
  approve(botId),
  call('owner/deposits/approve/' + webId, {}, ownerCookie)
]);
const afterBoth = await student();
check('parallel approvals for separate deposits retain both credits',
  botSecond.s === 200 && webSecond.status === 200
  && afterBoth.balance - afterDuplicate.balance === 5000 && afterBoth.xp - afterDuplicate.xp === 5);

const group = await send(msg(5002, 'student_b', 'salom hammaga', 'supergroup'));
check('plain group chatter is ignored (no reply)', group.s === 200 && group.texts.length === 0);
const weird = await send({ message: { message_id: 1, chat: { id: 5003, type: 'private' }, from: { id: 5003 }, text: '\u0000<script>alert(1)</script> /start' } });
check('odd text without username does not crash', weird.s === 200);
const noText = await send({ message: { message_id: 1, chat: { id: 5004, type: 'private' }, from: { id: 5004, username: 'u4' } } });
check('message without text does not crash', noText.s === 200);
check('empty update does not crash', (await send({})).s === 200);

await send(msg(5090, 'delete_fixture', '/start'));
const deletePrompt = await send(msg(5090, 'delete_fixture', '/ochirish'));
check('delete command asks for confirmation and keeps the chat', deletePrompt.texts.some((t) => /tasdiqlaysizmi/i.test(t)) && psql("select count(*) from public.telegram_chats where chat_id='5090'") === '1');
await send({ callback_query: { id: 'cb-delete', from: { id: 5090, username: 'delete_fixture' }, data: 'cmd:ochirish_tasdiq', message: { message_id: 4, chat: { id: 5090, type: 'private' }, text: 'Tasdiq' } } });
check('confirmed delete removes only that Telegram chat record', psql("select count(*) from public.telegram_chats where chat_id='5090'") === '0');

const cronBad = await fetch(BASE + '/api/telegram/cron?job=reminders', { method: 'POST', headers: { 'x-cron-secret': 'wrong' } });
check('cron with wrong secret: 403', cronBad.status === 403);
const cronNoJob = await fetch(BASE + '/api/telegram/cron', { method: 'POST', headers: { 'x-cron-secret': process.env.TELEGRAM_CRON_SECRET || 'cronsecret' } });
check('cron with the right secret but no job: 400 (secret accepted)', cronNoJob.status === 400);
if (failures) { console.error(`${failures} FAILED`); process.exit(1); }
console.log('All Telegram bot checks passed');
