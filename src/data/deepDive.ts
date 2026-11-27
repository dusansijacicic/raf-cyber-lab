// Dublji slajdovi: pojmovi sesije u uvodu, rečnik i računica za pogađanje
// lozinki, i anatomija fajla. Kadrovi se ubacuju u megaDeck.ts.
import type { Frame } from './megaDeck';

export type ConceptTopic = 'session' | 'cookie';
export type BruteTopic = 'dictionary' | 'charset' | 'time';
export type FileTopic = 'anatomy' | 'journey';
export type SocialTopic = 'techniques' | 'stories';

const concept = (f: Omit<Frame, 'kind' | 'chapter'>): Frame => ({ ...f, kind: 'concept', chapter: 'Kako radi veb' });
const brute = (f: Omit<Frame, 'kind' | 'chapter'>): Frame => ({ ...f, kind: 'brutemath', chapter: '' });
const file = (f: Omit<Frame, 'kind' | 'chapter'>): Frame => ({ ...f, kind: 'filedeep', chapter: '' });
const social = (f: Omit<Frame, 'kind' | 'chapter'>): Frame => ({ ...f, kind: 'socialdeep', chapter: '' });

export const deepFrames: { concepts: Frame[]; [demo: string]: Frame[] } = {
  concepts: [
    concept({ id: 'pojam-sesija', conceptTopic: 'session', kicker: 'POJAM / SESIJA', title: 'Prijava jednom.\nPropusnica za svaki klik.', description: 'Posle prijave server otvara sesiju, a browser čuva njenu propusnicu (token) u kolačiću i šalje je uz svaki sledeći zahtev.', explanation: 'HTTP nema pamćenje: svaki zahtev je kao nova osoba na šalteru. Zato posle prijave server zapiše „ova propusnica pripada Marku“ i browseru da dug nasumičan token u kolačiću. Ko donese važeću propusnicu, server ga prepoznaje — zato se token čuva kao lozinka. Ovaj pojam nam treba za brute-force i man-in-the-middle.', speaker: 'Narukvica sa festivala: na ulazu pokažeš kartu i ličnu (prijava), dobiješ narukvicu (sesija). Posle toga obezbeđenje gleda narukvicu, ne lice. Pitaj: „Šta ako neko dođe do tvoje narukvice?“', nextHint: 'Tri oznake na ceduljici', short: true }),
    concept({ id: 'pojam-kolacic', conceptTopic: 'cookie', kicker: 'POJAM / KOLAČIĆ', title: 'Tri oznake na\nceduljici.', description: 'Secure, HttpOnly i SameSite određuju kada i kome browser pokazuje propusnicu.', explanation: 'Secure: kolačić putuje samo šifrovanom (HTTPS) vezom — važno kod napada „čovek u sredini“. HttpOnly: JavaScript u stranici ne može da ga pročita. SameSite: browser ga ne prilaže uz zahteve koje bez tvog znanja pokrene neki drugi sajt. Uz to idu rok trajanja i poništavanje sesije na serveru pri odjavi.', speaker: 'Prođi kroz tri oznake i za svaku reci kada ćemo je ponovo sresti: Secure kod man-in-the-middle; SameSite štiti od zahteva koje pokrene drugi sajt. Ne ulazi u detalje — ovo je samo rečnik za kasnije.', nextHint: 'Pravila naše laboratorije', short: true })
  ],
  brute: [
    brute({ id: 'brute-recnik', bruteTopic: 'dictionary', kicker: 'DUBLJE / REČNIČKI NAPAD', title: 'Napadač ne kreće\nod „aaaa“.', description: 'Rečnički napad prvo isprobava ono što ljudi stvarno koriste: procurele lozinke, imena, datume i predvidljive izmene.', explanation: 'Rečnik je spisak kandidata: najčešće lozinke iz ranijih curenja, reči, imena, klubovi i godine. Pravila ih menjaju na predvidljive načine: veliko prvo slovo, godina na kraju, a→@, o→0, ! na kraju. Zato „Marko2008!“ pada brzo iako ispunjava pravila o složenosti, a nasumična rečenica od četiri reči ne postoji ni u jednom spisku.', speaker: 'Pokaži kako se „marko“ korak po korak pretvara u „Marko2008!“ — svaka izmena je pravilo koje napadač već ima. Pitaj: „Koliko vas ima lozinku koja je ime plus godina?“ Ne traži da iko kaže svoju lozinku.', nextHint: 'Koliko kombinacija ima?', short: true }),
    brute({ id: 'brute-znakovi', bruteTopic: 'charset', kicker: 'DUBLJE / SKUP ZNAKOVA', title: 'Svaki znak više\nmnoži mogućnosti.', description: 'Broj kombinacija = broj mogućih znakova, na stepen dužine lozinke.', explanation: 'Cifre daju 10 mogućnosti po mestu, mala slova 26, mala i velika 52, uz cifre 62, a sa znakovima oko 95. PIN od 4 cifre ima 10⁴ = 10.000 kombinacija. Osam malih slova ima 26⁸ ≈ 209 milijardi. Svaki dodatni znak množi ukupan broj, a širi skup znakova povećava osnovu — zato dužina raste brže od „komplikovanosti“.', speaker: 'Napiši na tabli: osnova na stepen dužine. Uporedi: 8 znakova iz 95 mogućih (95⁸) i 12 malih slova (26¹²). Duža lozinka od samo malih slova ima više kombinacija od kraće „komplikovane“.', nextHint: 'Koliko traje pogađanje?' }),
    brute({ id: 'brute-vreme', bruteTopic: 'time', kicker: 'DUBLJE / VREME POGAĐANJA', title: 'Koliko traje\npogađanje?', description: 'Izaberi znakove i dužinu. Vreme zavisi od toga ko pogađa i kako je lozinka sačuvana.', explanation: 'Procena je za najgori slučaj — isprobane sve kombinacije; u proseku napad uspe na pola puta. Pretpostavke su zaokružene: online sa ograničenjem 10 pokušaja u minuti, online bez ograničenja 100 u sekundi, offline brz heš oko 10 milijardi u sekundi (jak grafički procesor), offline spor heš (bcrypt) oko 10.000 u sekundi. Ako je lozinka u rečniku, napadaču treba samo oko 100.000 pokušaja: sa ukradenom bazom to je pitanje sekundi, a online ograničenje i dalje kupuje dane.', speaker: 'Pusti publiku da predloži lozinku po obliku (ne pravu!): „8 znakova, mala i velika slova“. Pomeraj dužinu i pokaži kako vreme skače. Zatim uključi „u rečniku je“: offline pada za sekunde, a jedino ograničenje pokušaja na sajtu još pomaže.', nextHint: 'Jedan izmišljeni nalog', short: true })
  ],
  upload: [
    file({ id: 'upload-anatomija', fileTopic: 'anatomy', kicker: 'DUBLJE / ŠTA JE FAJL', title: 'Fajl je niz bajtova.\nIme je nalepnica.', description: 'Ekstenzija i MIME tip su oznake koje šalje korisnik. Stvarni format otkrivaju bajtovi na početku fajla.', explanation: 'Svaki fajl je niz brojeva (bajtova). Prvih nekoliko bajtova obično otkriva format: JPEG počinje sa FF D8 FF, PNG sa 89 50 4E 47 („PNG“), PDF sa 25 50 44 46 („%PDF“). Ime „slika.jpg“ i oznaku image/jpeg šalje pošiljalac i mogu biti bilo šta. Ni ispravan potpis ne dokazuje da je ceo fajl bezopasan — samo da počinje kao taj format.', speaker: 'Paket i nalepnica: nalepnicu „KNJIGE“ može da napiše bilo ko, rendgen pokazuje šta je unutra. Pokaži da sumnjivi_fajl.jpg počinje kao HTML stranica, ne kao slika.', nextHint: 'Četiri stanice fajla', short: true }),
    file({ id: 'upload-put', fileTopic: 'journey', kicker: 'DUBLJE / PUT FAJLA', title: 'Četiri stanice.\nČetiri mesta za grešku.', description: 'Prijem, obrada, čuvanje i prikaz — na svakoj stanici fajl može da napravi drugačiji problem.', explanation: 'Prijem: bez ograničenja veličine i broja disk se puni (to je već DoS). Obrada: biblioteka koja pravi sličicu može imati grešku koju posebno napravljen fajl iskoristi (ImageTragick, 2016). Čuvanje: ako fajl završi u folderu iz kog server izvršava kod, ili ime sadrži ../, može da se pokrene ili da prepiše tuđi fajl. Prikaz: HTML ili SVG fajl otvoren sa istog sajta može da pokrene skriptu kod drugih korisnika. Zato zaštita prati ceo put, ne samo ime.', speaker: 'Prati fajl kao paket kroz četiri stanice. Za svaku stanicu pitaj: „Šta ovde može da pođe naopako?“ pa pokaži zaštitu ispod.', nextHint: 'Želimo da pošaljemo fotografiju' })
  ],
  social: [
    social({ id: 'social-tehnike', socialTopic: 'techniques', kicker: 'DUBLJE / TEHNIKE', title: 'Deset načina\nda se „hakuje“ čovek.', description: 'Svaka tehnika koristi istu ideju: uloga, pritisak i prečica — samo kroz drugi kanal.', explanation: 'Izmišljena uloga (pretexting), lažni poziv (vishing), SMS prevara (smishing), USB mamac (baiting), ulazak za nekim (tailgating), gledanje preko ramena, pretraga smeća, „usluga za uslugu“, MFA umor i deepfake glas ili video. Uz svaku tehniku na slajdu je primer i jedna zaštita.', speaker: 'Ne čitaj svih deset. Pitaj: „Koju ste od ovih već videli uživo?“ Najčešće će reći SMS prevaru ili ulazak za nekim u zgradu. Zadrži se na tim dvema.', nextHint: 'Istinite priče', short: true }),
    social({ id: 'social-price', socialTopic: 'stories', kicker: 'DUBLJE / ISTINITE PRIČE', title: 'Kad je čovek\notvorio vrata.', description: 'Šest istinitih priča. Prvo pogledaj mim i pogodi šta se desilo, pa klikni da vidiš pravu priču.', explanation: 'Pentagon 2008: zaražen USB u vojnom laptopu. Target 2013: upad preko firme za klimatizaciju. MGM 2023: poziv IT podršci. Uber 2022: zatrpavanje zahtevima za odobrenje i poruka „iz IT-a“. Arup 2024: deepfake video-poziv i oko 25 miliona dolara. Eksperiment 2016: od 297 bačenih USB-ova, procenjeno 45–98% uključeno u računar.', speaker: 'Za svaku karticu prvo pitaj: „Šta mislite, šta se desilo?“ Tek onda klikni „Šta se stvarno desilo?“. U svakoj priči traži tri poluge: ulogu, pritisak i prečicu.', nextHint: 'Ponedeljak, 7:50. Zvoni telefon IT podrške.', short: true })
  ]
};

// --- Računica za pogađanje lozinke (slajd „Koliko traje pogađanje?“) ---
export const charsets = [
  { id: 'digits', label: 'Cifre', example: '0–9', size: 10 },
  { id: 'lower', label: 'Mala slova', example: 'a–z', size: 26 },
  { id: 'upper', label: 'Velika slova', example: 'A–Z', size: 26 },
  { id: 'symbols', label: 'Znakovi', example: '!@#…', size: 33 }
] as const;
export type CharsetId = typeof charsets[number]['id'];

// Zaokružene pretpostavke; navedene i na slajdu.
export const attackers = [
  { id: 'online-limit', label: 'Online, uz ograničenje', detail: '10 pokušaja u minuti', perSecond: 10 / 60 },
  { id: 'online', label: 'Online, bez ograničenja', detail: '100 pokušaja u sekundi', perSecond: 100 },
  { id: 'offline-slow', label: 'Ukradena baza, spor heš', detail: 'bcrypt · ~10.000 u sekundi', perSecond: 1e4 },
  { id: 'offline-fast', label: 'Ukradena baza, brz heš', detail: 'jak GPU · ~10 milijardi u sekundi', perSecond: 1e10 }
] as const;

export function alphabetSize(selected: readonly CharsetId[]): number {
  return charsets.filter(c => selected.includes(c.id)).reduce((sum, c) => sum + c.size, 0);
}
/** log10 broja kombinacija (size^length), da veliki brojevi ne pređu opseg. */
export function log10Combinations(size: number, length: number): number {
  return size > 1 ? length * Math.log10(size) : 0;
}
/** Srpski oblik imenice uz broj: 1 dan, 2 dana, 5 dana; 1 godina, 2 godine, 5 godina. */
export function plural(n: number, one: string, few: string, many: string): string {
  if (!Number.isInteger(n)) return many;
  const r10 = n % 10, r100 = n % 100;
  if (r10 === 1 && r100 !== 11) return one;
  if (r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14)) return few;
  return many;
}
const bigUnits: [number, string, string, string][] = [
  [24, 'kvadrilion', 'kvadriliona', 'kvadriliona'], [21, 'trilijarda', 'trilijarde', 'trilijardi'], [18, 'trilion', 'triliona', 'triliona'],
  [15, 'bilijarda', 'bilijarde', 'bilijardi'], [12, 'bilion', 'biliona', 'biliona'], [9, 'milijarda', 'milijarde', 'milijardi'], [6, 'milion', 'miliona', 'miliona']
];
/** Veliki broj rečima: 10.000 · ≈ 209 milijardi · ≈ 2 milijarde · ≈ 10^30. */
export function formatCombinations(log10: number): string {
  if (log10 < 6) return Math.round(10 ** log10).toLocaleString('sr-Latn');
  for (const [exp, one, few, many] of bigUnits) {
    if (log10 < exp || log10 >= exp + 3) continue;
    const value = 10 ** (log10 - exp);
    const n = value < 10 ? Math.round(value * 10) / 10 : Math.round(value);
    return `≈ ${String(n).replace('.', ',')} ${plural(n, one, few, many)}`;
  }
  return `≈ 10^${Math.floor(log10)}`;
}
const AGE_OF_UNIVERSE_YEARS = 1.38e10;
export type DurationLevel = 'instant' | 'short' | 'long' | 'forever';
/** Vreme za isprobavanje svih kombinacija, čitljivo za publiku. */
export function formatDuration(log10Seconds: number): { text: string; level: DurationLevel } {
  if (log10Seconds < 0) return { text: 'manje od sekunde', level: 'instant' };
  const sec = 10 ** log10Seconds;
  const steps: [number, number, string, string, string, DurationLevel][] = [
    [60, 1, 'sekunda', 'sekunde', 'sekundi', 'instant'], [3600, 60, 'minut', 'minuta', 'minuta', 'instant'],
    [86400, 3600, 'sat', 'sata', 'sati', 'short'], [86400 * 365.25, 86400, 'dan', 'dana', 'dana', 'short']
  ];
  for (const [limit, unit, one, few, many, level] of steps) {
    if (sec < limit) { const n = Math.max(1, Math.round(sec / unit)); return { text: `${n} ${plural(n, one, few, many)}`, level }; }
  }
  const years = sec / (86400 * 365.25);
  if (years >= AGE_OF_UNIVERSE_YEARS) return { text: 'duže od starosti svemira', level: 'forever' };
  if (years >= 1e6) return { text: `${formatCombinations(Math.log10(years))} godina`, level: 'forever' };
  const n = Math.round(years);
  return { text: `${n.toLocaleString('sr-Latn')} ${plural(n, 'godina', 'godine', 'godina')}`, level: years >= 100 ? 'long' : 'short' };
}
export function crackTime(size: number, length: number, perSecond: number) {
  return formatDuration(log10Combinations(size, length) - Math.log10(perSecond));
}
