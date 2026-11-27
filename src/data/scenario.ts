import transcript from './transcript.json';
import sqlPresenter from './sqlPresenter.json';
import { SQL_DRIVER_NOTE } from './sqlDemo';

export type DemoId = 'sql' | 'idor' | 'xss' | 'brute' | 'csrf' | 'upload' | 'phishing' | 'session';
export type SlideId = 'intro' | 'architecture' | DemoId | 'quick' | 'quiz' | 'outro';
export type Duration = 30 | 50;
export type NoteBlock = { kind: string; text: string };
export type Scenario = {
  id: DemoId; title: string; subtitle: string; category: string; color: string;
  question: string; situation: string; mistake: string; fix: string; takeaway: string;
  actions: string[]; actionNotes: string[]; vulnerableCode: string[]; safeCode: string[];
  codeNotes: string[]; transcriptId: keyof typeof transcript;
};

export const scenarios: Scenario[] = [
  {
    id: 'sql', title: 'SQL injection', subtitle: 'Kad podatak postane naredba.', category: 'KORISNIČKI UNOS', color: 'violet',
    question: 'Šta ako iza ; stigne DROP TABLE umesto korisničkog imena?',
    situation: 'Školski portal pretražuje korisnike. Običan unos pronalazi Marka. Ali programer je spojio podatak i SQL naredbu.',
    mistake: 'Spajanje unosa i SQL-a omogućava pokušaj dodavanja druge naredbe iza ;. Model ilustruje uklanjanje tabele pomoću DROP TABLE, pod pretpostavkom da drajver i prava to dozvoljavaju.',
    fix: 'Parametrizovani upit zadržava ceo unos kao vrednost. Nalog baze dobija samo neophodna prava, a dozvole korisnika proveravaju se zasebno.',
    takeaway: 'Korisnički unos je podatak, a ne naredba.',
    actions: ['Pronađi Marka', 'Prikaži test unos', 'Prikaži simulirani ishod', 'Uključi zaštitu', 'Ponovi isti test'],
    actionNotes: ['Pretraži marko15. Dobijamo očekivani profil.', 'Pokaži završetak navodnika, ; i dodatni DROP TABLE demo_users. Sve je samo tekst.', 'Prikaži model uklonjene tabele. Naglasi da u stvarnosti ishod zavisi od drajvera i prava naloga baze.', 'Razdvoji fiksnu naredbu i vrednost parametra.', 'Ceo isti unos ostaje tekst. Nema pronađenog korisnika, ali tabela ostaje sačuvana.'],
    vulnerableCode: ['# Ilustracija — ne izvršava se', 'query = (', '  "SELECT * FROM demo_users WHERE username = \'"', '  + username + "\'"', ')', '# Model: SELECT ...; DROP TABLE demo_users; --'],
    safeCode: ['# Konceptualni Python sqlite3 obrazac', 'cursor.execute(', '  "SELECT * FROM demo_users WHERE username = ?",', '  (username,)', ')'],
    codeNotes: ['Prva ilustracija spaja tekst i dopušta pokušaj ubacivanja dodatne naredbe iza ;.', SQL_DRIVER_NOTE, 'Znak ? predstavlja parametar; sintaksa zavisi od drajvera. Cela vrednost, sa DROP tekstom, prosleđuje se odvojeno.', 'Nalog aplikacije treba da ima samo potrebna prava u bazi; ne dodeljuj pravo uklanjanja tabela bez potrebe.', 'Parametrizacija ne zamenjuje autorizaciju. U ovom primeru nema stvarne baze ni izvršavanja SQL-a.'], transcriptId: 'D3'
  },
  {
    id: 'idor', title: 'IDOR', subtitle: 'Jedan broj. Tuđi privatni profil.', category: 'KONTROLA PRISTUPA', color: 'blue',
    question: 'Marko promeni id=15 u id=16. Šta se dogodi?',
    situation: 'Prijavljen si kao Marko. Adresa profila sadrži broj 15. Anin profil je privatan, a njegov broj je 16.',
    mistake: 'Provereno je samo da je korisnik prijavljen. Nije provereno da li sme da pročita traženi privatni profil.',
    fix: 'Server proverava pravo na konkretan resurs pri svakom zahtevu. Skrivanje identifikatora nije kontrola pristupa.',
    takeaway: 'Prijava kaže ko si. Dozvola kaže šta smeš.',
    actions: ['Otvori svoj profil', 'Promeni ID na 16', 'Uključi zaštitu', 'Ponovi pristup'],
    actionNotes: ['Marko je prijavljen i vidi svoje izmišljene podatke.', 'Traži glasanje, zatim pokaži simulirani Anin privatni profil.', 'Objasni razliku: autentikacija i autorizacija.', 'Prikaži 403. Markov sopstveni profil i dalje je dostupan.'],
    vulnerableCode: ['// Proverava se samo prijava', 'if (session.isLoggedIn) {', '  showProfile(requestedProfileId);', '}'],
    safeCode: ['// Provera prava na konkretan profil', 'if (session.userId !== requestedProfileId', '    && !session.isAdmin) {', '  return { status: 403 };', '}'],
    codeNotes: ['Identitet korisnika dolazi iz pouzdane sesije.', 'Traženi profil mora da pripada tom korisniku, osim ako pravila dozvoljavaju drugačije.', 'Ako nema ovlašćenja, server odbija zahtev.', 'Tuđi javni profil nije sam po sebi propust; ovde su profili privatni.'], transcriptId: 'D4'
  },
  {
    id: 'xss', title: 'XSS', subtitle: 'Komentar koji želi da bude kod.', category: 'PRIKAZIVANJE SADRŽAJA', color: 'pink',
    question: 'Da li svaki komentar treba prikazati kao aktivan HTML?',
    situation: 'Na izmišljenoj mreži SkolaNet neko ostavlja komentar koji liči na HTML i skriptu.',
    mistake: 'Nebezbedna implementacija mogla bi da protumači tuđi komentar kao aktivan sadržaj. Ovde samo animiramo posledicu.',
    fix: 'Prikaži komentar kao tekst, uz kodiranje za odgovarajući kontekst. Kada je HTML potreban, potrebna je pažljiva sanitizacija. CSP je dodatni sloj.',
    takeaway: 'Tekst iz komentara mora da ostane tekst.',
    actions: ['Pošalji običan komentar', 'Prikaži test komentar', 'Simuliraj nebezbedan prikaz', 'Uključi zaštitu', 'Prikaži isti tekst'],
    actionNotes: ['Prikaži normalan tok komentarisanja.', 'Pokaži uzorak koji liči na kod. Ne izvršava se.', 'Kontrolisana poruka prikazuje model posledice.', 'Uključi tekstualno prikazivanje.', 'Isti komentar pojavljuje se doslovno, sa svim oznakama.'],
    vulnerableCode: ['// Konceptualna greška:', '// tuđi komentar se tretira kao', '// aktivan HTML umesto kao tekst'],
    safeCode: ['// React tekstualno interpoliranje', 'function Comment({ comment }) {', '  return <p>{comment}</p>;', '}'],
    codeNotes: ['React ovde prikazuje vrednost kao tekst.', 'Oznake iz komentara postaju vidljiv sadržaj.', 'U aplikaciji nema izvršavanja unetih skripti.', 'Način zaštite zavisi od konteksta u koji se podatak ubacuje.'], transcriptId: 'D5'
  },
  {
    id: 'brute', title: 'Brute-force', subtitle: 'Šta ako pokušavam opet i opet?', category: 'ZAŠTITA PRIJAVLJIVANJA', color: 'orange',
    question: 'Da li je dovoljno reći „pogrešna lozinka“ — neograničeno?',
    situation: 'Izmišljeni nalog marko15 prima pet unapred određenih pokušaja prijave. Lozinke se ne prikazuju niti čuvaju.',
    mistake: 'Nema ograničenja ponavljanja pokušaja. Credential stuffing dodatno koristi akreditive procurele sa drugih mesta.',
    fix: 'Ograniči učestalost, uvedi vremensko usporavanje i dodatnu proveru identiteta (MFA). Izbegavaj trajno zaključavanje koje može ugroziti dostupnost.',
    takeaway: 'Zaštiti prijavu i od ponavljanja pokušaja.',
    actions: ['Prikaži demo nalog', 'Pokreni 5 pokušaja', 'Aktiviraj ograničenje', 'Ponovi 5 pokušaja'],
    actionNotes: ['Objasni razliku između brute-force i credential stuffing.', 'Animacija prikazuje tačno pet lokalnih događaja.', 'Uvedi ograničenje i dodatnu proveru.', 'Prva tri pokušaja su odbijena; četvrti i peti su usporeni. Nema mrežnih zahteva.'],
    vulnerableCode: ['// Konceptualni model bez ograničenja', 'onAttempt(() => checkCredentials());', '// Svaki sledeći pokušaj se obrađuje'],
    safeCode: ['// Ilustrativna politika zaštite', 'if (tooManyRecentAttempts(account)) {', '  return { status: 429, retryLater: true };', '}', 'requireAdditionalVerificationWhenNeeded();'],
    codeNotes: ['Meri se učestalost u vremenskom prozoru.', 'Pravila treba prilagoditi riziku i dostupnosti.', '429 označava previše zahteva; ovo je samo model.', 'MFA pruža dodatnu proveru, a ne magičnu garanciju.'], transcriptId: 'D6'
  },
  {
    id: 'csrf', title: 'CSRF', subtitle: 'Prijavljen si. Ali zahtev nije tvoj.', category: 'NAMERA KORISNIKA', color: 'blue',
    question: 'Da li prijavljen korisnik zaista želi svaki zahtev iz browsera?',
    situation: 'Marko je prijavljen u izmišljenu igru i ima 100 poena. Nepouzdana stranica pokušava da promeni postavku profila.',
    mistake: 'Model proverava sesiju, ali ne proverava da li je zahtev očekivan i odobren.',
    fix: 'CSRF token i odgovarajuća SameSite politika su slojevi odbrane. Zaštita zavisi od načina prijavljivanja i slanja zahteva.',
    takeaway: 'Prijava ne dokazuje nameru za svaku radnju.',
    actions: ['Prikaži dve stranice', 'Simuliraj neželjeni zahtev', 'Uključi CSRF zaštitu', 'Ponovi zahtev'],
    actionNotes: ['Levo je SkolaNet, desno nepouzdana stranica.', 'Lokalna postavka se menja bez namere korisnika.', 'Vrati prvobitnu postavku i uključi proveru tokena.', 'Token se ne poklapa: zahtev se odbija, stanje ostaje isto.'],
    vulnerableCode: ['// Pogrešno: dovoljna je samo sesija', 'if (session.isLoggedIn) {', '  changeProfileSetting();', '}'],
    safeCode: ['// Konceptualni model', 'if (!validCsrfToken(request)) {', '  return { status: 403 };', '}', '// SameSite je dodatni sloj zaštite'],
    codeNotes: ['Promena stanja zahteva odgovarajuće provere.', 'Token mora odgovarati očekivanom zahtevu.', 'Neispravan zahtev ne menja podatke.', 'Ovde se sve odvija isključivo u lokalnom stanju.'], transcriptId: 'D9.1'
  },
  {
    id: 'upload', title: 'File upload', subtitle: 'Da li je .jpg stvarno fotografija?', category: 'VIRTUALNE DATOTEKE', color: 'orange',
    question: 'Da li su tri slova na kraju imena dovoljna provera?',
    situation: 'Portal očekuje fotografiju. Izaberi jednu od tri virtuelne datoteke i uporedi naziv sa ilustrovanim sadržajem.',
    mistake: 'Aplikacija veruje samo ekstenziji. Naziv i prijavljeni MIME tip mogu da budu pogrešni.',
    fix: 'Proveri dozvoljeni format, stvarni sadržaj i veličinu. Dodeli novo ime, skladišti bezbedno i zabrani izvršavanje.',
    takeaway: 'Ime datoteke nije dokaz njenog sadržaja.',
    actions: ['Proveri fotografiju', 'Izaberi sumnjivi_fajl.jpg', 'Proveri samo ekstenziju', 'Uključi zaštitu', 'Ponovi punu proveru'],
    actionNotes: ['Prava virtuelna fotografija prolazi.', 'Naziv izgleda očekivano, ali ilustrovani sadržaj se ne poklapa.', 'Ranjivi model pogrešno prihvata datoteku.', 'Uključi proveru sadržaja i skladištenja.', 'Zaštićeni model odbija nepodudaran sadržaj.'],
    vulnerableCode: ['// Nepotpuna provera', 'if (file.name.endsWith(".jpg")) {', '  accept(file);', '}'],
    safeCode: ['// Konceptualna višeslojna provera', 'validateAllowedFormatAndContent(file);', 'enforceSizeLimit(file);', 'storeWithRandomNameOutsideExecutablePaths();'],
    codeNotes: ['Dozvoljeni format i sadržaj moraju da se poklapaju.', 'Veličina se ograničava na serveru.', 'Novo ime sprečava oslanjanje na korisnički naziv.', 'Nijedna prava datoteka se ovde ne prima niti izvršava.'], transcriptId: 'D9.2'
  },
  {
    id: 'phishing', title: 'Phishing', subtitle: 'Poznat izgled. Pogrešna adresa.', category: 'DRUŠTVENI INŽENJERING', color: 'pink',
    question: 'Poruka kaže „nalog se gasi za 10 minuta“. Da li žuriš?',
    situation: 'Dve kartice nose izmišljeni naziv SkolaNet. Jedna poruka traži hitnu prijavu preko neočekivane adrese.',
    mistake: 'Poznat izgled i osećaj hitnosti mogu da navedu osobu da poveruje nepouzdanoj poruci.',
    fix: 'Proveri domen i kontekst. Otvori poznatu aplikaciju nezavisno od poruke. MFA smanjuje neke rizike, ali ne zamenjuje oprez.',
    takeaway: 'Zastani. Proveri adresu. Otvori poznat kanal.',
    actions: ['Uporedi dve kartice', 'Otkrij znake upozorenja', 'Uključi proveru', 'Izaberi poznat kanal'],
    actionNotes: ['Traži od publike da pogleda domene.', 'Istakni neočekivani domen i pritisak da se reaguje odmah.', 'Pređi u zaštićen način razmišljanja.', 'Ilustruj nezavisno otvaranje poznate aplikacije. Ne otvara se spoljašnji sajt.'],
    vulnerableCode: ['// Rizična odluka korisnika', '// Poznat izgled + hitna poruka', '// → slepo poverenje u link'],
    safeCode: ['// Provera pre postupanja', '// 1. Proveri domen i očekivani kontekst', '// 2. Otvori poznatu aplikaciju nezavisno', '// 3. Proveri obaveštenje; koristi MFA'],
    codeNotes: ['Domen je važniji od logotipa.', 'Pritisak i neočekivana poruka su upozorenja.', 'Nema login forme ni prikupljanja podataka.', 'Sve adrese u primeru su tekstualne ilustracije.'], transcriptId: 'D9.3'
  },
  {
    id: 'session', title: 'Sesije', subtitle: 'Digitalna propusnica za svaki klik.', category: 'ZAŠTITA SESIJE', color: 'violet',
    question: 'Zašto ne ukucavaš lozinku za svaku novu stranicu?',
    situation: 'Browser poseduje izmišljenu propusnicu DEMO-TOKEN-123. Server pomoću sesije pamti prijavljenog korisnika.',
    mistake: 'Neovlašćeni posednik važeće sesije mogao bi biti pogrešno prepoznat kao prijavljeni korisnik.',
    fix: 'HTTPS, HttpOnly, Secure i odgovarajući SameSite, ograničen vek, rotacija i serversko poništavanje sesije pri odjavi smanjuju određene rizike.',
    takeaway: 'Zaštiti i način na koji aplikacija pamti prijavu.',
    actions: ['Prikaži put sesije', 'Simuliraj kompromitovanu sesiju', 'Aktiviraj zaštitne mere', 'Poništi demo sesiju'],
    actionNotes: ['Objasni privremenu digitalnu propusnicu.', 'Simuliraj rizik korišćenja iste propusnice.', 'Objasni svrhu svakog sloja. SameSite prvenstveno ograničava cross-site slanje.', 'Stara demonstraciona propusnica više nije važeća u modelu.'],
    vulnerableCode: ['// Konceptualni rizik', '// Važeća kompromitovana propusnica', '// → neovlašćeno korišćenje sesije'],
    safeCode: ['// Slojevi zaštite sesije', '// HTTPS + HttpOnly + Secure + SameSite', '// Ograničen vek i rotacija po potrebi', '// Odjava → poništavanje na serveru'],
    codeNotes: ['HTTPS štiti komunikacioni kanal.', 'HttpOnly ograničava pristup kolačiću iz skripti; Secure zahteva HTTPS.', 'SameSite je pomoć pri ograničavanju cross-site zahteva.', 'Mere ne čine već kompromitovanu važeću sesiju automatski bezopasnom; poništavanje je važno.'], transcriptId: 'D9.4'
  }
];

export const byId = Object.fromEntries(scenarios.map(s => [s.id, s])) as Record<DemoId, Scenario>;
export const profiles = [
  { id: 15, username: 'marko15', name: 'Marko Petrović', initials: 'MP', className: 'II-3', message: 'Dogovor za školski projekat', grade: 'Informatika · 5' },
  { id: 16, username: 'ana16', name: 'Ana Jovanović', initials: 'AJ', className: 'II-1', message: 'Priprema za sekciju robotike', grade: 'Matematika · 4' },
  { id: 17, username: 'jovana17', name: 'Jovana Nikolić', initials: 'JN', className: 'III-2', message: 'Vežba za školsko takmičenje', grade: 'Fizika · 5' }
];
export type Slide = { id: SlideId; title: string; startMinute: number; durationMinutes: number; label: string; extendedOnly: boolean };
export function getPlan(duration: Duration): Slide[] {
  const core: Slide[] = [
    { id: 'intro', title: 'Jedan klik do problema', startMinute: 0, durationMinutes: 3, label: 'UVOD', extendedOnly: false },
    { id: 'architecture', title: 'Iza jednog klika', startMinute: 3, durationMinutes: 3, label: 'KAKO RADI VEB', extendedOnly: false },
    { id: 'sql', title: 'SQL injection', startMinute: 6, durationMinutes: 6, label: 'DEMO 01', extendedOnly: false },
    { id: 'idor', title: 'IDOR', startMinute: 12, durationMinutes: 5, label: 'DEMO 02', extendedOnly: false },
    { id: 'xss', title: 'XSS', startMinute: 17, durationMinutes: 4, label: 'DEMO 03', extendedOnly: false },
    { id: 'brute', title: 'Brute-force', startMinute: 21, durationMinutes: 3, label: 'DEMO 04', extendedOnly: false }
  ];
  if (duration === 30) core.push({ id: 'quick', title: 'Još četiri ugla bezbednosti', startMinute: 24, durationMinutes: 2, label: 'BRZI PREGLED', extendedOnly: false });
  else scenarios.slice(4).forEach((s, i) => core.push({ id: s.id, title: s.title, startMinute: 24 + i * 5.5, durationMinutes: 5.5, label: `DEMO 0${i+5}`, extendedOnly: true }));
  core.push({ id: 'quiz', title: 'Tvoj red. Šta si zapamtio?', startMinute: duration - 4, durationMinutes: 2.5, label: 'MINI-KVIZ', extendedOnly: false });
  core.push({ id: 'outro', title: 'Sada znaš gde da gledaš.', startMinute: duration - 1.5, durationMinutes: 1.5, label: 'ZA KRAJ', extendedOnly: false });
  return core;
}
export function getNotes(id: SlideId): NoteBlock[] {
  if (id === 'sql') return sqlPresenter.blocks;
  if (id in byId) return transcript[byId[id as DemoId].transcriptId].blocks;
  const map = { intro: 'D1', architecture: 'D2', quick: 'D7', quiz: 'D8', outro: 'D8' } as const;
  const blocks = transcript[map[id as keyof typeof map]].blocks;
  if (id === 'quiz' || id === 'outro') {
    const split = blocks.findIndex(b => b.text.includes('Pređi na završni slajd'));
    return id === 'quiz' ? blocks.slice(0, split) : blocks.slice(split);
  }
  return blocks;
}
export function formatMinute(minute: number) {
  return `${Math.floor(minute).toString().padStart(2, '0')}:${Math.round((minute % 1) * 60).toString().padStart(2, '0')}`;
}
export const questions = [
  { title: 'Da li svako ko je prijavljen sme da vidi sve privatne profile?', options: ['Da, prijava je dovoljna.', 'Ne, potrebna je dozvola za taj profil.', 'Da, ako zna broj profila.'], correct: 1, explanation: 'Autentikacija utvrđuje ko si. Autorizacija proverava šta smeš da uradiš nad konkretnim resursom.' },
  { title: 'Šta čuva strukturu SQL upita od korisničkog unosa?', options: ['Sakriveno dugme za pretragu.', 'Duže korisničko ime.', 'Parametrizovani upiti.'], correct: 2, explanation: 'Struktura upita i korisničke vrednosti prosleđuju se odvojeno. Parametrizacija ne zamenjuje autorizaciju.' },
  { title: 'Da li neproveren komentar treba prikazati kao aktivan HTML?', options: ['Ne. Prikaži ga bezbedno kao tekst.', 'Da, svaki komentar je bezopasan.', 'Da, ako je korisnik prijavljen.'], correct: 0, explanation: 'U ovom kontekstu komentar ostaje tekst. Ne sme automatski postati aktivan HTML ili JavaScript.' },
  { title: 'Da li HTTPS automatski rešava sve propuste aplikacije?', options: ['Da, katanac rešava sve.', 'Ne. Štiti kanal, ali ne logičke greške.', 'Da, ako je sajt nov.'], correct: 1, explanation: 'HTTPS štiti komunikacioni kanal. Pogrešna kontrola pristupa i druge greške u logici i dalje mogu postojati.' },
  { title: 'Da li je u redu testirati nepoznat sajt bez dozvole?', options: ['Da, ako ništa ne obrišem.', 'Da, ako samo proveravam.', 'Ne. Potrebna je izričita dozvola.'], correct: 2, explanation: 'Vežbaj na svojim sistemima i namenskim laboratorijama ili na sistemima za koje imaš izričitu dozvolu.' }
];
