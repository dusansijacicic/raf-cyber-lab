import { chromium, expect } from '@playwright/test';
import { grantPresenterAccess } from './presenter-access.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const baseUrl = new URL(process.env.LAB_TEST_URL ?? 'http://127.0.0.1:5173');
baseUrl.searchParams.set('lab', '1');
const base = baseUrl.href;
const output = path.resolve('test-results');
fs.mkdirSync(output, { recursive: true });
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
const browser = await chromium.launch({ ...(chrome ? { executablePath: chrome } : {}), headless: true });
grantPresenterAccess(browser);
const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
const errors = [];
context.on('page', page => page.on('pageerror', e => errors.push(e.message)));
const page = await context.newPage();
let checks = 0;
function passed(message) { checks++; console.log(`OK ${String(checks).padStart(2, '0')} · ${message}`); }
async function noHorizontalOverflow(page, label) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  passed(`${label}: bez horizontalnog prelivanja`);
}
try {
  await page.goto(base);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator('.hero-copy h1')).toContainText('Druga strana');
  await page.screenshot({ path: path.join(output, 'home-1366.png'), fullPage: true });
  await noHorizontalOverflow(page, 'Početna 1366×768');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.screenshot({ path: path.join(output, 'home-1920.png'), fullPage: true });
  await noHorizontalOverflow(page, 'Početna 1920×1080');
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.getByRole('button', { name: 'Pregled simulacija', exact: true }).click();
  await expect(page.locator('.library-card')).toHaveCount(8);
  const ids = ['sql', 'idor', 'xss', 'brute', 'csrf', 'upload', 'phishing', 'session'];
  const vulnerableAt = [2, 1, 2, 1, 1, 2, 1, 1];
  // The application continues operating while all network access is disabled.
  await context.setOffline(true);
  for (let i = 0; i < ids.length; i++) {
    await page.locator('.library-card').nth(i).click();
    const modal = page.locator('.library-demo-modal');
    await expect(modal).toBeVisible();
    const steps = modal.locator('.tutorial-steps li button');
    const count = await steps.count();
    for (let j = 0; j < count; j++) {
      await steps.nth(j).click();
      if (j === vulnerableAt[i]) await expect(modal.locator('.outcome.bad')).toBeVisible();
      if (ids[i] === 'brute' && (j === 1 || j === 3)) await expect(modal.locator('.attempt.done')).toHaveCount(5);
    }
    await expect(modal.locator('.outcome.good')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Zaštićeno', exact: true })).toHaveAttribute('aria-pressed', 'true');
    if (ids[i] === 'xss') {
      await expect(modal.locator('.comment-result p')).toContainText('<script>');
      expect(await page.evaluate(() => document.querySelector('.comment-result script'))).toBe(null);
    }
    await modal.getByRole('button', { name: 'Pokaži kod', exact: true }).click();
    await expect(page.locator('.code-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.code-modal')).toHaveCount(0);
    await expect(modal).toBeVisible();
    await modal.getByRole('button', { name: 'Otkrij objašnjenje', exact: true }).click();
    await expect(modal.locator('.explanation')).toContainText('KAKO TO POPRAVLJAMO');
    if (i === 0) await page.screenshot({ path: path.join(output, 'sql-safe-1366.png'), fullPage: true });
    await modal.getByRole('button', { name: 'Resetuj', exact: true }).click();
    await expect(modal.locator('.outcome.neutral')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Ranjivo', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
    passed(`${ids[i]}: ranjivo, zaštita, tutorijal, kod, objašnjenje i reset — bez mreže`);
  }
  await context.setOffline(false);
  await page.getByRole('button', { name: 'Mini-kviz', exact: true }).click();
  const correct = [1, 2, 0, 1, 2];
  for (let i = 0; i < 5; i++) {
    await page.locator('.quiz-options button').nth(correct[i]).click();
    await expect(page.locator('.quiz-feedback.correct')).toBeVisible();
    await page.locator('.quiz-bottom .primary').click();
  }
  await expect(page.locator('.score')).toContainText('5 / 5');
  await page.getByRole('button', { name: 'Ponovi kviz', exact: true }).click();
  await expect(page.locator('.quiz-options button:disabled')).toHaveCount(0);
  passed('Svih pet kviz pitanja, trenutna objašnjenja, rezultat i restart');
  await page.getByRole('button', { name: 'Početna', exact: true }).click();
  await page.getByRole('button', { name: /50 min/ }).click();
  await page.getByRole('button', { name: /Pokreni predavanje/ }).click();
  await expect(page.locator('.step-label')).toContainText('/ 12');
  await page.keyboard.press('ArrowRight');
  await page.getByRole('button', { name: /Prati zahtev/ }).click();
  await expect(page.locator('.architecture-node.active')).toContainText('Browser');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.demo-heading h1')).toContainText('SQL injection');
  await page.locator('#sql-input').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.demo-heading h1')).toContainText('SQL injection');
  await page.locator('#sql-input').blur();
  await page.keyboard.press('t');
  await expect(page.locator('.tutorial-panel')).toHaveCount(0);
  await page.keyboard.press('t');
  await expect(page.locator('.tutorial-panel')).toHaveCount(1);
  passed('Prošireni tok, arhitektura i prečice koje ne ometaju unos');
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: /Režim predavača/ }).click();
  const presenter = await popupPromise;
  await presenter.waitForLoadState();
  await expect(presenter.locator('.presenter-layout h1')).toContainText('SQL injection');
  await expect(presenter.locator('.notes-content')).toContainText('Pred vama je mala aplikacija');
  await page.keyboard.press('ArrowRight');
  await expect(presenter.locator('.presenter-layout h1')).toHaveText('IDOR');
  await presenter.getByRole('button', { name: 'Sledeće', exact: true }).click();
  await expect(page.locator('.demo-heading h1')).toContainText('XSS');
  await presenter.screenshot({ path: path.join(output, 'presenter.png'), fullPage: true });
  await presenter.close();
  passed('Zaseban prozor: kompletan govor i dvosmerna sinhronizacija slajda');
  await page.getByRole('button', { name: 'Projektor', exact: true }).click();
  await expect(page.locator('.sidebar')).toHaveCount(0);
  await noHorizontalOverflow(page, 'Projektor 1366×768');
  await page.screenshot({ path: path.join(output, 'projector-1366.png'), fullPage: true });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await noHorizontalOverflow(page, 'Projektor 1920×1080');
  await page.screenshot({ path: path.join(output, 'projector-1920.png'), fullPage: true });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Početna', exact: true }).click();
  await page.getByRole('button', { name: /30 min/ }).click();
  await page.getByRole('button', { name: /Pokreni predavanje/ }).click();
  await expect(page.locator('.step-label')).toContainText('/ 09');
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight');
  await expect(page.locator('.quick-card')).toHaveCount(4);
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: /Otkrij sledeću ideju/ }).click();
  await expect(page.locator('.quick-card.revealed')).toHaveCount(4);
  await page.getByRole('button', { name: 'Otvori kratki demo', exact: true }).first().click();
  await expect(page.locator('.library-demo-modal .demo-heading h1')).toHaveText('CSRF.');
  await page.keyboard.press('Escape');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.quiz-count')).toContainText('/ 03');
  passed('Osnovni tok: četiri glavna demoa, četiri brze kartice, tri pitanja');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Početna', exact: true }).click();
  await noHorizontalOverflow(page, 'Mobilna početna 390px');
  await page.screenshot({ path: path.join(output, 'mobile-home.png'), fullPage: true });
  await page.locator('.home-demo-card').first().click();
  await noHorizontalOverflow(page, 'Mobilna demonstracija 390px');
  await page.screenshot({ path: path.join(output, 'mobile-demo.png'), fullPage: true });
  await page.getByRole('button', { name: 'Vodič za predavača', exact: true }).click();
  await expect(page.locator('.preflight input')).toHaveCount(5);
  for (let i = 0; i < 5; i++) await page.locator('.preflight input').nth(i).check();
  await expect(page.locator('.guide-columns')).toContainText('5 / 5 spremno');
  passed('Vodič i kontrolna lista za pripremu');
  const offlinePath = path.resolve('../ISPORUKA/RAF_Cyber_Lab_OFFLINE.html');
  if (fs.existsSync(offlinePath)) {
    const offline = await context.newPage();
    const offlineUrl = pathToFileURL(offlinePath); offlineUrl.searchParams.set('lab','1');
    await offline.goto(offlineUrl.href);
    await expect(offline.locator('.hero-copy h1')).toBeVisible();
    await offline.getByRole('button', { name: /Pokreni predavanje/ }).click();
    await expect(offline.locator('.intro-content h1')).toBeVisible();
    await offline.close();
    passed('Samostalni HTML radi direktno sa diska');
  }
  expect(errors).toEqual([]);
  passed('Nema JavaScript grešaka tokom svih provera');
  console.log(`\n${checks} browser provera uspešno završeno. Screenshots: test-results/`);
} finally { await browser.close(); }
