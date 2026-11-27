import { chromium } from 'playwright';
const [out, w, h, ...ids] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) }, reducedMotion: 'reduce' });
const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
for (const id of ids) {
  await page.goto(`http://127.0.0.1:4173/?r=${Math.random()}#${id}`); await page.waitForLoadState('networkidle'); await page.waitForTimeout(350);
  const m = await page.evaluate(() => { const f = document.querySelector('.m-frame,.m-live-frame,.m-compare-frame'); return { of: f ? Math.round(f.scrollHeight - f.clientHeight) : -1, n: document.querySelector('.m-counter strong')?.textContent + document.querySelector('.m-counter span')?.textContent }; });
  console.log(`${id.padEnd(24)} overflow:${m.of} ${m.n}`);
  await page.screenshot({ path: `${out}/n-${w}-${id}.png` });
}
console.log('errors:', errors.length ? errors : 'none');
await browser.close();
