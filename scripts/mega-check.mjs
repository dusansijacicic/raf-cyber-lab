import { chromium, expect } from '@playwright/test';
import { grantPresenterAccess } from './presenter-access.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const base = process.env.LAB_TEST_URL ?? 'http://127.0.0.1:5173';
const out = path.resolve('test-results/mega');fs.mkdirSync(out,{recursive:true});
const executablePath=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>fs.existsSync(p));
const browser=await chromium.launch({...(executablePath?{executablePath}:{}),headless:true});
grantPresenterAccess(browser);
const context=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'});
const errors=[];context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
const page=await context.newPage();
let storyCount=0,demoCount=0,quizCount=0,modernCount=0,theoryCount=0;
async function fits(p,label){const m=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,footer:document.querySelector('.m-controls')?.getBoundingClientRect().bottom,height:innerHeight}));expect(m.scroll,`${label}: horizontalno prelivanje`).toBeLessThanOrEqual(m.width+1);expect(m.footer,`${label}: navigacija`).toBeLessThanOrEqual(m.height+1);}
try{
  await page.goto(base);await page.evaluate(()=>localStorage.clear());await page.reload();
  await expect(page.locator('.kind-cover h1')).toBeVisible();await fits(page,'Naslovna');
  await page.screenshot({path:path.join(out,'cover-1366.png')});
  await page.setViewportSize({width:1920,height:1080});await page.screenshot({path:path.join(out,'cover-1920.png')});await page.setViewportSize({width:1366,height:768});
  const total=Number((await page.locator('.m-counter>span').innerText()).replace(/\D/g,''));
  console.log(`Provera ${total} uzastopnih slajdova`);
  for(let i=0;i<total;i++){
    await expect(page.locator('.m-counter>strong')).toHaveText(String(i+1).padStart(2,'0'));
    await fits(page,`Slajd ${i+1}`);
    if(new URL(page.url()).hash==='#sta-je-problem')await expect(page.locator('.m-frame-copy h1')).toContainText('Aplikacija radi');
    if(new URL(page.url()).hash==='#posao-programera')await expect(page.locator('.m-developer-duties .m-duty')).toHaveCount(6);
    if(await page.locator('.m-theory-art').count()){
      theoryCount++;
      await expect(page.locator('.m-theory-points article')).toHaveCount(3);
      await expect(page.locator('.m-theory-tabs button[aria-current="step"]')).toHaveCount(1);
      await expect(page.locator('.m-explanation p')).not.toBeEmpty();
      if(theoryCount<=4)await page.screenshot({path:path.join(out,`theory-${theoryCount}.png`)});
    }
    if(await page.locator('.m-story-art').count()){
      storyCount++;const step=await page.locator('.m-story-art').getAttribute('data-step');
      await expect(page.locator('.m-explanation p')).not.toBeEmpty();
      if(storyCount===4||storyCount===5)await page.screenshot({path:path.join(out,`sql-step-${step}.png`)});
    }
    if(await page.locator('.m-modern-art').count()){
      modernCount++;
      await expect(page.locator('.m-modern-sources a').first()).toHaveAttribute('href',/^https:\/\//);
      await expect(page.locator('.m-modern-sources a').first()).toHaveAttribute('rel','noopener noreferrer');
      await expect(page.locator('.m-explanation p')).not.toBeEmpty();
      const topic=await page.locator('.m-modern-art').getAttribute('data-topic');
      if(topic==='adaptive-malware'){
        await expect(page.locator('.m-mutation-variants>div.active strong')).toHaveText('Varijanta A');
        await page.getByRole('button',{name:/Promeni samo oblik/}).click();
        await expect(page.locator('.m-mutation-variants>div.active strong')).toHaveText('Varijanta B');
        await expect(page.locator('.m-mutation-purpose')).toContainText('Isti konceptualni cilj');
      }
      if(['dependencies','adaptive-malware','ai-defense'].includes(topic))await page.screenshot({path:path.join(out,`modern-${topic}.png`)});
    }
    if(await page.locator('.m-lookalike').count()){
      await expect(page.locator('.m-word-card.deceptive code')).toHaveText('rnicrosoft.example');
      await page.getByRole('button',{name:'Uvećaj razliku',exact:true}).click();
      await expect(page.locator('.m-lookalike')).toHaveClass(/zoomed/);
      await expect(page.locator('.m-rn i')).toHaveCount(2);
      await page.screenshot({path:path.join(out,'rnicrosoft.png')});
    }
    if(await page.locator('.m-live-demo').count()){
      const live=page.locator('.m-live-demo');const steps=live.locator('.tutorial-steps li button');
      for(let j=0;j<await steps.count();j++){
        await steps.nth(j).click();
        if(await live.locator('.attempt-log').count()&&[1,3].includes(j))await expect(live.locator('.attempt.done')).toHaveCount(5);
      }
      await expect(live.locator('.outcome.good')).toBeVisible();
      await expect(live.getByRole('button',{name:'Zaštićeno',exact:true})).toHaveAttribute('aria-pressed','true');
      if(demoCount===0){await live.locator('#sql-input').focus();await page.keyboard.press('ArrowRight');await expect(page.locator('.m-counter>strong')).toHaveText(String(i+1).padStart(2,'0'));await live.locator('#sql-input').blur();await page.screenshot({path:path.join(out,'live-sql.png')});}
      demoCount++;console.log(`Demo ${demoCount}/8: tutorijal i zaštićeni ishod OK`);
    }
    if(await page.locator('.m-quiz-choices').count()){
      await page.locator('.m-quiz-choices>button').nth([1,2,0,1,2][quizCount]).click();quizCount++;
      await expect(page.locator('.m-quiz-choices>button.chosen')).toHaveCount(1);
    }
    if(i<total-1)await page.locator('.m-next').click();
  }
  expect(storyCount).toBe(40);expect(demoCount).toBe(8);expect(quizCount).toBe(5);expect(modernCount).toBe(8);expect(theoryCount).toBe(32);
  console.log(`${total} slajdova, 40 animiranih kadrova, 8 integrisanih demoa i 5 pitanja: OK`);
  console.log('Osam slajdova o paketima, adaptivnom malveru i AI-ju, izvori i interakcija: OK');
  await page.getByRole('button',{name:'Pregled svih slajdova'}).click();
  await expect(page.locator('.m-map-chapter button')).toHaveCount(total);
  await page.getByRole('button',{name:'40 min · sažeto',exact:true}).click();
  const shortCount=await page.locator('.m-map-chapter button').count();expect(shortCount).toBeLessThan(total);
  expect(shortCount).toBe(68);
  await page.getByRole('button',{name:'75 min · kompletno',exact:true}).click();
  await page.keyboard.press('Escape');
  await page.goto(`${base}#sql-slika-3`);await expect(page.locator('.m-story-art')).toHaveAttribute('data-step','2');
  const popupPromise=page.waitForEvent('popup');await page.getByRole('button',{name:'Otvori beleške predavača u zasebnom prozoru'}).click();const presenter=await popupPromise;
  await expect(presenter.locator('.m-presenter-grid>aside h1')).toContainText('Jedna pretraga');
  await presenter.getByRole('button',{name:'Dalje',exact:true}).click();await expect(page.locator('.m-story-art')).toHaveAttribute('data-step','3');
  await presenter.locator('.m-transcript summary').click();await expect(presenter.locator('.m-transcript')).toContainText('Pred vama je mala aplikacija');
  await presenter.screenshot({path:path.join(out,'presenter.png'),fullPage:true});await presenter.close();
  console.log('Pregled, oba trajanja, zasebne beleške i sinhronizacija: OK');
  for(const width of [360,390,768]){
    await page.setViewportSize({width,height:844});
    for(const id of ['pocetak','posao-programera','put-zahteva-1','sql-slika-4','idor-slika-5','xss-slika-4','brute-slika-5','csrf-slika-4','upload-slika-5','phishing-rnicrosoft','phishing-slika-3','session-slika-5','sql-demonstracija','sql-pouka','velika-slika','trend-paketi','trend-lanac-isporuke','trend-provera-paketa','trend-adaptivni-malver','trend-ai-malver','trend-ai-odbrana','trend-ai-programer','trend-ai-agent']){
      await page.goto(`${base}#${id}`);await expect(page.locator('.m-content')).toBeVisible();await fits(page,`${width}px ${id}`);
    }
    if(width===390){await page.goto(base);await page.screenshot({path:path.join(out,'mobile-cover.png')});await page.goto(`${base}#phishing-rnicrosoft`);await page.screenshot({path:path.join(out,'mobile-rnicrosoft.png')});}
  }
  console.log('69 mobilnih/tablet rasporeda: OK');
  await page.setViewportSize({width:1366,height:768});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(`${base}#sql-slika-3`);
  await expect(page.locator('.m-wire-line i')).toBeVisible();expect(await page.locator('.m-wire-line i').evaluate(el=>getComputedStyle(el).animationName)).toBe('m-packet');
  await page.emulateMedia({reducedMotion:'reduce'});expect(await page.locator('.m-wire-line i').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
  await page.goto(`${base}#sta-je-problem`);await page.clock.install();await page.getByRole('button',{name:'Automatsko puštanje',exact:true}).click();await page.clock.fastForward(21000);await expect(page.locator('.m-frame-copy h1')).toContainText('Greška. Pokušaj.');
  await page.goto(`${base}#prvo-glasanje`);await page.clock.fastForward(60000);await expect(page.locator('.m-frame-copy h1')).toContainText('Tuđi privatni podaci');
  console.log('Animacije, reduced motion i automatsko puštanje sa pauzom za publiku: OK');
  const offlinePath=path.resolve('../ISPORUKA/RAF_Cyber_Lab_OFFLINE.html');
  if(fs.existsSync(offlinePath)){
    const offlineContext=await browser.newContext({offline:true});const p=await offlineContext.newPage();p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(offlinePath).href);await expect(p.locator('.kind-cover h1')).toBeVisible();await p.getByRole('button',{name:'Pusti prezentaciju',exact:true}).click();if(await p.locator('.m-speaker-card').count())await p.locator('.m-next').click();await expect(p.locator('.m-frame-copy h1')).toContainText('Aplikacija radi');await offlineContext.close();console.log('Konačni samostalni HTML bez mreže: OK');
  }
  expect(errors).toEqual([]);console.log('Nema JavaScript grešaka. SVE MEGA PROVERE PROŠLE.');
}finally{await browser.close();}
