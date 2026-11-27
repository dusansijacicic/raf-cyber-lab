import { ArrowRight, BookOpen, Clock3, ExternalLink, ShieldCheck } from 'lucide-react';
import { attackTheory, theoryLabels, theoryStages, type TheoryStage } from '../data/attackTheory';
import type { DemoId } from '../data/scenario';
import '../theory.css';

export default function TheoryVisual({ id, stage, onStage }: { id: DemoId; stage: TheoryStage; onStage: (stage: TheoryStage) => void }) {
  const theory = attackTheory[id];
  const page = theory.pages[stage];
  return <section className={`m-theory-art theory-${stage}`} data-attack={id} data-theory-stage={stage} aria-label={`Teorija: ${theoryLabels[stage]}`}>
    <nav className="m-theory-tabs" aria-label="Delovi teorije">
      {theoryStages.map((item, index) => <button key={item} aria-current={stage === item ? 'step' : undefined} onClick={() => onStage(item)}><span>{index + 1}</span>{theoryLabels[item]}</button>)}
    </nav>
    <div className="m-theory-points">
      {page.points.map((point, index) => <article key={point.title} style={{ animationDelay: `${index * .16}s` }}>
        <span className="m-theory-point-index">{stage === 'prevention' ? <ShieldCheck size={19} /> : stage === 'history' ? <Clock3 size={19} /> : <ArrowRight size={18} />}</span>
        <div><h3>{point.title}</h3><p>{point.text}</p></div>
      </article>)}
    </div>
    {stage === 'idea' && <div className="m-theory-essentials">
      <div><small>ISTORIJSKI TRAG</small><p>{theory.historicalSummary}</p></div>
      <div><small>MOŽE LI DA SE SPREČI?</small><p>{theory.preventionSummary}</p></div>
    </div>}
    {stage === 'history' && <p className="m-theory-history-note">Datumi su dokumentovani orijentiri. Rang kategorije nije procenat napada niti dokaz globalnog vrhunca.</p>}
    <details className="m-theory-sources"><summary><BookOpen size={14} />Izvori i skripta za pripremu</summary>
      <div>{theory.sources.map(s => <a href={s.url} target="_blank" rel="noopener noreferrer" key={s.url}>{s.title}<ExternalLink size={12} /></a>)}
        <a href="./TEORIJA_NAPADA.md" download>Preuzmi teoriju svih osam napada<BookOpen size={12} /></a>
      </div>
    </details>
  </section>;
}
