import fs from 'node:fs';
import { buildSync } from 'esbuild';

// Generate the printable guide from the same data shown by the presentation.
const bundle = buildSync({ entryPoints: ['src/data/attackTheory.ts'], bundle: true, write: false, platform: 'node', format: 'esm' });
const { attackTheory, theoryStages, theoryLabels, theoryReviewedAt } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);
const text = [
  '# RAF Cyber Lab — teorija svih osam napada',
  `Provera izvora: ${theoryReviewedAt}.`,
  'Skripta prati glavni sajt: https://raf-cyber-lab.vercel.app. Za svaku temu prvo idu ideja, mehanizam, istorijski kontekst i zaštita; tek zatim ilustracija, demonstracija i popravka.',
  'Kompletan tok ima 135 slajdova i predviđa oko 75 minuta, odnosno 75–90 minuta uz detaljnu diskusiju. Sažeti tok ima 68 slajdova i okvirno traje 40 minuta. To su procene za vođeno predavanje, ne trajanje automatskog prikaza.',
  'Istorijski datumi su dokumentovani orijentiri. Rang šire OWASP kategorije nije procenat svih napada niti dokaz godine globalne najveće popularnosti. Godina standarda ili smernice nije datum nastanka napada.',
  '## Redosled izvođenja',
  '1. Najavi temu i postavi početno pitanje.\n2. Objasni šta napad pokušava i koju granicu prelazi.\n3. Prođi kroz uslove, varijante i mehanizam.\n4. Daj istorijski kontekst i objasni današnju relevantnost.\n5. Razdvoji osnovnu zaštitu, dodatne slojeve i preostali rizik.\n6. Pokaži normalan tok, pokušaj, grešku, posledicu i popravku.\n7. Izvedi ugrađeni demo i završi poukom za programera.',
  'U sažetom toku ostaje prvi teorijski slajd svake teme sa istorijskim tragom i kratkim odgovorom o sprečavanju. Klik na ostale delove teorije otvara kompletan tok. U detaljnom toku svaka od četiri celine ima sopstveni slajd i objašnjenje.'
];
for (const [id, theory] of Object.entries(attackTheory)) {
  text.push(`## ${id.toUpperCase()} — teorija pre primera`, `**Početno pitanje:** ${theory.question}`, `**Istorijski trag:** ${theory.historicalSummary}`, `**Može li da se spreči?** ${theory.preventionSummary}`);
  for (const stage of theoryStages) {
    const page = theory.pages[stage];
    text.push(`### ${theoryLabels[stage]} — ${page.title.replace(/\n/g, ' ')}`, page.lead, page.points.map(p => `- **${p.title}:** ${p.text}`).join('\n'), page.detail, `**Za predavača:** ${page.speech}`);
  }
  text.push('### Sada primer', `Otvori [početak teorije](https://raf-cyber-lab.vercel.app/#${id}-teorija-idea), zatim idi redom do [prve ilustracije](https://raf-cyber-lab.vercel.app/#${id}-slika-1) i [demonstracije](https://raf-cyber-lab.vercel.app/#${id}-demonstracija).`, '### Primarni izvori', theory.sources.map(s => `- [${s.title}](${s.url})`).join('\n'));
}
text.push('## Savremene pretnje i AI — nastavak', 'Posle ovih osam poglavlja dolaze ranjivosti i kompromitovanje paketa, promenljivi malver, dokumentovani AI eksperimenti, odbrana, AI pregled koda i prompt injection. Dodatni izvori su u IZVORI_SAVREMENE_PRETNJE.md. Sve demonstracije ostaju lokalni modeli sa izmišljenim podacima.');
fs.writeFileSync('public/TEORIJA_NAPADA.md', `${text.join('\n\n')}\n`);
console.log('Generated public/TEORIJA_NAPADA.md from all 32 theory pages.');
