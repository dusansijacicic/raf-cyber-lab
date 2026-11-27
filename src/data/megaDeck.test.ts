/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import { completeDeck, getMegaDeck, stories, transcriptForFrame } from './megaDeck';
import { scenarios } from './scenario';
import { modernSlides, sourceReviewedAt } from './modernTrends';
import { attackTheory, theoryStages } from './attackTheory';
import { presenterIntroductionReady } from './presenterProfile';
import { rafPhotos, rafPrograms } from './rafPromo';
describe('jedinstvena mega prezentacija',()=>{
  it('počinje problemom, vrstama napada i ulogom programera pre demonstracija',()=>{
    expect(completeDeck.filter(f=>f.kind!=='speaker').slice(0,5).map(f=>f.kind)).toEqual(['cover','problem','attack','developer','vibe']);
    expect(completeDeck.filter(f=>f.kind==='speaker')).toHaveLength(Number(presenterIntroductionReady));
    expect(completeDeck.findIndex(f=>f.kind==='chapter')).toBeGreaterThan(completeDeck.findIndex(f=>f.kind==='ethics'));
  });
  it('svaki kadar ima jedinstven ID i objašnjenje za publiku i predavača',()=>{
    expect(new Set(completeDeck.map(f=>f.id)).size).toBe(completeDeck.length);
    completeDeck.forEach(f=>{expect(f.explanation.length).toBeGreaterThan(35);expect(f.speaker.length).toBeGreaterThan(20);expect(transcriptForFrame(f).length).toBeGreaterThan(0);});
  });
  it.each(scenarios)('$id: pet uzastopnih slika, interaktivni demo i popravka',s=>{
    const frames=completeDeck.filter(f=>f.demo===s.id);
    expect(frames[0].kind).toBe('chapter');
    expect(frames.filter(f=>f.kind==='story').map(f=>f.step)).toEqual([0,1,2,3,4]);
    expect(frames.at(-2)?.kind).toBe('live');expect(frames.at(-1)?.kind).toBe('compare');
    expect(stories[s.id]).toHaveLength(5);
  });
  it.each(scenarios)('$id: sva četiri dela teorije prethode svakom primeru',s=>{
    const frames=completeDeck.filter(f=>f.demo===s.id);
    expect(frames.slice(1,5).map(f=>f.theoryStage)).toEqual([...theoryStages]);
    const example=frames.findIndex(f=>['story','lookalike','live'].includes(f.kind));
    expect(example).toBeGreaterThanOrEqual(5);
    // Između teorije i primera smeju da stoje samo dublji slajdovi (rečnik, kombinacije, fajl).
    expect(frames.slice(5,example).every(f=>f.kind==='brutemath'||f.kind==='filedeep'||f.kind==='socialdeep')).toBe(true);
    for(const f of frames.slice(1,5)){
      expect(f.kind).toBe('theory');
      expect(attackTheory[s.id].pages[f.theoryStage!].points).toHaveLength(3);
      expect(transcriptForFrame(f).some(b=>b.text.includes(attackTheory[s.id].pages.history.lead))).toBe(true);
      expect(transcriptForFrame(f).some(b=>b.text.includes(attackTheory[s.id].pages.prevention.detail))).toBe(true);
    }
  });
  it('sažeti tok zadržava teoriju, istorijski trag i mogućnost sprečavanja za svaku temu',()=>{
    const short=getMegaDeck(30);
    for(const s of scenarios){
      const frames=short.filter(f=>f.demo===s.id);
      expect(frames[1].id).toBe(`${s.id}-teorija-idea`);
      expect(attackTheory[s.id].historicalSummary.length).toBeGreaterThan(40);
      expect(attackTheory[s.id].preventionSummary.length).toBeGreaterThan(40);
      expect(attackTheory[s.id].sources.length).toBeGreaterThanOrEqual(2);
      attackTheory[s.id].sources.forEach(source=>expect(new URL(source.url).protocol).toBe('https:'));
    }
    expect(completeDeck).toHaveLength(143+Number(presenterIntroductionReady));
    expect(short).toHaveLength(74+Number(presenterIntroductionReady));
  });
  it('sadrži primer microsoft/rnicrosoft sa izmišljenim domenima u oba trajanja',()=>{
    for(const duration of [30,50] as const){const f=getMegaDeck(duration).find(f=>f.kind==='lookalike')!;expect(f.description).toContain('rnicrosoft');expect(f.explanation).toContain('rnicrosoft.example');}
  });
  it('vibe coding prvo definiše u uvodu, a zatim povezuje sa proverenim primerom i objavom',()=>{
    for(const duration of [30,50] as const){
      const deck=getMegaDeck(duration),vibe=deck.filter(f=>f.kind==='vibe');
      expect(vibe.map(f=>f.vibeTopic)).toEqual(duration===50?['concept','case','risks','release']:['concept','case','release']);
      expect(deck.indexOf(vibe[0])).toBeLessThan(deck.findIndex(f=>f.kind==='chapter'));
      expect(deck.findIndex(f=>f.id==='vibe-coding-primer')).toBeGreaterThan(deck.findIndex(f=>f.id==='idor-pouka'));
      vibe.forEach(f=>{expect(f.sources!.length).toBeGreaterThan(0);expect(transcriptForFrame(f)[0].text).toBe(f.speaker);});
    }
    expect(completeDeck.find(f=>f.id==='vibe-coding-uvod')!.explanation).toContain('A01–A10');
    expect(transcriptForFrame(completeDeck.find(f=>f.id==='vibe-coding-primer')!).filter(b=>b.kind==='stage')).toHaveLength(4);
  });
  it('redosled napada: SQL, IDOR, brute-force, fajlovi, phishing, DoS, MitM, ljudski faktor — bez XSS-a, CSRF-a i sesije kao napada',()=>{
    expect(scenarios.map(s=>s.id)).toEqual(['sql','idor','brute','upload','phishing','dos','mitm','social']);
    expect(completeDeck.some(f=>/csrf/i.test(f.id)||/\bCSRF\b/.test(f.title+f.description+f.explanation))).toBe(false);
    const chapters=completeDeck.filter(f=>f.kind==='chapter').map(f=>f.demo);
    expect(chapters).toEqual(scenarios.map(s=>s.id));
    expect(completeDeck.some(f=>/xss/i.test(f.id)||/XSS/.test(f.title+f.explanation))).toBe(false);
  });
  it('sesija i kolačić su pojmovi u uvodu, pre pravila laboratorije i pre prvog napada',()=>{
    for(const duration of [30,50] as const){
      const deck=getMegaDeck(duration),ids=deck.map(f=>f.id);
      expect(ids.indexOf('pojam-sesija')).toBeGreaterThan(ids.indexOf('identitet-i-dozvola'));
      expect(ids.indexOf('pojam-kolacic')).toBe(ids.indexOf('pojam-sesija')+1);
      expect(ids.indexOf('dozvola-za-testiranje')).toBe(ids.indexOf('pojam-kolacic')+1);
      expect(deck.find(f=>f.id==='pojam-kolacic')!.explanation).toMatch(/Secure.*HttpOnly.*SameSite/s);
    }
  });
  it('brute-force ima rečnik, skup znakova i kalkulator vremena pre primera',()=>{
    const ids=completeDeck.filter(f=>f.demo==='brute').map(f=>f.id);
    expect(ids.slice(5,8)).toEqual(['brute-recnik','brute-znakovi','brute-vreme']);
    expect(getMegaDeck(30).filter(f=>f.kind==='brutemath').map(f=>f.id)).toEqual(['brute-recnik','brute-vreme']);
    expect(completeDeck.find(f=>f.id==='brute-vreme')!.explanation).toContain('10 milijardi');
    expect(completeDeck.filter(f=>f.demo==='upload'&&f.kind==='filedeep').map(f=>f.id)).toEqual(['upload-anatomija','upload-put']);
  });
  it('ljudski faktor ima tehnike i istinite priče pre primera poziva IT podršci, u oba toka',()=>{
    for(const duration of [30,50] as const){
      const ids=getMegaDeck(duration).filter(f=>f.demo==='social').map(f=>f.id);
      expect(ids.slice(0,3)).toEqual(['social-uvod','social-teorija-idea',duration===50?'social-teorija-mechanism':'social-tehnike']);
      expect(ids).toContain('social-tehnike');expect(ids).toContain('social-price');
    }
    expect(completeDeck.find(f=>f.id==='social-price')!.explanation).toContain('297');
  });
  it('RAF poglavlje dolazi posle velike slike, pre kraja, u oba toka',()=>{
    for(const duration of [30,50] as const){
      const deck=getMegaDeck(duration),ids=deck.map(f=>f.id);
      expect(ids.slice(-5)).toEqual(['velika-slika','raf-studije','raf-zivot','raf-za-srednjoskolce','kraj']);
      deck.filter(f=>f.kind==='raf').forEach(f=>{expect(f.rafTopic).toBeTruthy();expect(transcriptForFrame(f).length).toBeGreaterThan(2);});
    }
    expect(rafPrograms).toHaveLength(6);
    rafPrograms.forEach(p=>expect(new URL(p.url).hostname).toBe('raf.edu.rs'));
  });
  it('sve RAF slike postoje u public/raf i nisu originali od više megabajta',()=>{
    const files=import.meta.glob<string>('../../public/raf/*',{eager:true,query:'?inline',import:'default'});
    for(const src of new Set(rafPhotos)){
      const data=files[`../../public/${src.replace('./','')}`];
      expect(data,src).toMatch(/^data:image\//);
      expect(data.length*.75).toBeLessThan(400*1024);
    }
  });
  it('pitanje prethodi objašnjenju i tačan odgovor nije u naslovu pitanja',()=>{
    completeDeck.filter(f=>f.kind==='quiz').forEach(f=>{const next=completeDeck[completeDeck.indexOf(f)+1];expect(next.kind).toBe('answer');expect(next.question).toBe(f.question);});
  });
  it('sažeti tok obuhvata svih osam tema i tri kviz pitanja',()=>{
    const short=getMegaDeck(30);expect(short.length).toBeLessThan(completeDeck.length);
    expect(short.filter(f=>f.kind==='chapter')).toHaveLength(8);
    expect(short.filter(f=>f.kind==='quiz').map(f=>f.question)).toEqual([0,1,4]);
    expect(short.at(-1)?.id).toBe('kraj');
  });
  it('novih osam tema dolazi posle osnovnih demonstracija i pre kviza',()=>{
    const trends=completeDeck.filter(f=>f.kind==='modern');
    expect(trends).toHaveLength(8);
    expect(new Set(trends.map(f=>f.topic)).size).toBe(8);
    expect(completeDeck.indexOf(trends[0])).toBeGreaterThan(completeDeck.findIndex(f=>f.id==='social-pouka'));
    expect(completeDeck.indexOf(trends.at(-1)!)).toBeLessThan(completeDeck.findIndex(f=>f.kind==='quiz'));
    expect(getMegaDeck(30).filter(f=>f.kind==='modern')).toHaveLength(4);
  });
  it('novi slajdovi imaju primarne izvore i odgovarajući govor',()=>{
    const domains=new Set(['docs.github.com','github.blog','react.dev','attack.mitre.org','cloud.google.com','learn.microsoft.com','genai.owasp.org']);
    expect(sourceReviewedAt).toBe('2026-11-09');
    completeDeck.filter(f=>f.kind==='modern').forEach(f=>{
      expect(f.sources!.length).toBeGreaterThan(0);
      f.sources!.forEach(s=>{const url=new URL(s.url);expect(url.protocol).toBe('https:');expect(domains.has(url.hostname)).toBe(true);});
      expect(transcriptForFrame(f)[0].text).toBe(f.speaker);
    });
  });
  it('razlikuje eksperimentalni AI malver od univerzalne tvrdnje o antivirusima',()=>{
    const adaptive=modernSlides.find(f=>f.topic==='adaptive-malware')!;
    const ai=modernSlides.find(f=>f.topic==='ai-malware')!;
    expect(adaptive.explanation).toContain('postoje i bez AI-ja');
    expect(ai.explanation).toContain('eksperimentalni PROMPTFLUX');
    expect(ai.explanation).toContain('februaru 2026');
    expect(modernSlides.find(f=>f.topic==='ai-defense')!.explanation).toContain('Lažni alarmi');
  });
});
