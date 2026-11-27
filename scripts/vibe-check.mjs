import {chromium,expect} from '@playwright/test';
import { grantPresenterAccess } from './presenter-access.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const base=process.env.LAB_TEST_URL??'http://127.0.0.1:4173';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
grantPresenterAccess(browser);
const shots='test-results/vibe';fs.mkdirSync(shots,{recursive:true});
try {
  const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage();
  const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(['xhr','fetch'].includes(r.resourceType()))network.push(r.url());});
  let layouts=0;
  for(const viewport of [{width:1366,height:768},{width:1920,height:1080},{width:390,height:844},{width:360,height:800}]){
    await page.setViewportSize(viewport);
    for(const [id,topic] of [['vibe-coding-uvod','concept'],['vibe-coding-primer','case'],['vibe-coding-rizici','risks'],['vibe-coding-pre-objave','release']]){
      await page.goto(`${base}#${id}`);await expect(page.locator('.m-vibe-art')).toHaveAttribute('data-vibe-topic',topic);
      const metrics=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,height:innerHeight,footer:document.querySelector('.m-controls').getBoundingClientRect().bottom,art:document.querySelector('.m-vibe-art').getBoundingClientRect(),stage:document.querySelector('.m-frame').getBoundingClientRect(),copyTop:document.querySelector('.m-frame-copy').getBoundingClientRect().top,contentTop:document.querySelector('.m-content').getBoundingClientRect().top}));
      expect(metrics.scroll,`${id} ${viewport.width}: overflow`).toBeLessThanOrEqual(metrics.width+1);expect(metrics.footer).toBeLessThanOrEqual(metrics.height+1);
      if(viewport.width>=1000){expect(metrics.art.top,`${id}: top`).toBeGreaterThanOrEqual(metrics.stage.top-1);expect(metrics.art.bottom,`${id}: complete visual on projector`).toBeLessThanOrEqual(metrics.stage.bottom+1);}
      else expect(metrics.copyTop,`${id}: new slide starts at heading`).toBeGreaterThanOrEqual(metrics.contentTop-1);
      if(topic==='case'){
        for(let step=0;step<4;step++){
          if(step>0)await page.getByRole('button',{name:'Sledeći korak',exact:true}).click();
          await expect(page.locator('.m-vibe-case-body')).toHaveAttribute('data-case-step',String(step));
          if(step===1)await expect(page.locator('.m-vibe-case-body.bad .m-vibe-result')).toContainText('200 · Anin');
          if(step===3){await expect(page.locator('.m-vibe-result')).toContainText('Markov profil: 200 · Anin profil: 403');await expect(page.getByRole('button',{name:'Sledeći korak',exact:true})).toBeDisabled();}
        }
        await page.getByRole('button',{name:'Početak provere prototipa'}).click();await expect(page.locator('.m-vibe-case-body')).toHaveAttribute('data-case-step','0');
      }
      await page.screenshot({path:`${shots}/${topic}-${viewport.width}.png`});layouts++;
    }
  }
  await page.setViewportSize({width:1366,height:768});await page.goto(`${base}#vibe-coding-primer`);
  await page.locator('.m-vibe-sources summary').click();await expect(page.locator('.m-vibe-sources a').first()).toHaveAttribute('href',/^https:\/\//);
  const guide=await context.request.get(`${base}/VIBE_CODING.md`);expect(guide.status()).toBe(200);expect(await guide.text()).toContain('Korak 4');
  const popupPromise=page.waitForEvent('popup');await page.getByRole('button',{name:'Otvori beleške predavača u zasebnom prozoru'}).click();const popup=await popupPromise;await popup.locator('.m-transcript summary').click();await expect(popup.locator('.m-transcript')).toContainText('Korak 4');await popup.close();
  await page.getByRole('button',{name:'Pregled svih slajdova'}).click();await page.getByRole('button',{name:'40 min · sažeto',exact:true}).click();await expect(page.locator('.m-map-chapter button')).toHaveCount(68);await expect(page.locator('.m-map-chapter button').filter({hasText:'Vaš predavač'})).toHaveCount(0);await page.keyboard.press('Escape');
  for(const id of ['vibe-coding-uvod','vibe-coding-primer','vibe-coding-pre-objave']){await page.goto(`${base}#${id}`);await expect(page.locator('.m-vibe-art')).toBeVisible();await expect(page.locator('.m-counter>span')).toHaveText('/ 68');}
  await page.goto(`${base}#vibe-coding-primer`);await page.clock.install();await page.getByRole('button',{name:'Automatsko puštanje',exact:true}).click();await page.clock.fastForward(60000);await expect(page.locator('.m-vibe-art')).toHaveAttribute('data-vibe-topic','case');
  const offline=await browser.newContext({offline:true,reducedMotion:'reduce'}),p=await offline.newPage();
  await p.goto(pathToFileURL(path.resolve('../ISPORUKA/RAF_Cyber_Lab_OFFLINE.html')).href+'#vibe-coding-primer');
  for(let i=0;i<3;i++)await p.getByRole('button',{name:'Sledeći korak',exact:true}).click();await expect(p.locator('.m-vibe-result')).toContainText('Anin profil: 403');
  await p.locator('.m-vibe-sources summary').click();expect(fs.existsSync(path.resolve('../ISPORUKA',await p.locator('.m-vibe-sources a[download]').getAttribute('href')))).toBe(true);
  expect(network).toEqual([]);expect(errors).toEqual([]);
  console.log(`${layouts} new slide layouts; case steps 200 → incorrect 200 → rule → own 200 / other 403; short mode, sources, guide, presenter, autoplay pause and offline OK. No fetch/XHR or page errors.`);
} finally {await browser.close();}
