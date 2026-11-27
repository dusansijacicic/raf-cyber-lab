import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCheck, ChevronRight, CircleAlert, Clock3, Code2, Expand, ExternalLink, Eye, Fingerprint, GraduationCap, Grid2X2, Info, Keyboard, Layers3, LockKeyhole, Mail, Maximize2, Monitor, Pause, Play, RotateCcw, Search, Server, ShieldCheck, ShieldX, Sparkles, Timer, UserRound, Users, X } from 'lucide-react';
import Demo from './components/Demo';
import { ScenarioIcon } from './components/Icons';
import { ArchitectureVisual, CoverVisual, StoryVisual } from './components/StoryVisual';
import ModernVisual from './components/ModernVisual';
import TheoryVisual from './components/TheoryVisual';
import SpeakerIntro from './components/SpeakerIntro';
import VibeVisual from './components/VibeVisual';
import RafVisual from './components/RafVisual';
import { BruteMath, ConceptVisual, FileDeep, SocialDeep } from './components/DeepVisual';
import { PresenterLockScreen, PresenterPasswordForm } from './components/PresenterLock';
import { hasPresenterAccess, lockPresenter } from './presenterAccess';
import { attackTheory } from './data/attackTheory';
import { completeDeck, getMegaDeck, megaMinutes, phaseLabels, transcriptForFrame, type Frame } from './data/megaDeck';
import { byId, questions, scenarios, type DemoId, type Duration } from './data/scenario';
import { initialDemo, type DemoState } from './data/simulation';
import './mega.css';
import './raf-promo.css';

const KEY = 'raf-mega-presentation-v2';
type DeckState = { frameId: string; duration: Duration; demos: Record<DemoId, DemoState>; answers: Record<number, number>; vote: string | null; startedAt: number | null; elapsed: number; autoplay: boolean; seconds: number };
const presenterMode = new URLSearchParams(location.search).get('presenter') === 'mega';
function fresh(): DeckState { return { frameId: 'pocetak', duration: 50, demos: Object.fromEntries(scenarios.map(s => [s.id, initialDemo(s.id)])) as Record<DemoId, DemoState>, answers: {}, vote: null, startedAt: null, elapsed: 0, autoplay: false, seconds: 20 }; }
function readState(): DeckState {
  let base = fresh();
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (stored && completeDeck.some(f => f.id === stored.frameId) && [30, 50].includes(stored.duration) && scenarios.every(s => stored.demos?.[s.id])) base = { ...base, ...stored };
    if (presenterMode) return base;
    const id = decodeURIComponent(location.hash.slice(1));
    if (completeDeck.some(f => f.id === id)) return { ...base, frameId: id, duration: getMegaDeck(base.duration).some(f => f.id === id) ? base.duration : 50 };
    return { ...base, frameId: 'pocetak', startedAt: null, elapsed: 0, autoplay: false };
  } catch { return base; }
}
export default function MegaPresentation() {
  const [state, setState] = useState<DeckState>(readState);
  const [mapOpen, setMapOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [detail, setDetail] = useState(true);
  const [explanationOpen, setExplanationOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [replay, setReplay] = useState(0);
  const [toast, setToast] = useState('');
  const [now, setNow] = useState(Date.now());
  const [presenterAccess, setPresenterAccess] = useState(hasPresenterAccess);
  const [gate, setGate] = useState<'window' | 'notes' | null>(null);
  const latest = useRef(state); latest.current = state;
  const touch = useRef<{ x: number; y: number } | null>(null);
  const deck = getMegaDeck(state.duration);
  const index = Math.max(0, deck.findIndex(f => f.id === state.frameId));
  const frame = deck[index];
  useEffect(() => {
    const content = document.querySelector<HTMLElement>('.m-content');
    if (content) { content.scrollTop = 0; content.scrollLeft = 0; }
  }, [state.frameId]);
  const update = useCallback((p: Partial<DeckState>) => setState(s => ({ ...s, ...p })), []);
  // Prelaz između slajdova (View Transitions API): kratko pretapanje uz blagi pomak
  // u smeru listanja. Bez kopija u DOM-u; uz smanjeno kretanje ili bez podrške
  // strana se samo smeni.
  const turnPage = useCallback((dir: 1 | -1, apply: () => void) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (presenterMode || reduced || typeof document.startViewTransition !== 'function') { apply(); return; }
    const root = document.documentElement;
    root.dataset.turn = dir > 0 ? 'fwd' : 'back';
    const transition = document.startViewTransition(() => flushSync(apply));
    transition.finished.finally(() => { if (root.dataset.turn) delete root.dataset.turn; });
  }, []);
  const go = useCallback((id: string) => {
    const d = getMegaDeck(latest.current.duration), from = d.findIndex(f => f.id === latest.current.frameId), to = d.findIndex(f => f.id === id);
    const apply = () => { setState(s => ({ ...s, frameId: id })); setZoom(false); setReplay(0); };
    if (id === latest.current.frameId) apply(); else turnPage(to < from ? -1 : 1, apply);
  }, [turnPage]);
  const move = useCallback((delta: number) => {
    const d = getMegaDeck(latest.current.duration), i = d.findIndex(f => f.id === latest.current.frameId);
    const apply = () => {
      setState(s => { const d = getMegaDeck(s.duration); const i = d.findIndex(f => f.id === s.frameId); const next = d[Math.min(d.length-1, Math.max(0, i+delta))]; return { ...s, frameId: next.id, ...(i === 0 && delta > 0 && !s.startedAt ? { startedAt: Date.now(), elapsed: 0 } : {}) }; });
      setZoom(false); setReplay(0);
    };
    if (d[i + delta]) turnPage(delta > 0 ? 1 : -1, apply); else apply();
  }, [turnPage]);
  const elapsed = state.elapsed + (state.startedAt ? Math.max(0, (now-state.startedAt)/1000) : 0);
  const toggleTimer = () => update(state.startedAt ? { elapsed, startedAt: null } : { startedAt: Date.now() });
  const setDuration = (duration: Duration) => {
    const d = getMegaDeck(duration);
    const frameId = d.some(f => f.id === frame.id) ? frame.id : frame.demo ? `${frame.demo}-uvod` : 'pocetak';
    update({ duration, frameId, autoplay: false });
  };
  const openPresenterWindow = () => {
    const url = new URL(location.href); url.hash = ''; url.search = '?presenter=mega';
    if (!window.open(url.toString(), 'raf-mega-presenter', 'popup,width=1160,height=880')) { setNotesOpen(true); setToast('Dozvoli iskačući prozor za beleške na drugom ekranu. Otvoren je panel na ovom ekranu.'); }
  };
  // Beleške i prozor predavača traže lozinku; posle unosa radnja se nastavlja.
  const openPresenter = () => { if (hasPresenterAccess()) openPresenterWindow(); else { setHelpOpen(false); setGate('window'); } };
  const presenterUnlocked = () => { const pending = gate; setGate(null); setPresenterAccess(true); if (pending === 'window') openPresenterWindow(); else setNotesOpen(true); };
  const lockNotes = () => { lockPresenter(); setPresenterAccess(false); setNotesOpen(false); setHelpOpen(false); setToast('Beleške predavača su zaključane u ovom pregledaču.'); };
  const fullscreen = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { setToast('Koristi F11 u pregledaču za ceo ekran.'); } };
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* local persistence is optional */ }
    if (!presenterMode) { try { history.replaceState(null, '', `${location.pathname}${location.search}#${state.frameId}`); } catch { /* file viewers can restrict history */ } }
  }, [state]);
  useEffect(() => {
    const sync = (e: StorageEvent) => { if (e.key !== KEY || !e.newValue) return; try { const s = JSON.parse(e.newValue); if (completeDeck.some(f => f.id === s.frameId) && [30, 50].includes(s.duration)) setState(s); } catch { /* ignore invalid events */ } };
    const hash = () => { if (presenterMode) return; const id = decodeURIComponent(location.hash.slice(1)); if (completeDeck.some(f => f.id === id)) { setState(s => ({ ...s, frameId: id, duration: getMegaDeck(s.duration).some(f => f.id === id) ? s.duration : 50 })); } };
    window.addEventListener('storage', sync); window.addEventListener('hashchange', hash);
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => { window.removeEventListener('storage', sync); window.removeEventListener('hashchange', hash); window.clearInterval(interval); };
  }, []);
  const waiting = ['cover', 'speaker', 'vote', 'live', 'quiz', 'lookalike', 'outro'].includes(frame.kind) || frame.kind === 'vibe' && frame.vibeTopic === 'case' || frame.kind === 'brutemath' && frame.bruteTopic === 'time' || frame.kind === 'socialdeep' && frame.socialTopic === 'stories';
  useEffect(() => {
    if (presenterMode || !state.autoplay || waiting || mapOpen || notesOpen || helpOpen || explanationOpen || gate) return;
    const timer = window.setTimeout(() => move(1), state.seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [state.frameId, state.autoplay, state.seconds, waiting, mapOpen, notesOpen, helpOpen, explanationOpen, gate, move]);
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMapOpen(false); setNotesOpen(false); setHelpOpen(false); setExplanationOpen(false); setGate(null); return; }
      const dialog = document.querySelector<HTMLElement>('.m-dialog');
      if (dialog) {
        if (e.key === 'Tab') {
          const elements = dialog.querySelectorAll<HTMLElement>('button:not(:disabled),input,select,a[href]');
          const first = elements[0], last = elements[elements.length-1];
          if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { e.preventDefault(); last?.focus(); }
          else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { e.preventDefault(); first?.focus(); }
        }
        return;
      }
      const el = e.target as HTMLElement;
      if (el.closest('input,textarea,select,[contenteditable="true"],[role="dialog"]') || document.querySelector('[role="dialog"]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (['ArrowRight','PageDown'].includes(e.key) || e.key === ' ' && !el.closest('button,a,summary')) { e.preventDefault(); move(1); }
      if (['ArrowLeft','PageUp'].includes(e.key)) { e.preventDefault(); move(-1); }
      if (e.key === 'Home') { e.preventDefault(); go('pocetak'); }
      if (e.key === 'End') { e.preventDefault(); go('kraj'); }
      if (e.key.toLowerCase() === 'f') void fullscreen();
      if (e.key.toLowerCase() === 'm') setMapOpen(v => !v);
      // preventDefault: slovo „n“ ne sme da upadne u polje za lozinku koje se upravo otvara.
      if (e.key.toLowerCase() === 'n') { e.preventDefault(); if (hasPresenterAccess()) setNotesOpen(v => !v); else setGate('notes'); }
      if (e.key.toLowerCase() === 'e') setDetail(v => !v);
    };
    window.addEventListener('keydown', keys); return () => window.removeEventListener('keydown', keys);
  }, [move, go]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 6500); return () => window.clearTimeout(timer); }, [toast]);
  const chapters = [...new Set(deck.map(f => f.chapter))];
  const pickAnswer = (n: number) => update({ answers: { ...state.answers, [frame.question!]: n } });
  const renderVisual = () => {
    switch (frame.kind) {
      case 'cover': return <CoverVisual />;
      case 'speaker': return <SpeakerIntro />;
      case 'vibe': return <VibeVisual key={frame.id} topic={frame.vibeTopic!} sources={frame.sources!} />;
      case 'theory': return <TheoryVisual id={frame.demo!} stage={frame.theoryStage!} onStage={stage => { const id = `${frame.demo}-teorija-${stage}`; if (deck.some(f => f.id === id)) go(id); else update({ duration: 50, frameId: id }); }} />;
      case 'modern': return <ModernVisual key={frame.id} topic={frame.topic!} sources={frame.sources!} />;
      case 'problem': return <div className="m-goals">{[{ icon: Eye, title: 'Poverljivost', sub: 'Ko sme da vidi podatke?', sample: 'Privatne poruke ostaju privatne.' }, { icon: Fingerprint, title: 'Integritet', sub: 'Ko sme da ih promeni?', sample: 'Ocena se ne menja bez ovlašćenja.' }, { icon: Timer, title: 'Dostupnost', sub: 'Da li aplikacija ostaje upotrebljiva?', sample: 'Pravi korisnici mogu da joj pristupe.' }].map((g, i) => <div key={g.title} style={{ animationDelay: `${i*.17}s` }}><span><g.icon size={29} /></span><div><h3>{g.title}</h3><strong>{g.sub}</strong><p>{g.sample}</p></div><small>0{i+1}</small></div>)}</div>;
      case 'attack': return <div className="m-attack-chain">{[{ number:'01', title:'Ranjivost', sub:'Nedostaje provera dozvole.', icon: Code2 }, { number:'02', title:'Pokušaj', sub:'Tražen je tuđi privatni profil.', icon: Search }, { number:'03', title:'Posledica', sub:'Podaci mogu biti otkriveni.', icon: CircleAlert }].map((item, i) => <div key={item.title} style={{ animationDelay: `${i*.2}s` }}><span>{item.number}</span><item.icon size={30} /><h3>{item.title}</h3><p>{item.sub}</p>{i<2 && <ArrowRight className="m-chain-arrow" size={24} />}</div>)}</div>;
      case 'developer': return <div className="m-developer-duties"><div className="m-duty-header"><Code2 size={28} /><strong>Naša kontrolna lista</strong><span>DEVELOPER MINDSET</span></div>{['Ne veruj neproverenom unosu.', 'Odvoji podatke od naredbi.', 'Proveri pravo na svaki resurs.', 'Prikaži tuđi sadržaj bezbedno.', 'Zaštiti prijavljivanje i sesiju.', 'Testiraj, uči i popravljaj.'].map((text, i) => <div className="m-duty" key={text} style={{ animationDelay: `${i*.1}s` }}><span>{String(i+1).padStart(2,'0')}</span><strong>{text}</strong><ShieldCheck size={19} /></div>)}</div>;
      case 'vote': return <div className="m-vote-art"><LockKeyhole size={80} strokeWidth={1.2} /><span className="m-vote-question">KO SME DA VIDI ŠTA?</span><div className="m-vote-buttons">{[['yes','Može'],['no','Ne može']].map(([value,label], i) => <button className={state.vote === value ? 'selected' : ''} aria-pressed={state.vote === value} key={value} onClick={() => update({ vote:value })}><span>{i===0?'A':'B'}</span>{label}{state.vote===value && <Check size={20} />}</button>)}</div><p>{state.vote ? 'Stav publike je zabeležen. Sada proveravamo kroz primere.' : 'Podigni ruku. Zatim zabeleži pretpostavku publike.'}</p></div>;
      case 'architecture': return <ArchitectureVisual step={frame.step!} />;
      case 'identity': return <div className="m-identity-pair"><div><UserRound size={34} /><span>AUTENTIKACIJA</span><h3>„Ja sam Marko.“</h3><p>Potvrđujemo identitet.</p><span className="m-identity-example">Ko si?</span></div><div><Fingerprint size={34} /><span>AUTORIZACIJA</span><h3>„Smem li da vidim ovo?“</h3><p>Proveravamo pravo na konkretan resurs.</p><span className="m-identity-example">Šta smeš?</span></div><div className="m-identity-bottom"><CircleAlert size={20} />Prijavljen korisnik nema automatski sva prava.</div></div>;
      case 'ethics': return <div className="m-ethics-art"><div className="m-ethics-shield"><ShieldCheck size={90} strokeWidth={1.1} /></div><div className="m-ethics-label"><CheckCheck size={22} />IZRIČITA DOZVOLA</div><div className="m-ethics-facts"><span>Izmišljeni nalozi</span><span>Virtuelni fajlovi</span><span>Lokalna stanja</span><span>Bez pravih napada</span></div></div>;
      case 'chapter': return <div className={`m-chapter-art ${byId[frame.demo!].color}`}><div className="m-chapter-orbit" /><span className="m-chapter-number">{String(scenarios.findIndex(s=>s.id===frame.demo)+1).padStart(2,'0')}<small>/ 08</small></span><span className="m-chapter-symbol"><ScenarioIcon id={frame.demo!} size={83} strokeWidth={1.3} /></span><div className="m-chapter-question"><MessageIcon />{attackTheory[frame.demo!].question}</div><div className="m-chapter-path"><span>Teorija</span><ArrowRight size={20} /><span>Primer</span><ArrowRight size={20} /><span>Popravka</span></div></div>;
      case 'story': return <StoryVisual id={frame.demo!} step={frame.step!} />;
      case 'lookalike': return <div className={`m-lookalike ${zoom?'zoomed':''}`}><div className="m-lookalike-top"><Search size={19} />POGLEDAJ PAŽLJIVO CELO IME</div><div className="m-word-card"><span>OČEKIVANI ZAPIS</span><div className="m-look-word"><b>m</b>icrosoft</div><code>microsoft.example</code></div><div className="m-word-card deceptive"><span>VIZUELNO SLIČAN ZAPIS</span><div className="m-look-word"><b className="m-rn"><i>r</i><i>n</i></b>icrosoft</div><code>rnicrosoft.example</code></div><button className="m-zoom-button" onClick={()=>setZoom(v=>!v)}><Search size={17} />{zoom?'Vrati poređenje':'Uvećaj razliku'}<Expand size={17} /></button><p>{zoom?'Dva slova: r + n. Jedan mali detalj može promeniti ceo domen.':'U brzom čitanju r + n mogu izgledati kao m.'}</p><small>Tekstualna ilustracija · .example adrese su izmišljene.</small></div>;
      case 'quiz': { const q=questions[frame.question!], answer=state.answers[frame.question!]; return <div className="m-quiz-choices">{q.options.map((option,i)=><button key={option} className={answer===i?'chosen':''} aria-pressed={answer===i} onClick={()=>pickAnswer(i)}><span>{String.fromCharCode(65+i)}</span><strong>{option}</strong>{answer===i?<Check size={22}/>:<span className="m-choice-ring"/>}</button>)}<p><Users size={17}/>{answer===undefined?'Prvo glasanje, pa objašnjenje na sledećem slajdu.':'Predlog publike je zabeležen. Idi dalje da proverimo odgovor.'}</p></div>; }
      case 'answer': { const q=questions[frame.question!], a=state.answers[frame.question!]; return <div className="m-answer-art"><span><ShieldCheck size={66} strokeWidth={1.2}/></span><small>TAČAN ODGOVOR</small><h3>{q.options[q.correct]}</h3><p>{a===undefined?'Poveži odgovor sa demonstracijama koje smo upravo videli.':a===q.correct?'Publika je izabrala tačan odgovor.':'Svaki odgovor je prilika da razjasnimo princip.'}</p><div className="m-answer-principle"><CheckCheck size={21}/>{q.explanation}</div></div>; }
      case 'raf': return <RafVisual key={frame.id} topic={frame.rafTopic!} />;
      case 'concept': return <ConceptVisual key={frame.id} topic={frame.conceptTopic!} />;
      case 'brutemath': return <BruteMath key={frame.id} topic={frame.bruteTopic!} />;
      case 'filedeep': return <FileDeep key={frame.id} topic={frame.fileTopic!} />;
      case 'socialdeep': return <SocialDeep key={frame.id} topic={frame.socialTopic!} />;
      case 'summary': return <div className="m-summary-grid">{scenarios.map(s=><div key={s.id} className={s.color}><span><ScenarioIcon id={s.id} size={23}/></span><div><h3>{s.title}</h3><p>{s.takeaway}</p></div></div>)}</div>;
      case 'outro': return <div className="m-outro-art"><img className="m-outro-logo" src="./raf/raf-logo.svg" alt="Računarski fakultet"/><div><span><Code2 size={23}/>Pravim aplikacije.</span><span><ShieldCheck size={23}/>Pronalazim i popravljam greške.</span></div><p>Potrebni su nam i jedni i drugi.</p><button className="m-button primary" onClick={()=>{setState(fresh());setZoom(false);}}><RotateCcw size={17}/>Vrati prezentaciju na početak</button><small>RAČUNARSKI FAKULTET / RAF CYBER LAB</small></div>;
      default: return null;
    }
  };
  const actualNext = deck[index+1];
  if (presenterMode && !presenterAccess) return <PresenterLockScreen onUnlock={()=>setPresenterAccess(true)}/>;
  if (presenterMode) return <div className="m-presenter"><header><MegaBrand/><span className="m-sync-indicator"><i/>Lokalno sinhronizovano</span><button onClick={toggleTimer}><Clock3 size={17}/>{clock(elapsed)} / {megaMinutes(state.duration)}:00{state.startedAt?<Pause size={14}/>:<Play size={14}/>}</button><button onClick={()=>{lockPresenter();setPresenterAccess(false);}} title="Zaključaj beleške u ovom pregledaču"><LockKeyhole size={16}/>Zaključaj</button></header><div className="m-presenter-grid"><aside><span className="m-eyebrow">SLAJD {index+1} / {deck.length}</span><h1>{frame.title}</h1><p>{frame.description}</p><div className="m-presenter-controls"><button className="m-button" onClick={()=>move(-1)} disabled={index===0}><ArrowLeft size={17}/>Nazad</button><button className="m-button primary" onClick={()=>move(1)} disabled={!actualNext}>Dalje<ArrowRight size={17}/></button></div><div className="m-presenter-next"><small>SLEDEĆI SLAJD</small><strong>{actualNext?.title??'Kraj predavanja'}</strong><p>{actualNext?.description}</p></div><div className="m-presenter-chapters">{chapters.map(ch=><button key={ch} className={frame.chapter===ch?'active':''} onClick={()=>go(deck.find(f=>f.chapter===ch)!.id)}>{ch}<ChevronRight size={13}/></button>)}</div></aside><section><div className="m-presenter-cue"><span className="m-eyebrow">ŠTA SADA GOVORIŠ I RADIŠ</span><h2>{frame.kicker}</h2><p>{frame.speaker}</p></div><div className="m-presenter-explanation"><span className="m-eyebrow">DETALJNO OBJAŠNJENJE</span><p>{frame.explanation}</p></div><details className="m-transcript"><summary>Kompletan govor za ovu temu<BookOpen size={17}/></summary>{transcriptForFrame(frame).map((b,i)=><p key={i} className={b.kind==='stage'?'direction':''}>{b.text}</p>)}</details></section></div></div>;
  return <div className={`mega-app ${frame.kind==='cover'?'is-cover':''}`}>
    <div className="m-sr" aria-live="polite">Slajd {index+1} od {deck.length}: {frame.title}</div>
    <header className="m-topbar"><MegaBrand/><div className="m-current-topic"><span/> {frame.chapter}</div><div className="m-top-actions"><button className="m-header-button m-map-button" onClick={()=>setMapOpen(true)} aria-label="Pregled svih slajdova"><Grid2X2 size={16}/><span>Sadržaj</span></button><button className="m-header-button" onClick={openPresenter} aria-label="Otvori beleške predavača u zasebnom prozoru"><Monitor size={16}/><span>Predavač</span><ExternalLink size={11}/></button><button className="m-icon-button" onClick={fullscreen} aria-label="Ceo ekran" title="Ceo ekran (F)"><Maximize2 size={17}/></button></div></header>
    <div className="m-top-progress"><span style={{width:`${index/(deck.length-1)*100}%`}}/></div>
    <main className={`m-content ${frame.kind==='live'?'is-live':''}`} onTouchStart={e=>{if(!(e.target as HTMLElement).closest('button,input,textarea,select,a'))touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchEnd={e=>{if(!touch.current)return; const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y; if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.8)move(dx<0?1:-1); touch.current=null;}}>
      <img className="m-raf-watermark" src="./raf/raf-znak.svg" alt="" aria-hidden="true"/>
      {frame.kind!=='live'&&actualNextForCorner(deck,index)&&<button className="m-page-corner" onClick={()=>move(1)} aria-label="Okreni stranu" title="Okreni stranu"><span/></button>}
      {frame.demo&&frame.kind==='story'&&<div className="m-story-track">{phaseLabels.map((label,i)=><button key={label} className={frame.step===i?'active':frame.step!>i?'complete':''} onClick={()=>{const target=completeDeck.find(f=>f.demo===frame.demo&&f.kind==='story'&&f.step===i)!; if(!deck.some(f=>f.id===target.id))update({duration:50,frameId:target.id});else go(target.id);}}><span>{frame.step!>i?<Check size={11}/>:i+1}</span>{label}</button>)}</div>}
      {frame.kind==='live'?<div className="m-live-frame m-scene-enter" key={frame.id}><div className="m-live-intro"><span className="m-eyebrow">{frame.chapter} / {frame.kicker}</span><h1>{frame.title}<span> Isti primer, sada tvoji klikovi.</span></h1><p>{frame.description}</p></div><div className="m-live-demo"><Demo id={frame.demo!} state={state.demos[frame.demo!]} onChange={demo=>setState(s=>({...s,demos:{...s.demos,[frame.demo!]:demo}}))} tutorial/></div></div>:frame.kind==='compare'?<CompareFrame frame={frame}/>:<div className={`m-frame m-scene-enter kind-${frame.kind}`} key={`${frame.id}-${replay}`}><div className="m-frame-copy">{frame.kind==='cover'&&<img className="m-cover-logo" src="./raf/raf-logo.svg" alt="Računarski fakultet"/>}<div className="m-eyebrow"><span/>{frame.kicker}</div><h1>{frame.title}</h1><p>{frame.description}</p>{frame.kind==='cover'&&<><div className="m-cover-facts"><span><Layers3 size={15}/>8 simulacija + AI</span><span><PresentationIcon/>{deck.length} slajdova</span><span><Clock3 size={15}/>oko {megaMinutes(state.duration)} minuta</span></div><button className="m-start-button" onClick={()=>move(1)}><Play size={18} fill="currentColor"/>Pusti prezentaciju<ArrowRight size={20}/></button><div className="m-cover-tip">Samo idi redom. Svaki klik otkriva sledeći deo priče.</div></>}{frame.kind==='chapter'&&<span className="m-chapter-hint"><Users size={17}/>Prvo ideja i kontekst. Zatim primer.</span>}{frame.kind==='story'&&<div className={`m-frame-state ${frame.step===4?'safe':''}`}>{frame.step===4?<ShieldCheck size={17}/>:<Layers3 size={17}/>}Slika {frame.step!+1} / 5<span>{phaseLabels[frame.step!]}</span></div>}</div><div className="m-frame-visual">{renderVisual()}</div></div>}
    </main>
    {detail&&frame.kind!=='cover'&&frame.kind!=='speaker'&&frame.kind!=='live'&&<section className="m-explanation" key={`explanation-${frame.id}`}><span className="m-explanation-icon"><Info size={20}/></span><div><strong>Šta se ovde dešava?</strong><p>{frame.explanation}</p></div><button className="m-icon-button m-explanation-expand" onClick={()=>setExplanationOpen(true)} aria-label="Uvećaj celo objašnjenje" title="Pročitaj celo objašnjenje"><Expand size={18}/></button><button className="m-icon-button" onClick={()=>setDetail(false)} aria-label="Sakrij detaljno objašnjenje"><X size={15}/></button></section>}
    <footer className="m-controls"><div className="m-controls-main"><button className="m-prev" onClick={()=>move(-1)} disabled={index===0} aria-label="Prethodni slajd"><ArrowLeft size={20}/><span>Nazad</span></button><div className="m-counter"><strong key={index} className="m-count-flip">{String(index+1).padStart(2,'0')}</strong><span>/ {deck.length}</span><small>{actualNext?`Sledeće: ${actualNext.title.replace(/\n/g,' ')}`:'Hvala na pažnji.'}</small></div><div className="m-middle-controls"><button className={`m-icon-button ${state.autoplay?'on':''}`} onClick={()=>update({autoplay:!state.autoplay})} aria-label={state.autoplay?'Zaustavi automatsko puštanje':'Automatsko puštanje'} title={state.autoplay?'Zaustavi automatsko puštanje':'Automatsko puštanje'}>{state.autoplay?<Pause size={17}/>:<Play size={17}/>}</button><button className={`m-icon-button ${detail?'on':''}`} onClick={()=>setDetail(!detail)} aria-label="Prikaži ili sakrij objašnjenje" title="Objašnjenje (E)"><Info size={17}/></button><button className="m-icon-button" onClick={()=>setReplay(n=>n+1)} aria-label="Ponovi animaciju" title="Ponovi animaciju"><RotateCcw size={16}/></button><button className="m-icon-button" onClick={()=>setHelpOpen(true)} aria-label="Prečice i podešavanja" title="Prečice i podešavanja"><Keyboard size={17}/></button></div><button className="m-next" onClick={()=>actualNext?move(1):setState(fresh())}>{frame.kind==='cover'?'Počni priču':actualNext?'Dalje':'Na početak'}<ArrowRight size={20}/></button></div><div className="m-controls-meta"><span><ShieldCheck size={12}/>OBRAZOVNA SIMULACIJA — NE KORISTITI NA TUĐIM SISTEMIMA</span><span>{state.autoplay?waiting?'Automatski prikaz čeka tvoj klik':`Automatski · ${state.seconds} s`:'← → / razmak za sledeći kadar'}<span className="m-meta-divider"/>~{megaMinutes(state.duration)} MIN</span></div></footer>
    {mapOpen&&<Overlay title="Jedna priča. Svaki korak na svom mestu." label="SADRŽAJ PREZENTACIJE" onClose={()=>setMapOpen(false)} wide><div className="m-map-toolbar"><span>{deck.length} slajdova · 8 simulacija · kviz</span><div>{([30,50] as const).map(d=><button className={state.duration===d?'active':''} key={d} onClick={()=>setDuration(d)}>{megaMinutes(d)} min{d===50?' · kompletno':' · sažeto'}</button>)}</div></div><div className="m-deck-map">{chapters.map(ch=><div className="m-map-chapter" key={ch}><h3>{ch}</h3><div>{deck.filter(f=>f.chapter===ch).map(f=><button key={f.id} className={f.id===frame.id?'active':''} onClick={()=>{go(f.id);setMapOpen(false);}}><span>{String(deck.indexOf(f)+1).padStart(2,'0')}</span><strong>{f.title.replace(/\n/g,' ')}</strong><small>{f.kind==='live'?'INTERAKTIVNO':f.kind==='story'?phaseLabels[f.step!]:f.kind==='lookalike'?'PRIMER':f.kicker}</small></button>)}</div></div>)}</div></Overlay>}
    {helpOpen&&<Overlay title="Ti određuješ tempo." label="PREČICE I PODEŠAVANJA" onClose={()=>setHelpOpen(false)}><div className="m-help-list">{[['← / →','Prethodni / sledeći slajd'],['Razmak','Sledeći kadar'],['F','Ceo ekran'],['E','Prikaži / sakrij objašnjenje'],['M','Pregled svih slajdova'],['N','Beleške na trenutnom ekranu'],['Home / End','Početak / kraj'],['Esc','Zatvori panel']].map(([key,text])=><div key={key}><kbd>{key}</kbd><span>{text}</span></div>)}</div><label className="m-autoplay-setting">Vreme po slajdu pri automatskom puštanju<select value={state.seconds} onChange={e=>update({seconds:Number(e.target.value)})}>{[12,20,30,45].map(seconds=><option value={seconds} key={seconds}>{seconds} sekundi</option>)}</select></label><p className="m-help-note">Automatski prikaz zastaje na glasanju, kvizu i interaktivnim demonstracijama. Uvek možeš nastaviti dugmetom „Dalje“.</p><button className="m-button full-width" onClick={openPresenter}><Monitor size={17}/>Otvori privatne beleške na drugom ekranu<ExternalLink size={14}/></button>{presenterAccess&&<button className="m-button full-width" onClick={lockNotes}><LockKeyhole size={17}/>Zaključaj beleške predavača</button>}</Overlay>}
    {gate&&<Overlay title="Beleške su samo za predavača." label="PRISTUP ZA PREDAVAČA" onClose={()=>setGate(null)}><p className="m-lock-dialog-intro">{gate==='window'?'Prozor predavača ima ceo govor, sledeći slajd i tajmer.':'Beleške se prikazuju na ovom ekranu.'} Unesi lozinku predavača da nastaviš.</p><PresenterPasswordForm onUnlock={presenterUnlocked}/></Overlay>}
    {explanationOpen&&<Overlay title={frame.title.replace(/\n/g,' ')} label="DETALJNO OBJAŠNJENJE" onClose={()=>setExplanationOpen(false)} wide><div className="m-reading-explanation"><p>{frame.explanation}</p></div></Overlay>}
    {notesOpen&&<Overlay title={frame.title.replace(/\n/g,' ')} label="BELEŠKE PREDAVAČA · VIDLJIVO NA OVOM EKRANU" onClose={()=>setNotesOpen(false)}><div className="m-inline-notes"><p>{frame.speaker}</p><h3>Objašnjenje</h3><p>{frame.explanation}</p><button className="m-button primary" onClick={openPresenter}><Monitor size={17}/>Odvoji beleške u zaseban prozor<ExternalLink size={14}/></button><details className="m-transcript"><summary>Kompletan govor za ovu temu<BookOpen size={16}/></summary>{transcriptForFrame(frame).map((b,i)=><p key={i} className={b.kind==='stage'?'direction':''}>{b.text}</p>)}</details></div></Overlay>}
    {toast&&<div className="m-toast" role="status"><Info size={18}/>{toast}<button onClick={()=>setToast('')} aria-label="Zatvori obaveštenje"><X size={17}/></button></div>}
  </div>;
}
function CompareFrame({frame}:{frame:Frame}) { const s=byId[frame.demo!]; return <div className="m-compare-frame m-scene-enter" key={frame.id}><div className="m-compare-intro"><div className="m-eyebrow"><ShieldCheck size={15}/>{frame.kicker}</div><h1>{frame.title}</h1></div><div className="m-code-pair"><div className="risky"><h3><ShieldX size={18}/>Gde nastaje greška?</h3><p>{s.mistake}</p><pre>{s.vulnerableCode.map((line,i)=><span key={i}><i>{i+1}</i><code>{line}</code></span>)}</pre></div><div className="safe"><h3><ShieldCheck size={18}/>Kako programer rešava?</h3><p>{s.fix}</p><pre>{s.safeCode.map((line,i)=><span key={i}><i>{i+1}</i><code>{line}</code></span>)}</pre></div></div><div className="m-code-caption"><Code2 size={15}/>Ilustrativni obrasci. Prikazani kod se ne izvršava.</div></div>; }
function MegaBrand(){return <div className="m-brand"><div className="m-brand-stamp"><img className="m-brand-logo" src="./raf/raf-logo-belo.svg" alt="Računarski fakultet"/><img className="m-brand-mark" src="./raf/raf-znak-belo.svg" alt=""/></div><i className="m-brand-divider" aria-hidden="true"/><strong>RAF <b>Cyber Lab</b></strong><small>PREDAVANJE</small></div>;}
function MessageIcon(){return <Users size={21}/>;}
function actualNextForCorner(deck:Frame[],index:number){return index<deck.length-1;}
function PresentationIcon(){return <Layers3 size={15}/>;}
function Overlay({title,label,children,onClose,wide=false}:{title:string;label:string;children:React.ReactNode;onClose:()=>void;wide?:boolean}){return <div className="m-overlay" onClick={onClose}><section className={`m-dialog ${wide?'wide':''}`} role="dialog" aria-modal="true" aria-labelledby="m-dialog-title" onClick={e=>e.stopPropagation()}><header><div><span className="m-eyebrow">{label}</span><h2 id="m-dialog-title">{title}</h2></div><button autoFocus className="m-icon-button" onClick={onClose} aria-label="Zatvori panel"><X size={23}/></button></header>{children}</section></div>;}
function clock(s:number){const n=Math.floor(s);return `${Math.floor(n/60).toString().padStart(2,'0')}:${(n%60).toString().padStart(2,'0')}`;}
