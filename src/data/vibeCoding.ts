import type { PrimarySource } from './modernTrends';

export type VibeTopic = 'concept' | 'case' | 'risks' | 'release';
type VibeLesson = {
  id: string; topic: VibeTopic; kicker: string; title: string;
  description: string; explanation: string; speaker: string; nextHint: string;
  short: boolean; sources: PrimarySource[];
};
export const vibeReviewedAt = '2026-11-10';
export const vibeSources = {
  trust: { title: 'OWASP · X03:2025, poverenje u AI kod', url: 'https://top10.owasp.org/2025/X01_2025-Next_Steps/#x032025-inappropriate-trust-in-ai-generated-code-vibe-coding' },
  review: { title: 'OWASP · Secure Code Review', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html' },
  secrets: { title: 'OWASP · čuvanje tajni', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html' },
  agents: { title: 'GitHub · ograničenja AI agenata', url: 'https://docs.github.com/en/copilot/responsible-use/agents' },
  access: { title: 'OWASP · autorizacija', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' }
} satisfies Record<string, PrimarySource>;

export const vibeLessons: VibeLesson[] = [
  {
    id: 'vibe-coding-uvod', topic: 'concept', kicker: 'PRE PRVIH NAPADA / KAKO NASTAJE LAŽAN OSEĆAJ SIGURNOSTI',
    title: 'Vibe coding:\n„Radi“ nije cela provera.',
    description: 'AI može brzo da napravi prototip. Pre objave moramo razumeti i proveriti kako aplikacija čuva podatke i sprovodi pravila.',
    explanation: 'Ovde izraz „vibe coding“ koristimo za pristup u kome AI piše kod, a autor prihvata rezultat bez dovoljnog razumevanja i provere. Glavni rizik je preterano poverenje u rezultat: uspešan klik ili lep ekran ne proveravaju dozvole, tajne i sve druge puteve kroz aplikaciju. OWASP u dopuni „Next Steps“ izdanja 2025. opisuje ovu temu kao X03; to nije kategorija sa liste A01–A10.',
    speaker: 'Pitaj: „Ako za nekoliko minuta dobijem lep sajt i uspešno se prijavim, šta još nisam proverio?“ Sačekaj dva odgovora. Objasni da ćemo u nastavku učiti baš provere koje nedostaju običnom prolasku kroz demo. Korišćenje AI-ja uz razumevanje, pregled i testiranje može biti koristan deo razvoja. I ručno napisan kod traži iste provere.',
    nextHint: 'Pitanje za publiku', short: true, sources: [vibeSources.trust, vibeSources.agents]
  },
  {
    id: 'vibe-coding-primer', topic: 'case', kicker: 'POVEŽIMO TEORIJU / ČETIRI KORAKA PROVERE',
    title: 'Svoj profil radi.\nA tuđi privatni profil?',
    description: 'Namenski primer: prototip prođe očekivani tok, a provera drugog korisnika otkrije propuštenu autorizaciju.',
    explanation: 'Ovo je izmišljen nastavni slučaj, ne rezultat testiranja određenog AI alata. Marko sme da vidi samo svoj privatni profil. U prvom modelu server proverava prijavu, ali ne i pravo nad traženim profilom. Posle popravke ponavljamo dozvoljen i zabranjen zahtev. Nema stvarnog servera, mrežnih zahteva ni tuđih podataka.',
    speaker: 'Reci: „Zamislimo da prihvatimo prototip čim prikaže moj profil.“ Prvi korak prolazi. Pre drugog pitaj da li će promena traženog profila biti odbijena. Zatim pokaži pravilo na serveru i ponovljeni test. Poveži sa IDOR poglavljem: problem je isti bez obzira na to ko je napisao kod. Sačekaj publiku na svakom koraku.',
    nextHint: 'Šta još može ostati neprovereno?', short: true, sources: [vibeSources.access, vibeSources.review]
  },
  {
    id: 'vibe-coding-rizici', topic: 'risks', kicker: 'ISPOD GOTOVOG EKRANA / VEĆ POZNATE GREŠKE',
    title: 'Brz razvoj.\nPoznate granice poverenja.',
    description: 'Iza gotovog interfejsa proveravamo pristup, obradu unosa, tajne i zavisnosti — kao i u svakom drugom projektu.',
    explanation: 'Ovo su tačke pregleda, a ne tvrdnja da se svaka javlja u svakom generisanom projektu. Skriveno dugme ne sprovodi autorizaciju. Nepoverljiv unos ne sme postati SQL ili aktivni sadržaj. Tajna ubačena u browser paket postaje dostupna posetiocu; naziv promenljive okruženja to ne menja. Predloženi paket proveravamo po poreklu, verziji i upozorenjima.',
    speaker: 'Prođi četiri kartice i za svaku traži vezu sa ranijim primerom. Pojasni da ovde govorimo o poverljivim serverskim ključevima; nisu svi javni identifikatori tajne. Podseti da ni dobra provera unosa ne nadoknađuje nedostajuće dozvole. Ne nagađamo procenat ranjivih aplikacija na internetu.',
    nextHint: 'Šta proveravam pre javne objave?', short: false, sources: [vibeSources.secrets, vibeSources.review]
  },
  {
    id: 'vibe-coding-pre-objave', topic: 'release', kicker: 'OD PROTOTIPA DO ODGOVORNOG ODRŽAVANJA',
    title: 'Pre objave:\npokaži dokaze provere.',
    description: 'Javna aplikacija traži provere zasnovane na podacima, korisnicima i mogućim posledicama.',
    explanation: 'Napiši pravila pristupa pre testiranja. Pregledaj izmene i podatke koji se šalju ili čuvaju. Testiraj dozvoljene i zabranjene radnje, više korisnika i neprijavljen pristup. Kombinuj pregled sa proverama koda, tajni i zavisnosti. Testiraj na izdvojenom okruženju sa demo podacima i planiraj održavanje. Ni sam prompt „napravi bezbedno“ ni rezultat jednog skenera nisu dokaz potpune bezbednosti.',
    speaker: 'Pitaj: „Ko će sutra razumeti grešku, popraviti je i proveriti da nije pokvario dozvole?“ Objasni da je odgovornost za prihvaćeni kod na timu koji ga isporučuje. Ove tačke važe i za kod koji smo sami napisali. Za osetljive podatke i složena poslovna pravila potreban je pregled stručnjaka odgovarajuće oblasti.',
    nextHint: 'A šta kada sama aplikacija koristi AI agenta?', short: true, sources: [vibeSources.review, vibeSources.agents]
  }
];

export const vibeCaseSteps = [
  { title: 'Svoj profil', label: 'OČEKIVANI TOK', request: 'Marko traži Markov profil', result: '200 · Markov privatni profil', detail: 'Prototip radi u očekivanom slučaju. Provera tuđeg pristupa tek predstoji.', code: 'if (loggedIn) return getProfile(requestedId);', tone: 'neutral' },
  { title: 'Tuđi profil', label: 'ZABRANJEN PRISTUP', request: 'Marko traži Anin privatni profil', result: '200 · Anin privatni profil', detail: 'Model pogrešno vraća tuđe podatke. Prijava je proverena; dozvola nedostaje.', code: 'if (loggedIn) return getProfile(requestedId);', tone: 'bad' },
  { title: 'Pravilo na serveru', label: 'POPRAVKA MODELA', request: 'Privatni profil vidi samo njegov vlasnik', result: 'Dozvola se proverava na serveru', detail: 'Pravilo važi za ovaj primer. Stvarne aplikacije definišu i uloge i druga ovlašćenja.', code: 'if (requestedId !== session.userId) return 403;', tone: 'safe' },
  { title: 'Ponovljen test', label: 'DOZVOLJENO + ZABRANJENO', request: 'Ista Markova sesija; proveravamo oba zahteva', result: 'Markov profil: 200 · Anin profil: 403', detail: 'Sopstveni profil ostaje dostupan. Zahtev za tuđim privatnim profilom se odbija.', code: 'assert(ownProfile === 200); assert(otherProfile === 403);', tone: 'safe' }
] as const;

export const vibeRisks = [
  { tag: 'IDOR / DOZVOLE', title: 'Ko sme da pristupi?', text: 'Autorizaciju proverava server za svaku radnju i konkretan resurs.' },
  { tag: 'SQL / UNOS', title: 'Kako se koristi unos?', text: 'Vrednosti ostaju podaci; prikaz i upit traže odgovarajuće zaštite.' },
  { tag: 'TAJNE / PODACI', title: 'Šta stiže u browser?', text: 'Poverljivi serverski ključevi ne ulaze u javni paket, repozitorijum ni logove.' },
  { tag: 'PAKETI / ODRŽAVANJE', title: 'Šta smo uvezli?', text: 'Proveri poreklo, verzije i poznate probleme; planiraj bezbedne nadogradnje.' }
];

export const vibeReleaseChecks = [
  { title: 'Pravila i kod', text: 'Objasni tok podataka i dozvole. Pregledaj i razumi prihvaćene izmene.' },
  { title: 'Više identiteta', text: 'Svoj i tuđ resurs, neprijavljen pristup, čitanje i izmene, važne uloge.' },
  { title: 'Tehničke provere', text: 'Testovi, analiza koda, tajni i zavisnosti. Proveri i konfiguraciju servisa.' },
  { title: 'Objava i održavanje', text: 'Izdvojeni test podaci, nadzor, ažuriranja i mogućnost povratka prethodne verzije.' }
];
