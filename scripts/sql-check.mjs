import { chromium, expect } from '@playwright/test';
import { grantPresenterAccess } from './presenter-access.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const base=process.env.LAB_TEST_URL??'http://127.0.0.1:4173';
const payload="marko15'; DROP TABLE demo_users; --";
const out=path.resolve('test-results/sql-drop');fs.mkdirSync(out,{recursive:true});
const executablePath=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>fs.existsSync(p));
const browser=await chromium.launch({...(executablePath?{executablePath}:{}),headless:true});
grantPresenterAccess(browser);
const errors=[];let checks=0;
async function fits(page,label){const bounds=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,bottom:document.querySelector('.m-controls').getBoundingClientRect().bottom,height:innerHeight}));expect(bounds.scroll,label).toBeLessThanOrEqual(bounds.width+1);expect(bounds.bottom,label).toBeLessThanOrEqual(bounds.height+1);checks++;}
try{
  const context=await browser.newContext({reducedMotion:'reduce'});context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  const page=await context.newPage();
  for(const [width,height]of [[1366,768],[1920,1080],[390,844],[360,800]]){
    await page.setViewportSize({width,height});
    for(let step=0;step<5;step++){
      await page.goto(`${base}#sql-slika-${step+1}`);await expect(page.locator('.m-story-sql')).toHaveAttribute('data-step',String(step));await fits(page,`SQL ${step} / ${width}`);
      if(step===0){await expect(page.locator('.m-profile-row strong')).toContainText('Marko');await expect(page.locator('.sql-drop-statement')).toHaveCount(0);}
      if([1,2,3].includes(step)){await expect(page.locator('.sql-drop-statement')).toHaveText('DROP TABLE demo_users;');await expect(page.locator('.sql-semicolon')).toHaveCount(2);}
      if(step===3){await expect(page.locator('.sql-table-illustration')).toHaveAttribute('data-state','removed');await expect(page.locator('.sql-table-illustration table')).toHaveCount(0);await expect(page.locator('.sql-missing-table')).toContainText('više ne postoji');}
      if(step===4){await expect(page.locator('.sql-drop-statement')).toHaveCount(0);await expect(page.locator('.sql-bound-parameter')).toContainText(payload);await expect(page.locator('.sql-table-illustration')).toHaveAttribute('data-state','intact');await expect(page.locator('.sql-table-illustration tbody tr')).toHaveCount(3);}
      if(width>=1000&&step>=3){const visible=await page.evaluate(()=>({table:document.querySelector('.sql-table-illustration').getBoundingClientRect().bottom,stage:document.querySelector('.m-content').getBoundingClientRect().bottom}));expect(visible.table,'Celokupna posledica mora biti vidljiva na projektoru').toBeLessThanOrEqual(visible.stage+1);}
      if([1366,390].includes(width)&&[2,3,4].includes(step))await page.screenshot({path:path.join(out,`story-${step}-${width}.png`)});
    }
  }
  await page.setViewportSize({width:1366,height:768});await page.goto(`${base}#sql-demonstracija`);
  const live=page.locator('.m-live-demo');const steps=live.locator('.tutorial-steps li button');
  await context.setOffline(true);
  for(let i=0;i<5;i++){
    await steps.nth(i).click();
    if(i===0)await expect(live.locator('.result-person')).toContainText('Marko');
    if(i===1){await expect(live.locator('#sql-input')).toHaveValue(payload);await expect(live.locator('.sql-table-illustration')).toHaveCount(0);}
    if(i===2){await expect(live.locator('.sql-table-illustration')).toHaveAttribute('data-state','removed');await expect(live.locator('.outcome.bad')).toContainText('tabela demo_users je uklonjena');}
    if(i===4){await expect(live.locator('.sql-table-illustration')).toHaveAttribute('data-state','intact');await expect(live.locator('.sql-table-illustration tbody tr')).toHaveCount(3);await expect(live.locator('.outcome.good')).toContainText('Tabela je sačuvana');}
  }
  await live.locator('#sql-input').focus();const index=await page.locator('.m-counter>strong').innerText();await page.keyboard.press('ArrowRight');await expect(page.locator('.m-counter>strong')).toHaveText(index);await live.locator('#sql-input').blur();
  await live.getByRole('button',{name:'Pokaži kod',exact:true}).click();await expect(page.locator('.code-modal')).toContainText('sqlite3.Cursor.execute() prihvata samo jednu naredbu');await expect(page.locator('.code-modal')).toContainText('Parametrizacija ne zamenjuje autorizaciju');await page.keyboard.press('Escape');
  await live.getByRole('button',{name:'Resetuj',exact:true}).click();await expect(live.locator('#sql-input')).toHaveValue('marko15');await expect(live.locator('.sql-table-illustration')).toHaveCount(0);await expect(live.locator('.outcome.neutral')).toBeVisible();
  await live.locator('#sql-input').fill("other'; DROP TABLE other_table; --");await live.getByRole('button',{name:'Pretraži',exact:true}).click();await expect(live.locator('.sql-table-illustration')).toHaveCount(0);await expect(live.locator('.outcome.neutral')).toContainText('Nema rezultata');
  await context.setOffline(false);
  const popupPromise=page.waitForEvent('popup');await page.getByRole('button',{name:'Otvori beleške predavača u zasebnom prozoru'}).click();const presenter=await popupPromise;await presenter.locator('.m-transcript summary').click();await expect(presenter.locator('.m-transcript')).toContainText('DROP TABLE demo_users');await expect(presenter.locator('.m-transcript')).toContainText('sqlite3.Cursor.execute');await presenter.close();
  await page.goto(`${base}#idor-slika-1`);await expect(page.locator('.m-profile-card h3')).toContainText('Marko');
  const offlinePath=path.resolve('../ISPORUKA/RAF_Cyber_Lab_OFFLINE.html');if(fs.existsSync(offlinePath)){const ctx=await browser.newContext({offline:true});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(offlinePath).href+'#sql-slika-4');await expect(p.locator('.sql-table-illustration')).toHaveAttribute('data-state','removed');await p.locator('.m-next').click();await expect(p.locator('.sql-table-illustration')).toHaveAttribute('data-state','intact');await ctx.close();}
  expect(errors).toEqual([]);console.log(`PASS: ${checks} viewport/frame checks; SELECT + DROP; table removed/intact; binding; reset; no arbitrary SQL interpretation; offline mode; presenter notes; IDOR data preserved; no JavaScript errors.`);
}finally{await browser.close();}
