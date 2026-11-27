import { chromium, expect } from '@playwright/test';
import { grantPresenterAccess } from './presenter-access.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const base = process.env.LAB_TEST_URL ?? 'http://127.0.0.1:4173';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
grantPresenterAccess(browser);
const ids = ['sql','idor','xss','brute','csrf','upload','phishing','session'];
const stages = ['idea','mechanism','history','prevention'];
const errors = [];
const out = path.resolve('test-results/theory'); fs.mkdirSync(out, {recursive:true});
let layouts=0;
try {
  const context = await browser.newContext({reducedMotion:'reduce'});
  const page = await context.newPage(); page.on('pageerror',e=>errors.push(e.message));
  for (const viewport of [{width:1366,height:768},{width:1920,height:1080},{width:390,height:844},{width:360,height:800}]) {
    await page.setViewportSize(viewport);
    for (const id of ids) for (const stage of stages) {
      await page.goto(`${base}#${id}-teorija-${stage}`);
      const art=page.locator('.m-theory-art');
      await expect(art).toHaveAttribute('data-theory-stage',stage);
      await expect(page.locator('.m-theory-points article')).toHaveCount(3);
      const metrics=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,footer:document.querySelector('.m-controls').getBoundingClientRect().bottom,height:innerHeight,art:document.querySelector('.m-theory-art').getBoundingClientRect(),stage:document.querySelector('.m-frame').getBoundingClientRect()}));
      expect(metrics.scroll,`${id}/${stage} ${viewport.width}: horizontal overflow`).toBeLessThanOrEqual(metrics.width+1);
      expect(metrics.footer).toBeLessThanOrEqual(metrics.height+1);
      if(viewport.width>=1000){expect(metrics.art.top,`${id}/${stage}: art top`).toBeGreaterThanOrEqual(metrics.stage.top-1);expect(metrics.art.bottom,`${id}/${stage}: whole theory fits projector`).toBeLessThanOrEqual(metrics.stage.bottom+1);}
      layouts++;
    }
    await page.goto(`${base}#phishing-teorija-idea`);
    await page.screenshot({path:path.join(out,`phishing-idea-${viewport.width}.png`)});
    await page.goto(`${base}#sql-teorija-history`);
    await page.screenshot({path:path.join(out,`sql-history-${viewport.width}.png`)});
  }
  await page.setViewportSize({width:1366,height:768});
  await page.goto(`${base}#phishing-teorija-prevention`);
  await page.locator('.m-next').click();await expect(page.locator('.m-lookalike')).toBeVisible();
  await page.getByRole('button',{name:'Pregled svih slajdova'}).click();
  await page.getByRole('button',{name:'40 min · sažeto',exact:true}).click();await page.keyboard.press('Escape');
  for (const id of ids) {
    await page.goto(`${base}#${id}-uvod`);await page.locator('.m-next').click();
    await expect(page.locator('.m-theory-art')).toHaveAttribute('data-theory-stage','idea');
    await expect(page.locator('.m-theory-essentials>div')).toHaveCount(2);
    await expect(page.locator('.m-counter>span')).toHaveText('/ 68');
  }
  await page.locator('.m-theory-tabs button').nth(2).click();
  await expect(page.locator('.m-theory-art')).toHaveAttribute('data-theory-stage','history');
  await expect(page.locator('.m-counter>span')).toHaveText('/ 135');
  await page.locator('.m-theory-sources summary').click();
  await expect(page.locator('.m-theory-sources a').first()).toHaveAttribute('href',/^https:\/\//);
  const response = await context.request.get(`${base}/TEORIJA_NAPADA.md`);expect(response.status()).toBe(200);expect(await response.text()).toContain('teorija svih osam napada');
  const popupPromise=page.waitForEvent('popup');await page.getByRole('button',{name:'Otvori beleške predavača u zasebnom prozoru'}).click();const popup=await popupPromise;
  await expect(popup.locator('.m-presenter-cue')).toContainText('Stari standard');
  await popup.locator('.m-transcript summary').click();await expect(popup.locator('.m-transcript')).toContainText('Serverska invalidacija');
  await popup.close();
  const offline = await browser.newContext({offline:true});const p=await offline.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(path.resolve('../ISPORUKA/RAF_Cyber_Lab_OFFLINE.html')).href+'#sql-teorija-idea');
  await expect(p.locator('.m-theory-art')).toHaveAttribute('data-attack','sql');
  await p.locator('.m-theory-tabs button').nth(1).click();await expect(p.locator('.m-theory-art')).toHaveAttribute('data-theory-stage','mechanism');
  await p.locator('.m-theory-sources summary').click();
  const guideLink=await p.locator('.m-theory-sources a[download]').getAttribute('href');expect(fs.existsSync(path.resolve('../ISPORUKA',guideLink))).toBe(true);
  expect(errors).toEqual([]);
  console.log(`${layouts} theory layouts; all 8 short chapter introductions; theory tabs, sources, guide, presenter and offline: OK`);
} finally { await browser.close(); }
