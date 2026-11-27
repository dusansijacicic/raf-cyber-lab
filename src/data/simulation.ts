import { type DemoId, profiles } from './scenario';
import { SQL_TEST_INPUT } from './sqlDemo';
export const TEST_SQL = SQL_TEST_INPUT;
export const TEST_COMMENT = '<script>DEMO: samo tekst, bez izvršavanja</script>';
export type DemoState = { safe: boolean; step: number; input: string; selected: number; tested: boolean; attempts: number; revealed: boolean };
export function initialDemo(id?: DemoId): DemoState { return { safe: false, step: -1, input: 'marko15', selected: id === 'upload' ? 0 : 15, tested: false, attempts: 0, revealed: false }; }
export function sqlTableRemoved(state: DemoState): boolean { return state.tested && !state.safe && state.input === TEST_SQL; }
export function performStep(id: DemoId, index: number, current: DemoState): DemoState {
  const s = { ...current, step: index };
  switch (id) {
    case 'sql':
      if (index === 0) Object.assign(s, { input: 'marko15', tested: true, safe: false });
      if (index === 1) Object.assign(s, { input: TEST_SQL, tested: false });
      if (index === 2) s.tested = true;
      if (index === 3) Object.assign(s, { safe: true, tested: false });
      if (index === 4) s.tested = true;
      break;
    case 'idor':
      Object.assign(s, { selected: index === 0 ? 15 : 16, safe: index >= 2, tested: true }); break;
    case 'xss':
      if (index === 0) Object.assign(s, { input: 'Super ideja za školski projekat!', tested: true, safe: false });
      if (index === 1) Object.assign(s, { input: TEST_COMMENT, tested: false });
      if (index === 2) s.tested = true;
      if (index === 3) Object.assign(s, { safe: true, tested: false });
      if (index === 4) s.tested = true;
      break;
    case 'brute': Object.assign(s, { safe: index >= 2, tested: index === 1 || index === 3, attempts: 0 }); break;
    case 'csrf': Object.assign(s, { safe: index >= 2, tested: index === 1 || index === 3 }); break;
    case 'upload':
      Object.assign(s, { selected: index === 0 ? 0 : 2, safe: index >= 3, tested: [0, 2, 4].includes(index) }); break;
    case 'phishing': Object.assign(s, { safe: index >= 2, tested: index > 0, revealed: index > 0 }); break;
    case 'session': Object.assign(s, { safe: index >= 2, tested: index === 1 || index === 3 }); break;
  }
  return s;
}
export function resultFor(id: DemoId, state: DemoState): { tone: 'good' | 'bad' | 'neutral'; title: string; detail: string } {
  if (!state.tested) return { tone: 'neutral', title: 'Spremno za demonstraciju', detail: 'Izaberi primer ili prati korake tutorijala.' };
  const s = state;
  switch (id) {
    case 'sql':
      if (s.input !== TEST_SQL) return { tone: 'neutral', title: profiles.some(p => p.username === s.input) ? 'Očekivani rezultat' : 'Nema rezultata', detail: 'Normalan podatak ne menja strukturu upita.' };
      return s.safe ? { tone: 'good', title: 'Tabela je sačuvana — unos je samo podatak', detail: 'Ceo tekst, uključujući ; i DROP TABLE, ostaje vrednost parametra. Nema poklapanja za to korisničko ime.' } : { tone: 'bad', title: 'Simulacija: tabela demo_users je uklonjena', detail: 'Model prikazuje moguću posledicu dodatne DROP TABLE naredbe, ako drajver dozvoljava više naredbi i nalog ima potrebna prava. SQL se ne izvršava.' };
    case 'idor':
      if (s.selected === 15) return { tone: 'good', title: '200 — Sopstveni profil', detail: 'Marko ima pravo da vidi svoje izmišljene podatke.' };
      return s.safe ? { tone: 'good', title: '403 — Nemate ovlašćenje', detail: 'Server ne daje pristup tuđem privatnom profilu.' } : { tone: 'bad', title: 'Simulirano neovlašćeno čitanje', detail: 'Marko vidi tuđi privatni profil bez odgovarajuće dozvole.' };
    case 'xss':
      return s.input.includes('<') && !s.safe ? { tone: 'bad', title: 'Komentar je pogrešno tretiran kao kod', detail: 'Kontrolisana animacija. Uneti tekst se ovde nikada ne izvršava.' } : { tone: 'good', title: 'Komentar je prikazan kao tekst', detail: 'Tekstualno prikazivanje čuva sadržaj kao podatak.' };
    case 'brute': return s.safe ? { tone: 'good', title: 'Ograničenje + dodatna provera', detail: 'Posle trećeg demo pokušaja uključuje se vremensko ograničenje.' } : { tone: 'bad', title: 'Ponavljanje bez ograničenja', detail: 'Tačno pet fiksnih događaja — bez pogađanja pravih lozinki.' };
    case 'csrf': return s.safe ? { tone: 'good', title: 'Zahtev odbijen — token ne odgovara', detail: 'Postavka ostaje „Privatno“. Poeni ostaju 100.' } : { tone: 'bad', title: 'Neželjena promena prihvaćena', detail: 'Lokalna postavka je promenjena u „Javno“. Poeni ostaju 100.' };
    case 'upload':
      if (s.selected === 0) return { tone: 'good', title: 'Provera prošla', detail: 'Virtuelna fotografija: JPEG sadržaj, 240 KB. Bezbedno skladištenje.' };
      if (s.selected === 1) return { tone: 'good', title: 'Format nije dozvoljen za fotografiju', detail: 'PDF je dokument, a ovo mesto očekuje sliku.' };
      return s.safe ? { tone: 'good', title: 'Odbijeno — sadržaj nije JPEG', detail: 'Naziv i prijavljeni MIME nisu dovoljni. Puna provera je odbila fajl.' } : { tone: 'bad', title: 'Pogrešno prihvaćen .jpg', detail: 'Proverena je samo ekstenzija; ilustrovani sadržaj se ne poklapa.' };
    case 'phishing': return s.safe ? { tone: 'good', title: 'Izabran je poznat kanal', detail: 'Obaveštenje se proverava nezavisno, u poznatoj aplikaciji.' } : { tone: 'bad', title: 'Pronađena su tri upozorenja', detail: 'Neočekivan domen, neočekivana poruka i pritisak da se reaguje hitno.' };
    case 'session': return s.safe ? { tone: 'good', title: 'Demo sesija je poništena', detail: 'Stara propusnica više ne važi u modelu. Ostali slojevi smanjuju rizik.' } : { tone: 'bad', title: 'Rizik korišćenja tuđe propusnice', detail: 'Prikazana je samo konceptualna posledica. DEMO-TOKEN-123 nije pravi token.' };
  }
}
