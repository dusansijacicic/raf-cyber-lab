import { BookOpen, CalendarDays, ExternalLink, GraduationCap, ShieldCheck, Trophy } from 'lucide-react';
import { rafJoin, rafLife, rafLinks, rafNextLevels, rafPrograms, rafReviewedAt, type RafTopic } from '../data/rafPromo';
import '../raf-promo.css';

const joinIcons = { trophy: Trophy, seminar: CalendarDays, prep: BookOpen, exam: GraduationCap };
const reviewed = rafReviewedAt.split('-').reverse().map(Number).join('. ') + '.';

export default function RafVisual({ topic }: { topic: RafTopic }) {
  if (topic === 'programs') return <div className="m-raf-programs">
    <div className="m-raf-grid">{rafPrograms.map((p, i) => <a key={p.name} className="m-raf-program" href={p.url} target="_blank" rel="noopener noreferrer" style={{ animationDelay: `${i * .07}s` }}>
      <figure><img src={p.photo.src} alt={p.photo.alt} style={{ objectPosition: p.photo.position }} loading="lazy" />{p.security && <span className="m-raf-badge"><ShieldCheck size={13} />bezbednost</span>}</figure>
      <div><small>{p.level}</small><strong>{p.name}</strong><span>{p.tags}</span></div>
    </a>)}</div>
    <p className="m-raf-note"><GraduationCap size={17} />{rafNextLevels}</p>
  </div>;
  if (topic === 'life') return <div className="m-raf-life">{rafLife.map((item, i) => <figure key={item.title} style={{ animationDelay: `${i * .08}s` }}>
    <img src={item.photo.src} alt={item.photo.alt} style={{ objectPosition: item.photo.position }} loading="lazy" />
    <figcaption><strong>{item.title}</strong><span>{item.caption}</span></figcaption>
  </figure>)}</div>;
  return <div className="m-raf-join">
    <figure className="m-raf-join-photo"><img src="./raf/it-tastature.jpg" alt="Studenti rade za računarima na RAF-u" loading="lazy" /><img className="m-raf-join-logo" src="./raf/raf-logo-belo.svg" alt="Računarski fakultet" /></figure>
    <div className="m-raf-join-list">
      {rafJoin.map((item, i) => { const Icon = joinIcons[item.icon]; return <div key={item.title} style={{ animationDelay: `${i * .1}s` }}><span><Icon size={22} /></span><div><strong>{item.title}</strong><p>{item.text}</p></div></div>; })}
      <a className="m-raf-link" href={rafLinks.upis} target="_blank" rel="noopener noreferrer">Sve o upisu: raf.edu.rs<ExternalLink size={15} /></a>
      <small>Podaci sa raf.edu.rs, provereno {reviewed}</small>
    </div>
  </div>;
}
