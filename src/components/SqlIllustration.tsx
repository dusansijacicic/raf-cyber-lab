import { Check, Database, ShieldCheck, ShieldX } from 'lucide-react';
import { profiles } from '../data/scenario';
import { SQL_SOURCES, SQL_TABLE, SQL_TEST_INPUT } from '../data/sqlDemo';
import '../sql.css';

export function SqlQueryIllustration({ input, safe, story = false }: { input: string; safe: boolean; story?: boolean }) {
  const injected = input === SQL_TEST_INPUT && !safe;
  return <div className={`sql-query-illustration ${story ? 'm-query' : 'query-block'} ${injected ? 'mixed query-mixed' : ''}`}>
    <div><Database size={15} /><span>{safe ? 'FIKSNA NAREDBA + PARAMETAR' : injected ? 'ILUSTRACIJA DVE NAREDBE' : 'ILUSTRACIJA SQL UPITA'}</span></div>
    <code><span className="sql-select-statement"><b>SELECT</b> * <b>FROM</b> {SQL_TABLE}<br /><b>WHERE</b> username = {safe ? <mark className="sql-placeholder">?</mark> : <mark>'{injected ? 'marko15' : input}'</mark>}{injected && <em className="sql-semicolon">;</em>}</span>{injected && <><span className="sql-drop-statement"><b>DROP TABLE</b> {SQL_TABLE}<em className="sql-semicolon">;</em></span><span className="sql-trailing-comment">--'</span></>}</code>
    {safe && <div className="sql-bound-parameter"><ShieldCheck size={16} /><span>Parametar: <code>{input}</code></span><Check size={17} /></div>}
    {injected && <div className="sql-command-legend"><span>1 · Pretraga</span><span>2 · Pokušaj uklanjanja tabele</span></div>}
    <small>SQL se ne izvršava. Više naredbi i DROP zavise od drajvera, podešavanja i prava. <a href={SQL_SOURCES[1].url} target="_blank" rel="noopener noreferrer">Primer: sqlite3.execute() ↗</a></small>
  </div>;
}

export function SqlTableIllustration({ removed, compact = false }: { removed: boolean; compact?: boolean }) {
  return <section className={`sql-table-illustration ${removed ? 'removed' : 'preserved'} ${compact ? 'compact' : ''}`} data-state={removed ? 'removed' : 'intact'} aria-label="Stanje izmišljene tabele u simulaciji">
    <header>{removed ? <ShieldX size={20} /> : <ShieldCheck size={20} />}<div><strong>{removed ? 'Model: tabela je uklonjena' : 'Tabela je sačuvana'}</strong><code>{SQL_TABLE}</code></div><span>{removed ? 'DROP TABLE' : '3 IZMIŠLJENA ZAPISA'}</span></header>
    {removed ? <div className="sql-missing-table"><Database size={27} /><p><strong>demo_users više ne postoji u modelu.</strong><span>Ovo nije prazna tabela — DROP predstavlja uklanjanje cele tabele.</span></p></div> : <table><thead><tr><th scope="col">id</th><th scope="col">username</th>{!compact && <th scope="col">ime</th>}</tr></thead><tbody>{profiles.map(p => <tr key={p.id}><td>{p.id}</td><td>{p.username}</td>{!compact && <td>{p.name}</td>}</tr>)}</tbody></table>}
  </section>;
}
