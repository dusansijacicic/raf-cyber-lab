import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CircleAlert, Code2, ExternalLink, Eye, FileCheck2, LockKeyhole, RotateCcw, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { vibeCaseSteps, vibeReleaseChecks, vibeRisks, type VibeTopic } from '../data/vibeCoding';
import type { PrimarySource } from '../data/modernTrends';
import '../vibe.css';

export default function VibeVisual({ topic, sources }: { topic: VibeTopic; sources: PrimarySource[] }) {
  const [step, setStep] = useState(0);
  const current = vibeCaseSteps[step];
  return <section className={`m-vibe-art vibe-${topic}`} data-vibe-topic={topic}>
    <div className="m-vibe-heading"><Sparkles size={18} /><span>VIBE CODING / RAZUMEVANJE I PROVERA</span></div>
    {topic === 'concept' && <>
      <div className="m-vibe-comparison">
        <article><Eye size={30} /><small>PROTOTIP</small><h3>Vidimo da radi.</h3><p>Ekran se otvara.<br />Prijava prolazi.<br />Svoj profil se prikazuje.</p></article>
        <article><ShieldCheck size={30} /><small>PRE JAVNE OBJAVE</small><h3>Proveravamo pravila.</h3><p>Ko sme da vidi tuđe podatke?<br />Kako se obrađuje unos?<br />Gde su tajne i dozvole?</p></article>
      </div>
      <p className="m-vibe-principle"><CircleAlert size={19} />Uspešan očekivani tok ne proverava sve nedozvoljene radnje.</p>
    </>}
    {topic === 'case' && <>
      <nav className="m-vibe-steps" aria-label="Koraci provere prototipa">{vibeCaseSteps.map((s, i) => <button key={s.title} onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined}><span>{i + 1}</span>{s.title}</button>)}</nav>
      <div className={`m-vibe-case-body ${current.tone}`} key={step} data-case-step={step}>
        <div className="m-vibe-user"><UserRound size={17} />Prijavljen je Marko<span>DEMO PODACI</span></div>
        <small className="m-vibe-stage-label">{current.label}</small>
        <h3>{current.request}</h3>
        <div className="m-vibe-result" role="status">{current.tone === 'safe' ? <ShieldCheck size={24} /> : current.tone === 'bad' ? <CircleAlert size={24} /> : <FileCheck2 size={24} />}<strong>{current.result}</strong></div>
        <p>{current.detail}</p>
        <pre aria-label="Ilustrativni pseudokod"><code>{current.code}</code></pre>
      </div>
      <div className="m-vibe-case-controls"><button aria-label="Početak provere prototipa" onClick={() => setStep(0)}><RotateCcw size={15} /></button><button onClick={() => setStep(s => s - 1)} disabled={step === 0}><ArrowLeft size={15} />Nazad</button><span>{step + 1} / 4</span><button className="m-vibe-next" onClick={() => setStep(s => s + 1)} disabled={step === 3}>Sledeći korak<ArrowRight size={15} /></button></div>
      <p className="m-vibe-footnote">Izmišljen primer · pseudokod se ne izvršava · bez AI poziva i mrežnih zahteva.</p>
    </>}
    {topic === 'risks' && <div className="m-vibe-risk-grid">{vibeRisks.map((risk, i) => <article key={risk.tag} style={{ animationDelay: `${i * .13}s` }}><span>{[<LockKeyhole size={22} />, <Code2 size={22} />, <Eye size={22} />, <FileCheck2 size={22} />][i]}</span><small>{risk.tag}</small><h3>{risk.title}</h3><p>{risk.text}</p></article>)}</div>}
    {topic === 'release' && <><ol className="m-vibe-checks">{vibeReleaseChecks.map((check, i) => <li key={check.title} style={{ animationDelay: `${i * .13}s` }}><span>{i + 1}</span><div><h3>{check.title}</h3><p>{check.text}</p></div><Check size={19} /></li>)}</ol><p className="m-vibe-principle"><ShieldCheck size={19} />Provere i održavanje prate rizik konkretne aplikacije.</p></>}
    <details className="m-vibe-sources"><summary>Izvori i skripta za pripremu<ExternalLink size={13} /></summary><div>{sources.map(s => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">{s.title}<ExternalLink size={12} /></a>)}<a href="./VIBE_CODING.md" download>Preuzmi dodatak o vibe codingu<FileCheck2 size={12} /></a></div></details>
  </section>;
}
