import type { DemoId } from './scenario';
import type { PrimarySource } from './modernTrends';

export const theoryReviewedAt = '2026-11-10';
export const theoryStages = ['idea', 'mechanism', 'history', 'prevention'] as const;
export type TheoryStage = typeof theoryStages[number];
export const theoryLabels: Record<TheoryStage, string> = {
  idea: 'Ideja', mechanism: 'Mehanizam', history: 'Istorija', prevention: 'Zaštita'
};
type Point = { title: string; text: string };
type TheoryPage = { title: string; lead: string; points: Point[]; detail: string; speech: string };
type AttackTheory = {
  question: string; historicalSummary: string; preventionSummary: string;
  pages: Record<TheoryStage, TheoryPage>; sources: PrimarySource[];
};
const cs = (path: string) => `https://cheatsheetseries.owasp.org/cheatsheets/${path}_Cheat_Sheet.html`;
const source = (title: string, url: string): PrimarySource => ({ title, url });
const history2007 = source('OWASP Top 10 · 2007', 'https://wiki.owasp.org/images/f/f2/OWASP_Top_10_RC2.pdf');
const history2013 = source('OWASP Top 10 · 2013', 'https://wiki.owasp.org/images/f/f8/OWASP_Top_10_-_2013.pdf');
const current = source('OWASP Top 10 · 2025', 'https://top10.owasp.org/2025/0x00_2025-Introduction/');
const nist = source('NIST · autentikacija', 'https://pages.nist.gov/800-63-4/sp800-63b.html');

export const attackTheory: Record<DemoId, AttackTheory> = {
  sql: {
    question: 'Kada podatak prestaje da bude podatak i postaje naredba?',
    historicalSummary: 'Injection je A2 u OWASP listi 2007, A1 u 2013; kategorija postoji i 2025.',
    preventionSummary: 'Propust je preventabilan: parametrizacija vrednosti i kontrolisana struktura upita.',
    pages: {
      idea: {
        title: 'SQL injection:\npodatak postaje naredba.',
        lead: 'SQL je jezik kojim aplikacija traži i menja podatke. SQL injection menja nameravanu strukturu tog upita kroz nepoverljiv unos.',
        points: [
          { title: 'Granica poverenja', text: 'Korisnik bira vrednost za pretragu. Programer određuje dozvoljenu naredbu.' },
          { title: 'Ideja napada', text: 'Iskoristiti mešanje te dve uloge i promeniti značenje upita.' },
          { title: 'Moguće posledice', text: 'Neovlašćeno čitanje ili menjanje podataka; ponekad i uklanjanje tabele.' }
        ],
        detail: 'Nije svaki neobičan unos SQL injection. Potreban je put kojim taj unos postaje deo SQL strukture. Ishod ograničavaju prava baze i način izvršavanja upita. Poređenje za publiku: na formularu smete popuniti odgovor, ali ne i prepisati pitanje.',
        speech: 'Pre bilo kakve komande objasni šta baza radi. Reci: „Aplikacija postavlja pitanje, korisnik daje jednu vrednost. Problem nastaje ako korisnik može da promeni i samo pitanje.“ Zatim uvedi posledice, od čitanja do gubitka podataka.'
      },
      mechanism: {
        title: 'Tri uslova za\npogrešno tumačenje.',
        lead: 'Važan je ceo put od unosa do baze, a ne samo znak koji vidimo u polju.',
        points: [
          { title: '01 · Nepoverljiv izvor', text: 'Podatak stiže iz zahteva, uvoza ili drugog izvora koji ne određuje pravila upita.' },
          { title: '02 · Sklapanje SQL teksta', text: 'Vrednost se direktno spaja sa naredbom umesto da se veže kao parametar.' },
          { title: '03 · Izvršavanje i prava', text: 'Biblioteka prihvata nastalu naredbu, a nalog baze sme da izvrši traženu radnju.' }
        ],
        detail: 'Napad može menjati uslov pretrage, otkrivati podatke kroz odgovor ili posredno ponašanje. Više naredbi iza ; samo je jedan slučaj. Naš kasniji DROP primer zahteva drajver koji dopušta više naredbi i pravo DROP. Python sqlite3.Cursor.execute prihvata samo jednu naredbu.',
        speech: 'Prati tri kartice. Pitaj: „Ako nalog može samo da čita, sme li da ukloni tabelu?“ Odgovor poveži sa najmanjim pravima. Naglasi da odbijanje više naredbi ograničava baš taj primer, ali ne zamenjuje parametrizaciju drugih upita.'
      },
      history: {
        title: 'Dugo poznat.\nI dalje relevantan.',
        lead: 'Dokumentovana zastupljenost na listama rizika govori da ovo nije nova ideja.',
        points: [
          { title: '2007', text: 'Injection Flaws je A2 na OWASP Top 10 listi.' },
          { title: '2013', text: 'Injection je A1, kao i na prethodnoj listi iz 2010.' },
          { title: '2025', text: 'Injection ostaje kategorija A05; obuhvata više vrsta, uključujući SQL injection.' }
        ],
        detail: 'Ove godine su dokumentovani orijentiri, ne datum nastanka niti dokaz globalnog vrhunca napada. U našem modelu razlog relevantnosti je jednostavan: stari kod, novi nebezbedni upiti ili pogrešno korišćenje biblioteke mogu ponovo otvoriti istu granicu.',
        speech: 'Reci: „Znamo kako da sprečimo ovu grešku, ali znanje nije isto što i dosledna primena u svakom upitu.“ Ne predstavljaj redni broj kategorije kao procenat svih incidenata.'
      },
      prevention: {
        title: 'Rešiv propust.\nDosledna primena.',
        lead: 'Struktura upita ostaje pod kontrolom programa, a vrednosti se prosleđuju odvojeno.',
        points: [
          { title: 'Osnovna zaštita', text: 'Parametrizovani upiti. Za nazive kolona i slične delove biraj iz unapred dozvoljenog skupa.' },
          { title: 'Ograniči posledice', text: 'Nalog baze dobija samo potrebna prava. Pregledaj i sirove upite unutar ORM-a.' },
          { title: 'Proveri popravku', text: 'Testiraj neobične vrednosti i proveri da ostaju podaci, uz ispravne dozvole.' }
        ],
        detail: 'Zabrana pojedinih reči, ručno uklanjanje navodnika ili samo WAF nisu pouzdana zamena za pravilnu konstrukciju upita. Parametrizacija ne odlučuje ko sme da vidi podatak: autorizacija je zaseban zadatak. Sada možemo razumeti šta naš konkretan primer menja.',
        speech: 'Pređi na primer tek kada publika ume da kaže: „Podatak ne sme da postane SQL struktura.“ Najavi da ćemo isti unos pogledati u dva modela. Popravku proveravamo ponašanjem, ne samo tvrdnjom da smo dodali filter.'
      }
    },
    sources: [source('OWASP · SQL injection', cs('SQL_Injection_Prevention')), history2007, history2013, current, source('Python · jedna SQL naredba', 'https://docs.python.org/3/library/sqlite3.html#sqlite3.Cursor.execute')]
  },
  idor: {
    question: 'Da li to što znam broj resursa znači da smem da mu pristupim?',
    historicalSummary: 'IDOR je zasebno naveden 2007. i 2013; danas ga razmatramo u kontroli pristupa.',
    preventionSummary: 'Rešiv propust: server proverava korisnika, resurs i radnju pri svakom pristupu.',
    pages: {
      idea: {
        title: 'IDOR:\nidentifikator nije dozvola.',
        lead: 'Insecure Direct Object Reference nastaje kada aplikacija prihvati izbor objekta bez odgovarajuće provere prava pristupa.',
        points: [
          { title: 'Objekat', text: 'Profil, račun, poruka ili dokument koji aplikacija prepoznaje po identifikatoru.' },
          { title: 'Ideja napada', text: 'Zatražiti drugi objekat ili radnju i iskoristiti propuštenu autorizaciju.' },
          { title: 'Moguće posledice', text: 'Čitanje, menjanje ili brisanje tuđeg privatnog sadržaja, zavisno od propusta.' }
        ],
        detail: 'Direktna referenca sama po sebi nije ranjivost. Javni resurs može biti namenjen svima. Problem postoji kada pravila kažu da pristup nije dozvoljen, a server ga ipak odobri. Prijava utvrđuje identitet; autorizacija određuje šta taj identitet sme.',
        speech: 'Uporedi broj sobe sa ključem. Znati broj ne daje pravo ulaska. Prvo objasni pravilo pristupa, pa tek kasnije promenu broja u adresi; bez tog pravila publika ne može razlikovati javni profil od propusta.'
      },
      mechanism: {
        title: 'Korisnik. Resurs.\nDozvoljena radnja.',
        lead: 'Provera mora da poveže sva tri pitanja na serveru.',
        points: [
          { title: '01 · Referenca iz zahteva', text: 'ID stiže kroz putanju, parametar ili telo zahteva; dugme nije jedini način slanja.' },
          { title: '02 · Nepotpuna provera', text: 'Server proveri prijavu ili postojanje objekta, ali preskoči dozvolu za njega.' },
          { title: '03 · Preširok pristup', text: 'Podatak ili promena postanu dostupni van pravila vlasništva, uloge ili organizacije.' }
        ],
        detail: 'Horizontalno kršenje pristupa prelazi na tuđ resurs sličnog nivoa. Vertikalno kršenje prelazi granicu privilegija; to je širi problem kontrole pristupa i nije svako takvo kršenje IDOR. Nasumični UUID otežava pogađanje, ali poznati identifikator i dalje mora proći proveru.',
        speech: 'Pitaj da li isti korisnik sme da vidi, izmeni i obriše isti dokument. Dozvole mogu biti različite za svaku radnju. Podseti da kontrola važi i za API i preuzimanje fajlova, ne samo za ekran profila.'
      },
      history: {
        title: 'Od IDOR-a do\nšire kontrole pristupa.',
        lead: 'Naziv kategorije se menja; pitanje „ko sme šta“ ostaje.',
        points: [
          { title: '2007', text: 'Insecure Direct Object Reference je A4 u OWASP Top 10.' },
          { title: '2013', text: 'Insecure Direct Object References ostaje A4.' },
          { title: '2025', text: 'Broken Access Control je A01, šira kategorija koja uključuje propuste ovog tipa.' }
        ],
        detail: 'Rang šire kategorije nije merenje učestalosti samo IDOR-a. Umesto nagađanja kada je bio najpopularniji, pokazujemo kontinuitet dokumentovanja. Današnji API-ji i aplikacije sa više organizacija traže pažljivo definisana ista osnovna pravila pristupa.',
        speech: 'Reci: „Nismo prevazišli dozvole tako što smo promenili tehnologiju.“ Traži od publike da zamisli korisnika koji istovremeno radi u dva tima: koji dokument sme da dobije u kom kontekstu?'
      },
      prevention: {
        title: 'Pravilo na serveru.\nZa svaki pristup.',
        lead: 'Ovaj propust može da se spreči kada je autorizacija deo svakog relevantnog puta do resursa.',
        points: [
          { title: 'Definiši politiku', text: 'Ko sme koju radnju nad kojim resursom? Podrazumevano odbij neodobren pristup.' },
          { title: 'Primeni je dosledno', text: 'Pretragu ograniči na dozvoljene objekte i proveri ulogu, vlasništvo i granice organizacije.' },
          { title: 'Testiraj više identiteta', text: 'Sopstveni i tuđ resurs, različite uloge, svaka operacija i svaka ulazna tačka.' }
        ],
        detail: 'Skriveno dugme nije serverska kontrola. UUID je dodatna prepreka, ne dokaz dozvole. Glavni preostali rizik su nejasna poslovna pravila ili propušten endpoint. Zato test treba da pokuša i dozvoljen i zabranjen pristup, a ne samo da proveri uspešnu prijavu.',
        speech: 'Najavi da je u primeru korisnik već prijavljen. Time uklanjamo zabunu da problem rešavamo novom lozinkom. Posmatramo da li server poštuje pravo nad baš traženim privatnim profilom.'
      }
    },
    sources: [source('OWASP · IDOR', cs('Insecure_Direct_Object_Reference_Prevention')), history2007, history2013, current]
  },
  xss: {
    question: 'Ko odlučuje šta je na stranici tekst, a šta aktivan kod?',
    historicalSummary: 'XSS je A1 u OWASP listi 2007. i A3 u 2013; 2025. je obuhvaćen kategorijom Injection.',
    preventionSummary: 'Preventabilan uz bezbedno prikazivanje za svaki kontekst; HTML zahteva sanitizaciju.',
    pages: {
      idea: {
        title: 'XSS:\ntuđ sadržaj dobija moć koda.',
        lead: 'Cross-Site Scripting nastaje kada nepoverljiv sadržaj dospe na mesto gde ga browser tumači kao aktivan sadržaj aplikacije.',
        points: [
          { title: 'Gde se događa', text: 'U browseru osobe koja otvara ranjivu stranicu, u kontekstu njenog sajta.' },
          { title: 'Ideja napada', text: 'Preći granicu između korisničkog sadržaja i programa koji upravlja stranicom.' },
          { title: 'Moguće posledice', text: 'Izmena prikaza, obmanjujuće radnje ili pristup podacima dostupnim stranici.' }
        ],
        detail: 'XSS nije napad na SQL bazu. Ovde pogrešno tumači browser. Zamislite oglasnu tablu: svako može okačiti poruku, ali poruka ne sme postati pravilo koje upravlja celom tablom. Konkretan efekat zavisi od mesta prikaza i zaštita aplikacije.',
        speech: 'Najpre razdvoji SQL i XSS pitanjem: „Ko sada tumači unos?“ Ovde je odgovor browser. Naglasi da ne pokazujemo samo ružan tekst u komentaru, već problem kada sadržaj dobije ovlašćenja stranice.'
      },
      mechanism: {
        title: 'Isti problem.\nViše puteva do stranice.',
        lead: 'Nazivi opisuju put sadržaja; presudan ostaje način na koji se koristi.',
        points: [
          { title: 'Stored · sačuvani', text: 'Sadržaj se sačuva i kasnije prikaže drugim posetiocima.' },
          { title: 'Reflected · vraćeni', text: 'Sadržaj iz zahteva se odmah uključi u odgovor stranice.' },
          { title: 'DOM-based', text: 'Kod u browseru nebezbedno povezuje izvor podataka i mesto upisa u DOM.' }
        ],
        detail: 'DOM je model elemenata stranice kojim skripte upravljaju. DOM-based opisuje klijentski uzrok i može se preklapati sa drugim podelama. Oznake koje liče na HTML nisu dovoljne za XSS: važni su kontekst i opasno mesto upisa. Kodiranje za tekst nije automatski pravilno za URL ili JavaScript.',
        speech: 'Za svaki put upotrebi po jednu rečenicu, bez payload-a. Pitaj: „Da li svaki komentar sa zagradama postaje napad?“ Ne — odlučuje način upotrebe. U primeru ćemo bezbedno animirati posledicu, bez izvršavanja unosa.'
      },
      history: {
        title: 'Framework pomaže.\nGranica ostaje.',
        lead: 'XSS je među dugo dokumentovanim rizicima veb aplikacija.',
        points: [
          { title: '2007', text: 'Cross-Site Scripting je A1 na OWASP listi.' },
          { title: '2013', text: 'XSS je A3; i dalje je zasebna kategorija.' },
          { title: '2025', text: 'XSS je deo kategorije A05 Injection, zajedno sa drugim vrstama ubrizgavanja.' }
        ],
        detail: 'Ovo ne dokazuje da je 2007. bio globalni vrhunac. Moderne biblioteke često bezbedno prikazuju običan tekst, ali mogu nuditi i zaobilazne puteve za sirov HTML. U našem nastavnom modelu ključno pitanje je da li programer čuva bezbedan način prikaza pri svakoj izmeni.',
        speech: 'Reci: „React nam pomaže kada ga koristimo kako je predviđeno. To nije obećanje da je svaka React aplikacija imuna.“ Poveži istoriju sa praksom: bezbedna podrazumevana opcija vredi samo ako je ne zaobiđemo.'
      },
      prevention: {
        title: 'Prikaži sadržaj.\nSačuvaj njegovu ulogu.',
        lead: 'Zaštita mora odgovarati mestu na kom podatak završava.',
        points: [
          { title: 'Običan tekst', text: 'Koristi bezbedne tekstualne API-je i odgovarajuće izlazno kodiranje.' },
          { title: 'Kada je HTML potreban', text: 'Primeni održavanu sanitizaciju; izbegavaj opasne kontekste i naknadno kvarenje rezultata.' },
          { title: 'Dodatni slojevi', text: 'CSP ograničava neke posledice. Testiraj sva mesta prikaza i održavaj zavisnosti.' }
        ],
        detail: 'CSP je politika browsera za dozvoljene izvore i ponašanja sadržaja; sama nije zamena za bezbedan prikaz. HTTPS štiti prenos, a ne rešava XSS. HttpOnly ograničava čitanje kolačića iz skripte, ali ne sprečava svaku radnju već prisutnog zlonamernog koda.',
        speech: 'Traži da publika dovrši: „Komentar treba da ostane… tekst.“ Potom prikaži primer. U popravci objasni šta tačno React tekstualna interpolacija radi i zašto pravila ne preslikavamo nekritički na druge kontekste.'
      }
    },
    sources: [source('OWASP · XSS', cs('Cross_Site_Scripting_Prevention')), source('OWASP · DOM XSS', cs('DOM_based_XSS_Prevention')), history2007, history2013, current]
  },
  brute: {
    question: 'Šta ako je provera lozinke tačna, ali broj pokušaja nije ograničen?',
    historicalSummary: 'NIST smernice iz 2017. već obrađuju rate limiting; izdanje 2025. nastavlja taj zahtev.',
    preventionSummary: 'Rizik se snažno smanjuje slojevima zaštite; samo usporavanje ne rešava sve krađe naloga.',
    pages: {
      idea: {
        title: 'Napadi na prijavu:\nupornost i ponovna upotreba.',
        lead: 'Napadač pokušava da se predstavi kao korisnik pogađanjem lozinke ili upotrebom već kompromitovanih podataka.',
        points: [
          { title: 'Brute-force', text: 'Sistematsko isprobavanje kandidata za lozinku.' },
          { title: 'Password spraying', text: 'Mali broj čestih lozinki isprobava se nad mnogo naloga.' },
          { title: 'Credential stuffing', text: 'Isprobavaju se parovi nalog–lozinka koji su procureli na drugom mestu.' }
        ],
        detail: 'Ove tehnike imaju isti mogući cilj — preuzimanje naloga — ali različite obrasce. Važno je objasniti ih pre animacije: pet pokušaja nije dokaz da će se lozinka pogoditi. Demonstracija pokazuje kako aplikacija reaguje na ponavljanje, a ne alat za pronalaženje lozinki.',
        speech: 'Uporedi pogađanje ključa sa korišćenjem već ukradenog ključa koji ljudi ponavljaju na više vrata. Pitaj zašto ista lozinka na dva sajta povezuje njihove rizike. Nijedna prava lozinka nije potrebna u ovom predavanju.'
      },
      mechanism: {
        title: 'Online i offline\nnisu isti problem.',
        lead: 'Mesto na kom se proverava kandidat određuje koje kontrole mogu da deluju.',
        points: [
          { title: '01 · Online prijavljivanje', text: 'Pokušaji dolaze aplikaciji; ona može ograničiti učestalost i tražiti dodatni faktor.' },
          { title: '02 · Distribuirani pokušaji', text: 'Više adresa i naloga može otežati otkrivanje; samo limit po IP-u je nepotpun.' },
          { title: '03 · Offline provera', text: 'Posle krađe heševa, kandidati se mogu proveravati van aplikacije, mimo njenog limita.' }
        ],
        detail: 'Heš je jednosmerni rezultat obrade lozinke. Za čuvanje se koriste namenske skupe funkcije i jedinstveni salt; to otežava offline proveru. Rate limiting znači ograničavanje pokušaja u vremenu i deluje na online put. Oporavak naloga je takođe ulaz koji zahteva pažljivo projektovanje.',
        speech: 'Nacrtaj granicu oko servera: „Ovde možemo usporiti pokušaje. Ako je neko već odneo heševe, ovo dugme za usporavanje tamo ne postoji.“ Zato ne menjamo skladištenje lozinki i ograničenje prijave jedno drugim.'
      },
      history: {
        title: 'Stara ideja.\nAutomatizovano ponavljanje.',
        lead: 'Smernice beleže kontinuitet zaštite; ne određuju jednu godinu popularnosti.',
        points: [
          { title: '2017', text: 'NIST SP 800-63B obrađuje ograničavanje neuspelih pokušaja.' },
          { title: '2025', text: 'Novo izdanje SP 800-63B-4 obuhvata i otpornost na phishing i upravljanje pokušajima.' },
          { title: 'Danas', text: 'Online pokušaje, procurele lozinke i offline heševe razmatramo kao različite rizike.' }
        ],
        detail: 'Godina smernice nije datum nastanka napada. Za ovaj čas ne tvrdimo precizan istorijski vrhunac. Pouka je da se sama provera „lozinka je tačna“ mora dopuniti zaštitom celog toka prijave, čuvanja tajni i povratka pristupa nalogu.',
        speech: 'Reci: „Brži računari nisu jedini razlog da ovo razumemo. Važna je i ponovna upotreba lozinki i to gde uopšte imamo kontrolu nad pokušajima.“ Vrati se na tri odvojena pojma sa prvog slajda.'
      },
      prevention: {
        title: 'Usporavanje +\njača potvrda identiteta.',
        lead: 'Kombinujemo zaštite, uz očuvanje pristupa legitimnim korisnicima.',
        points: [
          { title: 'Ograniči pokušaje', text: 'Prati nalog i kontekst, uvedi progresivno usporavanje i beleži sumnjive obrasce.' },
          { title: 'Zaštiti akreditive', text: 'Jedinstvene lozinke, provera kompromitovanih izbora i pravilno skladištenje heševa.' },
          { title: 'Dodaj otpornost', text: 'MFA; gde je moguće, passkeys ili drugi phishing-otporni mehanizmi. Zaštiti i oporavak.' }
        ],
        detail: 'MFA znači više faktora autentikacije. Nisu svi jednako otporni na phishing: jednokratni kod može biti izmamljen. Trajno zaključavanje omogućava napadaču da uskraćuje pristup drugima. Cilj je manja verovatnoća uspeha i rano otkrivanje, bez obećanja potpune zaštite naloga jednim limitom.',
        speech: 'Pitaj: „Šta ako neko namerno pogreši lozinku za svačiji nalog?“ Time objasni problem grubog zaključavanja. Zatim najavi pet kontrolisanih događaja u modelu i posmatranje odgovora aplikacije.'
      }
    },
    sources: [source('OWASP · autentikacija', cs('Authentication')), source('OWASP · credential stuffing', cs('Credential_Stuffing_Prevention')), nist, source('NIST · izdanje 2017', 'https://pages.nist.gov/800-63-3/sp800-63b.html')]
  },
  csrf: {
    question: 'Da li važeća sesija dokazuje da je korisnik želeo ovu radnju?',
    historicalSummary: 'CSRF je A5 u OWASP listi 2007, A8 u 2013; zaštita i danas zavisi od arhitekture.',
    preventionSummary: 'Preventabilan za konkretne tokove uz provere zahteva; SameSite je deo odbrane.',
    pages: {
      idea: {
        title: 'CSRF:\nsesija bez namere.',
        lead: 'Cross-Site Request Forgery navodi browser prijavljenog korisnika da pošalje neželjeni zahtev aplikaciji kojoj taj korisnik veruje.',
        points: [
          { title: 'Šta se zloupotrebljava', text: 'Autentikacioni podatak koji browser u odgovarajućim okolnostima automatski prilaže zahtevu.' },
          { title: 'Ideja napada', text: 'Izazvati promenu u ime korisnika bez odgovarajuće provere porekla i namere zahteva.' },
          { title: 'Moguće posledice', text: 'Neželjene promene postavki ili druge radnje koje nalog inače sme da izvrši.' }
        ],
        detail: 'Napadač ne mora pročitati odgovor da bi neželjena promena bila problem. CSRF nije isto što i krađa lozinke ili XSS: zahtevu daje identitet postojeća sesija. Primer za publiku je uredno potpisan nalog čiji sadržaj vlasnik nije nameravao da pošalje.',
        speech: 'Ponovi dva odvojena pitanja: „Ko je korisnik?“ i „Zašto je ovaj zahtev stigao?“ Prvo može imati tačan odgovor, a da druga provera nedostaje. Tek zatim uvedi dva taba u budućem primeru.'
      },
      mechanism: {
        title: 'Kada browser\npostane posrednik.',
        lead: 'Rizik postoji kada se spoje uslovi za slanje i nedostaju provere na prijemnoj strani.',
        points: [
          { title: '01 · Važeća prijava', text: 'Korisnik ima akreditiv koji browser može automatski poslati uz zahtev.' },
          { title: '02 · Izazvan zahtev', text: 'Nepouzdana stranica može pokrenuti zahtev za radnju pod uslovima browsera.' },
          { title: '03 · Nedostaje potvrda', text: 'Server prihvata promenu bez odgovarajućeg tokena ili drugih provera zahteva.' }
        ],
        detail: 'Pravila kolačića, metoda i načina slanja utiču na izvodljivost. API koji prihvata samo eksplicitni Authorization header ima drugačiji profil rizika od automatski poslatog kolačića. CORS nije univerzalni lek: ograničavanje čitanja odgovora ne sprečava svako slanje zahteva.',
        speech: 'Nemoj reći da svaki drugi tab uvek nosi sesiju. Pređi kroz uslove i reci da arhitektura određuje zaštitu. Pomozi publici da razlikuje „može da izazove promenu“ od „može da pročita sve podatke“.'
      },
      history: {
        title: 'Zaštite napreduju.\nProvere ostaju potrebne.',
        lead: 'CSRF je dugo prepoznat, a biblioteke i browseri daju slojeve odbrane.',
        points: [
          { title: '2007', text: 'CSRF je A5 na OWASP Top 10 listi.' },
          { title: '2013', text: 'CSRF je A8. Niži rang nije dokaz da je problem nestao.' },
          { title: 'Danas', text: 'OWASP smernice kombinuju tokene, osobine kolačića i provere konteksta zahteva.' }
        ],
        detail: 'Ovo su istorijski orijentiri iz konkretnih izdanja, ne univerzalna statistika napada. U nastavnoj proceni relevantnost zavisi od toga kako aplikacija autentikuje zahteve i menja stanje. Zaštita ugrađena u framework mora biti uključena i pravilno korišćena.',
        speech: 'Pitaj: „Ako je problem star, da li smemo da isključimo kontrolu koju biblioteka već pruža?“ Poveži odgovor sa novim endpointima i izuzecima koji mogu zaobići postojeću zaštitu.'
      },
      prevention: {
        title: 'Potvrdi zahtev.\nSačuvaj stanje.',
        lead: 'Koristi podržani mehanizam frameworka i proveravaj radnje koje menjaju podatke.',
        points: [
          { title: 'Osnovni mehanizam', text: 'Odgovarajući CSRF token i serverska validacija; ne menjaj stanje običnim GET zahtevom.' },
          { title: 'Dodatne provere', text: 'SameSite politika i odgovarajuće Origin/Referer ili Fetch Metadata provere.' },
          { title: 'Osetljive promene', text: 'Po potrebi traži ponovnu potvrdu i testiraj odbijanje nedostajućeg ili nevažećeg tokena.' }
        ],
        detail: 'SameSite=Lax nije zabrana svih cross-site zahteva. Token nije univerzalna odbrana od XSS-a, koji može delovati iz samog sajta. Autentikacija i autorizacija i dalje su potrebne. Popravka je proverljiva za konkretan tok; ne postoji jedan atribut koji rešava svaku arhitekturu.',
        speech: 'Pre primera traži formulaciju: „Prijavljen ne znači da je želeo ovu promenu.“ Zatim pokaži istu radnju bez i sa proverom, bez pravih mrežnih zahteva. U oba slučaja identitet ostaje isti.'
      }
    },
    sources: [source('OWASP · CSRF', cs('Cross-Site_Request_Forgery_Prevention')), history2007, history2013, source('RFC 6265 · cookies', 'https://datatracker.ietf.org/doc/html/rfc6265')]
  },
  upload: {
    question: 'Šta sve aplikacija obećava kada prihvati tuđ fajl?',
    historicalSummary: 'CWE-434 dokumentuje ovu slabost od 2006, sa primerima ranijih propusta.',
    preventionSummary: 'Rizik se kontroliše kroz prijem, obradu i čuvanje; skener ne daje potpunu garanciju.',
    pages: {
      idea: {
        title: 'Upload:\nprihvatamo i sadržaj.',
        lead: 'Nebezbedan upload nastaje kada pravila prijema, obrade ili čuvanja tuđih datoteka dozvole opasno ponašanje.',
        points: [
          { title: 'Granica poverenja', text: 'Korisnik kontroliše fajl, naziv i prijavljeni tip. Server određuje šta prihvata i kako koristi.' },
          { title: 'Ideja napada', text: 'Provući sadržaj koji aplikacija kasnije opasno obradi, izvrši ili prikaže.' },
          { title: 'Moguće posledice', text: 'Od popunjavanja skladišta do napada kroz prikaz ili ranjivi obrađivač datoteke.' }
        ],
        detail: 'Upload nije jedna određena komanda niti je svaka pogrešna ekstenzija izvršivi napad. Posledica zavisi od naredne obrade i dozvola. Poređenje: prijem paketa ne završava se čitanjem nalepnice; važno je i šta je unutra i gde ćemo to odložiti.',
        speech: 'Prvo pitaj šta aplikacija radi sa fotografijom nakon slanja: čuva je, umanjuje, prikazuje, deli? Svaka radnja dodaje uslove zaštite. Tek zatim najavi naš pojednostavljen primer razlike između imena i sadržaja.'
      },
      mechanism: {
        title: 'Tri mesta\nna kojima nastaje rizik.',
        lead: 'Provera naziva pokriva samo mali deo celog životnog veka datoteke.',
        points: [
          { title: '01 · Prijem', text: 'Slaba kontrola formata, veličine, broja datoteka ili prava korisnika.' },
          { title: '02 · Obrada', text: 'Ranjiva biblioteka otvara fajl; obrada troši previše resursa ili tumači aktivan sadržaj.' },
          { title: '03 · Čuvanje i prikaz', text: 'Datoteka postaje izvršiva, prepisuje drugi fajl ili se drugima posluži u opasnom kontekstu.' }
        ],
        detail: 'MIME tip je opis formata, često prijavljen od klijenta; sam po sebi nije dokaz. Potpis fajla pomaže prepoznavanju, ali ni on ne dokazuje bezbednost celog sadržaja. Čak i stvarno podržan format zahteva ograničenu i održavanu obradu.',
        speech: 'Prati put paketa od prijema do police. Pitaj da li proverena JPG oznaka znači da je svaka biblioteka koja otvara fajl bez greške. Razdvoji proveru formata od bezbednosti softvera za obradu.'
      },
      history: {
        title: 'Dugovečna slabost.\nViše od ekstenzije.',
        lead: 'Postoje rani dokumentovani primeri; ne postoji jedan zajednički period popularnosti za sve upload napade.',
        points: [
          { title: '2002–2005', text: 'MITRE u CWE-434 navodi primere propusta iz ovog perioda.' },
          { title: '2006', text: 'Evidentiran je unos slabosti CWE-434 u istoriji kataloga.' },
          { title: 'Danas', text: 'OWASP opisuje odvojene rizike prijema, parsera, skladištenja i javnog preuzimanja.' }
        ],
        detail: 'Datumi primera i kataloga nisu datum prvog napada. U ovom predavanju savremenu relevantnost vezujemo za funkciju, ne za trend: svaka aplikacija koja prima datoteke treba da razmotri ceo put. Izvršavanje serverskog fajla je jedan mogući ishod, ne nužan rezultat upload-a.',
        speech: 'Ne predstavljaj upload kao problem samo nekog starog jezika. Publika može da navede avatar, CV ili PDF zadatak; isti posao prijema postoji u različitim tehnologijama, dok se specifične posledice razlikuju.'
      },
      prevention: {
        title: 'Kontroliši\nceo put datoteke.',
        lead: 'Poznati propusti su preventabilni; preostali rizik obrade smanjujemo izolacijom i održavanjem.',
        points: [
          { title: 'Pre prihvatanja', text: 'Dozvoljeni formati, provera sadržaja i ograničenja veličine, količine i prava pristupa.' },
          { title: 'Tokom obrade', text: 'Ažurne biblioteke, ograničeni resursi i izolovano okruženje; skeniranje kao dodatni sloj.' },
          { title: 'Pri čuvanju', text: 'Novo serversko ime, bez izvršavanja, van webroot-a ili na izdvojenom servisu.' }
        ],
        detail: 'Webroot je deo skladišta koji server direktno objavljuje. Preuzimanje privatnog fajla takođe mora proveriti autorizaciju. Antivirus nije dokaz da je svaka datoteka bezbedna, a jedna provera ekstenzije ne rešava parser, dozvole ni dostupnost. U primeru koristimo samo virtuelne fajlove.',
        speech: 'Pre prikaza modela zatraži tri glagola: „proveri, obradi ograničeno, sačuvaj bezbedno“. Kasnije pokaži šta naš mali model proverava i jasno odvoji to od pune implementacije produkcionog upload-a.'
      }
    },
    sources: [source('OWASP · file upload', cs('File_Upload')), source('MITRE · CWE-434 i istorija', 'https://cwe.mitre.org/data/definitions/434.html')]
  },
  phishing: {
    question: 'Šta ako napadač zaobiđe kod tako što ubedi osobu?',
    historicalSummary: 'APWG je osnovan 2003, a njegovi izveštaji iz 2004. već dokumentuju phishing kampanje.',
    preventionSummary: 'Rizik se smanjuje tehnikom i procesima; ljudsku obmanu ne uklanja jedan filter.',
    pages: {
      idea: {
        title: 'Phishing:\nnapad na poverenje.',
        lead: 'Napadač se predstavlja kao poznata osoba ili organizacija kako bi naveo žrtvu da otkrije podatke ili odobri štetnu radnju.',
        points: [
          { title: 'Uverljiv identitet', text: 'Naziv, izgled, priča ili glas stvaraju utisak da zahtev dolazi iz pouzdanog izvora.' },
          { title: 'Pritisak na odluku', text: 'Hitnost, autoritet, strah ili obećana nagrada guraju proveru u drugi plan.' },
          { title: 'Moguće posledice', text: 'Otkrivena lozinka, potvrđena prijava, plaćanje ili otvaranje opasnog sadržaja.' }
        ],
        detail: 'Phishing je oblik socijalnog inženjeringa: tehnički propust u aplikaciji nije uvek potreban. Korisno poređenje je lažna službena legitimacija uz uverljivu priču. Naš tekst microsoft/rnicrosoft kasnije pokazuje jedan vizuelni signal, a ne dokaz da je svaka prevara tog oblika.',
        speech: 'Reci: „Sistem može odbiti pogrešnu lozinku, ali šta ako osoba sama potvrdi zahtev prevarantu?“ Ne svodi temu na neopreznog korisnika: način prijave, izgled obaveštenja i proces provere takođe su odgovornost organizacije.'
      },
      mechanism: {
        title: 'Identitet. Kontekst.\nZahtev za radnju.',
        lead: 'Prevara povezuje poznat izgled sa neočekivanim sledećim korakom.',
        points: [
          { title: '01 · Kanal', text: 'E-mail, SMS, razgovor ili QR kod dovode osobu do poruke i zahteva.' },
          { title: '02 · Obmana', text: 'Sličan domen ili ime pošiljaoca i priča o problemu čine zahtev naizgled logičnim.' },
          { title: '03 · Odluka', text: 'Osoba unese tajnu, potvrdi pristup, plati ili pokrene sadržaj pre nezavisne provere.' }
        ],
        detail: 'Spear phishing je ciljano prilagođena poruka. AI može pomoći prilagođavanju jezika i sadržaja, pa pravopis nije dovoljan kriterijum. Katanac potvrđuje šifrovan kanal do datog domena, ne poštenje njegovog vlasnika. Vizuelna sličnost naziva i pravo poreklo su različita pitanja.',
        speech: 'Pitaj koja je razlika između poznatog imena na ekranu i nezavisno potvrđenog zahteva. Objasni da ne treba otvarati sumnjiv link samo da bismo ga istražili; proveru možemo započeti kroz već poznatu aplikaciju.'
      },
      history: {
        title: 'Od ranih kampanja\ndo savremenih kanala.',
        lead: 'Dokumentovan je najmanje decenijama; ne vezujemo ga za jednu završenu eru.',
        points: [
          { title: '2003', text: 'Osnovan je Anti-Phishing Working Group, APWG.' },
          { title: '2004', text: 'APWG izveštaji beleže konkretne kampanje i trendove phishing-a.' },
          { title: '2025', text: 'NIST smernice i dalje posebno razmatraju phishing-otpornu autentikaciju.' }
        ],
        detail: 'To nisu tvrdnje o prvoj prevari ili vrhuncu popularnosti. U našem tumačenju, ista ideja obmane može se preneti na novi komunikacioni kanal. Savremeni AI deo predavanja odvojeno razmatra šta automatizacija menja i zašto uverljiv izgled nije dokaz autentičnosti.',
        speech: 'Naglasak: „Menja se ambalaža poruke, a potreba da proverimo identitet i nameru ostaje.“ Ne predstavljaj microsoft/rnicrosoft kao imenovan istorijski incident: ovde je to ilustracija mogućeg vizuelnog trika.'
      },
      prevention: {
        title: 'Provera kroz\nnezavisan kanal.',
        lead: 'Najbolja odbrana povezuje ponašanje korisnika, dizajn proizvoda i mehanizam prijave.',
        points: [
          { title: 'Za korisnika', text: 'Zastani i otvori poznatu aplikaciju ili nezavisno potvrdi zahtev preko pouzdanog kontakta.' },
          { title: 'Za programera', text: 'Jasna obaveštenja, prijava sumnjivih poruka, zaštita oporavka i phishing-otporna autentikacija.' },
          { title: 'Ako se greška desi', text: 'Brzo prijavi incident, poništi pogođene sesije i zaštiti kompromitovan nalog.' }
        ],
        detail: 'Passkeys vezuju autentikaciju za odgovarajući sajt, ali ne zaustavljaju svaku prevaru, poput nagovaranja na pogrešno plaćanje. Jednokratni kod nije automatski phishing-otporan. Rizik je moguće snažno smanjiti; obećanje da će obuka ili jedan filter eliminisati svu ljudsku obmanu nije realno.',
        speech: 'Traži jednu radnju koju svi mogu zapamtiti: „Nezavisno otvori poznati kanal.“ Posle ove teorije pokaži slične reči, pa celu priču sa hitnom porukom. Publika sada zna zašto gleda adresu i kontekst.'
      }
    },
    sources: [source('APWG · osnivanje', 'https://education.apwg.org/about-APWG/APWG/'), source('APWG · decembar 2004', 'https://docs.apwg.org/reports/APWGPhishingActivityReport-December2004.pdf'), nist, source('OWASP · MFA', cs('Multifactor_Authentication'))]
  },
  session: {
    question: 'Zašto digitalnu propusnicu štitimo i nakon uspešne prijave?',
    historicalSummary: 'Cookies su standardizovani u RFC 2109 iz 1997; RFC 6265 iz 2011. uređuje njihov mehanizam.',
    preventionSummary: 'Smanjujemo krađu i zloupotrebu; kompromitovana važeća sesija mora umeti da se poništi.',
    pages: {
      idea: {
        title: 'Sesija:\nprijava nije kraj zaštite.',
        lead: 'Sesija povezuje naredne zahteve sa korisnikom koji je već prošao prijavu. Token često funkcioniše kao digitalna propusnica.',
        points: [
          { title: 'Prijava', text: 'Jednom se proverava identitet i uspostavlja stanje prijavljenog korisnika.' },
          { title: 'Propusnica', text: 'Browser kasnije prilaže identifikator koji server povezuje sa tom sesijom.' },
          { title: 'Ideja zloupotrebe', text: 'Važeću propusnicu koristi pogrešna osoba; server može prepoznati pogrešnog nosioca.' }
        ],
        detail: 'Bearer token se prihvata na osnovu posedovanja. To objašnjava zašto čuvanje lozinke nije dovoljna zaštita posle prijave. Poređenje je ulaznica: onaj ko je pokaže može biti prihvaćen dok važi, čak i ako nije osoba koja ju je prvobitno dobila.',
        speech: 'Počni pitanjem zašto ne kucamo lozinku pri svakom kliku. Zatim uvedi sesiju i njenu propusnicu. Razdvoji korisnika od dokaza koji server vidi; upravo tu nastaje rizik u našem kasnijem modelu.'
      },
      mechanism: {
        title: 'Krađa i fiksacija\nnisu ista stvar.',
        lead: 'Zaštita obuhvata izdavanje, upotrebu i prestanak važenja sesije.',
        points: [
          { title: '01 · Preuzimanje', text: 'Već izdata važeća sesija dospe pogrešnoj osobi i bude ponovo upotrebljena.' },
          { title: '02 · Fiksacija', text: 'Aplikacija posle prijave nastavi da koristi ranije poznat ili nametnut identifikator.' },
          { title: '03 · Predugo važenje', text: 'Sesija ostaje upotrebljiva i nakon trenutka kada je pristup trebalo ukinuti.' }
        ],
        detail: 'Putevi kompromitovanja mogu uključiti nebezbedan prenos, skladištenje ili druge propuste. Na ovom času ih ne izvodimo. HttpOnly otežava čitanje kolačića skriptom, ali kod koji već radi u stranici može i dalje slati radnje. Važeća sesija zato traži i kontrolu životnog veka.',
        speech: 'Razdvoji dve metafore: ukradena već izdata ulaznica i izdavanje nove ulaznice sa brojem koji druga osoba već zna. Rotacija pri prijavi rešava određeni problem fiksacije, dok poništavanje rešava prestanak važenja.'
      },
      history: {
        title: 'Duga istorija\nveb propusnice.',
        lead: 'Istorija mehanizma nije isto što i datum prvog napada na njega.',
        points: [
          { title: '1997', text: 'RFC 2109 opisuje HTTP upravljanje stanjem pomoću kolačića.' },
          { title: '2011', text: 'RFC 6265 opisuje Cookie i Set-Cookie i bezbednosna ograničenja mehanizma.' },
          { title: 'Danas', text: 'OWASP smernice pokrivaju atribute, rotaciju, vremenska ograničenja i poništavanje sesija.' }
        ],
        detail: 'Ovo su datumi standardizacije, ne tvrdnja kada je preuzimanje sesija bilo najpopularnije. U našem modelu relevantnost proizlazi iz načina rada: dok aplikacija priznaje neku propusnicu, mora kontrolisati njeno izdavanje, zaštitu i važenje, bez obzira na tehnologiju interfejsa.',
        speech: 'Reci: „Stari standard ne znači da je svaki kolačić nebezbedan.“ Važna je upotreba. Ne mešaj obične postavke sajta sa sesijskim identifikatorom koji može nositi pravo pristupa.'
      },
      prevention: {
        title: 'Zaštiti. Ograniči.\nPoništi.',
        lead: 'Različite kontrole štite različite delove životnog veka sesije.',
        points: [
          { title: 'Prenos i browser', text: 'HTTPS; Secure za slanje preko HTTPS-a, HttpOnly protiv čitanja iz skripte, odgovarajući SameSite.' },
          { title: 'Izdavanje i rok', text: 'Nepredvidljiv token, rotacija pri prijavi i promeni privilegija, ograničeno trajanje.' },
          { title: 'Prestanak pristupa', text: 'Serverska invalidacija, ispravna odjava i ponovna potvrda identiteta za osetljive radnje.' }
        ],
        detail: 'SameSite ograničava određeno cross-site slanje; ne dokazuje ko poseduje već kompromitovan token. Brisanje prikaza login-a nije odjava ako server i dalje prihvata staru propusnicu. Zaštita je skup kontrola; nijedan atribut naknadno ne razlikuje pravog vlasnika od svakog drugog nosioca.',
        speech: 'Pitaj šta bi trebalo da se desi ako stara propusnica stigne posle odjave. Očekivanje je odbijanje. U primeru ćemo pokazati upravo to ponašanje na izmišljenom tokenu, bez čitanja pravih kolačića.'
      }
    },
    sources: [source('OWASP · sesije', cs('Session_Management')), source('RFC 2109 · 1997', 'https://datatracker.ietf.org/doc/html/rfc2109'), source('RFC 6265 · 2011', 'https://datatracker.ietf.org/doc/html/rfc6265')]
  }
};
