import {chromium,expect} from '@playwright/test';
import { grantPresenterAccess } from './presenter-access.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const base=process.env.LAB_TEST_URL??'https://raf-cyber-lab.vercel.app';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
grantPresenterAccess(browser);
try{
  const context=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(base);expect(response.status()).toBe(200);
  await expect(page.locator('.kind-cover h1')).toBeVisible();await expect(page.locator('.m-counter>span')).toHaveText('/ 144');
  await expect(page.locator('.mega-app')).toHaveCSS('background-color','rgb(245, 247, 250)');
  await expect(page.locator('.m-brand-logo')).toBeVisible();expect(await page.locator('.m-brand-logo').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
  await expect(page.locator('.m-start-button')).toHaveCSS('background-color','rgb(30, 115, 190)');
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.locator('.kind-cover h1').evaluate(el=>getComputedStyle(el).fontFamily)).toContain('RAF Roboto');
  expect(await page.locator('.m-frame-copy>p').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(22);
  expect(await page.evaluate(()=>document.fonts.check('600 20px "RAF Roboto"'))).toBe(true);
  for(const file of ['RAF_Cyber_Lab_VELIKI_FONT.pptx','RAF_Cyber_Lab_50_min_VELIKI_FONT.pptx']){
    const download=await context.request.get(`${base}/${file}`);expect(download.status()).toBe(200);
    expect((await download.body()).subarray(0,2).toString()).toBe('PK');
  }
  await page.getByRole('button',{name:'Pusti prezentaciju',exact:true}).click();
  await expect(page.locator('.m-counter>strong')).toHaveText('02');
  fs.mkdirSync('test-results/speaker',{recursive:true});
  for(const viewport of [{width:1366,height:768},{width:1920,height:1080},{width:390,height:844},{width:360,height:800}]){
    await page.setViewportSize(viewport);await page.goto(`${base}#o-predavacu`);
    await expect(page.locator('.m-speaker-identity h2')).toHaveText('Dušan Šijačić');
    await expect(page.locator('.m-speaker-identity p')).toHaveText('Saradnik u nastavi');
    await expect(page.locator('.m-frame-copy>p')).toContainText('devet godina');
    await expect(page.locator('.m-speaker-focus>span')).toHaveCount(3);
    const metrics=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,height:innerHeight,footer:document.querySelector('.m-controls').getBoundingClientRect().bottom,art:document.querySelector('.m-speaker-card').getBoundingClientRect(),stage:document.querySelector('.m-frame').getBoundingClientRect()}));
    expect(metrics.scroll).toBeLessThanOrEqual(metrics.width+1);expect(metrics.footer).toBeLessThanOrEqual(metrics.height+1);
    if(viewport.width>=1000){expect(metrics.art.top).toBeGreaterThanOrEqual(metrics.stage.top-1);expect(metrics.art.bottom).toBeLessThanOrEqual(metrics.stage.bottom+1);}
    await page.screenshot({path:`test-results/speaker/intro-${viewport.width}.png`});
  }
  await page.setViewportSize({width:1366,height:768});
  await page.goto(`${base}#sql-teorija-idea`);
  await page.getByRole('button',{name:'Uvećaj celo objašnjenje'}).click();
  await expect(page.locator('.m-reading-explanation')).toBeVisible();
  expect(await page.locator('.m-reading-explanation p').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(23);
  await page.keyboard.press('Escape');await page.goto(`${base}#o-predavacu`);
  const popupPromise=page.waitForEvent('popup');await page.getByRole('button',{name:'Otvori beleške predavača u zasebnom prozoru'}).click();const presenter=await popupPromise;
  await expect(presenter.locator('.m-presenter-cue')).toContainText('devet godina');
  await presenter.locator('.m-transcript summary').click();await expect(presenter.locator('.m-transcript')).toContainText('Dušan Šijačić');await presenter.close();
  await page.locator('.m-next').click();await expect(page.locator('.m-frame-copy h1')).toContainText('Aplikacija radi');
  for(const id of ['sql','idor','brute','upload','phishing','dos','mitm','social']){
    await page.goto(`${base}#${id}-uvod`);
    for(const stage of ['idea','mechanism','history','prevention']){
      await page.locator('.m-next').click();
      await expect(page.locator('.m-theory-art')).toHaveAttribute('data-attack',id);
      await expect(page.locator('.m-theory-art')).toHaveAttribute('data-theory-stage',stage);
      await expect(page.locator('.m-theory-art')).toHaveCSS('background-color','rgb(255, 255, 255)');
    }
    await page.locator('.m-next').click();
    if(id==='phishing')await expect(page.locator('.m-lookalike')).toBeVisible();
    else if(id==='brute')await expect(page.locator('.m-dict-art')).toBeVisible();
    else if(id==='upload')await expect(page.locator('.m-anatomy-art')).toBeVisible();
    else if(id==='social')await expect(page.locator('.m-tech-art')).toBeVisible();
    else await expect(page.locator('.m-story-art')).toHaveAttribute('data-step','0');
  }
  for(const [id,topic] of [['vibe-coding-uvod','concept'],['vibe-coding-primer','case'],['vibe-coding-rizici','risks'],['vibe-coding-pre-objave','release']]){
    await page.goto(`${base}#${id}`);await expect(page.locator('.m-vibe-art')).toHaveAttribute('data-vibe-topic',topic);
    if(topic==='case'){for(let i=0;i<3;i++)await page.getByRole('button',{name:'Sledeći korak',exact:true}).click();await expect(page.locator('.m-vibe-result')).toContainText('Markov profil: 200 · Anin profil: 403');}
  }
  const guide=await context.request.get(`${base}/TEORIJA_NAPADA.md`);expect(guide.status()).toBe(200);expect(await guide.text()).toContain('teorija svih osam napada');
  const vibeGuide=await context.request.get(`${base}/VIBE_CODING.md`);expect(vibeGuide.status()).toBe(200);expect(await vibeGuide.text()).toContain('Korak 4');
  await page.getByRole('button',{name:'Pregled svih slajdova'}).click();await page.getByRole('button',{name:'40 min · sažeto',exact:true}).click();await expect(page.locator('.m-map-chapter button')).toHaveCount(75);
  await page.keyboard.press('Escape');await page.goto(`${base}#o-predavacu`);await expect(page.locator('.m-speaker-card')).toContainText('Dušan Šijačić');await expect(page.locator('.m-counter>span')).toHaveText('/ 75');
  await page.clock.install();await page.getByRole('button',{name:'Automatsko puštanje',exact:true}).click();await page.clock.fastForward(60000);await expect(page.locator('.kind-speaker')).toBeVisible();
  const offlineContext=await browser.newContext({offline:true,reducedMotion:'reduce'}),offline=await offlineContext.newPage();
  await offline.goto(pathToFileURL(path.resolve('../ISPORUKA/RAF_Cyber_Lab_OFFLINE.html')).href+'#o-predavacu');
  await expect(offline.locator('.m-speaker-identity h2')).toHaveText('Dušan Šijačić');await expect(offline.locator('.m-frame-copy>p')).toContainText('devet godina');
  expect(errors).toEqual([]);
  console.log('HTTP 200 without login; loaded Roboto, large text and explanation reader, both large-font PPTX downloads; presenter intro, four layouts, notes, autoplay pause and offline; 144/75 slides, all theory sequences and vibe case; no JavaScript errors.');
}finally{await browser.close();}
