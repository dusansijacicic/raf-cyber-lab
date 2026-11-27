import { useState } from 'react';
import { ArrowRight, BookOpen, Check, CircleAlert, Clock3, Cog, EyeOff, Eye, FileImage, FileText, Globe, HardDrive, Inbox, KeyRound, LockKeyhole, Monitor, Server, ShieldCheck, Ticket, X } from 'lucide-react';
import { alphabetSize, attackers, charsets, formatCombinations, formatDuration, log10Combinations, type BruteTopic, type CharsetId, type ConceptTopic, type FileTopic } from '../data/deepDive';
import '../deep.css';

/* ---------- Pojmovi u uvodu ---------- */
export function ConceptVisual({ topic }: { topic: ConceptTopic }) {
  if (topic === 'session') return <div className="m-concept-art" data-topic="session">
    <ol className="m-concept-steps">
      {[{ icon: KeyRound, title: 'Prijava', text: 'lozinka se šalje jednom' }, { icon: Server, title: 'Server otvara sesiju', text: 'zapis: propusnica → Marko' }, { icon: Ticket, title: 'Propusnica uz svaki klik', text: 'browser je šalje sam, u kolačiću' }].map((s, i) => <li key={s.title} style={{ animationDelay: `${.15 + i * .18}s` }}><span><s.icon size={20} /></span><div><strong>{s.title}</strong><small>{s.text}</small></div></li>)}
    </ol>
    <div className="m-session-journey">
      <div className="m-device"><Monitor size={36} /><strong>Browser</strong><small>Markov uređaj</small></div>
      <Arrow label="ZAHTEV" />
      <div className="m-pass m-concept-ticket"><Ticket size={22} /><small>PROPUSNICA (TOKEN)</small><code>DEMO-TOKEN-123</code><span>važi dok traje sesija</span></div>
      <Arrow label="PROVERA" />
      <div className="m-device"><Server size={36} /><strong>Server</strong><small>„ovo je Marko“</small></div>
    </div>
    <p className="m-concept-analogy"><Ticket size={18} />Kao narukvica na festivalu: obezbeđenje gleda narukvicu, ne lice.</p>
  </div>;
  const flags = [
    { name: 'Secure', icon: LockKeyhole, text: 'Putuje samo šifrovanom (HTTPS) vezom.', tag: 'man-in-the-middle' },
    { name: 'HttpOnly', icon: EyeOff, text: 'JavaScript u stranici ne može da je pročita.', tag: 'krađa iz stranice' },
    { name: 'SameSite', icon: Globe, text: 'Ne ide uz zahteve koje pokreću drugi sajtovi.', tag: 'CSRF' },
    { name: 'Rok + odjava', icon: Clock3, text: 'Ističe i poništava se na serveru.', tag: 'ukradena propusnica' }
  ];
  return <div className="m-concept-art" data-topic="cookie">
    <div className="m-cookie-card"><span>SERVER → BROWSER</span><code>Set-Cookie: session=DEMO-TOKEN-123; {flags.slice(0, 3).map((f, i) => <b key={f.name} style={{ animationDelay: `${.4 + i * .25}s` }}>{f.name === 'SameSite' ? 'SameSite=Lax' : f.name}; </b>)}<b style={{ animationDelay: '1.15s' }}>Max-Age=3600</b></code></div>
    <div className="m-cookie-flags">{flags.map((f, i) => <div key={f.name} style={{ animationDelay: `${.3 + i * .15}s` }}><span><f.icon size={21} /></span><div><strong>{f.name}</strong><p>{f.text}</p></div><small>→ {f.tag}</small></div>)}</div>
  </div>;
}
function Arrow({ label }: { label: string }) { return <div className="m-concept-arrow"><ArrowRight size={20} /><small>{label}</small></div>; }

/* ---------- Brute-force: rečnik, kombinacije, vreme ---------- */
const dictionaryWords = ['123456', 'lozinka', 'qwerty', 'marko', '111111', 'zvezda', 'partizan', 'ljubav', 'beograd', 'iloveyou', 'admin', 'sunce', '2008', 'mama123', 'fudbal', 'dragon'];
const rules = [{ rule: 'iz rečnika', value: 'marko' }, { rule: 'veliko prvo slovo', value: 'Marko' }, { rule: '+ godina', value: 'Marko2008' }, { rule: '+ ! na kraju', value: 'Marko2008!' }];
export function BruteMath({ topic }: { topic: BruteTopic }) {
  if (topic === 'dictionary') return <div className="m-dict-art">
    <div className="m-dict-list" aria-hidden="true"><span className="m-dict-head"><BookOpen size={16} />REČNIK NAPADAČA</span><div className="m-dict-scroll"><div>{[...dictionaryWords, ...dictionaryWords].map((w, i) => <code key={i}>{w}</code>)}</div></div></div>
    <div className="m-dict-rules">
      <span className="m-dict-head">PRAVILA MENJAJU REČ</span>
      {rules.map((r, i) => <div key={r.value} style={{ animationDelay: `${.3 + i * .45}s` }}><small>{r.rule}</small><code>{r.value}</code>{i < rules.length - 1 ? <ArrowRight size={16} /> : <CircleAlert size={18} />}</div>)}
      <div className="m-dict-verdict bad" style={{ animationDelay: '2.2s' }}><CircleAlert size={18} /><span><b>Marko2008!</b> ispunjava pravila „veliko slovo, broj, znak“ — i pada među prvima.</span></div>
      <div className="m-dict-verdict good" style={{ animationDelay: '2.6s' }}><ShieldCheck size={18} /><span><b>konj-baterija-spajalica-oblak</b> — nasumične reči, nema ga ni u jednom spisku.</span></div>
    </div>
  </div>;
  if (topic === 'charset') {
    const rows = [
      { label: 'PIN, 4 cifre', size: 10, len: 4 }, { label: '8 malih slova', size: 26, len: 8 }, { label: '8 znakova: a–z, A–Z, 0–9', size: 62, len: 8 },
      { label: '8 znakova: sve sa tastature', size: 95, len: 8 }, { label: '12 malih slova', size: 26, len: 12 }, { label: '16 malih slova', size: 26, len: 16 }
    ];
    const max = log10Combinations(26, 16);
    return <div className="m-charset-art">
      <div className="m-charset-formula"><span>broj kombinacija</span><b>=</b><span className="m-charset-power">osnova<sup>dužina</sup></span></div>
      <div className="m-charset-chips">{charsets.map(c => <span key={c.id}><strong>{c.size}</strong>{c.label}<small>{c.example}</small></span>)}<span className="sum"><strong>95</strong>sve zajedno</span></div>
      <div className="m-charset-rows">{rows.map((r, i) => { const l = log10Combinations(r.size, r.len); return <div key={r.label} className={r.label === '12 malih slova' ? 'highlight' : ''}><span>{r.label}<code>{r.size}<sup>{r.len}</sup></code></span><i><b style={{ width: `${Math.max(3, l / max * 100)}%`, animationDelay: `${.2 + i * .15}s` }} /></i><strong>{formatCombinations(l)}</strong></div>; })}</div>
      <p className="m-charset-note"><Check size={16} />12 malih slova ima više kombinacija od 8 znakova sa celom tastaturom. Dužina pobeđuje komplikovanost.</p>
    </div>;
  }
  return <CrackCalculator />;
}
// Rečnik sa pravilima: oko 100.000 kandidata pre nego što se pogodi predvidljiva lozinka.
const DICTIONARY_LOG10 = 5;
function CrackCalculator() {
  const [selected, setSelected] = useState<CharsetId[]>(['lower', 'upper', 'digits']);
  const [length, setLength] = useState(8);
  const [inDictionary, setInDictionary] = useState(false);
  const size = alphabetSize(selected);
  const log10 = inDictionary ? DICTIONARY_LOG10 : log10Combinations(size, length);
  const toggle = (id: CharsetId) => setSelected(s => s.includes(id) ? (s.length > 1 ? s.filter(x => x !== id) : s) : [...s, id]);
  return <div className="m-crack-art">
    <div className="m-crack-controls">
      <div className="m-crack-sets" role="group" aria-label="Skup znakova">{charsets.map(c => <button key={c.id} aria-pressed={selected.includes(c.id)} className={selected.includes(c.id) ? 'on' : ''} onClick={() => toggle(c.id)} disabled={inDictionary}><strong>{c.size}</strong>{c.label}</button>)}</div>
      <label className="m-crack-length"><span>Dužina</span><input type="range" min={4} max={20} value={length} onChange={e => setLength(Number(e.target.value))} disabled={inDictionary} aria-label="Dužina lozinke" /><b>{length}</b></label>
      <label className={`m-crack-dict ${inDictionary ? 'on' : ''}`}><input type="checkbox" checked={inDictionary} onChange={e => setInDictionary(e.target.checked)} /><BookOpen size={16} />Lozinka je u rečniku (npr. Marko2008!)</label>
    </div>
    <div className="m-crack-summary">{inDictionary ? <>Rečnik sa pravilima: <b>≈ 100.000 kandidata</b> — dužina i znakovi više ne pomažu</> : <>Osnova <b>{size}</b> na stepen <b>{length}</b> = <b>{formatCombinations(log10)}</b> kombinacija</>}</div>
    <div className="m-crack-rows">{attackers.map(a => { const t = formatDuration(log10 - Math.log10(a.perSecond)); return <div key={a.id} className={`lvl-${t.level}`}><div><strong>{a.label}</strong><small>{a.detail}</small></div><b key={t.text}>{t.text}</b></div>; })}</div>
    <small className="m-crack-note">Najgori slučaj: isprobane sve kombinacije; u proseku upola brže. Brzine su zaokružene procene.</small>
  </div>;
}

/* ---------- Fajlovi: anatomija i put ---------- */
const files = [
  { name: 'fotografija', ext: '.jpg', claimed: 'image/jpeg', bytes: ['FF', 'D8', 'FF', 'E0', '00', '10', '4A', '46'], ascii: 'ÿØÿà··JF', verdict: 'JPEG slika', ok: true, icon: FileImage },
  { name: 'dokument', ext: '.pdf', claimed: 'application/pdf', bytes: ['25', '50', '44', '46', '2D', '31', '2E', '37'], ascii: '%PDF-1.7', verdict: 'PDF — nije slika', ok: true, icon: FileText },
  { name: 'sumnjivi_fajl', ext: '.jpg', claimed: 'image/jpeg', bytes: ['3C', '68', '74', '6D', '6C', '3E', '3C', '73'], ascii: '<html><s', verdict: 'HTML stranica, ne slika', ok: false, icon: CircleAlert }
];
const signature = 4;
export function FileDeep({ topic }: { topic: FileTopic }) {
  if (topic === 'anatomy') return <div className="m-anatomy-art">
    <div className="m-anatomy-head"><span>IME I OZNAKA · šalje korisnik</span><span>PRVI BAJTOVI · stvarni sadržaj</span></div>
    {files.map((f, i) => <div key={f.name} className={`m-anatomy-row ${f.ok ? '' : 'bad'}`} style={{ animationDelay: `${.15 + i * .3}s` }}>
      <div className="m-anatomy-label"><f.icon size={24} /><div><strong>{f.name}<em>{f.ext}</em></strong><small>{f.claimed}</small></div></div>
      <div className="m-anatomy-bytes"><code>{f.bytes.map((b, j) => <span key={j} className={j < signature ? 'sig' : ''} style={{ animationDelay: `${.4 + i * .3 + j * .07}s` }}>{b}</span>)}</code><small>{f.ascii}</small></div>
      <div className="m-anatomy-verdict">{f.ok ? <Check size={18} /> : <X size={18} />}{f.verdict}</div>
    </div>)}
    <p className="m-anatomy-note"><ShieldCheck size={17} />Nalepnicu piše pošiljalac. Bajtove ne može da sakrije — ali ni ispravan potpis ne dokazuje da je ostatak fajla bezopasan.</p>
  </div>;
  const stations = [
    { icon: Inbox, title: 'Prijem', risk: '10 GB ili milion fajlova → pun disk', fix: 'ograničenje veličine i broja' },
    { icon: Cog, title: 'Obrada', risk: 'greška u biblioteci za sličice (ImageTragick, 2016)', fix: 'ažurne biblioteke, izolacija, ponovno kodiranje' },
    { icon: HardDrive, title: 'Čuvanje', risk: 'folder koji server izvršava · ime sa ../', fix: 'novo ime, van webroot-a, bez izvršavanja' },
    { icon: Eye, title: 'Prikaz', risk: 'HTML ili SVG pokrene skriptu kod drugih', fix: 'preuzimanje sa posebne adrese, ne kao stranica' }
  ];
  return <div className="m-journey-art">
    <div className="m-journey-track" aria-hidden="true"><span className="m-journey-file"><FileImage size={18} /></span></div>
    <div className="m-journey-stations">{stations.map((s, i) => <div key={s.title} style={{ animationDelay: `${.2 + i * .2}s` }}>
      <span className="m-journey-icon"><s.icon size={24} /><b>{i + 1}</b></span><strong>{s.title}</strong>
      <p className="risk"><CircleAlert size={15} />{s.risk}</p><p className="fix"><ShieldCheck size={15} />{s.fix}</p>
    </div>)}</div>
  </div>;
}
