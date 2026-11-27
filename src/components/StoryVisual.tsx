import type { ReactNode } from 'react';
import { ArrowRight, Check, CircleAlert, Code2, Database, Eye, FileImage, Fingerprint, Gauge, Globe, KeyRound, LockKeyhole, Mail, Monitor, PhoneCall, Search, Server, ShieldCheck, Smartphone, UserRound, X } from 'lucide-react';
import { type DemoId, profiles } from '../data/scenario';
import { ScenarioIcon } from './Icons';
import { SQL_TEST_INPUT } from '../data/sqlDemo';
import { SqlQueryIllustration, SqlTableIllustration } from './SqlIllustration';

function ArtWindow({ title, children, tone = '' }: { title: string; children: ReactNode; tone?: string }) {
  return <div className={`m-window ${tone}`}><div className="m-window-bar"><span className="m-window-dots"><i /><i /><i /></span><span><LockKeyhole size={12} />{title}</span><span className="m-window-dot" /></div><div className="m-window-body">{children}</div></div>;
}
function Wire({ label, reverse = false, safe = false }: { label: string; reverse?: boolean; safe?: boolean }) { return <div className={`m-wire ${reverse ? 'reverse' : ''} ${safe ? 'safe' : ''}`}><span className="m-wire-line"><i /></span><ArrowRight size={19} /><small>{label}</small></div>; }
function Result({ safe, title, children }: { safe: boolean; title: string; children?: ReactNode }) { return <div className={`m-art-result ${safe ? 'safe' : 'danger'}`}>{safe ? <ShieldCheck size={24} /> : <CircleAlert size={24} />}<div><strong>{title}</strong>{children && <p>{children}</p>}</div></div>; }
export function StoryVisual({ id, step }: { id: DemoId; step: number }) {
  const safe = step === 4;
  return <div className={`m-story-art m-story-${id} ${safe ? 'is-safe' : step > 0 ? 'is-risky' : 'is-normal'}`} data-step={step}>
    <div className="m-art-topline"><span><ScenarioIcon id={id} size={14} />SLOJ PO SLOJ</span><span className={`m-status-label ${safe ? 'safe' : ''}`}><i />{safe ? 'ZAŠTIĆENI MODEL' : step === 0 ? 'NORMALAN TOK' : 'RANJIVI MODEL'}</span></div>
    {id === 'sql' && <>
      <ArtWindow title="SkolaNet / imenik"><div className="m-art-search"><Search size={20} /><span>{step === 0 ? 'marko15' : SQL_TEST_INPUT}</span><span className="m-static-button">Pretraži<ArrowRight size={15} /></span></div></ArtWindow>
      <Wire label={safe ? 'ODVOJEN PARAMETAR' : 'KORISNIČKI UNOS'} safe={safe} />
      <SqlQueryIllustration input={step === 0 ? 'marko15' : SQL_TEST_INPUT} safe={safe} story />
      {step === 0 && <div className="m-profile-row"><span className="m-person-avatar">MP</span><div><strong>Marko Petrović</strong><small>@marko15 · očekivani rezultat</small></div><Check size={21} /></div>}
      {(step === 3 || safe) && <SqlTableIllustration removed={step === 3} compact />}
    </>}
    {id === 'idor' && <>
      <div className="m-identity-chip"><UserRound size={19} />Prijavljen kao <strong>marko15</strong><span>ID 15</span></div>
      <div className="m-address"><LockKeyhole size={17} /><span>skola.local/profil?id=</span><b className={step > 0 ? 'm-id-change' : ''}>{step === 0 ? '15' : '16'}</b></div>
      <div className="m-id-bridge"><div><UserRound size={29} /><span>Markova sesija</span></div><Wire label={safe ? 'PROVERA PRAVA' : step >= 2 ? 'SAMO PROVERA PRIJAVE' : 'ZAHTEV ZA PROFIL'} safe={safe} /><div className={safe ? 'safe' : step > 1 ? 'danger' : ''}>{safe ? <ShieldCheck size={34} /> : <Server size={34} />}<span>{safe ? 'Ovlašćenje provereno' : 'Serverska odluka'}</span></div></div>
      {safe ? <div className="m-denied"><ShieldCheck size={45} /><strong>403</strong><span>Nemate ovlašćenje</span><small>Tuđi privatni profil ostaje privatan.</small></div> : <div className={`m-profile-card ${step === 3 ? 'exposed' : ''}`}><span className={`m-person-avatar large ${step === 3 ? 'pink' : ''}`}>{step === 3 ? 'AJ' : 'MP'}</span><div><span className="m-private"><LockKeyhole size={11} />PRIVATAN PROFIL</span><h3>{step === 3 ? profiles[1].name : profiles[0].name}</h3><p>{step === 3 ? 'Poruka: Priprema za sekciju robotike' : 'Poruka: Dogovor za školski projekat'}</p><small>Svi podaci su izmišljeni.</small></div>{step === 3 && <CircleAlert size={26} />}</div>}
      {step === 2 && <Result safe={false} title="Nedostaje provera dozvole">Prijavljen ≠ ovlašćen za svaki profil.</Result>}
    </>}
    {id === 'brute' && <>
      <ArtWindow title="SkolaNet / prijavljivanje"><div className="m-login-heading"><KeyRound size={28} /><div><h3>marko15</h3><p>Izmišljeni nalog. Bez pravih lozinki.</p></div><LockKeyhole size={23} /></div><div className="m-five-attempts">{Array.from({ length: 5 }, (_, i) => <div className={`m-attempt ${safe && i > 2 ? 'limited' : ''} ${step === 0 && i > 0 ? 'waiting' : ''}`} key={i} style={{ animationDelay: `${i * .25}s` }}><span>0{i+1}</span><div><strong>{safe && i > 2 ? 'Ograničeno' : 'Neuspešno'}</strong><small>{safe && i > 2 ? 'Pauza i provera' : 'Demo pokušaj'}</small></div>{safe && i > 2 ? <ShieldCheck size={20} /> : <X size={18} />}</div>)}</div></ArtWindow>
      {step >= 2 && <Result safe={safe} title={safe ? 'Uključen dodatni sloj zaštite' : 'Svaki novi pokušaj se obrađuje'}>{safe ? 'Ograniči učestalost, uvedi MFA prema riziku.' : 'Nema vremenskog ograničenja ponavljanja.'}</Result>}
    </>}
    {id === 'upload' && <>
      <ArtWindow title="SkolaNet / virtuelne datoteke"><div className="m-upload-scene"><div className={`m-file-illustration ${step > 0 ? 'suspicious' : ''}`}><span>.JPG</span>{step === 0 ? <FileImage size={55} /> : <Code2 size={55} />}<strong>{step === 0 ? 'fotografija.jpg' : 'sumnjivi_fajl.jpg'}</strong><small>{step === 0 ? 'image/jpeg · 240 KB' : 'prijavljen image/jpeg · 64 KB'}</small></div><div className="m-file-inspector"><span className="m-inspector-title"><Search size={17} />PROVERE</span>{['Ekstenzija .jpg', 'Stvarni sadržaj', 'Ograničenje veličine', 'Novo ime, bez izvršavanja'].map((label, i) => <div key={label} className={i === 0 || safe ? 'enabled' : ''}>{i === 1 && safe ? <X size={17} /> : i === 0 || safe ? <Check size={17} /> : <span className="m-empty-check" />}<span>{label}</span></div>)}</div></div></ArtWindow>
      {step >= 2 && <Result safe={safe} title={safe ? 'Odbijeno: sadržaj nije JPEG' : step === 3 ? 'Pogrešno prihvaćeno kao slika' : 'Ekstenzija prolazi. To nije cela provera.'}>{safe ? 'Više provera i bezbedno skladištenje.' : 'Ime datoteke ne dokazuje njen sadržaj.'}</Result>}
    </>}
    {id === 'phishing' && <>
      <div className={`m-message-preview ${step >= 2 && !safe ? 'urgent' : ''}`}><Mail size={27} /><div><strong>{safe ? 'Proveri obaveštenje nezavisno' : 'Tvoj nalog se gasi za 10 minuta!'}</strong><p>{safe ? 'Otvori poznatu aplikaciju preko svog obeleživača.' : 'Neočekivana poruka · pritisak da reaguješ odmah'}</p></div></div>
      <div className="m-two-tabs m-phishing-tabs">{[false, true].map(fake => <ArtWindow key={String(fake)} title={fake ? 'skolanet-prijava.example' : 'skolanet.local'} tone={fake && step >= 1 ? 'untrusted' : ''}><div className="m-fictional-brand"><ShieldCheck size={32} />SkolaNet</div><h3>{fake ? 'Potvrdi nalog hitno.' : 'Dobro došao nazad.'}</h3><p>{fake ? 'Poruka traži brzu reakciju preko neočekivane adrese.' : 'Poznata aplikacija i očekivana obaveštenja.'}</p><span className={fake ? 'm-domain-warning' : 'm-known-channel'}>{fake ? <CircleAlert size={17} /> : <Check size={17} />}{fake ? 'Pročitaj ceo domen' : 'Poznati kanal'}</span></ArtWindow>)}</div>
      {safe && <Result safe title="Zastani → proveri → otvori poznat kanal">Poznat izgled i HTTPS nisu dokaz da je to očekivani sajt.</Result>}
    </>}
    {id === 'dos' && (() => {
      const flood = step >= 1, load = [24, 82, 100, 100, 46][step], code = ['200', 'čeka…', 'čeka…', '503', '200'][step];
      return <>
        <ArtWindow title="SkolaNet / server rasporeda" tone={step === 3 ? 'untrusted' : ''}>
          <div className="m-dos-meter"><span><Gauge size={17} />OPTEREĆENJE</span><div className={`m-dos-bar ${load >= 100 ? 'full' : ''} ${safe ? 'safe' : ''}`}><i style={{ width: `${load}%` }} /></div><strong>{load}%</strong></div>
          <div className={`m-dos-queue ${flood ? 'flood' : ''} ${safe ? 'limited' : ''}`} aria-hidden="true">
            {Array.from({ length: flood ? 26 : 6 }, (_, i) => <i key={i} className={!flood || i % 7 === 3 ? 'legit' : 'junk'} style={{ animationDelay: `${(i * 0.13) % 1.6}s` }} />)}
            {safe && <span className="m-dos-gate"><ShieldCheck size={18} />429</span>}
          </div>
          <div className="m-dos-legend"><span><i className="legit" />učenici</span>{flood && <span><i className="junk" />poplava iz jednog izvora</span>}</div>
        </ArtWindow>
        <div className={`m-dos-request ${step === 3 ? 'failed' : safe || step === 0 ? 'ok' : 'waiting'}`}><UserRound size={20} /><span>Marko: <code>GET /raspored</code></span><b>{code}</b></div>
        {step >= 2 && <Result safe={safe} title={safe ? 'Poplava usporena, Marko uslužen' : step === 3 ? 'Usluga nije dostupna' : 'Svaki zahtev ide na skupu obradu'}>{safe ? 'Ograničenje po izvoru, granice obrade i zaštita ispred servera.' : step === 3 ? 'Nijedan podatak nije ukraden — narušena je dostupnost.' : 'Nema ograničenja po izvoru ni granica veličine i trajanja.'}</Result>}
      </>;
    })()}
    {id === 'mitm' && <>
      <div className="m-session-journey m-mitm-path">
        <div className="m-device"><Smartphone size={38} /><strong>Telefon</strong><small>Kafic_Besplatno</small></div>
        <Wire label={step === 0 ? 'WI-FI' : safe ? 'HTTPS' : 'HTTP'} safe={safe} />
        <div className={`m-pass m-mitm-eye ${step >= 2 && !safe ? 'watching' : ''} ${safe ? 'revoked' : ''}`}><Eye size={24} /><small>POSREDNIK</small><span>{safe ? 'vidi samo bajtove' : step >= 2 ? 'čita i menja' : 'na istoj mreži'}</span></div>
        <Wire label={safe ? 'TLS' : 'DALJE'} safe={safe} />
        <div className="m-device"><Server size={38} /><strong>SkolaNet</strong><small>server</small></div>
      </div>
      {step >= 1 && <div className={`m-mitm-packet ${safe ? 'sealed' : 'postcard'}`}><span>{safe ? <><LockKeyhole size={14} />ZAPEČAĆENO PISMO · TLS</> : <><Mail size={14} />RAZGLEDNICA · HTTP</>}</span><code>{safe ? '17 03 03 01 2a 9f 3a c1 7e 0b d4 52 e8 6c …' : 'POST /prijava  user=marko15 · Cookie: session=DEMO-TOKEN-123'}</code></div>}
      {step === 3 && <div className="m-stolen-pass"><UserRound size={24} /><span>Posrednik šalje kao Marko</span><code>DEMO-TOKEN-123</code><CircleAlert size={22} /></div>}
      {(step === 2 || safe) && <Result safe={safe} title={safe ? 'HTTPS + HSTS + Secure kolačić' : 'Posrednik vidi sve što putuje'}>{safe ? 'Lažni sertifikat bi izazvao upozorenje — koje ne preskačemo.' : 'Bez šifrovanja nema ni tajnosti ni zaštite od izmene.'}</Result>}
    </>}
    {id === 'social' && <>
      <div className={`m-call ${step === 3 ? 'lost' : ''} ${safe ? 'safe' : ''}`}>
        <div className="m-call-head"><span className="m-call-icon"><PhoneCall size={22} /></span><div><strong>Dolazni poziv · IT podrška</strong><small>„Ana Jovanović“ · nepoznat broj</small></div><b>{step === 0 ? 'ZVONI' : safe ? 'PROVERA' : 'U TOKU'}</b></div>
        <div className="m-call-chat">
          {step === 0 && <p className="ring">📞 Zvoni… Pozivalac zvuči uznemireno.</p>}
          {step >= 1 && <p className="caller">„Telefon mi je pao u more! Za 10 minuta upisujem ocene — hitno resetujte lozinku i dvofaktor!“</p>}
          {step >= 2 && !safe && <p className="agent">„Recite mi odeljenje i datum rođenja… Slaže se, resetujem.“</p>}
          {safe && <p className="agent good">„Razumem. Pozvaću vas odmah na broj iz školskog imenika.“</p>}
        </div>
        {step !== 3 && <div className="m-call-flags">{['Uloga', 'Hitnost', 'Autoritet', 'Prečica'].map((f, i) => <span key={f} className={step >= 1 && (i < 3 || step >= 2) ? 'on' : ''}>{f}</span>)}</div>}
      </div>
      {step === 2 && <div className="m-call-osint"><Search size={18} /><span>Javno dostupno: školski sajt · Instagram · LinkedIn</span><code>ime · odeljenje · rođendan</code></div>}
      {step === 3 && <div className="m-stolen-pass"><KeyRound size={22} /><span>Lozinka + dvofaktor → pozivalac</span><CircleAlert size={22} /></div>}
      {step >= 3 && <Result safe={safe} title={safe ? 'Prava Ana ne zna ni za kakav poziv' : 'Nijedan kod nije probijen'}>{safe ? 'Povratni poziv na zvanični broj obara prevaru.' : 'Sve zaštite su ugašene jednim ljubaznim gestom.'}</Result>}
    </>}
    <span className="m-art-footnote">Ilustracija · izmišljeni podaci · bez izvršavanja napada</span>
  </div>;
}

export function CoverVisual() { return <div className="m-cover-art" aria-hidden="true"><figure className="m-cover-photo"><img src="./raf/it-terminal.jpg" alt="" /><figcaption>RAF / LABORATORIJA</figcaption></figure><div className="m-cover-orbit o1" /><div className="m-cover-orbit o2" /><div className="m-cover-orbit o3" /><div className="m-floating-label f1"><Code2 size={15} />INPUT ≠ INSTRUCTION</div><div className="m-cover-browser"><div className="m-window-bar"><span className="m-window-dots"><i /><i /><i /></span><span>skola.local</span><LockKeyhole size={13} /></div><div className="m-cover-code"><span><i>01</i><b>const</b> user = <em>"marko15"</em>;</span><span><i>02</i><b>const</b> access = <em>"?"</em>;</span><span><i>03</i></span><span><i>04</i><b>await</b> checkPermission();</span></div><div className="m-cover-terminal"><i />Čeka se tvoja odluka…<span /></div></div><div className="m-hero-shield"><ShieldCheck size={84} strokeWidth={1.2} /></div><div className="m-cover-node n1"><Database size={27} /></div><div className="m-cover-node n2"><Fingerprint size={27} /></div><div className="m-floating-label f2"><ShieldCheck size={15} />RAZUMI. PROVERI. ZAŠTITI.</div><span className="m-cover-bottom">BROWSER <ArrowRight size={13} /> SERVER <ArrowRight size={13} /> BAZA</span></div>; }
export function ArchitectureVisual({ step }: { step: number }) { return <div className="m-architecture-art"><div className="m-architecture-nodes">{[{ name: 'Browser', icon: Monitor, sub: 'Korisnički unos' }, { name: 'Server', icon: Server, sub: 'Pravila i dozvole' }, { name: 'Baza', icon: Database, sub: 'Podaci i upiti' }].map((n, i) => <div className="m-architecture-piece" key={n.name}><div className={`m-architecture-node ${step === i ? 'active' : ''} ${step > i ? 'passed' : ''}`}><span>0{i+1}</span><n.icon size={44} strokeWidth={1.4} /><strong>{n.name}</strong><small>{n.sub}</small></div>{i < 2 && <Wire label={i === 0 ? 'ZAHTEV' : 'UPIT'} safe={step > i} />}</div>)}</div><div className="m-trust-boundary"><ShieldCheck size={24} /><div><strong>Granica poverenja</strong><p>Korisnik kontroliše unos. Server sprovodi pravila.</p></div></div></div>; }
