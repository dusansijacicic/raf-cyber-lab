import fs from 'node:fs';
import {buildSync} from 'esbuild';
const bundle=buildSync({entryPoints:['src/data/vibeCoding.ts'],bundle:true,write:false,platform:'node',format:'esm'});
const {vibeLessons,vibeCaseSteps,vibeRisks,vibeReleaseChecks,vibeSources,vibeReviewedAt}=await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);
const parts=['# Vibe coding — od prototipa do odgovorne objave',`Provera izvora: ${vibeReviewedAt}.`,'Dodatak RAF Cyber Lab predavanju. Osnovna ideja dolazi u uvodu, pre napada. Primer, povezivanje sa propustima i provere pre objave dolaze posle slajda „AI predlaže. Mi proveravamo.“.'];
for(const lesson of vibeLessons){
  parts.push(`## ${lesson.title.replace(/\n/g,' ')}`,lesson.description,lesson.explanation,`**Za predavača:** ${lesson.speaker}`,`[Otvori slajd](https://raf-cyber-lab.vercel.app/#${lesson.id})`);
  if(lesson.topic==='case')for(const [i,step] of vibeCaseSteps.entries())parts.push(`### Korak ${i+1} — ${step.title}`,`**Zahtev ili pravilo:** ${step.request}\n\n**Ishod:** ${step.result}\n\n${step.detail}`,`Ilustrativni pseudokod, bez izvršavanja:\n\n\`\`\`text\n${step.code}\n\`\`\``);
  if(lesson.topic==='risks')parts.push(vibeRisks.map(r=>`- **${r.tag} — ${r.title}** ${r.text}`).join('\n'));
  if(lesson.topic==='release')parts.push(vibeReleaseChecks.map((r,i)=>`${i+1}. **${r.title}:** ${r.text}`).join('\n'));
}
parts.push('## Granice primera','Primer koristi isključivo izmišljene podatke i lokalna stanja. Ne opisuje određeni proizvod, ne šalje zahtev pravom serveru i ne izvršava prikazani pseudokod. Ne iznosimo procenu procenta svih ranjivih AI aplikacija. OWASP X03 u „Next Steps“ je dodatno razmatranje, izvan deset glavnih kategorija A01–A10.','## Primarni izvori',Object.values(vibeSources).map(s=>`- [${s.title}](${s.url})`).join('\n'));
fs.writeFileSync('public/VIBE_CODING.md',`${parts.join('\n\n')}\n`);
console.log('Generated public/VIBE_CODING.md from 4 lessons, 4 case steps and release checks.');
