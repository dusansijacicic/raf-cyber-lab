import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage({ reducedMotion: 'reduce' });
const failures = [];
let count = 0;
try {
  for (const [width, height] of [[360, 800], [768, 1024], [1024, 768], [1366, 768], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    for (const id of ['sql', 'idor', 'xss', 'brute', 'csrf', 'upload', 'phishing', 'session']) {
      await page.goto(`http://127.0.0.1:5173/?lab=1&slide=${id}`);
      await expect(page.locator('.demo-heading h1')).toBeVisible();
      if (width >= 1024) await page.getByRole('button', { name: 'Projektor', exact: true }).click();
      const measurement = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, navBottom: document.querySelector('.slide-navigation').getBoundingClientRect().bottom, height: innerHeight }));
      if (measurement.scrollWidth > width + 1 || width >= 1024 && measurement.navBottom > height + 1) failures.push({ id, width, measurement });
      count++;
      if (width === 1366 && id === 'sql') await page.screenshot({ path: 'test-results/final-projector-sql.png' });
    }
  }
  console.log(JSON.stringify({ layoutsChecked: count, failures }, null, 2));
  expect(failures).toEqual([]);
} finally { await browser.close(); }
