import {chromium,expect} from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const base=process.env.LAB_TEST_URL??'http://127.0.0.1:4173';
const out='test-results/typography';fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
  const context=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'}),page=await context.newPage();
  const errors=[],scrolling=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base);await page.evaluate(()=>localStorage.clear());await page.reload();await page.evaluate(()=>document.fonts.ready);
  const total=Number((await page.locator('.m-counter>span').innerText()).replace(/\D/g,''));
  const shots=['pocetak','o-predavacu','sql-teorija-idea','sql-teorija-history','sql-slika-4','sql-slika-5','idor-slika-4','xss-slika-4','brute-slika-5','csrf-slika-4','upload-slika-5','phishing-rnicrosoft','session-slika-5','sql-demonstracija','sql-pouka','trend-paketi','trend-lanac-isporuke','trend-ai-odbrana','vibe-coding-primer','vibe-coding-rizici','vibe-coding-pre-objave','velika-slika'];
  const fonts=[];
  for(let i=0;i<total;i++){
    const id=new URL(page.url()).hash.slice(1);
    const m=await page.evaluate(()=>{
      const f=document.querySelector('.m-frame'),art=document.querySelector('.m-frame-visual'),copy=document.querySelector('.m-frame-copy>p'),heading=document.querySelector('h1');
      return {width:innerWidth,scroll:document.documentElement.scrollWidth,footer:document.querySelector('.m-controls').getBoundingClientRect().bottom,height:innerHeight,extra:f?f.scrollHeight-f.clientHeight:0,frame:f?.getBoundingClientRect(),art:art?.getBoundingClientRect(),body:copy?getComputedStyle(copy).fontSize:null,heading:heading?getComputedStyle(heading).fontFamily:null,ready:document.fonts.check('600 20px "RAF Roboto"')};
    });
    expect(m.scroll,`${id}: horizontal overflow`).toBeLessThanOrEqual(m.width+1);expect(m.footer).toBeLessThanOrEqual(m.height+1);expect(m.ready).toBe(true);
    if(m.body)expect(parseFloat(m.body),`${id}: readable main text`).toBeGreaterThanOrEqual(20);
    if(m.extra>3)scrolling.push({id,extra:m.extra});
    if(shots.includes(id)){await page.screenshot({path:`${out}/${id}-1366.png`});fonts.push({id,body:m.body,heading:m.heading,scroll:m.extra});}
    if(i<total-1)await page.locator('.m-next').click();
  }
  for(const size of [{width:1920,height:1080},{width:390,height:844},{width:360,height:800}]){
    await page.setViewportSize(size);
    for(const id of ['pocetak','o-predavacu','sql-teorija-idea','sql-slika-5','sql-demonstracija','phishing-rnicrosoft','vibe-coding-primer']){
      await page.goto(`${base}#${id}`);await page.evaluate(()=>document.fonts.ready);
      const m=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,height:innerHeight,footer:document.querySelector('.m-controls').getBoundingClientRect().bottom}));
      expect(m.scroll).toBeLessThanOrEqual(m.width+1);expect(m.footer).toBeLessThanOrEqual(m.height+1);
      if(size.width!==360)await page.screenshot({path:`${out}/${id}-${size.width}.png`});
    }
  }
  await page.setViewportSize({width:1366,height:768});
  await page.goto(`${base}#sql-teorija-idea`);
  const explanation=await page.locator('.m-explanation p').textContent();
  await page.getByRole('button',{name:'Uvećaj celo objašnjenje'}).click();
  await expect(page.locator('.m-reading-explanation p')).toHaveText(explanation);
  expect(await page.locator('.m-reading-explanation p').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(23);
  await page.keyboard.press('ArrowRight');
  expect(new URL(page.url()).hash).toBe('#sql-teorija-idea');
  await page.screenshot({path:`${out}/explanation-reader-1366.png`});
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const offlineContext=await browser.newContext({offline:true,reducedMotion:'reduce'}),offline=await offlineContext.newPage();
  await offline.goto(pathToFileURL(path.resolve('../ISPORUKA/RAF_Cyber_Lab_OFFLINE.html')).href+'#sql-teorija-idea');await offline.evaluate(()=>document.fonts.ready);
  expect(await offline.evaluate(()=>document.fonts.check('600 20px "RAF Roboto"'))).toBe(true);
  expect(await offline.locator('#raf-font-license').textContent()).toContain('SIL OPEN FONT LICENSE');
  await expect(offline.locator('.m-theory-art')).toBeVisible();
  expect(errors).toEqual([]);
  fs.writeFileSync(`${out}/report.json`,JSON.stringify({total,fonts,scrolling,errors},null,2));
  console.log(JSON.stringify({slides:total,scrollingFrames:scrolling.length,worst:scrolling.sort((a,b)=>b.extra-a.extra).slice(0,14),offlineRoboto:true,errors},null,2));
}finally{await browser.close();}
