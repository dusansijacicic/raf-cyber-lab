import transcript from './transcript.json';
import sqlPresenter from './sqlPresenter.json';
import { SQL_DRIVER_NOTE } from './sqlDemo';

export type DemoId = 'sql' | 'idor' | 'brute' | 'upload' | 'phishing' | 'dos' | 'mitm' | 'social';
export type SlideId = 'intro' | 'architecture' | DemoId | 'quick' | 'quiz' | 'outro';
export type Duration = 30 | 50;
export type NoteBlock = { kind: string; text: string };
export type Scenario = {
  id: DemoId; title: string; subtitle: string; category: string; color: string;
  question: string; situation: string; mistake: string; fix: string; takeaway: string;
  actions: string[]; actionNotes: string[]; vulnerableCode: string[]; safeCode: string[];
  codeNotes: string[];
  // Govor iz izvornog dokumenta ili, za nove teme, beleške napisane uz slajdove.
  transcriptId?: keyof typeof transcript; notes?: NoteBlock[];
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
    id: 'dos', title: 'DoS / DDoS', subtitle: 'Sajt radi. Samo ne za tebe.', category: 'DOSTUPNOST', color: 'pink',
    question: 'Šta ako neko pošalje hiljadu zahteva u sekundi?',
    situation: 'Veče pred kontrolni: svi otvaraju raspored na SkolaNetu. Model servera može da obradi ograničen broj zahteva, a jedan izvor šalje poplavu besmislenih zahteva.',
    mistake: 'Server prihvata i obrađuje svaki zahtev, bez ograničenja po izvoru i bez granica za veličinu i trajanje obrade. Pravi korisnici čekaju u istom redu kao poplava.',
    fix: 'Ograniči učestalost po korisniku i izvoru, postavi granice za veličinu i vreme obrade, keširaj, a za velike napade koristi zaštitu ispred servera (CDN, DDoS zaštita).',
    takeaway: 'Dostupnost je takođe bezbednost.',
    actions: ['Prikaži normalan saobraćaj', 'Pokreni poplavu zahteva', 'Uključi zaštitu', 'Ponovi poplavu'],
    actionNotes: ['Server ima slobodnog kapaciteta. Markov zahtev za raspored dobija 200.', 'Simulirana poplava puni red. Markov zahtev ističe: 503. Nema pravih mrežnih zahteva.', 'Uključi ograničenje po izvoru, granice obrade i zaštitu ispred servera.', 'Poplava dobija 429 i usporava se, a Markov zahtev opet prolazi.'],
    vulnerableCode: ['// Svaki zahtev se obrađuje, bez granica', 'app.post("/pretraga", (req) => {', '  return heavySearch(req.body); // bilo koje veličine', '});'],
    safeCode: ['// Granice pre skupog posla', 'if (tooManyRequests(req.ip, req.user)) return 429;', 'if (req.body.length > LIMIT) return 413;', 'return withTimeout(heavySearch(req.body), 2000);'],
    codeNotes: ['Skup posao (pretraga, obrada slike, prijava) je najlakša meta za preopterećenje.', '429 znači „previše zahteva“; ograničenje se meri po korisniku i po izvoru.', '413 odbija preveliki zahtev pre nego što potroši resurse.', 'Vremensko ograničenje sprečava da jedan zahtev zauzme server. Za distribuirane napade (DDoS) potrebna je i zaštita ispred servera.'],
    notes: [
      { kind: 'speech', text: 'Do sada smo štitili podatke: ko sme da ih vidi i menja. Sada napadač ne želi ništa da pročita. Želi samo da aplikacija prestane da radi baš onda kada vam treba.' },
      { kind: 'speech', text: 'Server je kao šalter u pošti. Može da usluži određen broj ljudi u minutu. Ako neko dovede hiljadu ljudi bez ikakvog posla, pravi klijenti nikad ne stignu na red. To je DoS — uskraćivanje usluge. Kada zahtevi stižu sa hiljada uređaja odjednom, to je DDoS.' },
      { kind: 'stage', text: '[Prikaži normalan saobraćaj, zatim pokreni poplavu. Pokaži da Markov zahtev dobija 503.]' },
      { kind: 'speech', text: 'Primetite: nijedan podatak nije ukraden. Ali dostupnost — treći cilj sa početka predavanja — je narušena. Kontrolni se ne može predati, prodavnica ne prodaje.' },
      { kind: 'stage', text: '[Uključi zaštitu i ponovi poplavu: 429 za poplavu, 200 za Marka.]' },
      { kind: 'speech', text: 'Programer postavlja granice: koliko zahteva po korisniku, koliko velik zahtev, koliko dugo sme da traje obrada. Za velike napade postoji zaštita ispred servera koja upija poplavu. Nijedna mera nije beskonačna, ali napad postaje skup, a pravi korisnici ostaju usluženi.' }
    ]
  },
  {
    id: 'mitm', title: 'Man-in-the-middle', subtitle: 'Neko sedi između tebe i sajta.', category: 'PUT PODATAKA', color: 'violet',
    question: 'Ko sve može da pročita tvoju prijavu na javnom Wi-Fi-ju?',
    situation: 'Marko je u kafiću i povezuje se na otvorenu mrežu „Kafic_Besplatno“. Uređaj na istoj mreži može da vidi saobraćaj koji nije šifrovan.',
    mistake: 'Stranica šalje prijavu i sesijski kolačić preko http:// — bez šifrovanja. Posrednik na mreži može da ih pročita i da izmeni sadržaj.',
    fix: 'HTTPS na svakoj stranici, HSTS da browser nikad ne pređe na nešifrovanu vezu, kolačići sa oznakom Secure i upozorenja o sertifikatu koja se ne preskaču.',
    takeaway: 'Šifruj put. Ne preskači upozorenje.',
    actions: ['Poveži se na javni Wi-Fi', 'Pošalji prijavu bez HTTPS-a', 'Uključi HTTPS + HSTS', 'Pošalji ponovo'],
    actionNotes: ['Marko je na otvorenoj mreži. Između telefona i sajta postoji posrednik.', 'Posrednik vidi čitljiv zahtev: korisničko ime i demo propusnicu. Sve je izmišljeno i ništa se ne šalje.', 'Uključi šifrovanu vezu, HSTS i Secure kolačić.', 'Posrednik sada vidi samo nečitljive bajtove. Lažni sertifikat bi izazvao upozorenje.'],
    vulnerableCode: ['// Nešifrovan zahtev', 'fetch("http://skolanet.example/prijava", {', '  method: "POST", body: credentials', '});'],
    safeCode: ['// Samo HTTPS + HSTS + Secure kolačić', 'fetch("https://skolanet.example/prijava", …);', 'Strict-Transport-Security: max-age=31536000', 'Set-Cookie: session=…; Secure; HttpOnly'],
    codeNotes: ['http:// šalje podatke kao razglednicu: svako na putu može da ih pročita i prepravi.', 'https:// koristi TLS: tajnost, integritet i provera identiteta servera preko sertifikata.', 'HSTS govori browseru da ovaj sajt otvara samo preko HTTPS-a, pa napadač ne može da ga „spusti“ na HTTP.', 'Secure kolačić se nikad ne šalje nešifrovanom vezom. U ovom primeru se ništa ne šalje na mrežu.'],
    notes: [
      { kind: 'speech', text: 'Kad pošaljete poruku sa telefona, ona ne putuje direktno do sajta. Prolazi kroz ruter u kafiću, kroz mreže provajdera, kroz uređaje koje nikad niste videli.' },
      { kind: 'speech', text: 'Bez šifrovanja, poruka je kao razglednica: svako ko je drži usput može da je pročita, pa čak i da prepravi tekst. Sa HTTPS-om je kao zapečaćeno pismo.' },
      { kind: 'stage', text: '[Poveži se na javni Wi-Fi, pa pošalji prijavu bez HTTPS-a. Pokaži šta posrednik vidi.]' },
      { kind: 'speech', text: 'Posrednik vidi korisničko ime i propusnicu sesije — onu iz uvoda. Sa tuđom propusnicom izgleda kao prijavljeni Marko. Upravo zato kolačić nosi oznaku Secure.' },
      { kind: 'stage', text: '[Uključi HTTPS i HSTS, pa pošalji ponovo. Posrednik vidi samo nečitljive bajtove.]' },
      { kind: 'speech', text: 'Ako browser ikad kaže „Veza nije privatna“, nemojte kliknuti „Nastavi svejedno“. To može biti baš posrednik sa lažnim sertifikatom. I zapamtite: katanac štiti put, ne garantuje da je sajt pošten.' }
    ]
  },
  {
    id: 'social', title: 'Ljudski faktor', subtitle: 'Najlakša vrata su često čovek.', category: 'DRUŠTVENI INŽENJERING', color: 'blue',
    question: 'Može li jedan telefonski poziv da otvori ceo sistem?',
    situation: 'IT podrška SkolaNeta prima poziv: „Ovde nastavnica Ana Jovanović. Na ekskurziji sam, telefon mi je pao u more — hitno mi resetujte lozinku i dvofaktor, za 10 minuta upisujem ocene!“ Sve što pozivalac zna, piše na školskom sajtu i društvenim mrežama.',
    mistake: 'Podrška proverava identitet podacima koji su javni (ime, odeljenje, datum rođenja) i, pod pritiskom hitnosti i autoriteta, resetuje lozinku i dvofaktorsku zaštitu na broj pozivaoca.',
    fix: 'Procedura koja se ne preskače: povratni poziv na broj iz zvaničnog imenika, potvrda preko nadređenog i nikad reset dvofaktora samo na osnovu poziva. Ljubazno odbij i proveri — koliko god da je hitno.',
    takeaway: 'Hitnost i autoritet su znak da usporiš i proveriš.',
    actions: ['Primi poziv', 'Proveri „identitet“ javnim podacima', 'Uključi proceduru', 'Ponovi isti poziv'],
    actionNotes: ['Pozivalac zvuči uverljivo: ime, odeljenje, panika i rok od 10 minuta.', 'Pitanja „za proveru“ imaju odgovore na internetu. Nalog se predaje pozivaocu. Sve je izmišljeno.', 'Procedura: povratni poziv na zvanični broj i potvrda preko nadređenog.', 'Prava Ana je na času i ne zna ni za kakav poziv. Prevara pada.'],
    vulnerableCode: ['// „Provera“ identiteta preko telefona', 'if (caller.knows(name, className, birthday)) {', '  resetPassword(account);', '  resetMfa(account, caller.phone);', '}'],
    safeCode: ['// Procedura koja se ne preskače', 'callBack(directory.officialNumber(account));', 'requireApproval(account.manager);', '// nikad reset dvofaktora samo na osnovu poziva'],
    codeNotes: ['Javni podaci (ime, odeljenje, rođendan) nisu dokaz identiteta — svako ih može pronaći.', 'Povratni poziv ide na broj iz zvaničnog imenika, ne na broj koji je pozivalac dao.', 'Osetljive promene (lozinka, dvofaktor) traže drugu, nezavisnu potvrdu.', 'Procedura štiti i zaposlenog: „takvo je pravilo“ je lakše reći od „ne verujem vam“.'],
    notes: [
      { kind: 'speech', text: 'Do sada smo napadali kod: upite, brojeve u adresi, lozinke, fajlove, put podataka. Ali šta ako je najlakši put — čovek?' },
      { kind: 'speech', text: 'Društveni inženjering znači navesti osobu da sama otvori vrata: da kaže lozinku, uključi nađeni USB, pusti nekoga u zgradu ili odobri prijavu. Napadač ne obija bravu — ubedi nekoga da otključa.' },
      { kind: 'stage', text: '[Pusti poziv. Pitaj publiku ko bi pomogao nastavnici u panici. Pokaži da su pitanja „za proveru“ javna.]' },
      { kind: 'speech', text: 'Primetite tri poluge: uloga (nastavnica), pritisak (10 minuta, ocene, direktor) i prečica (resetujte mi i dvofaktor). Upravo tako su 2023. pali sistemi kazina MGM — jednim pozivom IT podršci.' },
      { kind: 'stage', text: '[Uključi proceduru i ponovi poziv: povratni poziv na zvanični broj, prava Ana ne zna ni za šta.]' },
      { kind: 'speech', text: 'Pravilo „pozvaću vas nazad na zvanični broj“ nije nepristojno. Ono štiti i onoga ko pita i onoga ko odgovara. I zapamtite: kada vas neko požuruje i poziva se na autoritet — to je znak da usporite.' }
    ]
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
    ...scenarios.slice(0, 4).map((s, i): Slide => ({ id: s.id, title: s.title, startMinute: [6, 12, 17, 21][i], durationMinutes: [6, 5, 4, 3][i], label: `DEMO 0${i + 1}`, extendedOnly: false }))
  ];
  if (duration === 30) core.push({ id: 'quick', title: 'Još četiri ugla bezbednosti', startMinute: 24, durationMinutes: 2, label: 'BRZI PREGLED', extendedOnly: false });
  else scenarios.slice(4).forEach((s, i) => core.push({ id: s.id, title: s.title, startMinute: 24 + i * 5.5, durationMinutes: 5.5, label: `DEMO 0${i+5}`, extendedOnly: true }));
  core.push({ id: 'quiz', title: 'Tvoj red. Šta si zapamtio?', startMinute: duration - 4, durationMinutes: 2.5, label: 'MINI-KVIZ', extendedOnly: false });
  core.push({ id: 'outro', title: 'Sada znaš gde da gledaš.', startMinute: duration - 1.5, durationMinutes: 1.5, label: 'ZA KRAJ', extendedOnly: false });
  return core;
}
export function getNotes(id: SlideId): NoteBlock[] {
  if (id === 'sql') return sqlPresenter.blocks;
  if (id in byId) { const s = byId[id as DemoId]; return s.notes ?? transcript[s.transcriptId!].blocks; }
  // Brzi pregled pokriva poslednje četiri teme, pa se govor sklapa iz njihovih opisa.
  if (id === 'quick') return [{ kind: 'stage', text: '[Četiri kartice, po jedna rečenica za svaku. Otvori karticu klikom.]' }, ...scenarios.slice(4).map(s => ({ kind: 'speech', text: `${s.title}: ${s.situation} ${s.fix}` }))];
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
  { title: 'Šta najviše otežava pogađanje lozinke grubom silom?', options: ['Veća dužina, npr. rečenica od nekoliko nasumičnih reči.', 'Znak „!“ dodat na kraj.', 'Ime ljubimca i godina rođenja.'], correct: 0, explanation: 'Svaki dodatni znak množi broj mogućnosti. Predvidljive izmene poput „!“ na kraju i lične podatke napadači isprobavaju prve, iz rečnika.' },
  { title: 'Da li HTTPS automatski rešava sve propuste aplikacije?', options: ['Da, katanac rešava sve.', 'Ne. Štiti kanal, ali ne logičke greške.', 'Da, ako je sajt nov.'], correct: 1, explanation: 'HTTPS štiti komunikacioni kanal. Pogrešna kontrola pristupa i druge greške u logici i dalje mogu postojati.' },
  { title: 'Da li je u redu testirati nepoznat sajt bez dozvole?', options: ['Da, ako ništa ne obrišem.', 'Da, ako samo proveravam.', 'Ne. Potrebna je izričita dozvola.'], correct: 2, explanation: 'Vežbaj na svojim sistemima i namenskim laboratorijama ili na sistemima za koje imaš izričitu dozvolu.' }
];
