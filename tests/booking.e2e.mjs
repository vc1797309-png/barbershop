import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access, mkdtemp, rm } from 'node:fs/promises';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

const projectDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let server;
let port;
let serverOutput = '';

async function freePort() {
  const listener = net.createServer();
  await new Promise((resolvePromise, reject) => {
    listener.once('error', reject);
    listener.listen(0, '127.0.0.1', resolvePromise);
  });
  const result = listener.address().port;
  await new Promise((resolvePromise, reject) => listener.close((error) => error ? reject(error) : resolvePromise()));
  return result;
}

function stop(process) {
  if (!process?.pid || process.exitCode !== null) return;
  try { globalThis.process.kill(-process.pid, 'SIGTERM'); } catch { process.kill('SIGTERM'); }
}

async function chromiumPath() {
  const options = [process.env.CHROMIUM_BIN, '/repl/tools/bin/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].filter(Boolean);
  for (const option of options) {
    try { await access(option); return option; } catch { /* use next installed browser */ }
  }
  throw new Error('Chromium не найден. Укажите путь через CHROMIUM_BIN.');
}

before(async () => {
  port = await freePort();
  server = spawn('pnpm', ['exec', 'vite', '--config', 'vite.config.ts', '--host', '127.0.0.1'], {
    cwd: projectDir,
    env: { ...process.env, PORT: String(port), BASE_PATH: '/' },
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.setEncoding('utf8').on('data', (chunk) => { serverOutput = (serverOutput + chunk).slice(-4000); });
  server.stderr.setEncoding('utf8').on('data', (chunk) => { serverOutput = (serverOutput + chunk).slice(-4000); });
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`Vite завершился:\n${serverOutput}`);
    try { if ((await fetch(`http://127.0.0.1:${port}/booking`)).ok) return; } catch { /* starting */ }
    await delay(150);
  }
  throw new Error(`Vite не запустился:\n${serverOutput}`);
});

after(async () => {
  stop(server);
  if (server?.pid && server.exitCode === null) await Promise.race([once(server, 'exit'), delay(1500)]);
});

async function openPage() {
  const chrome = await chromiumPath();
  const debugPort = await freePort();
  const profile = await mkdtemp(resolve(tmpdir(), 'barbershop-e2e-'));
  const browser = spawn(chrome, [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu',
    '--disable-background-networking', '--no-first-run',
    `--remote-debugging-port=${debugPort}`, '--remote-debugging-address=127.0.0.1',
    `--user-data-dir=${profile}`, `http://127.0.0.1:${port}/booking`,
  ], { detached: true, stdio: 'ignore' });
  let target;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const pages = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((response) => response.json());
      target = pages.find((page) => page.type === 'page' && page.webSocketDebuggerUrl);
      if (target) break;
    } catch { /* Chromium is starting */ }
    if (browser.exitCode !== null) throw new Error(`Chromium завершился с кодом ${browser.exitCode}.`);
    await delay(100);
  }
  if (!target) throw new Error('Не удалось открыть вкладку Chromium.');

  const socket = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  let id = 0;
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return;
    const callbacks = pending.get(message.id);
    if (!callbacks) return;
    pending.delete(message.id);
    if (message.error) callbacks.reject(new Error(message.error.message));
    else callbacks.resolve(message.result);
  });
  await new Promise((resolvePromise, reject) => {
    socket.addEventListener('open', resolvePromise, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  const call = (method, params = {}) => new Promise((resolvePromise, reject) => {
    const commandId = ++id;
    pending.set(commandId, { resolve: resolvePromise, reject });
    socket.send(JSON.stringify({ id: commandId, method, params }));
  });
  const evaluate = async (expression) => {
    const response = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
    return response.result?.value;
  };
  const waitFor = async (expression, label, timeoutMs = 10000) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (await evaluate(expression)) return;
      await delay(100);
    }
    throw new Error(`Ожидание не выполнено: ${label}`);
  };
  const click = async (selector) => {
    await waitFor(`Boolean(document.querySelector(${JSON.stringify(selector)}))`, selector);
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  };
  const clickText = async (selector, text) => {
    const clicked = await evaluate(`(() => {
      const element = [...document.querySelectorAll(${JSON.stringify(selector)})]
        .find((candidate) => candidate.innerText.includes(${JSON.stringify(text)}));
      element?.click();
      return Boolean(element);
    })()`);
    assert.equal(clicked, true, `Не найдена кнопка ${text}`);
  };
  const fill = async (selector, value) => {
    const result = await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      const setter = element && Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')?.set;
      if (!setter) return false;
      setter.call(element, ${JSON.stringify(value)});
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`);
    assert.equal(result, true, `Поле недоступно: ${selector}`);
  };
  const text = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)})?.innerText ?? ''`);
  const close = async () => {
    try { socket.close(); } catch { /* closed */ }
    stop(browser);
    if (browser.pid && browser.exitCode === null) await Promise.race([once(browser, 'exit'), delay(2000)]);
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  };
  await call('Runtime.enable');
  await call('Page.enable');
  return { evaluate, waitFor, click, clickText, fill, text, close };
}

test('booking validates details, assigns an available barber, and restores confirmation', { timeout: 120000 }, async () => {
  const page = await openPage();
  try {
    await page.waitFor('Boolean(document.querySelector(".booking-service-grid"))', 'услуги для записи');
    await page.evaluate('localStorage.clear()');
    await page.clickText('button.booking-service-card', 'Мужская стрижка');
    await page.click('.wizard-actions button[type="submit"]');
    await page.waitFor('document.body.innerText.includes("К кому записаться?")', 'выбор мастера');
    await page.click('.booking-any');
    await page.click('.wizard-actions button[type="submit"]');
    await page.waitFor('document.body.innerText.includes("Когда вам удобно?")', 'выбор даты и времени');

    const selectedDate = await page.evaluate(`(() => {
      const day = document.querySelector('.calendar-day');
      day?.click();
      return day ? day.innerText.trim() : '';
    })()`);
    assert.ok(selectedDate, 'Должна быть доступна хотя бы одна дата');
    const selectedTime = await page.evaluate(`(() => {
      const slot = document.querySelector('.time-slot:not(:disabled)');
      slot?.click();
      return slot?.innerText.trim() ?? '';
    })()`);
    assert.ok(selectedTime, 'На выбранную дату должен быть доступен хотя бы один слот');
    await page.click('.wizard-actions button[type="submit"]');
    await page.waitFor('document.body.innerText.includes("Как с вами связаться?")', 'контактные данные');

    await page.fill('input[autocomplete="name"]', 'А');
    await page.fill('input[autocomplete="tel"]', '123');
    await page.click('.wizard-actions button[type="submit"]');
    await page.waitFor('document.body.innerText.includes("Укажите имя длиной не менее 2 символов")', 'проверка имени');
    assert.equal(await page.evaluate('JSON.parse(localStorage.getItem("britva-local-demo-v1") || "{}").bookings?.length ?? 0'), 0);

    await page.fill('input[autocomplete="name"]', 'Алексей');
    await page.fill('input[autocomplete="tel"]', '123');
    await page.click('input[type="checkbox"]');
    await page.click('.wizard-actions button[type="submit"]');
    await page.waitFor('document.body.innerText.includes("Введите российский мобильный номер")', 'проверка телефона');

    await page.fill('input[autocomplete="tel"]', '+7 913 555 24 80');
    await page.click('.wizard-actions button[type="submit"]');
    await page.waitFor('Boolean(document.querySelector(".confirm-number"))', 'подтверждение записи');
    const bookingNumber = await page.text('.confirm-number');
    assert.match(bookingNumber, /^BRT-\d{4}$/);

    const store = await page.evaluate('JSON.parse(localStorage.getItem("britva-local-demo-v1") || "{}")');
    assert.equal(store.bookings.length, 1);
    assert.equal(store.bookings[0].number, bookingNumber);
    assert.equal(store.bookings[0].serviceName, 'Мужская стрижка');
    assert.ok(store.bookings[0].barberName);
    assert.equal(store.bookings[0].consent, true);
    assert.equal(store.profile.name, 'Алексей');

    await page.evaluate('location.reload()');
    await page.waitFor('Boolean(document.querySelector(".confirm-number"))', 'повторное открытие подтверждения');
    assert.equal(await page.text('.confirm-number'), bookingNumber);
    assert.ok((await page.text('.route-page')).includes(store.bookings[0].serviceName));
  } finally {
    await page.close();
  }
});
