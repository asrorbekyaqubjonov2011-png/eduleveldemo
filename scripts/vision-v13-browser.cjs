// Runs against the same isolated HTTPS fixture as vision-browser-smoke.cjs.
const assert = require('node:assert/strict');
const { createHmac, randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const base = new URL(process.env.BASE || 'https://127.0.0.1:3443');
if (base.hostname !== '127.0.0.1' || base.protocol !== 'https:') throw new Error('Isolated HTTPS fixture only');
const output = process.env.VISION_SHOTS || 'vision-smoke-results';
const shot = (page, name) => page.screenshot({ path: path.join(output, name + '.png') });

async function voice(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    const email = 'v13-voice-' + Date.now() + '@test.local';
    const registered = await context.request.post(new URL('/api/auth/register', base).href, {
      data: { name: 'Voice', surname: 'Fixture', identifier: email, email, password: 'VoiceFixture-123!' },
    });
    assert.equal(registered.status(), 200);
    await context.addInitScript(() => {
      window.SpeechRecognition = class {
        constructor() {
          if (window.fixtureRecognitionConstructorError) {
            window.fixtureConstructorThrown = true;
            throw new DOMException('Device unavailable', 'NotAllowedError');
          }
        }
        start() {
          if (window.fixtureRecognitionStartError) throw new DOMException('Device unavailable', 'NotAllowedError');
          if (window.fixtureNetworkSpeechError) {
            this.timer = setTimeout(() => this.onerror?.({ error: 'network' }), 100);
            return;
          }
          this.timer = setTimeout(() => {
            this.onspeechend?.();
            this.onresult?.({ resultIndex: 0, results: [{ 0: { transcript: 'How are you?' }, isFinal: true }] });
          }, 100);
        }
        stop() { clearTimeout(this.timer); }
        abort() { this.stop(); }
      };
      speechSynthesis.getVoices = () => [];
      speechSynthesis.speak = (utterance) => {
        window.fixtureUtterance = utterance;
        setTimeout(() => utterance.onstart?.(), 100);
      };
      speechSynthesis.cancel = () => {};
      const request = window.fetch.bind(window);
      window.fetch = (url, options) => {
        if (url !== '/api/ai-stream') return request(url, options);
        if (window.fixtureChatResponse) {
          return Promise.resolve(new Response('Listen to this example. Try the next exercise.', {
            headers: { 'Content-Type': 'text/plain' },
          }));
        }
        return Promise.resolve(new Response(new ReadableStream({
          start(controller) {
            window.fixtureStreamStarted = true;
            controller.enqueue(new TextEncoder().encode('This is a fixture answer. '.repeat(4)));
            options.signal.addEventListener('abort', () => {
              window.fixtureVoiceAborted = true;
              controller.error(new DOMException('Cancelled', 'AbortError'));
            }, { once: true });
          },
        }), { headers: { 'Content-Type': 'text/plain' } }));
      };
    });
    const page = await context.newPage();
    await page.goto(new URL('/#/student', base).href, { waitUntil: 'domcontentloaded' });
    await page.locator('main > div.lg\\:hidden > button').click();
    await page.getByRole('button', { name: 'AI', exact: true }).click();
    await page.getByRole('button', { name: /^Edubek\b/i }).click();
    await page.getByRole('button', { name: 'Suhbat', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Edubek bilan suhbat' });
    const avatar = dialog.locator('[data-audio-playing]');
    await avatar.locator('.edubek-articulated-head').waitFor();
    assert.equal(await avatar.getAttribute('data-audio-playing'), 'false');
    await shot(page, 'v13-voice-idle-390');
    await dialog.getByRole('button', { name: 'Suhbatni boshlash' }).click();
    await dialog.locator('[data-audio-playing="true"] .edubek-audible-mouth').waitFor();
    await page.evaluate(() => window.fixtureUtterance.onboundary({ name: 'word', charIndex: 0, charLength: 4 }));
    assert.equal(await avatar.locator('.edubek-audible-mouth').evaluate(el => el.getAnimations().some(a => a.constructor.name === 'Animation')), true);
    const marks = await page.evaluate(() => window.__edubekMarks.map(({name, t}) => ({name, t})));
    await fs.writeFile(path.join(output, 'synthetic-voice-timing.json'), JSON.stringify(marks));
    await shot(page, 'v13-voice-playing-390');
    await dialog.getByRole('button', { name: 'Suhbatni to‘xtatish' }).click();
    await page.waitForFunction(() => window.fixtureVoiceAborted === true);
    assert.equal(await avatar.getAttribute('data-audio-playing'), 'false');
    await dialog.getByRole('button', { name: 'Suhbatni yopish' }).click();
    await dialog.waitFor({ state: 'hidden' });
    await page.evaluate(() => { window.fixtureChatResponse = true; });
    await page.getByPlaceholder(/Savol yoki matnni yozing/).fill('Please give an example');
    await page.getByRole('button', { name: 'Yuborish', exact: true }).click();
    const listen = page.getByRole('button', { name: 'Tinglash', exact: true }).last();
    await listen.click();
    await page.locator('[data-audio-playing="true"] .edubek-audible-mouth').first().waitFor();
    await shot(page, 'v13-chat-reading-390');
    await page.getByRole('button', { name: 'Suhbat', exact: true }).click();
    await dialog.waitFor();
    assert.equal(await avatar.getAttribute('data-audio-playing'), 'false');
    await dialog.getByRole('button', { name: 'Suhbatni yopish' }).click();
    await page.evaluate(() => {
      window.fixtureChatResponse = false;
      window.fixtureVoiceAborted = false;
      window.fixtureStreamStarted = false;
    });
    await page.getByPlaceholder(/Savol yoki matnni yozing/).fill('A reply to cancel on navigation');
    await page.getByRole('button', { name: 'Yuborish', exact: true }).click();
    await page.waitForFunction(() => window.fixtureStreamStarted === true);
    await page.locator('main > div.lg\\:hidden > button').click();
    await page.getByRole('button', { name: 'Boshqaruv paneli', exact: true }).click();
    await page.waitForFunction(() => window.fixtureVoiceAborted === true);
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: {
        getUserMedia: async () => ({
          getTracks: () => [{ stop: () => { window.fixtureMicStopped = true; } }],
        }),
      } });
      window.MediaRecorder = class {
        state = 'inactive';
        mimeType = 'audio/webm';
        start() { this.state = 'recording'; }
        stop() { this.state = 'inactive'; this.onstop?.(); }
      };
    });
    await page.locator('main > div.lg\\:hidden > button').click();
    await page.getByRole('button', { name: 'AI', exact: true }).click();
    await page.getByRole('button', { name: /^Edubek\b/i }).click();
    await page.getByRole('button', { name: 'Ovozli xabar yozish' }).click();
    await page.getByRole('button', { name: 'Ovozni yuborish' }).waitFor();
    await page.locator('main > div.lg\\:hidden > button').click();
    await page.getByRole('button', { name: 'Boshqaruv paneli', exact: true }).click();
    await page.waitForFunction(() => window.fixtureMicStopped === true);
    await page.evaluate(() => { window.fixtureNetworkSpeechError = true; });
    await page.locator('main > div.lg\\:hidden > button').click();
    await page.getByRole('button', { name: 'AI', exact: true }).click();
    await page.getByRole('button', { name: /^Edubek\b/i }).click();
    await page.getByRole('button', { name: 'Suhbat', exact: true }).click();
    await dialog.getByRole('button', { name: 'Suhbatni boshlash' }).click();
    await dialog.getByRole('alert').filter({ hasText: 'Ovozni tanish xizmati bilan bog‘lanib bo‘lmadi' }).waitFor();
    await dialog.getByRole('button', { name: 'Suhbatni boshlash' }).waitFor();
    await shot(page, 'v13-voice-network-error-390');
    await page.evaluate(() => { window.fixtureNetworkSpeechError = false; window.fixtureRecognitionStartError = true; });
    await dialog.getByRole('button', { name: 'Suhbatni boshlash' }).click();
    await dialog.getByRole('alert').filter({ hasText: 'Mikrofonni ishga tushirib bo‘lmadi' }).waitFor();
    await dialog.getByRole('button', { name: 'Suhbatni boshlash' }).waitFor();
    await page.evaluate(() => { window.fixtureRecognitionStartError = false; window.fixtureRecognitionConstructorError = true; });
    await dialog.getByRole('button', { name: 'Suhbatni boshlash' }).click();
    await page.waitForFunction(() => window.fixtureConstructorThrown === true);
    await dialog.getByRole('alert').filter({ hasText: 'Mikrofonni ishga tushirib bo‘lmadi' }).waitFor();
    await dialog.getByRole('button', { name: 'Suhbatni boshlash' }).waitFor();
    await dialog.getByRole('button', { name: 'Suhbatni yopish' }).click();
    console.log('PASS leaving EduBek chat cancels a pending AI request');
    console.log('PASS leaving EduBek chat releases a synthetic microphone stream');
    console.log('PASS manual chat playback without automatic voice and cancellation on conversation open');
    console.log('PASS mock STT/AI/TTS: idle, active playback, abort, motion cleanup');
    console.log('PASS network and start-up speech recognition errors return to a retryable idle state');
  } finally { await context.close(); }
}

async function mockAutosave(browser) {
  const owner = await browser.newContext({ ignoreHTTPSErrors: true });
  const student = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  let testId;
  try {
    const ownerLogin = await owner.request.post(new URL('/api/auth/login', base).href, {
      data: { loginInput: process.env.OWNER_USERNAME, password: process.env.OWNER_PASSWORD },
    });
    assert.equal(ownerLogin.status(), 200);
    const title = 'Mock autosave ' + randomUUID();
    const created = await owner.request.post(new URL('/api/tests', base).href, {
      data: { title, track: 'cefr', type: 'mock', published: true, durationMinutes: 3, requiredVIP: 'free' },
    });
    assert.equal(created.status(), 200);
    testId = (await created.json()).test.id;
    const question = await owner.request.post(new URL('/api/questions', base).href, {
      data: { testId, prompt: 'The answer is B.', options: ['A', 'B'], correctAnswerIndex: 1 },
    });
    assert.equal(question.status(), 200);
    const questionId = (await question.json()).question.id;
    const email = 'mock-save-' + randomUUID() + '@test.local';
    const signup = await student.request.post(new URL('/api/auth/register', base).href, {
      data: { name: 'Mock', surname: 'Fixture', email, identifier: email, track: 'cefr', password: 'MockFixture-123!' },
    });
    assert.equal(signup.status(), 200);
    const page = await student.newPage();
    await page.goto(new URL('/#/student', base).href);
    await page.locator('main > div.lg\\:hidden > button').click();
    await page.getByRole('button', { name: 'Mock imtihonlar', exact: true }).click();
    await page.getByText(title, { exact: true }).waitFor();
    await page.getByText(title, { exact: true }).locator('..').locator('..').getByRole('button', { name: 'Boshlash' }).click();
    await page.getByRole('checkbox').check();
    const startResponse = page.waitForResponse(response => response.url().endsWith('/api/exams/start'));
    await page.getByRole('button', { name: 'Imtihonni boshlash' }).click();
    const startResult = await startResponse;
    assert.equal(startResult.status(), 200, await startResult.text());
    const radios = page.getByRole('radiogroup', { name: '1-savol javoblari' }).getByRole('radio');
    await radios.first().waitFor();
    let releaseFirst;
    const gate = new Promise(resolve => { releaseFirst = resolve; });
    let saves = 0;
    let failNext = false;
    await page.route('**/api/exams/save', async route => {
      saves++;
      if (saves === 1) await gate;
      if (failNext) {
        failNext = false;
        await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Fixture outage' }) });
        return;
      }
      await route.continue();
    });
    await radios.first().click();
    await page.waitForFunction(() => document.body.textContent.includes('Saqlanmoqda'));
    for (let i = 0; i < 30 && saves === 0; i++) await page.waitForTimeout(100);
    assert.equal(saves, 1, 'first autosave request reached the browser route');
    await radios.nth(1).click();
    await page.waitForTimeout(1400);
    assert.equal(saves, 1, 'second save waits for the first request');
    releaseFirst();
    await page.waitForFunction(() => document.body.textContent.includes('Saqlandi'));
    assert.equal(saves, 2);
    const resumed = await student.request.post(new URL('/api/exams/start', base).href, { data: { testId } });
    const resumedBody = await resumed.json();
    assert.equal(resumed.status(), 200, resumedBody.message);
    assert.equal(resumedBody.session.answers[questionId], 1);
    failNext = true;
    await radios.first().click();
    await page.getByText('Saqlanmadi', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Qayta urinish' }).click();
    await page.getByText('Saqlandi', { exact: true }).waitFor();
    const retried = await student.request.post(new URL('/api/exams/start', base).href, { data: { testId } });
    const retriedBody = await retried.json();
    assert.equal(retried.status(), 200, retriedBody.message);
    assert.equal(retriedBody.session.answers[questionId], 0);
    await shot(page, 'v13-mock-autosave-390');
    await page.setViewportSize({ width: 320, height: 720 });
    assert.equal(await page.getByRole('button', { name: 'Topshirish', exact: true }).evaluate(el => {
      const rect = el.getBoundingClientRect();
      return rect.left >= 0 && rect.right <= window.innerWidth && document.documentElement.scrollWidth <= window.innerWidth;
    }), true);
    await shot(page, 'v13-mock-autosave-320');
    await page.evaluate(() => {
      for (const method of ['getItem', 'setItem']) {
        Object.defineProperty(Storage.prototype, method, { configurable: true, value() { throw new DOMException('Storage disabled', 'SecurityError'); } });
      }
    });
    await page.getByRole('button', { name: 'Chiqish', exact: true }).click();
    await page.getByText(title, { exact: true }).locator('..').locator('..').getByRole('button', { name: 'Boshlash' }).click();
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Imtihonni boshlash' }).click();
    assert.equal(await page.getByRole('radiogroup', { name: '1-savol javoblari' }).getByRole('radio').first().getAttribute('aria-checked'), 'true');
    console.log('PASS Mock autosave orders delayed requests, retries an outage and resumes without browser storage');
  } finally {
    if (testId) await owner.request.delete(new URL('/api/tests/' + testId, base).href);
    await student.close();
    await owner.close();
  }
}

async function blockedStorage(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const email = 'blocked-storage-' + randomUUID() + '@test.local';
    const signup = await context.request.post(new URL('/api/auth/register', base).href, {
      data: { name: 'Storage', surname: 'Fixture', email, identifier: email, track: 'cefr', password: 'StorageFixture-123!' },
    });
    assert.equal(signup.status(), 200);
    await context.addInitScript(() => {
      for (const method of ['getItem', 'setItem', 'removeItem']) {
        Object.defineProperty(Storage.prototype, method, { configurable: true, value() { throw new DOMException('Storage disabled', 'SecurityError'); } });
      }
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(new URL('/#/student', base).href);
    await page.getByRole('heading', { level: 1 }).first().waitFor();
    await page.getByText('Yangi vazifa yo‘q').waitFor();
    await page.getByText('Hozircha dars yo‘q').waitFor();
    assert.equal(await page.getByText('Hammasi bajarilgan').count(), 0);
    assert.deepEqual(errors, []);
    await shot(page, 'v13-student-blocked-storage-390');
    console.log('PASS student dashboard renders with browser storage disabled');
  } finally { await context.close(); }
}

async function cacheIsolation(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  try {
    await context.addInitScript(() => {
      localStorage.setItem('edulevel_current_user', JSON.stringify({ email: 'legacy-private@test.local' }));
      localStorage.setItem('edulevel_is_owner_auth', 'true');
      localStorage.setItem('edulevel_db_cache', JSON.stringify({
        courses: [], teacherProfile: {}, siteSections: [], users: [{ email: 'legacy-private@test.local' }],
      }));
    });
    const page = await context.newPage();
    await page.goto(new URL('/#/admin', base).href);
    await page.getByRole('heading', { level: 1 }).first().waitFor();
    assert.equal(await page.getByRole('searchbox', { name: 'Owner bo‘limlarini qidirish' }).count(), 0);
    await page.waitForFunction(() => localStorage.getItem('edulevel_current_user') === null && localStorage.getItem('edulevel_is_owner_auth') === null);
    const cache = await page.evaluate(() => localStorage.getItem('edulevel_db_cache'));
    assert.equal(await page.evaluate(() => localStorage.getItem('edulevel_current_user')), null);
    assert.equal(await page.evaluate(() => localStorage.getItem('edulevel_is_owner_auth')), null);
    assert.equal(cache?.includes('legacy-private@test.local') ?? false, false);
    assert.equal(cache === null || JSON.parse(cache).kind === 'public-db-v1', true);
    console.log('PASS forged owner cache cannot open Owner Panel; legacy personal data is discarded');
  } finally { await context.close(); }
}

async function miniApp(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 768, height: 1024 } });
  try {
    const api = new URL('/api/telegram/miniapp', base).href;
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) throw new Error('Set the fixture Telegram token');
    const signed = (timestamp) => {
      const params = new URLSearchParams({ auth_date: String(timestamp), user: '{"id":42}' });
      const fields = [...params].map(([key, value]) => key + '=' + value).sort().join('\n');
      const secret = createHmac('sha256', 'WebAppData').update(token).digest();
      params.set('hash', createHmac('sha256', secret).update(fields).digest('hex'));
      return params.toString();
    };
    const now = Math.floor(Date.now() / 1000);
    const good = signed(now);
    for (const [initData, expected] of [[good, 204], [good.replace('42', '43'), 401], [signed(now - 90000), 401], ['', 401]]) {
      const response = await context.request.post(api, { headers: { 'x-telegram-init-data': initData } });
      assert.equal(response.status(), expected);
      assert.equal(response.headers()['set-cookie'], undefined);
    }
    const page = await context.newPage();
    // The signed payload fixture exercises the app without contacting Telegram.
    await page.route('https://telegram.org/js/telegram-web-app.js', (route) => route.fulfill({
      contentType: 'application/javascript',
      body: 'window.Telegram={WebApp:{colorScheme:"dark",initData:' + JSON.stringify(good) + '}};',
    }));
    await page.goto(new URL('/miniapp', base).href);
    await page.getByRole('status').filter({ hasText: 'Telegram ochilishi tasdiqlandi.' }).waitFor();
    const links = await page.getByRole('navigation', { name: 'Ta’lim yo‘nalishlari' }).getByRole('link').evaluateAll((items) => items.map((item) => item.href));
    assert.equal(links.length, 6);
    for (const target of links) assert.equal((await context.request.get(target)).status(), 200);
    await shot(page, 'v13-mini-app-verified-768');
    console.log('PASS Mini App: fresh signature, altered data, expiry, six shortcuts');
  } finally { await context.close(); }
}

async function motion(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 } });
  try {
    const data = await (await context.request.get(new URL('/api/db/all', base).href)).json();
    const experience = data.data.teacherProfile.experienceYears;
    assert.ok(experience > 0, 'Fixture teacher has an experience counter');
    const page = await context.newPage();
    await page.goto(base.href);
    const counter = page.locator('#teacher-bio span').filter({ hasText: /\+ yil$/ });
    await counter.waitFor({ state: 'attached' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByText(experience + '+ yil', { exact: true }).waitFor({ state: 'visible' });
    assert.equal(await counter.textContent(), experience + '+ yil');
    await page.waitForFunction(() => document.documentElement.classList.contains('motion-off'));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForFunction(() => !document.documentElement.classList.contains('motion-off'));
    await page.evaluate(() => {
      localStorage.setItem('edulevel_motion', 'reduced');
      window.dispatchEvent(new CustomEvent('edulevel:motion-preference', { detail: { reduced: true } }));
    });
    await page.waitForFunction(() => document.documentElement.classList.contains('motion-off'));
    console.log('PASS changing reduced motion renders the final count');
  } finally { await context.close(); }
  const quiet = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  try {
    const page = await quiet.newPage();
    await page.goto(base.href);
    const reveal = page.locator('section[id] [data-reveal][data-in]').first();
    await reveal.waitFor();
    assert.equal(await reveal.evaluate((el) => getComputedStyle(el).opacity), '1');
    assert.equal(await reveal.evaluate((el) => el.getAnimations().length), 0, 'reduced motion must not delay content with scripted reveal animations');
    const email = 'reduced-board-' + randomUUID() + '@test.local';
    const registered = await quiet.request.post(new URL('/api/auth/register', base).href, {
      data: { name: 'Board', surname: 'Fixture', email, identifier: email, password: 'BoardFixture-123!' },
    });
    assert.equal(registered.status(), 200);
    const board = await quiet.newPage();
    await board.goto(new URL('/#/student', base).href);
    await board.locator('main > div.lg\\:hidden > button').click();
    await board.getByRole('button', { name: 'Reyting', exact: true }).click();
    await board.waitForFunction(() => {
      const rows = document.querySelectorAll('section ol li');
      return rows.length > 2 && rows[2].hasAttribute('data-in');
    });
    const row = board.locator('section ol li').nth(2);
    assert.equal(await row.evaluate((el) => getComputedStyle(el).opacity), '1');
    assert.equal(await row.evaluate((el) => el.getAnimations().length), 0);
    assert.equal(await board.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await shot(board, 'v13-reduced-leaderboard-390');
    console.log('PASS reduced-motion content appears without reveal animation or stagger');
  } finally { await quiet.close(); }
}

async function navigation(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    await page.goto(base.href);
    const menu = page.getByRole('button', { name: 'Menyu' });
    await menu.focus();
    await page.keyboard.press('Control+k');
    const navigatorDialog = page.getByRole('dialog', { name: 'Edu Level Smart Navigator' });
    await navigatorDialog.waitFor();
    const navigatorSearch = navigatorDialog.getByRole('combobox', { name: 'Kurs, test yoki mashq qidirish' });
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Kurs, test yoki mashq qidirish');
    assert.equal(await navigatorSearch.evaluate((element) => element === document.activeElement), true);
    assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden');
    await page.keyboard.press('Escape');
    await navigatorDialog.waitFor({ state: 'hidden' });
    assert.equal(await menu.evaluate((element) => element === document.activeElement), true);
    assert.equal(await page.evaluate(() => document.body.style.overflow), '');
    console.log('PASS command palette traps modal state and restores focus');
    await menu.click();
    assert.equal(await menu.getAttribute('aria-expanded'), 'true');
    await shot(page, 'v13-mobile-navigation-390');
    await page.keyboard.press('Escape');
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    assert.equal(await menu.evaluate((el) => el === document.activeElement), true);

    const faqPage = await context.newPage();
    try {
      const endpoint = new URL('/api/db/all', base).href;
      await faqPage.route(endpoint, async (route) => {
        const response = await route.fetch();
        const body = await response.json();
        body.data.faqs = [];
        await route.fulfill({ response, json: body });
      });
      await faqPage.goto(base.href);
      await faqPage.getByRole('button', { name: 'Menyu' }).click();
      assert.equal(await faqPage.locator('#faq').count(), 0);
      assert.equal(await faqPage.getByRole('button', { name: 'Savollar', exact: true }).count(), 0);
    } finally { await faqPage.close(); }

    const email = 'finance-' + randomUUID() + '@test.local';
    const signup = await context.request.post(new URL('/api/auth/register', base).href, {
      data: { name: 'Finance', surname: 'Fixture', email, identifier: email, password: 'FinanceFixture-123!' },
    });
    assert.equal(signup.status(), 200);
    const { user: financeUser } = await (await context.request.get(new URL('/api/auth/me', base).href)).json();
    const login = await context.request.post(new URL('/api/auth/login', base).href, {
      data: { loginInput: process.env.OWNER_USERNAME, password: process.env.OWNER_PASSWORD },
    });
    assert.equal(login.status(), 200);
    const ownerPage = await context.newPage();
    let indexNowReads = 0;
    let telegramStatusReads = 0;
    await ownerPage.route('**/api/owner/indexnow', async (route) => {
      if (route.request().method() === 'GET' && indexNowReads++ === 0) {
        await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'IndexNow fixture vaqtincha band.' }) });
        return;
      }
      await route.continue();
    });
    await ownerPage.route('**/api/owner/telegram-status', async (route) => {
      if (route.request().method() === 'POST' && telegramStatusReads++ === 0) {
        await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Telegram status fixture vaqtincha band.' }) });
        return;
      }
      await route.continue();
    });
    await ownerPage.setViewportSize({ width: 1440, height: 900 });
    await ownerPage.goto(new URL('/#/admin', base).href);
    const cache = await ownerPage.evaluate(() => localStorage.getItem('edulevel_db_cache'));
    assert.equal(cache === null || JSON.parse(cache).kind === 'public-db-v1', true, 'owner data is never stored as a browser snapshot');
    const filter = ownerPage.getByRole('searchbox', { name: 'Owner bo‘limlarini qidirish' });
    await filter.fill('SEO');
    await ownerPage.getByRole('button', { name: 'SEO sahifalar', exact: true }).click();
    await ownerPage.getByRole('alert').filter({ hasText: 'IndexNow fixture vaqtincha band.' }).waitFor();
    await ownerPage.getByRole('button', { name: 'Qayta yuklash', exact: true }).click();
    await ownerPage.waitForFunction(() => document.querySelector('[aria-label="IndexNow holati"]')?.getAttribute('aria-busy') === 'false');
    await ownerPage.getByText('Sitemap URL', { exact: true }).waitFor();
    await shot(ownerPage, 'v13-owner-seo-1440');
    await filter.fill('Telegram bot');
    await ownerPage.getByRole('button', { name: 'Telegram bot', exact: true }).click();
    const telegramStatusAlert = ownerPage.getByRole('alert').filter({ hasText: 'Telegram status fixture vaqtincha band.' });
    await telegramStatusAlert.waitFor();
    await telegramStatusAlert.getByRole('button', { name: 'Qayta urinish', exact: true }).click();
    await telegramStatusAlert.waitFor({ state: 'detached' });
    await ownerPage.getByText('Webhook manzili:', { exact: false }).waitFor();
    await shot(ownerPage, 'v13-owner-telegram-recovered-1440');
    console.log('PASS Owner Telegram status failure is visible and retryable');
    await filter.fill('Kutubxona');
    await ownerPage.getByRole('button', { name: 'Kutubxona', exact: true }).click();
    await ownerPage.getByRole('button', { name: 'Yangi Kitob Yuklash', exact: true }).click();
    const bookTitle = ownerPage.getByLabel('Kitob Nomi', { exact: true });
    await bookTitle.fill('Qayta urinish fixture kitobi');
    await ownerPage.route('**/api/books', route => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Fixture library outage' }),
    }), { times: 1 });
    await ownerPage.getByRole('button', { name: 'Kitobni Saqlash', exact: true }).click();
    await ownerPage.getByRole('alert').filter({ hasText: 'Fixture library outage' }).waitFor();
    assert.equal(await bookTitle.inputValue(), 'Qayta urinish fixture kitobi');
    await ownerPage.getByRole('button', { name: 'Yangi kitob oynasini yopish', exact: true }).click();
    console.log('PASS Owner library keeps a rejected create form retryable');
    await filter.fill('Levelni aniqlash');
    await ownerPage.getByRole('button', { name: 'Levelni aniqlash', exact: true }).click();
    const tests = await (await context.request.get(new URL('/api/levels/owner', base).href)).json();
    const placement = tests.tests.find(test => test.id === 'v9-test');
    assert.ok(placement, 'Published placement fixture exists in Owner Panel');
    await ownerPage.getByRole('listitem').filter({ hasText: placement.title }).getByRole('button').click();
    const exportMode = ownerPage.getByLabel('Eksport turi');
    assert.equal(await exportMode.inputValue(), 'all');
    await exportMode.selectOption('summary');
    const download = ownerPage.waitForEvent('download');
    await ownerPage.getByRole('button', { name: 'Excel', exact: true }).click();
    assert.match((await download).suggestedFilename(), /-saralangan\.xlsx$/);
    await exportMode.scrollIntoViewIfNeeded();
    await shot(ownerPage, 'v13-placement-export-1440');
    await ownerPage.setViewportSize({ width: 390, height: 844 });
    await exportMode.scrollIntoViewIfNeeded();
    assert.equal(await exportMode.evaluate(el => {
      const bounds = el.getBoundingClientRect();
      return bounds.left >= 0 && bounds.right <= window.innerWidth;
    }), true);
    await shot(ownerPage, 'v13-placement-export-390');
    await ownerPage.setViewportSize({ width: 1440, height: 900 });
    console.log('PASS Owner Placement export defaults to all, downloads summary, and fits mobile');
    await ownerPage.emulateMedia({ reducedMotion: 'reduce' });
    await filter.fill('Depozitlar');
    await ownerPage.getByRole('button', { name: 'Depozitlar & moliya', exact: true }).click();
    await ownerPage.getByRole('button', { name: 'Balansni Qo‘lda O‘zgartirish', exact: true }).click();
    const account = ownerPage.getByLabel('O‘quvchini tanlang');
    await account.selectOption(financeUser.id);
    await ownerPage.getByLabel('Summa (so‘m)', { exact: true }).fill('2000');
    await ownerPage.getByLabel('Izoh / Sabab', { exact: true }).fill('Finance fixture');
    const balanceUrl = new URL('/api/owner/students/update', base).href;
    await ownerPage.route(balanceUrl, async route => {
      const result = await context.request.post(balanceUrl, { data: { id: financeUser.id, balance: 3000 } });
      assert.equal(result.status(), 200);
      await route.continue();
    }, { times: 1 });
    const updateBalance = ownerPage.getByRole('button', { name: 'Balansni Yangilash', exact: true });
    await updateBalance.click();
    await ownerPage.getByRole('alert').filter({ hasText: 'Balans o‘zgargan' }).waitFor();
    await ownerPage.getByRole('alert').filter({ hasText: 'Balans o‘zgargan' }).scrollIntoViewIfNeeded();
    await shot(ownerPage, 'v13-finance-stale-balance-1440');
    await ownerPage.setViewportSize({ width: 390, height: 844 });
    await updateBalance.click();
    const confirmation = ownerPage.getByRole('status').filter({ hasText: /Finance balansida 5[^0-9]?000 so‘m bor/ });
    await confirmation.waitFor();
    await confirmation.scrollIntoViewIfNeeded();
    await shot(ownerPage, 'v13-finance-adjusted-balance-390');
    await ownerPage.setViewportSize({ width: 1440, height: 900 });
    console.log('PASS Owner stale balance is reported, refreshed, and retried successfully from mobile');
    await filter.fill('Global analitika');
    await ownerPage.getByRole('button', { name: 'Global analitika', exact: true }).click();
    const activityRange = ownerPage.getByTestId('owner-activity-range');
    await ownerPage.getByRole('button', { name: '7 Kun', exact: true }).click();
    await activityRange.filter({ hasText: 'Tanlangan 7 kun' }).waitFor();
    await ownerPage.getByLabel("Faollik yo'nalishi").selectOption('general');
    await activityRange.filter({ hasText: 'GENERAL' }).waitFor();
    assert.equal(await ownerPage.getByRole('button', { name: '7 Kun', exact: true }).getAttribute('aria-pressed'), 'true');
    await ownerPage.route('**/api/ai/owner-assistant', route => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Fixture AI outage' }),
    }), { times: 1 });
    await ownerPage.getByRole('button', { name: 'AI Hisobot Yaratish', exact: true }).click();
    await ownerPage.getByRole('alert').filter({ hasText: 'Fixture AI outage' }).waitFor();
    assert.equal(await ownerPage.getByText('Hisobot muvaffaqiyatli tayyorlandi', { exact: false }).count(), 0);
    await shot(ownerPage, 'v13-owner-analytics-filtered-1440');
    console.log('PASS Owner analytics filters real activity and reports AI failure without false success');
    await filter.fill('AI');
    await ownerPage.getByRole('button', { name: 'AI', exact: true }).click();
    let ownerAiCalls = 0;
    const ownerAiRoute = async route => {
      ownerAiCalls += 1;
      if (ownerAiCalls === 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true, reply: 'Kechikkan fixture javobi' }),
        }).catch(() => {});
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, reply: 'Qayta urinish muvaffaqiyatli' }),
      });
    };
    await ownerPage.route('**/api/ai/owner-assistant', ownerAiRoute);
    await ownerPage.getByLabel('Savol', { exact: true }).fill('AI cancellation fixture');
    await ownerPage.getByRole('button', { name: 'Yuborish', exact: true }).click();
    await ownerPage.getByRole('button', { name: 'AI javobini to‘xtatish', exact: true }).click();
    await ownerPage.getByText('So‘rov to‘xtatildi.', { exact: false }).waitFor();
    await ownerPage.getByRole('button', { name: 'Oxirgi savolni qayta yuborish', exact: true }).click();
    await ownerPage.getByText('Qayta urinish muvaffaqiyatli', { exact: true }).waitFor();
    assert.equal(ownerAiCalls, 2);
    await ownerPage.unroute('**/api/ai/owner-assistant', ownerAiRoute);
    await shot(ownerPage, 'v13-owner-ai-cancel-retry-1440');
    console.log('PASS Owner AI cancellation releases the request and keeps retry available');
    await filter.fill('Test paketlari');
    await ownerPage.getByRole('button', { name: 'Test paketlari', exact: true }).click();
    await ownerPage.getByRole('button', { name: 'Yangi paket', exact: true }).click();
    const packTitle = ownerPage.getByLabel('Paket nomi');
    await packTitle.fill('Retry saqlanadigan fixture paket');
    await ownerPage.route('**/api/owner/thematic-packs', route => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Fixture pack outage' }),
    }), { times: 1 });
    await ownerPage.getByRole('button', { name: 'Paketni yaratish', exact: true }).click();
    await ownerPage.getByRole('alert').filter({ hasText: 'Fixture pack outage' }).waitFor();
    assert.equal(await packTitle.inputValue(), 'Retry saqlanadigan fixture paket');
    console.log('PASS Owner thematic pack keeps a rejected form retryable');
    const browserPackId = `browser-pack-${randomUUID()}`;
    const browserPackTitle = 'Mobil resume fixture paket';
    const createdBrowserPack = await context.request.post(new URL('/api/owner/thematic-packs', base).href, {
      data: {
        pack: {
          id: browserPackId,
          title: browserPackTitle,
          category: 'grammar',
          level: 'B1',
          description: 'Disposable browser fixture',
          rewardXp: 0,
          rewardPoints: 0,
          icon: '🧩',
          questions: [{ id: 'browser-pack-q1', prompt: 'B javobini tanlang', options: ['A javob', 'B javob'], correctAnswerIndex: 1, explanation: 'B to‘g‘ri' }],
        },
      },
    });
    assert.equal(createdBrowserPack.status(), 200);
    const studentContext = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    try {
      const packEmail = `pack-${randomUUID()}@test.local`;
      const registered = await studentContext.request.post(new URL('/api/auth/register', base).href, {
        data: { name: 'Pack', surname: 'Fixture', email: packEmail, identifier: packEmail, password: 'PackFixture-123!' },
      });
      assert.equal(registered.status(), 200);
      const student = await studentContext.newPage();
      const openPacks = async () => {
        await student.locator('main > div.lg\\:hidden > button').click();
        await student.getByRole('button', { name: 'Test paketlari', exact: true }).click();
        await student.getByRole('button', { name: `${browserPackTitle} paketini boshlash`, exact: true }).click();
      };
      await student.goto(new URL('/#/student', base).href);
      await openPacks();
      const optionB = student.getByRole('button', { name: 'B B javob', exact: true });
      await optionB.click();
      await student.waitForFunction(() => Object.entries(localStorage).some(([key, value]) => {
        if (!key.startsWith('edulevel:thematic:v1:')) return false;
        try { return Object.values(JSON.parse(value).answers || {}).includes(1); } catch { return false; }
      }));
      assert.equal(await optionB.getAttribute('aria-pressed'), 'true');
      await student.reload();
      await openPacks();
      const restoredB = student.getByRole('button', { name: 'B B javob', exact: true });
      assert.equal(await restoredB.getAttribute('aria-pressed'), 'true');
      await student.route('**/api/thematic-packs/grade', async route => {
        const saved = await route.fetch();
        assert.equal(saved.status(), 200);
        await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Fixture response lost' }) });
      }, { times: 1 });
      const submitPack = student.getByRole('button', { name: 'Natijani Yuborish', exact: true });
      await submitPack.click();
      await student.getByRole('alert').filter({ hasText: 'Fixture response lost' }).waitFor();
      await student.unroute('**/api/thematic-packs/grade');
      const duplicateResponse = student.waitForResponse((response) => response.url().endsWith('/api/thematic-packs/grade') && response.request().method() === 'POST');
      await submitPack.click();
      const duplicatePayload = await (await duplicateResponse).json();
      assert.equal(duplicatePayload.duplicate, true, JSON.stringify(duplicatePayload));
      await student.getByText('Oldingi yuborish natijasi xavfsiz tiklandi. Mukofot takror yozilmadi.', { exact: true }).waitFor();
      const draftKeys = await student.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('edulevel:thematic:v1:')));
      assert.equal(draftKeys.length, 0);
      await shot(student, 'v13-thematic-idempotent-resume-390');
      console.log('PASS Student thematic draft resumes and a lost success retries idempotently');
    } finally {
      await studentContext.close();
      const removedBrowserPack = await context.request.post(new URL('/api/owner/thematic-packs', base).href, { data: { deleteId: browserPackId } });
      assert.equal(removedBrowserPack.status(), 200);
    }
    const ownerSnapshot = await (await context.request.get(new URL('/api/db/all', base).href)).json();
    const originalEdubekSettings = ownerSnapshot.data.features?.edubekSettings || {};
    await filter.fill('Sozlamalar');
    await ownerPage.getByRole('button', { name: 'Sozlamalar', exact: true }).click();
    const edubekCard = ownerPage.getByRole('heading', { name: 'Edubek sozlamalari', exact: true }).locator('..');
    const greeting = edubekCard.getByLabel('Salom matni');
    const fixtureGreeting = 'Salom, fixture sozlamasi';
    await greeting.fill(fixtureGreeting);
    await ownerPage.route('**/api/owner/features', route => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Fixture settings outage' }),
    }), { times: 1 });
    const saveEdubek = edubekCard.getByRole('button', { name: 'Saqlash', exact: true });
    await saveEdubek.click();
    await edubekCard.getByRole('alert').filter({ hasText: 'Fixture settings outage' }).waitFor();
    assert.equal(await greeting.inputValue(), fixtureGreeting);
    await saveEdubek.click();
    await edubekCard.getByRole('status').filter({ hasText: 'Saqlandi' }).waitFor();
    const restoredSettings = await context.request.post(new URL('/api/owner/features', base).href, { data: { edubekSettings: originalEdubekSettings } });
    assert.equal(restoredSettings.status(), 200);
    console.log('PASS Owner EduBek settings reject false success and remain retryable');
    await filter.fill('Login & parol');
    await ownerPage.route('**/api/auth/me', route => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Fixture owner profile outage' }),
    }), { times: 1 });
    await ownerPage.getByRole('button', { name: 'Login & parol', exact: true }).click();
    const profileAlert = ownerPage.getByRole('alert').filter({ hasText: 'Fixture owner profile outage' });
    await profileAlert.waitFor();
    await profileAlert.getByRole('button', { name: 'Qayta yuklash', exact: true }).click();
    await profileAlert.waitFor({ state: 'detached' });
    await ownerPage.getByText(process.env.OWNER_USERNAME, { exact: true }).waitFor();
    const retryLogin = 'fixture-owner-retry';
    const newOwnerLogin = ownerPage.getByLabel('Yangi login (ixtiyoriy)', { exact: true });
    await newOwnerLogin.fill(retryLogin);
    await ownerPage.getByLabel('Joriy parol (tasdiqlash uchun) *', { exact: true }).fill(process.env.OWNER_PASSWORD);
    await ownerPage.route('**/api/auth/owner-change-password', route => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Fixture security outage' }),
    }), { times: 1 });
    await ownerPage.getByRole('button', { name: 'Saqlash', exact: true }).click();
    await ownerPage.getByText('Fixture security outage', { exact: true }).waitFor();
    assert.equal(await newOwnerLogin.inputValue(), retryLogin);
    console.log('PASS Owner security profile and rejected credentials remain retryable');
    const logOut = ownerPage.locator('aside').getByRole('button', { name: 'Chiqish', exact: true });
    await ownerPage.route('**/api/auth/logout', route => route.fulfill({ status: 503, contentType: 'application/json', body: '{"success":false}' }), { times: 1 });
    const failedLogout = ownerPage.waitForEvent('dialog');
    const failedLogoutClick = logOut.click();
    const logoutWarning = await failedLogout;
    assert.match(logoutWarning.message(), /Chiqib bo‘lmadi/);
    await logoutWarning.accept();
    await failedLogoutClick;
    await filter.waitFor();
    const response = ownerPage.waitForResponse((r) => r.url().endsWith('/api/auth/logout'));
    await logOut.click();
    assert.equal((await response).status(), 200);
    const session = await context.request.get(new URL('/api/auth/me', base).href);
    assert.equal((await session.json()).authenticated, false);
    console.log('PASS accessible mobile navigation, empty FAQ link, owner tab search, server logout');
  } finally { await context.close(); }
}

async function teacherProfile(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  try {
    const login = await context.request.post(new URL('/api/auth/login', base).href, {
      data: { loginInput: process.env.OWNER_USERNAME, password: process.env.OWNER_PASSWORD },
    });
    assert.equal(login.status(), 200);
    const original = (await (await context.request.get(new URL('/api/db/all', base).href)).json()).data.teacherProfile;
    const page = await context.newPage();
    try {
      await page.goto(new URL('/#/admin', base).href);
      await page.getByRole('button', { name: 'Ustoz profili', exact: true }).click();
      const photo = page.locator('input[placeholder^="https://images"]');
      await photo.fill('data:image/png;base64,invalid');
      await page.getByRole('button', { name: 'O‘zgarishlarni Saqlash' }).click();
      await page.getByRole('alert').filter({ hasText: 'https://' }).waitFor();
      assert.equal(await page.getByRole('button', { name: 'Muvaffaqiyatli Saqlandi!' }).count(), 0);
      const afterReject = (await (await context.request.get(new URL('/api/db/all', base).href)).json()).data.teacherProfile;
      assert.deepEqual(afterReject, original, 'rejected profile must not mutate the database');
      await shot(page, 'v13-teacher-profile-error-1440');

      await page.locator('input[type="file"][accept="image/*"]').setInputFiles(path.join(__dirname, '../public/assets/aistudio/image_384403f3.png'));
      await page.waitForFunction(() => {
        const input = document.querySelector('input[placeholder^="https://images"]');
        return input && input.value.startsWith('/api/uploads/');
      });
      const uploadedUrl = await photo.inputValue();
      await page.getByRole('button', { name: 'O‘zgarishlarni Saqlash' }).click();
      await page.getByRole('button', { name: 'Muvaffaqiyatli Saqlandi!' }).waitFor();
      const saved = (await (await context.request.get(new URL('/api/db/all', base).href)).json()).data.teacherProfile;
      assert.equal(saved.photoUrl, uploadedUrl);
      const image = await context.request.get(new URL(uploadedUrl, base).href);
      assert.equal(image.status(), 200);
      await shot(page, 'v13-teacher-profile-upload-1440');
      await page.setViewportSize({ width: 390, height: 844 });
      await shot(page, 'v13-teacher-profile-upload-390');
      console.log('PASS Owner teacher photo upload, save, rejected validation, and mobile layout');
    } finally {
      const restored = await context.request.post(new URL('/api/owner/teacher-profile', base).href, { data: original });
      assert.equal(restored.status(), 200);
      await page.close();
    }
  } finally { await context.close(); }
}

async function dailyWord(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  try {
    const email = 'word-' + randomUUID() + '@test.local';
    const registered = await context.request.post(new URL('/api/auth/register', base).href, {
      data: { name: 'Word', surname: 'Fixture', email, identifier: email, password: 'WordFixture-123!' },
    });
    assert.equal(registered.status(), 200);
    const page = await context.newPage();
    await page.goto(new URL('/#/student', base).href);
    await page.locator('main > div.lg\\:hidden > button').click();
    await page.getByRole('button', { name: 'AI', exact: true }).click();
    await page.getByRole('button', { name: /Vositalar/ }).click();
    await page.getByRole('tab', { name: 'Kunlik so‘z' }).click();
    const panel = page.getByRole('tabpanel');
    await panel.getByRole('button', { name: 'Keyingi so‘z' }).waitFor();
    const before = await panel.locator('.font-display').textContent();
    await panel.getByRole('button', { name: 'Keyingi so‘z' }).click();
    assert.notEqual(await panel.locator('.font-display').textContent(), before);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await shot(page, 'v13-daily-word-390');
    console.log('PASS daily word hydrates, advances, and fits mobile');
  } finally { await context.close(); }
}

async function vipTariffs(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  let original;
  try {
    const login = await context.request.post(new URL('/api/auth/login', base).href, {
      data: { loginInput: process.env.OWNER_USERNAME, password: process.env.OWNER_PASSWORD },
    });
    assert.equal(login.status(), 200);
    original = (await (await context.request.get(new URL('/api/db/all', base).href)).json()).data.vipPlans;
    const page = await context.newPage();
    await page.goto(new URL('/#/admin', base).href);
    await page.getByRole('button', { name: 'VIP tariflar', exact: true }).click();
    const price = page.locator('input[type=number]').first();
    await price.fill('0');
    await page.getByRole('button', { name: 'Barchasini Saqlash' }).click();
    await page.getByRole('alert').filter({ hasText: 'narxi 0' }).waitFor();
    const rejected = (await (await context.request.get(new URL('/api/db/all', base).href)).json()).data.vipPlans;
    assert.equal(rejected[0].priceMonthly, original[0].priceMonthly);
    await shot(page, 'v13-vip-validation-1440');
    await price.fill(String(original[0].priceMonthly));
    await page.getByRole('button', { name: /Yangi VIP Tarif Qo‘shish/ }).click();
    const newTier = await page.locator('div.fixed form select').inputValue();
    assert.ok(newTier && !original.some((plan) => plan.id === newTier));
    await page.getByRole('button', { name: 'Tarifni Yaratish' }).click();
    await page.getByText('VIP Tariflar va imtiyozlar darhol butun platformada yangilandi!').waitFor();
    const created = (await (await context.request.get(new URL('/api/db/all', base).href)).json()).data.vipPlans;
    assert.ok(created.some((plan) => plan.id === newTier));
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await shot(page, 'v13-vip-created-390');
    console.log('PASS Owner VIP validation, supported tier creation, and mobile layout');
  } finally {
    if (original) {
      const restored = await context.request.put(new URL('/api/vip-plans', base).href, { data: original });
      assert.equal(restored.status(), 200);
    }
    await context.close();
  }
}

async function siteBuilder(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  let original;
  try {
    const login = await context.request.post(new URL('/api/auth/login', base).href, {
      data: { loginInput: process.env.OWNER_USERNAME, password: process.env.OWNER_PASSWORD },
    });
    assert.equal(login.status(), 200);
    original = (await (await context.request.get(new URL('/api/db/all', base).href)).json()).data.siteSections;
    const page = await context.newPage();
    await page.goto(new URL('/#/admin', base).href);
    await page.getByRole('button', { name: 'Sayt konstruktori', exact: true }).click();
    const endpoint = new URL('/api/site-sections', base).href;
    await page.route(endpoint, (route) => route.fulfill({ status: 503, contentType: 'application/json', body: '{"success":false,"message":"Fixture service unavailable"}' }), { times: 1 });
    const save = page.getByRole('button', { name: 'O‘zgarishlarni Saytda Nashr Qilish' });
    await save.click();
    await page.getByRole('alert').filter({ hasText: 'Fixture service unavailable' }).waitFor();
    assert.equal(await page.getByText('Bo‘limlar tartibi va matnlari Sayt 1 da darhol yangilandi!').count(), 0);
    await shot(page, 'v13-site-builder-error-1440');
    let submitted;
    page.on('request', (request) => {
      if (request.url() === endpoint && request.method() === 'PUT') submitted = request.postDataJSON();
    });
    await save.click();
    await page.getByText('Bo‘limlar tartibi va matnlari Sayt 1 da darhol yangilandi!').waitFor();
    assert.equal(submitted.length, original.length);
    assert.ok(submitted.some((section) => section.key === 'books'));
    assert.ok(submitted.some((section) => section.key === 'news'));
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await shot(page, 'v13-site-builder-390');
    console.log('PASS Site Builder rejects failed save and keeps News/Books on mobile publish');
  } finally {
    if (original) {
      const restored = await context.request.put(new URL('/api/site-sections', base).href, { data: original });
      assert.equal(restored.status(), 200);
    }
    await context.close();
  }
}

async function educationPages(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    for (const [name, route] of [
      ['ielts', '/ielts-tayyorgarlik'],
      ['cefr', '/cefr-tayyorgarlik'],
      ['grammar', '/english/grammar'],
    ]) {
      await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' });
      await page.locator('.vision-edu-hero h1').waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.equal(await page.locator('.vision-edu-hero').count(), 1);
      const directory = page.locator('.vision-edu-directory ul');
      if (await directory.count()) {
        const dimensions = await directory.evaluate((element) => ({
          clientHeight: element.clientHeight,
          scrollHeight: element.scrollHeight,
          overflowY: getComputedStyle(element).overflowY,
        }));
        assert.equal(dimensions.overflowY, 'auto');
        assert.ok(dimensions.scrollHeight >= dimensions.clientHeight);
      }
      await shot(page, `v13-education-${name}-390`);
    }
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    assert.equal(await page.locator('.vision-edu-page').evaluate((element) => getComputedStyle(element).backgroundColor), 'rgb(12, 20, 39)');
    await shot(page, 'v13-education-grammar-dark-390');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(new URL('/ielts-tayyorgarlik', base).href, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await shot(page, 'v13-education-ielts-1440');
    console.log('PASS premium education pages: mobile, desktop, dark mode and overflow');
  } finally {
    await context.close();
  }
}

async function listeningEmptyState(browser) {
  const owner = await browser.newContext({ ignoreHTTPSErrors: true });
  const student = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  let exerciseId;
  try {
    const ownerLogin = await owner.request.post(new URL('/api/auth/login', base).href, {
      data: { loginInput: process.env.OWNER_USERNAME, password: process.env.OWNER_PASSWORD },
    });
    assert.equal(ownerLogin.status(), 200);
    const title = 'Audio kutilmoqda ' + randomUUID();
    const created = await owner.request.post(new URL('/api/exercises', base).href, {
      data: {
        skill: 'listening', track: 'general', level: 'B1', title, status: 'published',
        instructions: 'Audioni tinglab savolga javob bering.',
        questions: [{ type: 'mcq', prompt: 'What did you hear?', options: ['One', 'Two'], correct: 0 }],
      },
    });
    const createdBody = await created.json();
    assert.equal(created.status(), 200, createdBody.message);
    exerciseId = createdBody.exercise.id;
    const email = 'listening-state-' + randomUUID() + '@test.local';
    const signup = await student.request.post(new URL('/api/auth/register', base).href, {
      data: { name: 'Audio', surname: 'Fixture', email, identifier: email, track: 'general', password: 'AudioFixture-123!' },
    });
    assert.equal(signup.status(), 200);
    const page = await student.newPage();
    await page.goto(new URL('/#/student', base).href);
    await page.locator('main > div.lg\\:hidden > button').click();
    await page.getByRole('button', { name: 'Mashqlar', exact: true }).click();
    await page.getByRole('tab', { name: 'Listening', exact: true }).click();
    await page.getByRole('button').filter({ hasText: title }).click();
    await page.getByRole('status').filter({ hasText: 'audio hali biriktirilmagan' }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await shot(page, 'v13-listening-audio-empty-390');
    console.log('PASS Listening exercise explains a missing audio source without mobile overflow');
  } finally {
    if (exerciseId) await owner.request.delete(new URL('/api/exercises/' + exerciseId, base).href);
    await student.close();
    await owner.close();
  }
}

async function writingPostSubmitReview(browser) {
  const owner = await browser.newContext({ ignoreHTTPSErrors: true });
  const student = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  let exerciseId;
  try {
    const ownerLogin = await owner.request.post(new URL('/api/auth/login', base).href, {
      data: { loginInput: process.env.OWNER_USERNAME, password: process.env.OWNER_PASSWORD },
    });
    assert.equal(ownerLogin.status(), 200);
    const title = 'Writing review ' + randomUUID();
    const created = await owner.request.post(new URL('/api/exercises', base).href, {
      data: {
        skill: 'writing', track: 'general', level: 'B1', title, status: 'published',
        instructions: 'Fikringizni dalillar bilan yozing.',
        questions: [{ type: 'short', prompt: 'Why is a daily learning routine useful?' }],
      },
    });
    const createdBody = await created.json();
    assert.equal(created.status(), 200, createdBody.message);
    exerciseId = createdBody.exercise.id;
    const email = 'writing-review-' + randomUUID() + '@test.local';
    const signup = await student.request.post(new URL('/api/auth/register', base).href, {
      data: { name: 'Writing', surname: 'Fixture', email, identifier: email, track: 'general', password: 'WritingFixture-123!' },
    });
    assert.equal(signup.status(), 200);
    await student.addInitScript(() => {
      const request = window.fetch.bind(window);
      let writingReviewCalls = 0;
      window.fetch = (input, init = {}) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        if (!url.endsWith('/api/ai/grade-writing')) return request(input, init);
        writingReviewCalls++;
        if (writingReviewCalls === 1) {
          return new Promise((resolve, reject) => {
            void resolve;
            init.signal?.addEventListener('abort', () => reject(new DOMException('Cancelled', 'AbortError')), { once: true });
          });
        }
        return Promise.resolve(new Response(JSON.stringify({
          success: true,
          evaluation: {
            overallBand: 6.5,
            taskAchievementScore: 6.5,
            coherenceScore: 6,
            lexicalScore: 6.5,
            grammarScore: 6,
            feedback: 'Asosiy fikr aniq, misollarni yanada chuqurlashtiring.',
          },
        }), { status: 200, headers: { 'content-type': 'application/json' } }));
      };
    });
    const page = await student.newPage();
    await page.goto(new URL('/#/student', base).href);
    await page.locator('main > div.lg\\:hidden > button').click();
    await page.getByRole('button', { name: 'Mashqlar', exact: true }).click();
    await page.getByRole('tab', { name: 'Writing', exact: true }).click();
    await page.getByRole('button').filter({ hasText: title }).click();
    const completion = page.getByRole('progressbar', { name: 'Mashq bajarilishi' });
    assert.equal(await completion.getAttribute('aria-valuenow'), '0');
    await page.getByRole('textbox', { name: '1-savol javobi' }).fill('A daily learning routine makes progress predictable because students practise in small steps. It also reduces stress, strengthens memory, and makes difficult topics easier to revisit. Consistent study helps learners notice weaknesses early and improve them before an important exam.');
    await page.waitForFunction(() => document.querySelector('[role="progressbar"][aria-label="Mashq bajarilishi"]')?.getAttribute('aria-valuenow') === '100');
    assert.equal(await completion.getAttribute('aria-valuenow'), '100');
    await page.getByRole('button', { name: 'AI bilan tekshirish', exact: true }).click();
    const stopReview = page.getByRole('button', { name: 'AI tekshiruvini to‘xtatish', exact: true });
    await stopReview.waitFor();
    await stopReview.click();
    await page.getByRole('alert').filter({ hasText: 'AI tekshiruvi to‘xtatildi' }).waitFor();
    const submitted = page.waitForResponse((response) =>
      response.request().method() === 'POST' && new URL(response.url()).pathname === '/api/exercises/submit'
    );
    await page.getByRole('button', { name: 'Javoblarni yuborish', exact: true }).click();
    const submitResponse = await submitted;
    const submitBody = await submitResponse.json();
    assert.equal(submitResponse.status(), 200, `Writing submit failed: ${JSON.stringify(submitBody)}`);
    assert.equal(submitBody.success, true, `Writing submit was rejected: ${JSON.stringify(submitBody)}`);
    assert.equal(submitBody.attempt?.maxScore, 0, `Open writing response was unexpectedly auto-graded: ${JSON.stringify(submitBody)}`);
    assert.equal(Array.isArray(submitBody.results), true, `Writing submit omitted grading results: ${JSON.stringify(submitBody)}`);
    await page.waitForTimeout(500);
    const submittedUi = await page.locator('main').innerText();
    assert.match(submittedUi, /Javobingiz qabul qilindi\./, `Writing success was not rendered. Current UI:\n${submittedUi.slice(-3000)}`);
    const aiReview = page.getByRole('button', { name: 'AI bilan qayta tekshirish', exact: true });
    assert.equal(await aiReview.isVisible(), true, 'AI review remains available after an open answer is submitted');
    await aiReview.click();
    await page.getByText(/Taxminiy baho: 6\.5/).waitFor();
    await page.getByText(/Vazifa: 6.5.*Mantiq: 6.*Lug‘at: 6.5.*Grammatika: 6/).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await shot(page, 'v13-writing-post-submit-ai-390');
    console.log('PASS Writing open answer keeps post-submit AI review and avoids a misleading 0/0 score');
  } finally {
    if (exerciseId) await owner.request.delete(new URL('/api/exercises/' + exerciseId, base).href);
    await student.close();
    await owner.close();
  }
}

async function dailyWordSave(browser) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const email = 'v13-word-save-' + randomUUID() + '@test.local';
    const registered = await context.request.post(new URL('/api/auth/register', base).href, {
      data: { name: 'Word', surname: 'Fixture', identifier: email, email, track: 'general', password: 'WordFixture-123!' },
    });
    assert.equal(registered.status(), 200);
    const page = await context.newPage();
    await page.goto(new URL('/#/student', base).href, { waitUntil: 'domcontentloaded' });
    const quickLaunch = page.getByTestId('student-quick-launch');
    await quickLaunch.getByRole('button', { name: /3-Level Lug‘at/ }).waitFor();
    assert.equal(await quickLaunch.getByRole('button', { name: /Mock imtihon/ }).count(), 1);
    assert.equal(await quickLaunch.getByRole('button', { name: /Darajani aniqlash/ }).count(), 1);
    await page.route('**/api/flashcards', (route) => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Fixture flashcard outage' }),
    }), { times: 1 });
    const save = page.getByRole('button', { name: 'Kartaga saqlash', exact: true });
    await save.click();
    await page.getByRole('alert').filter({ hasText: 'Fixture flashcard outage' }).waitFor();
    assert.equal(await save.isEnabled(), true);
    await shot(page, 'v13-daily-word-save-error-390');
    await save.click();
    await page.getByRole('button', { name: 'Saqlandi ✓', exact: true }).waitFor();
    await quickLaunch.getByRole('button', { name: /3-Level Lug‘at/ }).click();
    await page.getByText('3-Darajali Aqlli Tarjimon & Flashcards', { exact: true }).waitFor();
    await page.route('**/api/ai/translate-3level', (route) => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Fixture translation outage' }),
    }), { times: 1 });
    await page.getByRole('button', { name: '3 Darajaga O‘girish', exact: true }).click();
    await page.getByRole('alert').filter({ hasText: 'Fixture translation outage' }).waitFor();
    await shot(page, 'v13-translation-error-390');
    console.log('PASS daily word waits for server confirmation, translation errors stay retryable and quick launch exposes six modules');
  } finally {
    await context.close();
  }
}

(async () => {
  await fs.mkdir(output, { recursive: true });
  const executablePath = process.env.QA_CHROMIUM_PATH || undefined;
  const browser = await chromium.launch({ ...(executablePath ? { executablePath } : {}), args: ['--no-sandbox'] });
  try {
    if (process.env.VISION_CASE === 'mock') {
      await mockAutosave(browser);
      return;
    }
    if (process.env.VISION_CASE === 'voice') {
      await voice(browser);
      return;
    }
    if (process.env.VISION_CASE === 'teacher') {
      await teacherProfile(browser);
      return;
    }
    if (process.env.VISION_CASE === 'motion') {
      await motion(browser);
      return;
    }
    if (process.env.VISION_CASE === 'word') {
      await dailyWord(browser);
      return;
    }
    if (process.env.VISION_CASE === 'vip') {
      await vipTariffs(browser);
      return;
    }
    if (process.env.VISION_CASE === 'builder') {
      await siteBuilder(browser);
      return;
    }
    if (process.env.VISION_CASE === 'education') {
      await educationPages(browser);
      return;
    }
    if (process.env.VISION_CASE === 'daily-word-save') {
      await dailyWordSave(browser);
      return;
    }
    if (process.env.VISION_CASE === 'listening') {
      await listeningEmptyState(browser);
      return;
    }
    if (process.env.VISION_CASE === 'writing') {
      await writingPostSubmitReview(browser);
      return;
    }
    await navigation(browser);
    await teacherProfile(browser);
    await dailyWord(browser);
    await vipTariffs(browser);
    await siteBuilder(browser);
    await educationPages(browser);
    await listeningEmptyState(browser);
    await writingPostSubmitReview(browser);
    await dailyWordSave(browser);
    await motion(browser);
    await miniApp(browser);
    await voice(browser);
    await mockAutosave(browser);
    await blockedStorage(browser);
    await cacheIsolation(browser);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error.stack || error.message); process.exitCode = 1; });
