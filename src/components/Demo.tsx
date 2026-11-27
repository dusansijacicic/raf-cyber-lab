import { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCheck, ChevronDown, Code2, Database, Eye, FileImage, FileText, Gauge, Globe, Info, LockKeyhole, MessageSquare, PhoneCall, Play, RotateCcw, Search, Server, ShieldCheck, ShieldX, Shuffle, Smartphone, Sparkles, UserRound, Wifi, X } from 'lucide-react';
import { byId, profiles, type DemoId } from '../data/scenario';
import { initialDemo, performStep, resultFor, sqlTableRemoved, TEST_SQL, type DemoState } from '../data/simulation';
import { ScenarioIcon } from './Icons';
import { SqlQueryIllustration, SqlTableIllustration } from './SqlIllustration';

export function SimulationBanner() { return <div className="simulation-banner"><ShieldCheck size={13} /><span>OBRAZOVNA SIMULACIJA — NE KORISTITI NA TUĐIM SISTEMIMA</span></div>; }
type Props = { id: DemoId; state: DemoState; onChange: (s: DemoState) => void; tutorial: boolean };
export default function Demo({ id, state: s, onChange, tutorial }: Props) {
  const scenario = byId[id];
  const [codeOpen, setCodeOpen] = useState(false);
  const [explanation, setExplanation] = useState(false);
  const result = resultFor(id, s);
  const patch = (p: Partial<DemoState>) => onChange({ ...s, ...p });
  const run = (index: number) => onChange(performStep(id, index, s));
  const next = Math.min(s.step + 1, scenario.actions.length - 1);
  useEffect(() => {
    if (id !== 'brute' || !s.tested || s.attempts >= 5) return;
    const timeout = window.setTimeout(() => onChange({ ...s, attempts: s.attempts + 1 }), 430);
    return () => window.clearTimeout(timeout);
  }, [id, s, onChange]);
  useEffect(() => {
    if (!codeOpen) return;
    const listener = (e: KeyboardEvent) => { if (e.key === 'Escape') setCodeOpen(false); };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [codeOpen]);
  return <div className={`demo-page ${scenario.color}`}>
    <div className="demo-heading">
      <div><div className="eyebrow"><ScenarioIcon id={id} size={15} />{scenario.category}</div><h1>{scenario.title}<span className="heading-dot">.</span></h1><p>{scenario.subtitle}</p></div>
      <div className="mode-toggle" aria-label="Pedagoški režim"><button aria-pressed={!s.safe} className={!s.safe ? 'active vulnerable' : ''} onClick={() => patch({ safe: false, tested: false, attempts: 0 })}><ShieldX size={15} />Ranjivo</button><button aria-pressed={s.safe} className={s.safe ? 'active safe' : ''} onClick={() => patch({ safe: true, tested: false, attempts: 0 })}><ShieldCheck size={15} />Zaštićeno</button></div>
    </div>
    <div className="question-strip"><MessageSquare size={18} /><span><small>PITANJE ZA PUBLIKU</small>{scenario.question}</span><span className="think-tag">Razmisli pre klika</span></div>
    <div className={`demo-layout ${tutorial ? '' : 'without-tutorial'}`}>
      <div className="demo-workspace">
        <div className="sandbox">
          <div className="sandbox-toolbar"><div className="window-dots"><i /><i /><i /></div><span><LockKeyhole size={11} />SkolaNet · lokalni model</span><span className={s.safe ? 'status-safe' : 'status-vulnerable'}><i />{s.safe ? 'ZAŠTITA UKLJUČENA' : 'RANJIVI MODEL'}</span></div>
          <div className="sandbox-content">
            {id === 'sql' && <>
              <div className="mini-brand"><span className="mini-brand-icon"><Database size={18} /></span><div><strong>Školski imenik</strong><small>Pronađi korisnika u izmišljenoj bazi</small></div></div>
              <form className="search-form" onSubmit={e => { e.preventDefault(); patch({ tested: true }); }}><label htmlFor="sql-input">Korisničko ime</label><div className="input-row"><span className="input-icon"><Search size={16} /></span><input id="sql-input" value={s.input} onChange={e => patch({ input: e.target.value, tested: false })} autoComplete="off" /><button className="primary compact" type="submit">Pretraži<ArrowRight size={15} /></button></div></form>
              <div className="preset-row"><button className="chip" onClick={() => patch({ input: 'marko15', tested: false })}>Normalan unos</button><button className="chip test-chip" onClick={() => patch({ input: TEST_SQL, tested: false })}><Sparkles size={13} />Specijalno pripremljen test unos</button></div>
              <SqlQueryIllustration input={s.input} safe={s.safe} />
              {s.tested && s.input === TEST_SQL && <SqlTableIllustration removed={sqlTableRemoved(s)} />}
              {s.tested && s.input !== TEST_SQL && <div className="profile-results">{profiles.filter(p => p.username === s.input).map(p => <div className="result-person" key={p.id}><span className="avatar">{p.initials}</span><div><strong>{p.name}</strong><small>@{p.username} · izmišljeni profil</small></div><Check size={17} /></div>)}</div>}
            </>}
            {id === 'idor' && <>
              <div className="logged-in"><UserRound size={15} />Prijavljen kao <strong>marko15</strong><span>ID: 15</span></div>
              <div className="address-bar"><LockKeyhole size={14} /><span>skola.local/profil?id=</span><select aria-label="Identifikator profila" value={s.selected} onChange={e => patch({ selected: Number(e.target.value), tested: true })}>{profiles.map(p => <option key={p.id} value={p.id}>{p.id}</option>)}</select><span className="address-note">ilustracija adrese</span></div>
              <div className="profile-display">{s.safe && s.selected !== 15 ? <div className="access-denied"><ShieldCheck size={44} /><strong>403</strong><h3>Nemate ovlašćenje</h3><p>Ovaj privatni profil ne pripada Marku.</p></div> : (() => { const p = profiles.find(p => p.id === s.selected) ?? profiles[0]; return <><span className={`avatar profile-avatar ${p.id !== 15 ? 'pink' : ''}`}>{p.initials}</span><span className="private-label"><LockKeyhole size={12} />Privatan profil</span><h3>{p.name}</h3><span className="muted">@{p.username} · odeljenje {p.className}</span><div className="private-data"><div><MessageSquare size={16} /><span>{p.message}</span></div><div><FileText size={16} /><span>{p.grade}</span></div></div><small>Svi podaci su izmišljeni.</small></>; })()}</div>
              <div className="preset-row"><button className="chip" onClick={() => patch({ selected: 15, tested: true })}>Moj profil · 15</button><button className="chip test-chip" onClick={() => patch({ selected: 16, tested: true })}>Promeni u 16<ArrowRight size={13} /></button><button className="icon-button" aria-label="Nasumičan izbor test profila" title="Nasumičan izbor test profila" onClick={() => patch({ selected: profiles[Math.floor(Math.random() * 3)].id, tested: true })}><Shuffle size={16} /></button></div>
            </>}
            {id === 'brute' && <>
              <div className="login-model"><span className="login-icon"><KeyRoundIcon /></span><h3>Jedna prijava. Više pokušaja.</h3><p>Model naloga <strong>marko15</strong></p><div className="password-placeholder">••••••••<LockKeyhole size={15} /></div><small>Lozinka se ne prikazuje, ne unosi i ne čuva.</small></div>
              <div className="attempt-header"><span>SIMULIRANI POKUŠAJI</span><strong>{s.attempts}<span> / 5</span></strong></div><div className="attempt-log">{Array.from({ length: 5 }, (_, i) => <div key={i} className={s.attempts > i ? `attempt done ${s.safe && i >= 3 ? 'limited' : ''}` : 'attempt'}><span className="attempt-number">0{i + 1}</span><span>{s.attempts > i ? (s.safe && i >= 3 ? 'Vremensko ograničenje · dodatna provera' : 'Neuspešna demo prijava') : 'Čeka simulaciju'}</span>{s.attempts > i ? s.safe && i >= 3 ? <ShieldCheck size={15} /> : <X size={15} /> : <span className="waiting-dot" />}</div>)}</div>
              <button className="primary full-width" disabled={s.tested && s.attempts < 5} onClick={() => patch({ tested: true, attempts: 0 })}><Play size={15} />{s.tested && s.attempts < 5 ? 'Simulacija u toku…' : 'Pokreni simulaciju 5 pokušaja'}</button>
            </>}
            {id === 'upload' && <>
              <div className="mini-brand"><span className="mini-brand-icon"><FileImage size={18} /></span><div><strong>Izaberi virtuelnu fotografiju</strong><small>Tri unapred pripremljena modela datoteka</small></div></div><div className="virtual-files">{[{ name: 'fotografija.jpg', type: 'JPEG slika', size: '240 KB', icon: FileImage }, { name: 'dokument.pdf', type: 'PDF dokument', size: '820 KB', icon: FileText }, { name: 'sumnjivi_fajl.jpg', type: 'Sadržaj nije JPEG', size: '64 KB', icon: Code2 }].map((f, i) => <button key={f.name} className={`virtual-file ${s.selected === i ? 'selected' : ''}`} onClick={() => patch({ selected: i, tested: false })}><f.icon size={27} /><strong>{f.name}</strong><small>{f.size}</small><span className={i === 2 ? 'orange-text' : ''}>{f.type}</span>{s.selected === i && <Check size={15} className="selected-check" />}</button>)}</div>
              <div className="validation-list">{['Dozvoljena ekstenzija', 'Format i stvarni sadržaj', 'Ograničenje veličine', 'Novo ime · skladištenje bez izvršavanja'].map((v, i) => <div key={v} className={i === 0 || s.safe ? 'enabled' : ''}>{i === 0 || s.safe ? <CheckCheck size={16} /> : <span className="waiting-dot" />}<span>{v}</span><small>{i === 0 || s.safe ? 'UKLJUČENO' : 'NEDOSTAJE'}</small></div>)}</div><button className="primary full-width" onClick={() => patch({ tested: true })}>Proveri fajl<ArrowRight size={15} /></button><p className="micro-copy">Ovo nije pravi upload. Sve datoteke su virtuelne.</p>
            </>}
            {id === 'phishing' && <>
              <div className="phishing-pair"><div className="phishing-card"><span className="phishing-domain"><Globe size={13} />skolanet.local</span><div className="fictional-brand"><ShieldCheck size={25} />SkolaNet</div><h3>Dobro došao nazad.</h3><p>Školske vesti i tvoji projekti na jednom mestu.</p><span className="safe-message"><Check size={14} />Poznat, očekivan kanal</span></div><div className={`phishing-card fake ${s.revealed ? 'revealed' : ''}`}><span className="phishing-domain"><Globe size={13} />skolanet-prijava.example</span><div className="fictional-brand"><ShieldCheck size={25} />SkolaNet</div><h3>Hitno proveri nalog!</h3><p>Tvoj nalog će biti ugašen za 10 minuta. Reaguj odmah!</p><span className="fake-message">{s.revealed ? 'Neočekivan domen · pritisak · poruka' : 'Da li primećuješ nešto neobično?'}</span></div></div><button className="primary full-width" onClick={() => patch({ tested: true, revealed: true })}><Search size={16} />{s.safe ? 'Proveri kroz poznat kanal' : 'Pronađi znake upozorenja'}</button><p className="micro-copy">Izmišljeni brend i adrese. Nema forme za unos lozinke.</p>
            </>}
            {id === 'dos' && (() => {
              const flood = s.selected === 1, load = !s.tested ? 24 : !flood ? 24 : s.safe ? 46 : 100, code = !s.tested || !flood ? '200' : s.safe ? '200' : '503';
              return <>
                <div className="mini-brand"><span className="mini-brand-icon"><Gauge size={18} /></span><div><strong>Server rasporeda časova</strong><small>Model sa ograničenim kapacitetom</small></div></div>
                <div className="dos-meter"><span>OPTEREĆENJE</span><div className={`dos-bar ${load >= 100 ? 'full' : ''} ${s.safe ? 'safe' : ''}`}><i style={{ width: `${load}%` }} /></div><strong>{load}%</strong></div>
                <div className={`dos-lanes ${s.tested && flood ? 'flood' : ''} ${s.safe ? 'limited' : ''}`} aria-hidden="true">{Array.from({ length: s.tested && flood ? 24 : 6 }, (_, i) => <i key={i} className={!(s.tested && flood) || i % 6 === 2 ? 'legit' : 'junk'} style={{ animationDelay: `${(i * 0.11) % 1.4}s` }} />)}{s.safe && s.tested && flood && <span className="dos-gate">429</span>}</div>
                <div className={`dos-row ${code === '503' ? 'failed' : 'ok'}`}><UserRound size={16} /><span>Marko · <code>GET /raspored</code></span><b>{code}</b></div>
                <div className="preset-row"><button className="chip" onClick={() => patch({ selected: 0, tested: true })}>Normalan saobraćaj</button><button className="chip test-chip" onClick={() => patch({ selected: 1, tested: true })}><Sparkles size={13} />Simuliraj poplavu</button></div>
                <p className="micro-copy">Animacija u browseru. Ne šalje se nijedan zahtev.</p>
              </>;
            })()}
            {id === 'mitm' && <>
              <div className="logged-in"><Wifi size={15} />Mreža <strong>Kafic_Besplatno</strong><span>{s.revealed ? 'POVEZAN' : 'NIJE POVEZAN'}</span></div>
              <div className="session-flow"><div><Smartphone size={29} /><strong>Telefon</strong><small>Marko</small></div><div className={`session-ticket ${s.tested && !s.safe ? 'compromised' : ''}`}><span>{s.safe ? 'HTTPS · TLS' : 'HTTP'}</span><code>{!s.tested ? '—' : s.safe ? '9f 3a c1 7e 0b d4 …' : 'user=marko15'}</code><Eye size={20} /><small>{!s.tested ? 'POSREDNIK ČEKA' : s.safe ? 'POSREDNIK: NEČITLJIVO' : 'POSREDNIK: ČITLJIVO'}</small></div><div><Server size={29} /><strong>SkolaNet</strong><small>server</small></div></div>
              <div className="security-badges">{['HTTPS', 'HSTS', 'Secure kolačić', 'Provera sertifikata'].map(b => <span key={b} className={s.safe ? 'enabled' : ''}><ShieldCheck size={13} />{b}</span>)}</div>
              <button className="primary full-width" onClick={() => patch({ tested: true, revealed: true })}><Play size={15} />{s.safe ? 'Pošalji prijavu preko HTTPS-a' : 'Pošalji prijavu preko HTTP-a'}</button><p className="micro-copy">Izmišljeni podaci. Ništa se ne šalje na mrežu.</p>
            </>}
            {id === 'social' && <>
              <div className="logged-in"><PhoneCall size={15} />IT podrška SkolaNeta<span>{s.revealed ? 'POZIV U TOKU' : 'ČEKA POZIV'}</span></div>
              <div className="social-call">
                {s.revealed ? <p className="caller">„Ovde Ana Jovanović, na ekskurziji sam — telefon mi je pao u more. Za 10 minuta upisujem ocene, hitno resetujte lozinku i dvofaktor!“</p> : <p className="ring">📞 Telefon zvoni…</p>}
                {s.tested && <p className={`agent ${s.safe ? 'good' : 'bad'}`}>{s.safe ? '„Razumem. Pozvaću vas na broj iz školskog imenika.“ → Prava Ana je na času i ne zna ni za kakav poziv.' : '„Odeljenje i datum rođenja se slažu… resetovao sam lozinku i dvofaktor na vaš broj.“'}</p>}
              </div>
              <div className="security-badges">{(s.safe ? ['Povratni poziv', 'Potvrda nadređenog', 'Bez reseta MFA preko telefona'] : ['Uloga', 'Hitnost', 'Autoritet', 'Prečica']).map(b => <span key={b} className={s.safe ? 'enabled' : s.revealed ? 'warn' : ''}>{s.safe ? <ShieldCheck size={13} /> : <Info size={13} />}{b}</span>)}</div>
              <button className="primary full-width" onClick={() => patch({ tested: true, revealed: true })}><Play size={15} />{s.safe ? 'Primeni proceduru' : 'Pomozi pozivaocu'}</button><p className="micro-copy">Izmišljeni likovi. Nema pravih poziva ni naloga.</p>
            </>}
          </div>
        </div>
        <div className={`outcome ${result.tone}`} role="status" aria-live="polite">{result.tone === 'good' ? <ShieldCheck size={22} /> : result.tone === 'bad' ? <ShieldX size={22} /> : <Info size={22} />}<div><strong>{result.title}</strong><p>{result.detail}</p></div></div>
        <div className="demo-tools"><button className="text-button" onClick={() => setCodeOpen(true)}><Code2 size={16} />Pokaži kod</button><button className="text-button" aria-expanded={explanation} onClick={() => setExplanation(!explanation)}><Info size={16} />{explanation ? 'Sakrij objašnjenje' : 'Otkrij objašnjenje'}<ChevronDown size={13} /></button><button className="text-button reset-button" onClick={() => { onChange(initialDemo(id)); setExplanation(false); }}><RotateCcw size={15} />Resetuj</button></div>
        {explanation && <div className="explanation reveal"><div><small>SITUACIJA</small><p>{scenario.situation}</p></div><div><small>ŠTA JE POŠLO NAOPAKO?</small><p>{scenario.mistake}</p></div><div><small>KAKO TO POPRAVLJAMO?</small><p>{scenario.fix}</p></div></div>}
      </div>
      {tutorial && <aside className="tutorial-panel"><div className="tutorial-title"><span className="tag violet">KORAK PO KORAK</span><span>{Math.max(0, s.step + 1)} / {scenario.actions.length}</span></div><h3>Prati demonstraciju.</h3><p>Predvidi ishod, pa proveri šta se menja.</p><ol className="tutorial-steps">{scenario.actions.map((action, i) => <li key={action} className={s.step === i ? 'current' : s.step > i ? 'complete' : ''}><button onClick={() => run(i)} aria-current={s.step === i ? 'step' : undefined}><span>{s.step > i ? <Check size={13} /> : i + 1}</span><div><strong>{action}</strong>{s.step === i && <small>{scenario.actionNotes[i]}</small>}</div>{s.step === i && <span className="step-pulse" />}</button></li>)}</ol><button className="primary full-width" onClick={() => run(next)} disabled={s.step === scenario.actions.length - 1}>{s.step === scenario.actions.length - 1 ? <><CheckCheck size={16} />Demonstracija završena</> : <>Izvedi sledeći korak<ArrowRight size={16} /></>}</button><div className="takeaway"><span>JEDNA REČENICA ZA PAMĆENJE</span><p>„{scenario.takeaway}“</p></div></aside>}
    </div>
    <SimulationBanner />
    {codeOpen && <CodeModal id={id} onClose={() => setCodeOpen(false)} />}
  </div>;
}
function KeyRoundIcon() { return <LockKeyhole size={25} />; }
function CodeModal({ id, onClose }: { id: DemoId; onClose: () => void }) {
  const scenario = byId[id];
  return <div className="modal-backdrop" onClick={onClose}><section className="code-modal" role="dialog" aria-modal="true" aria-labelledby="code-title" onClick={e => e.stopPropagation()}><div className="modal-header"><div><div className="eyebrow">KOD KOJI OBJAŠNJAVA IDEJU</div><h2 id="code-title">Isti unos. Druga odluka.</h2></div><button autoFocus className="icon-button" aria-label="Zatvori kod" onClick={onClose}><X /></button></div><p className="muted">Ilustrativni isečci. Prikazani kod se ne izvršava.</p><div className="code-columns">{[{ label: 'Ranjivi obrazac', lines: scenario.vulnerableCode, good: false }, { label: 'Zaštićeni obrazac', lines: scenario.safeCode, good: true }].map(c => <div key={c.label} className={`code-column ${c.good ? 'safe' : 'vulnerable'}`}><h3>{c.good ? <ShieldCheck size={16} /> : <ShieldX size={16} />}{c.label}</h3><pre>{c.lines.map((line, i) => <span key={i}><i>{i+1}</i><code>{line}</code></span>)}</pre></div>)}</div><h3 className="code-explanation-heading">Objašnjenje, redom</h3><ol className="code-line-notes">{scenario.codeNotes.map((n, i) => <li key={n}><span>{i+1}</span>{n}</li>)}</ol><SimulationBanner /></section></div>;
}
