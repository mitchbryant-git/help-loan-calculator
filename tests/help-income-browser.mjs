/* Real Chrome smoke. Start the local production app on port 4194 or set HECS_ORIGIN. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';

const recorder = process.env.PUPPETEER_PACKAGE ?? resolve('..', 'mitch-video-system', 'screenrec', 'package.json');
const puppeteer = createRequire(recorder)('puppeteer-core');
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(file => file && existsSync(file));
assert.ok(chrome, 'Supply a Chrome executable in CHROME.');
const base = new URL('/hecs-debt-calculator/', process.env.HECS_ORIGIN ?? 'http://127.0.0.1:4194');
const output = resolve(tmpdir(), 'atn-hecs-threshold-review');
mkdirSync(output, { recursive: true });
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--disable-background-networking'] });
const errors = [];

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', req => {
    if (req.url().startsWith(base.origin + '/') || req.url().startsWith('data:')) void req.continue();
    else void req.abort();
  });
  page.on('pageerror', error => errors.push(error.message));
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.__reviewCopied = text; } } });
  });

  const click = async (selector, label) => {
    const el = await page.evaluateHandle((sel, name) => [...document.querySelectorAll(sel)]
      .find(x => x.getClientRects().length && x.textContent.replace(/\s+/g, ' ').trim().startsWith(name)), selector, label);
    assert.ok(el.asElement(), 'Missing visible control: ' + label);
    await el.asElement().click();
    await el.dispose();
  };
  const resolvePanel = async title => page.evaluate(title => {
    const list = [...document.querySelectorAll('.precision-event')];
    const index = list.findIndex(x => x.querySelector('summary').textContent.includes(title));
    return '#hecs-income-events > details:nth-of-type(' + (index + 1) + ')';
  }, title);
  const enter = async (scope, label, value) => {
    const selector = await page.$eval(scope, (el, name) => {
      const target = [...el.querySelectorAll('label')].find(x => x.textContent.trim() === name);
      return target ? '#' + CSS.escape(target.htmlFor) : null;
    }, label);
    assert.ok(selector, 'Missing field: ' + label);
    await page.click(selector);
    await page.keyboard.down('Control');
    await page.keyboard.press('a');
    await page.keyboard.up('Control');
    await page.keyboard.press('Backspace');
    await page.keyboard.type(String(value));
  };
  const waitPanel = (sel, s) => page.waitForFunction((q, t) => document.querySelector(q)?.textContent.replaceAll('\u2013', '-').includes(t.replaceAll('\u2013', '-')), {timeout: 7000}, sel, s).catch(async error => { throw new Error('Expected ' + s + ' inside ' + sel + '; got ' + (await page.evaluate(q => document.querySelector(q)?.textContent, sel)), { cause: error }); });
  const incomePanel = async () => resolvePanel('Promotion or income change');
  const scenario = '#hecs-income-events';
  const conflict = '.precision-income-conflict';
  await page.goto(base.href, { waitUntil: 'networkidle2' });
  await page.waitForSelector(scenario + ' > details');
  const promotion = await incomePanel();
  const reduction = await resolvePanel('Pay reduction');
  const breaks = await resolvePanel('Career break');
  const voluntary = await resolvePanel('Extra repayment');
  const startingIncome = () => page.$eval('input[id]', () => Number([...document.querySelectorAll('label')].find(l => l.textContent.trim() === 'Repayment income')?.control?.value));
  assert.equal(await startingIncome(), 85000);
  await page.click(promotion + ' summary');
  await click(promotion + ' button', 'Set new income');
  assert.equal(await page.$eval(promotion + ' button[aria-pressed=true]', x => x.textContent), 'Set new income');
  await enter(promotion, 'Financial year', 2028);
  await enter(promotion, 'New annual repayment income', 120000);
  await click(promotion + ' button', 'Add income change');
  await waitPanel(promotion, '$120,000 income from 2028–29');

  await page.click(breaks + ' summary');
  await enter(breaks, 'Start FY', 2029);
  await enter(breaks, 'Duration', 2);
  await click(breaks + ' button', 'Add event');
  await waitPanel(breaks, '2 years from 2029–30');
  await enter(promotion, 'Financial year', 2029);
  await waitPanel(promotion, 'repayment income stays at $0');
  await enter(promotion, 'New annual repayment income', 160000);
  await click(promotion + ' button', 'Add income change');
  await waitPanel(promotion, '$160,000 income from 2029–30');

  await enter(promotion, 'Financial year', 2029);
  await enter(promotion, 'New annual repayment income', 170000);
  await click(promotion + ' button', 'Add income change');
  await waitPanel(conflict, 'Replace with: Set income to $170,000');
  assert.equal(await page.evaluate(() => document.activeElement.innerText), 'One income change in 2029–30');
  await page.$eval(conflict, async el => { await document.fonts.ready; el.scrollIntoView({ block: 'center' }); });
  await page.screenshot({ path: resolve(output, 'review-income-conflict-390.png') });
  await click(conflict + ' button', 'Cancel');
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Add income change');
  assert.doesNotMatch(await page.$eval(promotion, el => el.textContent), /170,000 income from/);

  await click(promotion + ' button', 'Add income change');
  await click(conflict + ' button', 'Replace with: Set income to $170,000');
  await waitPanel(promotion, '$170,000 income from 2029–30');
  assert.doesNotMatch(await page.$eval(promotion, el => el.textContent), /160,000 income from/);

  await click(promotion + ' button', 'Increase by %');
  await enter(promotion, 'Financial year', 2028);
  await enter(promotion, 'Increase', 25);
  await click(promotion + ' button', 'Add event');
  await waitPanel(conflict, 'Replace with: Increase income by 25%');
  await click(conflict + ' button', 'Keep: Set income to $120,000');
  assert.doesNotMatch(await page.$eval(promotion, el => el.textContent), /25% income in/);

  await page.click(reduction + ' summary');
  await enter(reduction, 'Financial year', 2028);
  await click(reduction + ' button', 'Add event');
  await waitPanel(conflict, 'Replace with: Reduce income by 20%');
  await click(conflict + ' button', 'Cancel');
  await enter(reduction, 'Financial year', 1900);
  await click(reduction + ' button', 'Add event');
  await waitPanel(reduction + ' [role=alert]', 'Enter a valid percentage');

  await page.click(voluntary + ' summary');
  await enter(voluntary, 'Financial year', 2029);
  await enter(voluntary, 'Amount', 500);
  await click(voluntary + ' button', 'Add event');
  await waitPanel(voluntary, '$500 in 2029–30');

  await page.click('.year-table__toggle');
  const yearCard = year => 'details.year-table__year-card:has(#year-' + year + ')';
  await page.click(yearCard(2028) + ' summary');
  await page.click(yearCard(2029) + ' summary');
  await page.click(yearCard(2030) + ' summary');
  await page.click(yearCard(2031) + ' summary');
  const row = async year => page.$eval(yearCard(year), el => Object.fromEntries([...el.querySelectorAll('dt')].map(dt => [dt.textContent.trim(), dt.nextElementSibling.textContent.trim()])));
  assert.equal((await row(2028))['Repayment income'], '$120,000');
  assert.equal((await row(2029))['Repayment income'], '$0');
  assert.match((await row(2029))['Extra repaid'], /500/);
  assert.equal((await row(2030))['Repayment income'], '$0');
  assert.equal((await row(2031))['Repayment income'], '$180,703');

  await page.click('button[aria-label="Share results"]');
  await page.waitForSelector('[role=dialog]');
  await click('[role=dialog] button span', 'Keep it liveCopy link');
  await page.waitForFunction(() => window.__reviewCopied);
  const copied = new URL(await page.evaluate(() => window.__reviewCopied));
  assert.equal(copied.search, '');
  const params = new URLSearchParams(copied.hash.replace('#plan?', ''));
  assert.equal(params.get('v'), '3');
  assert.equal(params.get('r'), 'au-help-marginal-fy2026-v1');
  const events = JSON.parse(params.get('e'));
  assert.deepEqual(events.filter(event => event.t === 'i'), [{ t: 'i', y: 2028, inc: 120000 }, { t: 'i', y: 2029, inc: 170000 }]);
  assert.ok(events.some(event => event.t === 'v' && event.y === 2029 && event.amt === 500));
  assert.ok(events.some(event => event.t === 'b' && event.sy === 2029 && event.d === 2));

  await page.goto('about:blank');
  await page.goto(base.href + copied.hash, { waitUntil: 'networkidle2' });
  const hydrated = await incomePanel();
  await waitPanel(hydrated, '$170,000 income from 2029–30');
  await page.click(hydrated + ' summary');
  await page.click(hydrated + ' button[aria-label^="Remove $120,000"]');
  await page.waitForFunction(sel => !document.querySelector(sel)?.textContent.includes('$120,000 income from'), {}, hydrated);
  await click(hydrated + ' button', 'Set new income');
  await enter(hydrated, 'Financial year', 2035);
  await enter(hydrated, 'New annual repayment income', 200000);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewport({ width, height: 900, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    assert.ok(await page.$eval(hydrated, el => {
      const field = el.querySelector('.precision-field-well:has(.precision-fy-suffix)');
      const suffix = field.querySelector('.precision-fy-suffix');
      const renderedMoney = el.querySelector('.precision-formatted-money');
      return field.getBoundingClientRect().right >= suffix.getBoundingClientRect().right &&
        renderedMoney.scrollWidth <= renderedMoney.clientWidth &&
        document.documentElement.scrollWidth <= window.innerWidth + 1;
    }), 'Clipped financial year, formatted income or horizontal overflow at ' + width + 'px');
    await (await page.$(hydrated)).screenshot({ path: resolve(output, 'review-income-modes-' + width + '.png') });
  }
  await page.goto(base.href, { waitUntil: 'networkidle2' });
  await page.click(reduction + ' summary');
  assert.equal(await page.$eval(reduction + ' button[aria-pressed=true]', x => x.textContent), 'Decrease by %');
  await click(reduction + ' button', 'Set new income');
  await enter(reduction, 'Financial year', 2027);
  await enter(reduction, 'New annual repayment income', 62000);
  await click(reduction + ' button', 'Add income change');
  await waitPanel(reduction, '$62,000 income from 2027-28');
  assert.doesNotMatch(await page.$eval(promotion, el => el.textContent), /62,000/);
  for (const width of [390, 1440]) {
    await page.setViewport({width, height: 900, deviceScaleFactor: 1, isMobile: true, hasTouch: true});
    await (await page.$(reduction)).screenshot({ path: resolve(output, 'review-pay-reduction-' + width + '.png') });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  }
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await click(reduction + ' button', 'Decrease by %');
  await enter(reduction, 'Financial year', 2027);
  await click(reduction + ' button', 'Add event');
  await waitPanel(conflict, 'Keep: Set income to $62,000');
  await click(conflict + ' button', 'Keep: Set income to $62,000');
  await page.click('.year-table__toggle');
  if (await page.$(yearCard(2026) + ' summary')) {
    await page.click(yearCard(2026) + ' summary');
    await page.click(yearCard(2027) + ' summary');
    await page.click(yearCard(2028) + ' summary');
    assert.equal((await row(2026))['Repayment income'], '$85,000');
    assert.equal((await row(2027))['Repayment income'], '$62,000');
    assert.equal((await row(2028))['Repayment income'], '$63,922');
  } else {
    const table = await page.$eval('.year-table__toggle', el => el.parentElement.parentElement.textContent);
    assert.match(table, /62,000/);
    assert.match(table, /63,922/);
  }
  await page.evaluate(() => { window.__reviewCopied = null; });
  await page.click('button[aria-label="Share results"]');
  await waitPanel('[role=dialog]', 'Copy link');
  await click('[role=dialog] button span', 'Keep it liveCopy link');
  await page.waitForFunction(() => window.__reviewCopied);
  const reductionLink = new URL(await page.evaluate(() => window.__reviewCopied));
  assert.deepEqual(JSON.parse(new URLSearchParams(reductionLink.hash.slice(6)).get('e')), [{t: 'i', y: 2027, inc: 62000, source: 'reduction'}]);
  await page.goto('about:blank');
  await page.goto(base.href + reductionLink.hash, {waitUntil: 'networkidle2'});
  await waitPanel(reduction, '$62,000 income from 2027-28');
  await page.click(reduction + ' summary');
  await page.click(reduction + ' button[aria-label^="Remove $62,000"]');
  assert.doesNotMatch(await page.$eval(reduction, el => el.textContent), /62,000 income from/);
  await enter('.precision-planner-slot', 'Repayment income', 99000);
  assert.equal(await startingIncome(), 99000);
  await page.click('button[aria-label="Reset calculator"]');
  assert.equal(await startingIncome(), 85000);
  assert.deepEqual(errors, []);
  console.log('PASS: genuine income interactions, competition resolution and focus, break and voluntary compatibility, annual reconciliation, v3 sharing/reload, removal, four responsive widths and no browser errors.');
} finally {
  await browser.close();
}
