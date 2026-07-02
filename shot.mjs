import { chromium } from 'playwright';
import fs from 'fs';

const BASE = 'http://localhost:9000';
const OUT = 'shots';
fs.mkdirSync(OUT, { recursive: true });

const pages = [
  ['dashboard', '/en/homepage'],
  ['timesheet', '/en/timesheet/'],
  ['quick-entry', '/en/quick_entry/'],
  ['calendar', '/en/calendar/'],
  ['contract', '/en/contract'],
  ['reporting', '/en/reporting/user/week'],
  ['customers', '/en/admin/customer/'],
  ['projects', '/en/admin/project/'],
  ['activities', '/en/admin/activity/'],
  ['invoices', '/en/invoice/'],
  ['profile', '/en/profile/'],
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('PAGEERR: ' + e.message));

// Login
await page.goto(BASE + '/en/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
await page.fill('#username', 'admin');
await page.fill('#password', 'Changeme123!');
await Promise.all([
  page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(()=>null),
  page.click('button[type="submit"]'),
]);
await page.waitForTimeout(1500);
console.log('After login URL:', page.url());

for (const theme of ['light', 'dark']) {
  // set theme via cookie/localStorage attribute
  await page.evaluate((t) => {
    document.documentElement.setAttribute('data-bs-theme', t);
  }, theme);
  for (const [name, path] of pages) {
    try {
      await page.goto(BASE + path, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.evaluate((t) => document.documentElement.setAttribute('data-bs-theme', t), theme);
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${OUT}/${theme}-${name}.png`, fullPage: true });
      console.log('OK', theme, name, page.url());
    } catch (e) {
      console.log('FAIL', theme, name, e.message.split('\n')[0]);
    }
  }
}

if (errors.length) {
  console.log('\n=== CONSOLE ERRORS ===');
  [...new Set(errors)].slice(0, 40).forEach(e => console.log('-', e.slice(0, 200)));
}

await browser.close();
