import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'http://localhost:9000';
fs.mkdirSync('shots', { recursive: true });
const targets = process.argv.slice(2); // pairs name=path
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
const p = await ctx.newPage();
for (let i=0;i<20;i++){ try { const r=await p.goto(BASE+'/en/login',{waitUntil:'domcontentloaded',timeout:8000}); if(r&&r.status()<500) break; } catch(e){ await p.waitForTimeout(3000); } }
await p.fill('#username','admin'); await p.fill('#password','Changeme123!');
await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}).catch(()=>null), p.click('button[type="submit"]')]);
await p.waitForTimeout(1000);
const pairs = targets.length ? targets.map(t=>t.split('=')) : [['dashboard','/en/dashboard']];
const theme = process.env.THEME || 'light';
for (const [name, path] of pairs) {
  await p.goto(BASE+path,{waitUntil:'domcontentloaded',timeout:25000});
  await p.evaluate(t=>document.documentElement.setAttribute('data-bs-theme',t), theme);
  await p.waitForTimeout(900);
  await p.screenshot({ path:`shots/${process.env.TAG||'snap'}-${theme}-${name}.png`, fullPage:true });
  console.log('OK', theme, name, '->', p.url());
}
await b.close();
