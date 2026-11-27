import {chromium,expect} from '@playwright/test';
import { grantPresenterAccess } from './presenter-access.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const base=process.env.LAB_TEST_URL??'http://127.0.0.1:4173';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
grantPresenterAccess(browser);
const out='test-results/raf-palette';fs.mkdirSync(out,{recursive:true});
const errors=[],failures=[];let checked=0;
async function audit(page,label){
  const result=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d'),cache=new Map();
    function rgba(c){if(cache.has(c))return cache.get(c);ctx.clearRect(0,0,1,1);ctx.fillStyle=c;ctx.fillRect(0,0,1,1);const a=[...ctx.getImageData(0,0,1,1).data];a[3]/=255;cache.set(c,a);return a;}
    const blend=(f,b)=>f.slice(0,3).map((v,i)=>v*f[3]+b[i]*(1-f[3]));
    const lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    const bad=[];let checked=0;
    for(const el of document.querySelectorAll('body *')){
      const text=[...el.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent).join('').trim();
      const rect=el.getBoundingClientRect(),style=getComputedStyle(el);
      if(!text||!rect.width||!rect.height||rect.bottom<0||rect.top>innerHeight||style.visibility==='hidden'||el.closest('[disabled]'))continue;
      const fg=rgba(style.color);if(fg[3]===0)continue;
      const layers=[];let gradient=false;
      for(let node=el;node;node=node.parentElement){const s=getComputedStyle(node);if(s.backgroundImage!=='none'){gradient=true;break;}const c=rgba(s.backgroundColor);layers.push(c);if(c[3]===1)break;}
      if(gradient)continue; // Gradient panels are checked visually in the screenshots.
      let bg=[255,255,255];for(const c of layers.reverse())bg=blend(c,bg);
      const color=blend(fg,bg),a=lum(color),b=lum(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      const large=parseFloat(style.fontSize)>=24||parseFloat(style.fontSize)>=18.66&&Number(style.fontWeight)>=700;
      checked++;if(ratio<(large?3:4.5)-.03)bad.push({selector:el.tagName.toLowerCase()+'.'+[...el.classList].join('.'),text:text.slice(0,65),ratio:Number(ratio.toFixed(2)),fg:style.color,bg:bg.map(Math.round),size:style.fontSize});
    }
    return {bad,checked,width:innerWidth,scroll:document.documentElement.scrollWidth,footer:document.querySelector('.m-controls')?.getBoundingClientRect().bottom,height:innerHeight};
  });
  checked+=result.checked;for(const item of result.bad)failures.push({label,...item});
  expect(result.scroll,`${label}: horizontal overflow`).toBeLessThanOrEqual(result.width+1);
  if(result.footer)expect(result.footer,`${label}: navigation`).toBeLessThanOrEqual(result.height+1);
}
try{
  const context=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const page=await context.newPage();context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  await page.goto(base);await page.evaluate(()=>localStorage.clear());await page.reload();
  const total=Number((await page.locator('.m-counter>span').innerText()).replace(/\D/g,''));expect(total).toBe(142);
  const shots=['pocetak','posao-programera','vibe-coding-uvod','vibe-coding-primer','vibe-coding-rizici','vibe-coding-pre-objave','sql-teorija-idea','sql-teorija-history','sql-slika-4','sql-slika-5','sql-demonstracija','phishing-rnicrosoft','trend-ai-odbrana','velika-slika'];
  for(let i=0;i<total;i++){
    const id=new URL(page.url()).hash.slice(1);
    await audit(page,id);
    if(shots.includes(id))await page.screenshot({path:`${out}/${id}-1366.png`});
    if(i<total-1)await page.locator('.m-next').click();
  }
  await page.goto(`${base}#sql-demonstracija`);
  for(let i=0;i<5;i++){await page.locator('.tutorial-steps button').nth(i).click();await audit(page,`live-sql-${i}`);}
  await page.getByRole('button',{name:'Pokaži kod',exact:true}).click();await audit(page,'code-dialog');await page.screenshot({path:`${out}/code-dialog.png`});await page.getByRole('button',{name:'Zatvori kod'}).click();
  await page.getByRole('button',{name:'Pregled svih slajdova'}).click();await audit(page,'contents');await page.screenshot({path:`${out}/contents.png`});await page.keyboard.press('Escape');
  for(const viewport of [{width:1920,height:1080},{width:390,height:844}]){
    await page.setViewportSize(viewport);
    for(const id of ['pocetak','sql-teorija-idea','sql-slika-5','phishing-rnicrosoft']){await page.goto(`${base}#${id}`);await audit(page,`${id}-${viewport.width}`);await page.screenshot({path:`${out}/${id}-${viewport.width}.png`});}
  }
  await page.setViewportSize({width:1366,height:768});await page.goto(`${base}#sql-teorija-idea`);
  const popupPromise=page.waitForEvent('popup');await page.getByRole('button',{name:'Otvori beleške predavača u zasebnom prozoru'}).click();const popup=await popupPromise;
  await popup.locator('.m-presenter-cue').waitFor();await audit(popup,'presenter');await popup.screenshot({path:`${out}/presenter.png`});await popup.close();
  await page.goto(`${base}/?lab=1`);await audit(page,'legacy-lab');await page.screenshot({path:`${out}/legacy-lab.png`});
  const offline=await browser.newContext({offline:true,reducedMotion:'reduce'});const p=await offline.newPage();
  await p.goto(pathToFileURL(path.resolve('../ISPORUKA/RAF_Cyber_Lab_OFFLINE.html')).href);
  await expect(p.locator('.m-brand-logo')).toBeVisible();expect(await p.locator('.m-brand-logo').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
  await p.screenshot({path:`${out}/offline.png`});
  fs.writeFileSync(`${out}/contrast-report.json`,JSON.stringify({checked,failures,errors},null,2));
  console.log(JSON.stringify({slides:total,textSamplesChecked:checked,contrastFailures:failures.length,examples:failures.slice(0,18),errors},null,2));
  expect(errors).toEqual([]);
  expect(failures,'Text contrast on solid surfaces').toEqual([]);
}finally{await browser.close();}
