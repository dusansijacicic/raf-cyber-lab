import { ArrowRight, Mail, MessageSquare, UserRound } from 'lucide-react';
import { presenterInitials, presenterName, presenterProfile } from '../data/presenterProfile';
import '../speaker.css';

export default function SpeakerIntro() {
  return <section className="m-speaker-card" aria-label="O predavaču">
    <figure className="m-speaker-photo"><img src="./raf/raf-laboratorija.jpg" alt="Studenti u računarskoj laboratoriji Računarskog fakulteta" /><figcaption><img src="./raf/raf-logo-belo.svg" alt="Računarski fakultet" /><span>UPOZNAJMO SE</span></figcaption><UserRound className="m-speaker-photo-icon" size={20} /></figure>
    <div className="m-speaker-identity">
      <div className="m-speaker-avatar" aria-hidden="true">{presenterInitials}</div>
      <div><h2>{presenterName}</h2><p>{presenterProfile.role}</p>{presenterProfile.affiliation && <span>{presenterProfile.affiliation}</span>}</div>
    </div>
    <div className="m-speaker-focus" aria-label="Oblasti rada">{presenterProfile.focusAreas.map(area => <span key={area}>{area}</span>)}</div>
    <div className="m-speaker-welcome"><MessageSquare size={23} /><p>{presenterProfile.invitation}</p></div>
    <a className="m-speaker-contact" href={`mailto:${presenterProfile.email}`}><Mail size={17} /><span>{presenterProfile.email}</span><ArrowRight size={16} /></a>
    <div className="m-speaker-route"><span>Radoznalost</span><ArrowRight size={14} /><span>Razumevanje</span><ArrowRight size={14} /><span>Bezbedniji kod</span></div>
  </section>;
}
