import fs from 'node:fs';
import { grantPresenterAccess } from './presenter-access.mjs';
import path from 'node:path';
import {buildSync} from 'esbuild';
import {chromium, expect} from '@playwright/test';

// Read the same typed data and rendered illustrations as the website.
// This script only changes its own browser DOM; application sources stay intact.
const out=path.resolve('test-results/gamma-export');
fs.mkdirSync(path.join(out,'images'),{recursive:true});
const bundle=buildSync({stdin:{contents:`
export {completeDeck} from './src/data/megaDeck';
export {attackTheory,theoryLabels} from './src/data/attackTheory';
export {scenarios,questions} from './src/data/scenario';
export {presenterProfile} from './src/data/presenterProfile';
export {vibeCaseSteps,vibeRisks,vibeReleaseChecks} from './src/data/vibeCoding';
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,platform:'node',format:'esm'});
const data=await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
grantPresenterAccess(browser);
const base=process.env.LAB_TEST_URL??'http://127.0.0.1:4173';
const entries=[],errors=[];
try{
  const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1.25,reducedMotion:'reduce'});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base);await page.evaluate(()=>localStorage.clear());await page.reload();
  const exportCss=`
    #gamma-capture{position:absolute!important;inset:0 auto auto 0!important;display:block!important;width:1100px!important;height:auto!important;min-height:0!important;overflow:visible!important;padding:26px!important;background:#fff!important;z-index:2147483647;box-sizing:border-box}
    body:has(#gamma-capture)>#root{display:none!important}
    #gamma-capture .capture-content{display:block!important;width:1048px!important;max-width:none!important;height:auto!important;min-height:0!important;overflow:visible!important}
    #gamma-capture *{animation:none!important;transition:none!important;scrollbar-width:none!important}
    #gamma-capture .m-theory-tabs,#gamma-capture details,#gamma-capture .m-vibe-steps,#gamma-capture .m-vibe-case-controls,#gamma-capture .m-mutate-button,#gamma-capture .m-zoom-button,#gamma-capture .m-outro-art button,#gamma-capture .demo-tools,#gamma-capture .demo-workspace .sandbox-content>button,#gamma-capture .sandbox-content form>button{display:none!important}
    #gamma-capture .m-story-art,#gamma-capture .m-theory-art,#gamma-capture .m-modern-art,#gamma-capture .m-vibe-art{width:100%!important;max-width:none!important;box-sizing:border-box}
    #gamma-capture .m-art-footnote{position:static!important;display:block!important;text-align:center;margin-top:16px!important;grid-column:1/-1}
    #gamma-capture .m-cover-art{width:900px!important;height:520px!important;margin:30px auto!important;transform:none!important}
    #gamma-capture .m-code-pair{display:grid!important;grid-template-columns:1fr 1fr!important;gap:22px!important}
    #gamma-capture .m-code-pair p{font-size:20px!important}
    #gamma-capture .m-code-pair pre>span{font-size:19px!important;white-space:pre-wrap!important;overflow-wrap:anywhere!important}
    #gamma-capture .demo-workspace{width:1048px!important;display:block!important}
    #gamma-capture .demo-workspace .outcome{margin-top:18px!important}
    #gamma-capture .m-story-sql>.m-wire{margin-bottom:19px!important}
  `;
  async function capture(selector, name){
    await page.addStyleTag({content:exportCss});
    await page.evaluate(selector=>{
      const original=document.querySelector(selector);
      if(!original)throw new Error('Missing visual: '+selector);
      const sheet=document.createElement('div');sheet.id='gamma-capture';sheet.className='mega-app';
      const clone=original.cloneNode(true);clone.classList.add('capture-content');
      const inputs=[...original.querySelectorAll('input,textarea,select')];
      clone.querySelectorAll('input,textarea,select').forEach((el,i)=>{el.value=inputs[i].value;if(el.tagName==='TEXTAREA')el.textContent=inputs[i].value;});
      sheet.append(clone);document.body.append(sheet);
    },selector);
    await page.evaluate(()=>document.fonts.ready);
    const visual=page.locator('#gamma-capture');
    const visualText=(await visual.innerText()).replace(/\r/g,'').split('\n').map(s=>s.trim()).filter(Boolean);
    const file=`images/${name}.png`;
    await visual.screenshot({path:path.join(out,file),animations:'disabled'});
    await page.evaluate(()=>document.getElementById('gamma-capture').remove());
    return {image:file,visualText};
  }
  for(const [index,frame] of data.completeDeck.entries()){
    await page.goto(`${base}#${frame.id}`);
    await expect(page.locator('.m-sr')).toContainText(frame.title);
    const common={frame,index:index+1};
    if(frame.kind==='live'){
      const scenario=data.scenarios.find(s=>s.id===frame.demo);
      for(let step=0;step<scenario.actions.length;step++){
        await page.locator('.tutorial-steps button').nth(step).click();
        if(frame.demo==='brute'&&[1,3].includes(step))await expect(page.locator('.attempt-log .attempt').last()).not.toContainText('Čeka simulaciju');
        const result={title:await page.locator('.outcome strong').innerText(),detail:await page.locator('.outcome p').innerText()};
        entries.push({...common,step,stepCount:scenario.actions.length,result,...await capture('.demo-workspace',`${frame.id}-${step+1}`)});
      }
    }else if(frame.kind==='vibe'&&frame.vibeTopic==='case'){
      for(let step=0;step<data.vibeCaseSteps.length;step++){
        if(step)await page.getByRole('button',{name:'Sledeći korak',exact:true}).click();
        entries.push({...common,step,stepCount:data.vibeCaseSteps.length,...await capture('.m-frame-visual',`${frame.id}-${step+1}`)});
      }
    }else{
      entries.push({...common,...await capture(frame.kind==='compare'?'.m-code-pair':'.m-frame-visual',frame.id)});
      if(frame.kind==='lookalike'){
        await page.getByRole('button',{name:'Uvećaj razliku',exact:true}).click();
        entries.push({...common,variant:'zoom',...await capture('.m-frame-visual',`${frame.id}-uvecano`)});
      }
    }
    if((index+1)%20===0)console.log(`Sadržaj i slike: ${index+1}/${data.completeDeck.length} slajdova`);
  }
  if(errors.length)throw new Error(JSON.stringify(errors));
  const payload={source:'https://raf-cyber-lab.vercel.app',exportedAt:new Date().toISOString(),totalFrames:data.completeDeck.length,entries,scenarios:data.scenarios,questions:data.questions,attackTheory:data.attackTheory,theoryLabels:data.theoryLabels,presenterProfile:data.presenterProfile,vibeCaseSteps:data.vibeCaseSteps,vibeRisks:data.vibeRisks,vibeReleaseChecks:data.vibeReleaseChecks};
  fs.writeFileSync(path.join(out,'content.json'),JSON.stringify(payload,null,2));
  console.log(JSON.stringify({sourceFrames:data.completeDeck.length,illustrations:entries.length,errors,output:path.join(out,'content.json')}));
}finally{await browser.close();}
