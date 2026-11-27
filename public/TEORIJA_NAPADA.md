# RAF Cyber Lab — teorija svih osam napada

Provera izvora: 2026-11-10.

Skripta prati glavni sajt: https://raf-cyber-lab.vercel.app. Za svaku temu prvo idu ideja, mehanizam, istorijski kontekst i zaštita; tek zatim ilustracija, demonstracija i popravka.

Kompletan tok ima 135 slajdova i predviđa oko 75 minuta, odnosno 75–90 minuta uz detaljnu diskusiju. Sažeti tok ima 68 slajdova i okvirno traje 40 minuta. To su procene za vođeno predavanje, ne trajanje automatskog prikaza.

Istorijski datumi su dokumentovani orijentiri. Rang šire OWASP kategorije nije procenat svih napada niti dokaz godine globalne najveće popularnosti. Godina standarda ili smernice nije datum nastanka napada.

## Redosled izvođenja

1. Najavi temu i postavi početno pitanje.
2. Objasni šta napad pokušava i koju granicu prelazi.
3. Prođi kroz uslove, varijante i mehanizam.
4. Daj istorijski kontekst i objasni današnju relevantnost.
5. Razdvoji osnovnu zaštitu, dodatne slojeve i preostali rizik.
6. Pokaži normalan tok, pokušaj, grešku, posledicu i popravku.
7. Izvedi ugrađeni demo i završi poukom za programera.

U sažetom toku ostaje prvi teorijski slajd svake teme sa istorijskim tragom i kratkim odgovorom o sprečavanju. Klik na ostale delove teorije otvara kompletan tok. U detaljnom toku svaka od četiri celine ima sopstveni slajd i objašnjenje.

## SQL — teorija pre primera

**Početno pitanje:** Kada podatak prestaje da bude podatak i postaje naredba?

**Istorijski trag:** Injection je A2 u OWASP listi 2007, A1 u 2013; kategorija postoji i 2025.

**Može li da se spreči?** Propust je preventabilan: parametrizacija vrednosti i kontrolisana struktura upita.

### Ideja — SQL injection: podatak postaje naredba.

SQL je jezik kojim aplikacija traži i menja podatke. SQL injection menja nameravanu strukturu tog upita kroz nepoverljiv unos.

- **Granica poverenja:** Korisnik bira vrednost za pretragu. Programer određuje dozvoljenu naredbu.
- **Ideja napada:** Iskoristiti mešanje te dve uloge i promeniti značenje upita.
- **Moguće posledice:** Neovlašćeno čitanje ili menjanje podataka; ponekad i uklanjanje tabele.

Nije svaki neobičan unos SQL injection. Potreban je put kojim taj unos postaje deo SQL strukture. Ishod ograničavaju prava baze i način izvršavanja upita. Poređenje za publiku: na formularu smete popuniti odgovor, ali ne i prepisati pitanje.

**Za predavača:** Pre bilo kakve komande objasni šta baza radi. Reci: „Aplikacija postavlja pitanje, korisnik daje jednu vrednost. Problem nastaje ako korisnik može da promeni i samo pitanje.“ Zatim uvedi posledice, od čitanja do gubitka podataka.

### Mehanizam — Tri uslova za pogrešno tumačenje.

Važan je ceo put od unosa do baze, a ne samo znak koji vidimo u polju.

- **01 · Nepoverljiv izvor:** Podatak stiže iz zahteva, uvoza ili drugog izvora koji ne određuje pravila upita.
- **02 · Sklapanje SQL teksta:** Vrednost se direktno spaja sa naredbom umesto da se veže kao parametar.
- **03 · Izvršavanje i prava:** Biblioteka prihvata nastalu naredbu, a nalog baze sme da izvrši traženu radnju.

Napad može menjati uslov pretrage, otkrivati podatke kroz odgovor ili posredno ponašanje. Više naredbi iza ; samo je jedan slučaj. Naš kasniji DROP primer zahteva drajver koji dopušta više naredbi i pravo DROP. Python sqlite3.Cursor.execute prihvata samo jednu naredbu.

**Za predavača:** Prati tri kartice. Pitaj: „Ako nalog može samo da čita, sme li da ukloni tabelu?“ Odgovor poveži sa najmanjim pravima. Naglasi da odbijanje više naredbi ograničava baš taj primer, ali ne zamenjuje parametrizaciju drugih upita.

### Istorija — Dugo poznat. I dalje relevantan.

Dokumentovana zastupljenost na listama rizika govori da ovo nije nova ideja.

- **2007:** Injection Flaws je A2 na OWASP Top 10 listi.
- **2013:** Injection je A1, kao i na prethodnoj listi iz 2010.
- **2025:** Injection ostaje kategorija A05; obuhvata više vrsta, uključujući SQL injection.

Ove godine su dokumentovani orijentiri, ne datum nastanka niti dokaz globalnog vrhunca napada. U našem modelu razlog relevantnosti je jednostavan: stari kod, novi nebezbedni upiti ili pogrešno korišćenje biblioteke mogu ponovo otvoriti istu granicu.

**Za predavača:** Reci: „Znamo kako da sprečimo ovu grešku, ali znanje nije isto što i dosledna primena u svakom upitu.“ Ne predstavljaj redni broj kategorije kao procenat svih incidenata.

### Zaštita — Rešiv propust. Dosledna primena.

Struktura upita ostaje pod kontrolom programa, a vrednosti se prosleđuju odvojeno.

- **Osnovna zaštita:** Parametrizovani upiti. Za nazive kolona i slične delove biraj iz unapred dozvoljenog skupa.
- **Ograniči posledice:** Nalog baze dobija samo potrebna prava. Pregledaj i sirove upite unutar ORM-a.
- **Proveri popravku:** Testiraj neobične vrednosti i proveri da ostaju podaci, uz ispravne dozvole.

Zabrana pojedinih reči, ručno uklanjanje navodnika ili samo WAF nisu pouzdana zamena za pravilnu konstrukciju upita. Parametrizacija ne odlučuje ko sme da vidi podatak: autorizacija je zaseban zadatak. Sada možemo razumeti šta naš konkretan primer menja.

**Za predavača:** Pređi na primer tek kada publika ume da kaže: „Podatak ne sme da postane SQL struktura.“ Najavi da ćemo isti unos pogledati u dva modela. Popravku proveravamo ponašanjem, ne samo tvrdnjom da smo dodali filter.

### Sada primer

Otvori [početak teorije](https://raf-cyber-lab.vercel.app/#sql-teorija-idea), zatim idi redom do [prve ilustracije](https://raf-cyber-lab.vercel.app/#sql-slika-1) i [demonstracije](https://raf-cyber-lab.vercel.app/#sql-demonstracija).

### Primarni izvori

- [OWASP · SQL injection](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [OWASP Top 10 · 2007](https://wiki.owasp.org/images/f/f2/OWASP_Top_10_RC2.pdf)
- [OWASP Top 10 · 2013](https://wiki.owasp.org/images/f/f8/OWASP_Top_10_-_2013.pdf)
- [OWASP Top 10 · 2025](https://top10.owasp.org/2025/0x00_2025-Introduction/)
- [Python · jedna SQL naredba](https://docs.python.org/3/library/sqlite3.html#sqlite3.Cursor.execute)

## IDOR — teorija pre primera

**Početno pitanje:** Da li to što znam broj resursa znači da smem da mu pristupim?

**Istorijski trag:** IDOR je zasebno naveden 2007. i 2013; danas ga razmatramo u kontroli pristupa.

**Može li da se spreči?** Rešiv propust: server proverava korisnika, resurs i radnju pri svakom pristupu.

### Ideja — IDOR: identifikator nije dozvola.

Insecure Direct Object Reference nastaje kada aplikacija prihvati izbor objekta bez odgovarajuće provere prava pristupa.

- **Objekat:** Profil, račun, poruka ili dokument koji aplikacija prepoznaje po identifikatoru.
- **Ideja napada:** Zatražiti drugi objekat ili radnju i iskoristiti propuštenu autorizaciju.
- **Moguće posledice:** Čitanje, menjanje ili brisanje tuđeg privatnog sadržaja, zavisno od propusta.

Direktna referenca sama po sebi nije ranjivost. Javni resurs može biti namenjen svima. Problem postoji kada pravila kažu da pristup nije dozvoljen, a server ga ipak odobri. Prijava utvrđuje identitet; autorizacija određuje šta taj identitet sme.

**Za predavača:** Uporedi broj sobe sa ključem. Znati broj ne daje pravo ulaska. Prvo objasni pravilo pristupa, pa tek kasnije promenu broja u adresi; bez tog pravila publika ne može razlikovati javni profil od propusta.

### Mehanizam — Korisnik. Resurs. Dozvoljena radnja.

Provera mora da poveže sva tri pitanja na serveru.

- **01 · Referenca iz zahteva:** ID stiže kroz putanju, parametar ili telo zahteva; dugme nije jedini način slanja.
- **02 · Nepotpuna provera:** Server proveri prijavu ili postojanje objekta, ali preskoči dozvolu za njega.
- **03 · Preširok pristup:** Podatak ili promena postanu dostupni van pravila vlasništva, uloge ili organizacije.

Horizontalno kršenje pristupa prelazi na tuđ resurs sličnog nivoa. Vertikalno kršenje prelazi granicu privilegija; to je širi problem kontrole pristupa i nije svako takvo kršenje IDOR. Nasumični UUID otežava pogađanje, ali poznati identifikator i dalje mora proći proveru.

**Za predavača:** Pitaj da li isti korisnik sme da vidi, izmeni i obriše isti dokument. Dozvole mogu biti različite za svaku radnju. Podseti da kontrola važi i za API i preuzimanje fajlova, ne samo za ekran profila.

### Istorija — Od IDOR-a do šire kontrole pristupa.

Naziv kategorije se menja; pitanje „ko sme šta“ ostaje.

- **2007:** Insecure Direct Object Reference je A4 u OWASP Top 10.
- **2013:** Insecure Direct Object References ostaje A4.
- **2025:** Broken Access Control je A01, šira kategorija koja uključuje propuste ovog tipa.

Rang šire kategorije nije merenje učestalosti samo IDOR-a. Umesto nagađanja kada je bio najpopularniji, pokazujemo kontinuitet dokumentovanja. Današnji API-ji i aplikacije sa više organizacija traže pažljivo definisana ista osnovna pravila pristupa.

**Za predavača:** Reci: „Nismo prevazišli dozvole tako što smo promenili tehnologiju.“ Traži od publike da zamisli korisnika koji istovremeno radi u dva tima: koji dokument sme da dobije u kom kontekstu?

### Zaštita — Pravilo na serveru. Za svaki pristup.

Ovaj propust može da se spreči kada je autorizacija deo svakog relevantnog puta do resursa.

- **Definiši politiku:** Ko sme koju radnju nad kojim resursom? Podrazumevano odbij neodobren pristup.
- **Primeni je dosledno:** Pretragu ograniči na dozvoljene objekte i proveri ulogu, vlasništvo i granice organizacije.
- **Testiraj više identiteta:** Sopstveni i tuđ resurs, različite uloge, svaka operacija i svaka ulazna tačka.

Skriveno dugme nije serverska kontrola. UUID je dodatna prepreka, ne dokaz dozvole. Glavni preostali rizik su nejasna poslovna pravila ili propušten endpoint. Zato test treba da pokuša i dozvoljen i zabranjen pristup, a ne samo da proveri uspešnu prijavu.

**Za predavača:** Najavi da je u primeru korisnik već prijavljen. Time uklanjamo zabunu da problem rešavamo novom lozinkom. Posmatramo da li server poštuje pravo nad baš traženim privatnim profilom.

### Sada primer

Otvori [početak teorije](https://raf-cyber-lab.vercel.app/#idor-teorija-idea), zatim idi redom do [prve ilustracije](https://raf-cyber-lab.vercel.app/#idor-slika-1) i [demonstracije](https://raf-cyber-lab.vercel.app/#idor-demonstracija).

### Primarni izvori

- [OWASP · IDOR](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)
- [OWASP Top 10 · 2007](https://wiki.owasp.org/images/f/f2/OWASP_Top_10_RC2.pdf)
- [OWASP Top 10 · 2013](https://wiki.owasp.org/images/f/f8/OWASP_Top_10_-_2013.pdf)
- [OWASP Top 10 · 2025](https://top10.owasp.org/2025/0x00_2025-Introduction/)

## XSS — teorija pre primera

**Početno pitanje:** Ko odlučuje šta je na stranici tekst, a šta aktivan kod?

**Istorijski trag:** XSS je A1 u OWASP listi 2007. i A3 u 2013; 2025. je obuhvaćen kategorijom Injection.

**Može li da se spreči?** Preventabilan uz bezbedno prikazivanje za svaki kontekst; HTML zahteva sanitizaciju.

### Ideja — XSS: tuđ sadržaj dobija moć koda.

Cross-Site Scripting nastaje kada nepoverljiv sadržaj dospe na mesto gde ga browser tumači kao aktivan sadržaj aplikacije.

- **Gde se događa:** U browseru osobe koja otvara ranjivu stranicu, u kontekstu njenog sajta.
- **Ideja napada:** Preći granicu između korisničkog sadržaja i programa koji upravlja stranicom.
- **Moguće posledice:** Izmena prikaza, obmanjujuće radnje ili pristup podacima dostupnim stranici.

XSS nije napad na SQL bazu. Ovde pogrešno tumači browser. Zamislite oglasnu tablu: svako može okačiti poruku, ali poruka ne sme postati pravilo koje upravlja celom tablom. Konkretan efekat zavisi od mesta prikaza i zaštita aplikacije.

**Za predavača:** Najpre razdvoji SQL i XSS pitanjem: „Ko sada tumači unos?“ Ovde je odgovor browser. Naglasi da ne pokazujemo samo ružan tekst u komentaru, već problem kada sadržaj dobije ovlašćenja stranice.

### Mehanizam — Isti problem. Više puteva do stranice.

Nazivi opisuju put sadržaja; presudan ostaje način na koji se koristi.

- **Stored · sačuvani:** Sadržaj se sačuva i kasnije prikaže drugim posetiocima.
- **Reflected · vraćeni:** Sadržaj iz zahteva se odmah uključi u odgovor stranice.
- **DOM-based:** Kod u browseru nebezbedno povezuje izvor podataka i mesto upisa u DOM.

DOM je model elemenata stranice kojim skripte upravljaju. DOM-based opisuje klijentski uzrok i može se preklapati sa drugim podelama. Oznake koje liče na HTML nisu dovoljne za XSS: važni su kontekst i opasno mesto upisa. Kodiranje za tekst nije automatski pravilno za URL ili JavaScript.

**Za predavača:** Za svaki put upotrebi po jednu rečenicu, bez payload-a. Pitaj: „Da li svaki komentar sa zagradama postaje napad?“ Ne — odlučuje način upotrebe. U primeru ćemo bezbedno animirati posledicu, bez izvršavanja unosa.

### Istorija — Framework pomaže. Granica ostaje.

XSS je među dugo dokumentovanim rizicima veb aplikacija.

- **2007:** Cross-Site Scripting je A1 na OWASP listi.
- **2013:** XSS je A3; i dalje je zasebna kategorija.
- **2025:** XSS je deo kategorije A05 Injection, zajedno sa drugim vrstama ubrizgavanja.

Ovo ne dokazuje da je 2007. bio globalni vrhunac. Moderne biblioteke često bezbedno prikazuju običan tekst, ali mogu nuditi i zaobilazne puteve za sirov HTML. U našem nastavnom modelu ključno pitanje je da li programer čuva bezbedan način prikaza pri svakoj izmeni.

**Za predavača:** Reci: „React nam pomaže kada ga koristimo kako je predviđeno. To nije obećanje da je svaka React aplikacija imuna.“ Poveži istoriju sa praksom: bezbedna podrazumevana opcija vredi samo ako je ne zaobiđemo.

### Zaštita — Prikaži sadržaj. Sačuvaj njegovu ulogu.

Zaštita mora odgovarati mestu na kom podatak završava.

- **Običan tekst:** Koristi bezbedne tekstualne API-je i odgovarajuće izlazno kodiranje.
- **Kada je HTML potreban:** Primeni održavanu sanitizaciju; izbegavaj opasne kontekste i naknadno kvarenje rezultata.
- **Dodatni slojevi:** CSP ograničava neke posledice. Testiraj sva mesta prikaza i održavaj zavisnosti.

CSP je politika browsera za dozvoljene izvore i ponašanja sadržaja; sama nije zamena za bezbedan prikaz. HTTPS štiti prenos, a ne rešava XSS. HttpOnly ograničava čitanje kolačića iz skripte, ali ne sprečava svaku radnju već prisutnog zlonamernog koda.

**Za predavača:** Traži da publika dovrši: „Komentar treba da ostane… tekst.“ Potom prikaži primer. U popravci objasni šta tačno React tekstualna interpolacija radi i zašto pravila ne preslikavamo nekritički na druge kontekste.

### Sada primer

Otvori [početak teorije](https://raf-cyber-lab.vercel.app/#xss-teorija-idea), zatim idi redom do [prve ilustracije](https://raf-cyber-lab.vercel.app/#xss-slika-1) i [demonstracije](https://raf-cyber-lab.vercel.app/#xss-demonstracija).

### Primarni izvori

- [OWASP · XSS](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP · DOM XSS](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html)
- [OWASP Top 10 · 2007](https://wiki.owasp.org/images/f/f2/OWASP_Top_10_RC2.pdf)
- [OWASP Top 10 · 2013](https://wiki.owasp.org/images/f/f8/OWASP_Top_10_-_2013.pdf)
- [OWASP Top 10 · 2025](https://top10.owasp.org/2025/0x00_2025-Introduction/)

## BRUTE — teorija pre primera

**Početno pitanje:** Šta ako je provera lozinke tačna, ali broj pokušaja nije ograničen?

**Istorijski trag:** NIST smernice iz 2017. već obrađuju rate limiting; izdanje 2025. nastavlja taj zahtev.

**Može li da se spreči?** Rizik se snažno smanjuje slojevima zaštite; samo usporavanje ne rešava sve krađe naloga.

### Ideja — Napadi na prijavu: upornost i ponovna upotreba.

Napadač pokušava da se predstavi kao korisnik pogađanjem lozinke ili upotrebom već kompromitovanih podataka.

- **Brute-force:** Sistematsko isprobavanje kandidata za lozinku.
- **Password spraying:** Mali broj čestih lozinki isprobava se nad mnogo naloga.
- **Credential stuffing:** Isprobavaju se parovi nalog–lozinka koji su procureli na drugom mestu.

Ove tehnike imaju isti mogući cilj — preuzimanje naloga — ali različite obrasce. Važno je objasniti ih pre animacije: pet pokušaja nije dokaz da će se lozinka pogoditi. Demonstracija pokazuje kako aplikacija reaguje na ponavljanje, a ne alat za pronalaženje lozinki.

**Za predavača:** Uporedi pogađanje ključa sa korišćenjem već ukradenog ključa koji ljudi ponavljaju na više vrata. Pitaj zašto ista lozinka na dva sajta povezuje njihove rizike. Nijedna prava lozinka nije potrebna u ovom predavanju.

### Mehanizam — Online i offline nisu isti problem.

Mesto na kom se proverava kandidat određuje koje kontrole mogu da deluju.

- **01 · Online prijavljivanje:** Pokušaji dolaze aplikaciji; ona može ograničiti učestalost i tražiti dodatni faktor.
- **02 · Distribuirani pokušaji:** Više adresa i naloga može otežati otkrivanje; samo limit po IP-u je nepotpun.
- **03 · Offline provera:** Posle krađe heševa, kandidati se mogu proveravati van aplikacije, mimo njenog limita.

Heš je jednosmerni rezultat obrade lozinke. Za čuvanje se koriste namenske skupe funkcije i jedinstveni salt; to otežava offline proveru. Rate limiting znači ograničavanje pokušaja u vremenu i deluje na online put. Oporavak naloga je takođe ulaz koji zahteva pažljivo projektovanje.

**Za predavača:** Nacrtaj granicu oko servera: „Ovde možemo usporiti pokušaje. Ako je neko već odneo heševe, ovo dugme za usporavanje tamo ne postoji.“ Zato ne menjamo skladištenje lozinki i ograničenje prijave jedno drugim.

### Istorija — Stara ideja. Automatizovano ponavljanje.

Smernice beleže kontinuitet zaštite; ne određuju jednu godinu popularnosti.

- **2017:** NIST SP 800-63B obrađuje ograničavanje neuspelih pokušaja.
- **2025:** Novo izdanje SP 800-63B-4 obuhvata i otpornost na phishing i upravljanje pokušajima.
- **Danas:** Online pokušaje, procurele lozinke i offline heševe razmatramo kao različite rizike.

Godina smernice nije datum nastanka napada. Za ovaj čas ne tvrdimo precizan istorijski vrhunac. Pouka je da se sama provera „lozinka je tačna“ mora dopuniti zaštitom celog toka prijave, čuvanja tajni i povratka pristupa nalogu.

**Za predavača:** Reci: „Brži računari nisu jedini razlog da ovo razumemo. Važna je i ponovna upotreba lozinki i to gde uopšte imamo kontrolu nad pokušajima.“ Vrati se na tri odvojena pojma sa prvog slajda.

### Zaštita — Usporavanje + jača potvrda identiteta.

Kombinujemo zaštite, uz očuvanje pristupa legitimnim korisnicima.

- **Ograniči pokušaje:** Prati nalog i kontekst, uvedi progresivno usporavanje i beleži sumnjive obrasce.
- **Zaštiti akreditive:** Jedinstvene lozinke, provera kompromitovanih izbora i pravilno skladištenje heševa.
- **Dodaj otpornost:** MFA; gde je moguće, passkeys ili drugi phishing-otporni mehanizmi. Zaštiti i oporavak.

MFA znači više faktora autentikacije. Nisu svi jednako otporni na phishing: jednokratni kod može biti izmamljen. Trajno zaključavanje omogućava napadaču da uskraćuje pristup drugima. Cilj je manja verovatnoća uspeha i rano otkrivanje, bez obećanja potpune zaštite naloga jednim limitom.

**Za predavača:** Pitaj: „Šta ako neko namerno pogreši lozinku za svačiji nalog?“ Time objasni problem grubog zaključavanja. Zatim najavi pet kontrolisanih događaja u modelu i posmatranje odgovora aplikacije.

### Sada primer

Otvori [početak teorije](https://raf-cyber-lab.vercel.app/#brute-teorija-idea), zatim idi redom do [prve ilustracije](https://raf-cyber-lab.vercel.app/#brute-slika-1) i [demonstracije](https://raf-cyber-lab.vercel.app/#brute-demonstracija).

### Primarni izvori

- [OWASP · autentikacija](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP · credential stuffing](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)
- [NIST · autentikacija](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [NIST · izdanje 2017](https://pages.nist.gov/800-63-3/sp800-63b.html)

## CSRF — teorija pre primera

**Početno pitanje:** Da li važeća sesija dokazuje da je korisnik želeo ovu radnju?

**Istorijski trag:** CSRF je A5 u OWASP listi 2007, A8 u 2013; zaštita i danas zavisi od arhitekture.

**Može li da se spreči?** Preventabilan za konkretne tokove uz provere zahteva; SameSite je deo odbrane.

### Ideja — CSRF: sesija bez namere.

Cross-Site Request Forgery navodi browser prijavljenog korisnika da pošalje neželjeni zahtev aplikaciji kojoj taj korisnik veruje.

- **Šta se zloupotrebljava:** Autentikacioni podatak koji browser u odgovarajućim okolnostima automatski prilaže zahtevu.
- **Ideja napada:** Izazvati promenu u ime korisnika bez odgovarajuće provere porekla i namere zahteva.
- **Moguće posledice:** Neželjene promene postavki ili druge radnje koje nalog inače sme da izvrši.

Napadač ne mora pročitati odgovor da bi neželjena promena bila problem. CSRF nije isto što i krađa lozinke ili XSS: zahtevu daje identitet postojeća sesija. Primer za publiku je uredno potpisan nalog čiji sadržaj vlasnik nije nameravao da pošalje.

**Za predavača:** Ponovi dva odvojena pitanja: „Ko je korisnik?“ i „Zašto je ovaj zahtev stigao?“ Prvo može imati tačan odgovor, a da druga provera nedostaje. Tek zatim uvedi dva taba u budućem primeru.

### Mehanizam — Kada browser postane posrednik.

Rizik postoji kada se spoje uslovi za slanje i nedostaju provere na prijemnoj strani.

- **01 · Važeća prijava:** Korisnik ima akreditiv koji browser može automatski poslati uz zahtev.
- **02 · Izazvan zahtev:** Nepouzdana stranica može pokrenuti zahtev za radnju pod uslovima browsera.
- **03 · Nedostaje potvrda:** Server prihvata promenu bez odgovarajućeg tokena ili drugih provera zahteva.

Pravila kolačića, metoda i načina slanja utiču na izvodljivost. API koji prihvata samo eksplicitni Authorization header ima drugačiji profil rizika od automatski poslatog kolačića. CORS nije univerzalni lek: ograničavanje čitanja odgovora ne sprečava svako slanje zahteva.

**Za predavača:** Nemoj reći da svaki drugi tab uvek nosi sesiju. Pređi kroz uslove i reci da arhitektura određuje zaštitu. Pomozi publici da razlikuje „može da izazove promenu“ od „može da pročita sve podatke“.

### Istorija — Zaštite napreduju. Provere ostaju potrebne.

CSRF je dugo prepoznat, a biblioteke i browseri daju slojeve odbrane.

- **2007:** CSRF je A5 na OWASP Top 10 listi.
- **2013:** CSRF je A8. Niži rang nije dokaz da je problem nestao.
- **Danas:** OWASP smernice kombinuju tokene, osobine kolačića i provere konteksta zahteva.

Ovo su istorijski orijentiri iz konkretnih izdanja, ne univerzalna statistika napada. U nastavnoj proceni relevantnost zavisi od toga kako aplikacija autentikuje zahteve i menja stanje. Zaštita ugrađena u framework mora biti uključena i pravilno korišćena.

**Za predavača:** Pitaj: „Ako je problem star, da li smemo da isključimo kontrolu koju biblioteka već pruža?“ Poveži odgovor sa novim endpointima i izuzecima koji mogu zaobići postojeću zaštitu.

### Zaštita — Potvrdi zahtev. Sačuvaj stanje.

Koristi podržani mehanizam frameworka i proveravaj radnje koje menjaju podatke.

- **Osnovni mehanizam:** Odgovarajući CSRF token i serverska validacija; ne menjaj stanje običnim GET zahtevom.
- **Dodatne provere:** SameSite politika i odgovarajuće Origin/Referer ili Fetch Metadata provere.
- **Osetljive promene:** Po potrebi traži ponovnu potvrdu i testiraj odbijanje nedostajućeg ili nevažećeg tokena.

SameSite=Lax nije zabrana svih cross-site zahteva. Token nije univerzalna odbrana od XSS-a, koji može delovati iz samog sajta. Autentikacija i autorizacija i dalje su potrebne. Popravka je proverljiva za konkretan tok; ne postoji jedan atribut koji rešava svaku arhitekturu.

**Za predavača:** Pre primera traži formulaciju: „Prijavljen ne znači da je želeo ovu promenu.“ Zatim pokaži istu radnju bez i sa proverom, bez pravih mrežnih zahteva. U oba slučaja identitet ostaje isti.

### Sada primer

Otvori [početak teorije](https://raf-cyber-lab.vercel.app/#csrf-teorija-idea), zatim idi redom do [prve ilustracije](https://raf-cyber-lab.vercel.app/#csrf-slika-1) i [demonstracije](https://raf-cyber-lab.vercel.app/#csrf-demonstracija).

### Primarni izvori

- [OWASP · CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP Top 10 · 2007](https://wiki.owasp.org/images/f/f2/OWASP_Top_10_RC2.pdf)
- [OWASP Top 10 · 2013](https://wiki.owasp.org/images/f/f8/OWASP_Top_10_-_2013.pdf)
- [RFC 6265 · cookies](https://datatracker.ietf.org/doc/html/rfc6265)

## UPLOAD — teorija pre primera

**Početno pitanje:** Šta sve aplikacija obećava kada prihvati tuđ fajl?

**Istorijski trag:** CWE-434 dokumentuje ovu slabost od 2006, sa primerima ranijih propusta.

**Može li da se spreči?** Rizik se kontroliše kroz prijem, obradu i čuvanje; skener ne daje potpunu garanciju.

### Ideja — Upload: prihvatamo i sadržaj.

Nebezbedan upload nastaje kada pravila prijema, obrade ili čuvanja tuđih datoteka dozvole opasno ponašanje.

- **Granica poverenja:** Korisnik kontroliše fajl, naziv i prijavljeni tip. Server određuje šta prihvata i kako koristi.
- **Ideja napada:** Provući sadržaj koji aplikacija kasnije opasno obradi, izvrši ili prikaže.
- **Moguće posledice:** Od popunjavanja skladišta do napada kroz prikaz ili ranjivi obrađivač datoteke.

Upload nije jedna određena komanda niti je svaka pogrešna ekstenzija izvršivi napad. Posledica zavisi od naredne obrade i dozvola. Poređenje: prijem paketa ne završava se čitanjem nalepnice; važno je i šta je unutra i gde ćemo to odložiti.

**Za predavača:** Prvo pitaj šta aplikacija radi sa fotografijom nakon slanja: čuva je, umanjuje, prikazuje, deli? Svaka radnja dodaje uslove zaštite. Tek zatim najavi naš pojednostavljen primer razlike između imena i sadržaja.

### Mehanizam — Tri mesta na kojima nastaje rizik.

Provera naziva pokriva samo mali deo celog životnog veka datoteke.

- **01 · Prijem:** Slaba kontrola formata, veličine, broja datoteka ili prava korisnika.
- **02 · Obrada:** Ranjiva biblioteka otvara fajl; obrada troši previše resursa ili tumači aktivan sadržaj.
- **03 · Čuvanje i prikaz:** Datoteka postaje izvršiva, prepisuje drugi fajl ili se drugima posluži u opasnom kontekstu.

MIME tip je opis formata, često prijavljen od klijenta; sam po sebi nije dokaz. Potpis fajla pomaže prepoznavanju, ali ni on ne dokazuje bezbednost celog sadržaja. Čak i stvarno podržan format zahteva ograničenu i održavanu obradu.

**Za predavača:** Prati put paketa od prijema do police. Pitaj da li proverena JPG oznaka znači da je svaka biblioteka koja otvara fajl bez greške. Razdvoji proveru formata od bezbednosti softvera za obradu.

### Istorija — Dugovečna slabost. Više od ekstenzije.

Postoje rani dokumentovani primeri; ne postoji jedan zajednički period popularnosti za sve upload napade.

- **2002–2005:** MITRE u CWE-434 navodi primere propusta iz ovog perioda.
- **2006:** Evidentiran je unos slabosti CWE-434 u istoriji kataloga.
- **Danas:** OWASP opisuje odvojene rizike prijema, parsera, skladištenja i javnog preuzimanja.

Datumi primera i kataloga nisu datum prvog napada. U ovom predavanju savremenu relevantnost vezujemo za funkciju, ne za trend: svaka aplikacija koja prima datoteke treba da razmotri ceo put. Izvršavanje serverskog fajla je jedan mogući ishod, ne nužan rezultat upload-a.

**Za predavača:** Ne predstavljaj upload kao problem samo nekog starog jezika. Publika može da navede avatar, CV ili PDF zadatak; isti posao prijema postoji u različitim tehnologijama, dok se specifične posledice razlikuju.

### Zaštita — Kontroliši ceo put datoteke.

Poznati propusti su preventabilni; preostali rizik obrade smanjujemo izolacijom i održavanjem.

- **Pre prihvatanja:** Dozvoljeni formati, provera sadržaja i ograničenja veličine, količine i prava pristupa.
- **Tokom obrade:** Ažurne biblioteke, ograničeni resursi i izolovano okruženje; skeniranje kao dodatni sloj.
- **Pri čuvanju:** Novo serversko ime, bez izvršavanja, van webroot-a ili na izdvojenom servisu.

Webroot je deo skladišta koji server direktno objavljuje. Preuzimanje privatnog fajla takođe mora proveriti autorizaciju. Antivirus nije dokaz da je svaka datoteka bezbedna, a jedna provera ekstenzije ne rešava parser, dozvole ni dostupnost. U primeru koristimo samo virtuelne fajlove.

**Za predavača:** Pre prikaza modela zatraži tri glagola: „proveri, obradi ograničeno, sačuvaj bezbedno“. Kasnije pokaži šta naš mali model proverava i jasno odvoji to od pune implementacije produkcionog upload-a.

### Sada primer

Otvori [početak teorije](https://raf-cyber-lab.vercel.app/#upload-teorija-idea), zatim idi redom do [prve ilustracije](https://raf-cyber-lab.vercel.app/#upload-slika-1) i [demonstracije](https://raf-cyber-lab.vercel.app/#upload-demonstracija).

### Primarni izvori

- [OWASP · file upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- [MITRE · CWE-434 i istorija](https://cwe.mitre.org/data/definitions/434.html)

## PHISHING — teorija pre primera

**Početno pitanje:** Šta ako napadač zaobiđe kod tako što ubedi osobu?

**Istorijski trag:** APWG je osnovan 2003, a njegovi izveštaji iz 2004. već dokumentuju phishing kampanje.

**Može li da se spreči?** Rizik se smanjuje tehnikom i procesima; ljudsku obmanu ne uklanja jedan filter.

### Ideja — Phishing: napad na poverenje.

Napadač se predstavlja kao poznata osoba ili organizacija kako bi naveo žrtvu da otkrije podatke ili odobri štetnu radnju.

- **Uverljiv identitet:** Naziv, izgled, priča ili glas stvaraju utisak da zahtev dolazi iz pouzdanog izvora.
- **Pritisak na odluku:** Hitnost, autoritet, strah ili obećana nagrada guraju proveru u drugi plan.
- **Moguće posledice:** Otkrivena lozinka, potvrđena prijava, plaćanje ili otvaranje opasnog sadržaja.

Phishing je oblik socijalnog inženjeringa: tehnički propust u aplikaciji nije uvek potreban. Korisno poređenje je lažna službena legitimacija uz uverljivu priču. Naš tekst microsoft/rnicrosoft kasnije pokazuje jedan vizuelni signal, a ne dokaz da je svaka prevara tog oblika.

**Za predavača:** Reci: „Sistem može odbiti pogrešnu lozinku, ali šta ako osoba sama potvrdi zahtev prevarantu?“ Ne svodi temu na neopreznog korisnika: način prijave, izgled obaveštenja i proces provere takođe su odgovornost organizacije.

### Mehanizam — Identitet. Kontekst. Zahtev za radnju.

Prevara povezuje poznat izgled sa neočekivanim sledećim korakom.

- **01 · Kanal:** E-mail, SMS, razgovor ili QR kod dovode osobu do poruke i zahteva.
- **02 · Obmana:** Sličan domen ili ime pošiljaoca i priča o problemu čine zahtev naizgled logičnim.
- **03 · Odluka:** Osoba unese tajnu, potvrdi pristup, plati ili pokrene sadržaj pre nezavisne provere.

Spear phishing je ciljano prilagođena poruka. AI može pomoći prilagođavanju jezika i sadržaja, pa pravopis nije dovoljan kriterijum. Katanac potvrđuje šifrovan kanal do datog domena, ne poštenje njegovog vlasnika. Vizuelna sličnost naziva i pravo poreklo su različita pitanja.

**Za predavača:** Pitaj koja je razlika između poznatog imena na ekranu i nezavisno potvrđenog zahteva. Objasni da ne treba otvarati sumnjiv link samo da bismo ga istražili; proveru možemo započeti kroz već poznatu aplikaciju.

### Istorija — Od ranih kampanja do savremenih kanala.

Dokumentovan je najmanje decenijama; ne vezujemo ga za jednu završenu eru.

- **2003:** Osnovan je Anti-Phishing Working Group, APWG.
- **2004:** APWG izveštaji beleže konkretne kampanje i trendove phishing-a.
- **2025:** NIST smernice i dalje posebno razmatraju phishing-otpornu autentikaciju.

To nisu tvrdnje o prvoj prevari ili vrhuncu popularnosti. U našem tumačenju, ista ideja obmane može se preneti na novi komunikacioni kanal. Savremeni AI deo predavanja odvojeno razmatra šta automatizacija menja i zašto uverljiv izgled nije dokaz autentičnosti.

**Za predavača:** Naglasak: „Menja se ambalaža poruke, a potreba da proverimo identitet i nameru ostaje.“ Ne predstavljaj microsoft/rnicrosoft kao imenovan istorijski incident: ovde je to ilustracija mogućeg vizuelnog trika.

### Zaštita — Provera kroz nezavisan kanal.

Najbolja odbrana povezuje ponašanje korisnika, dizajn proizvoda i mehanizam prijave.

- **Za korisnika:** Zastani i otvori poznatu aplikaciju ili nezavisno potvrdi zahtev preko pouzdanog kontakta.
- **Za programera:** Jasna obaveštenja, prijava sumnjivih poruka, zaštita oporavka i phishing-otporna autentikacija.
- **Ako se greška desi:** Brzo prijavi incident, poništi pogođene sesije i zaštiti kompromitovan nalog.

Passkeys vezuju autentikaciju za odgovarajući sajt, ali ne zaustavljaju svaku prevaru, poput nagovaranja na pogrešno plaćanje. Jednokratni kod nije automatski phishing-otporan. Rizik je moguće snažno smanjiti; obećanje da će obuka ili jedan filter eliminisati svu ljudsku obmanu nije realno.

**Za predavača:** Traži jednu radnju koju svi mogu zapamtiti: „Nezavisno otvori poznati kanal.“ Posle ove teorije pokaži slične reči, pa celu priču sa hitnom porukom. Publika sada zna zašto gleda adresu i kontekst.

### Sada primer

Otvori [početak teorije](https://raf-cyber-lab.vercel.app/#phishing-teorija-idea), zatim idi redom do [prve ilustracije](https://raf-cyber-lab.vercel.app/#phishing-slika-1) i [demonstracije](https://raf-cyber-lab.vercel.app/#phishing-demonstracija).

### Primarni izvori

- [APWG · osnivanje](https://education.apwg.org/about-APWG/APWG/)
- [APWG · decembar 2004](https://docs.apwg.org/reports/APWGPhishingActivityReport-December2004.pdf)
- [NIST · autentikacija](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [OWASP · MFA](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html)

## SESSION — teorija pre primera

**Početno pitanje:** Zašto digitalnu propusnicu štitimo i nakon uspešne prijave?

**Istorijski trag:** Cookies su standardizovani u RFC 2109 iz 1997; RFC 6265 iz 2011. uređuje njihov mehanizam.

**Može li da se spreči?** Smanjujemo krađu i zloupotrebu; kompromitovana važeća sesija mora umeti da se poništi.

### Ideja — Sesija: prijava nije kraj zaštite.

Sesija povezuje naredne zahteve sa korisnikom koji je već prošao prijavu. Token često funkcioniše kao digitalna propusnica.

- **Prijava:** Jednom se proverava identitet i uspostavlja stanje prijavljenog korisnika.
- **Propusnica:** Browser kasnije prilaže identifikator koji server povezuje sa tom sesijom.
- **Ideja zloupotrebe:** Važeću propusnicu koristi pogrešna osoba; server može prepoznati pogrešnog nosioca.

Bearer token se prihvata na osnovu posedovanja. To objašnjava zašto čuvanje lozinke nije dovoljna zaštita posle prijave. Poređenje je ulaznica: onaj ko je pokaže može biti prihvaćen dok važi, čak i ako nije osoba koja ju je prvobitno dobila.

**Za predavača:** Počni pitanjem zašto ne kucamo lozinku pri svakom kliku. Zatim uvedi sesiju i njenu propusnicu. Razdvoji korisnika od dokaza koji server vidi; upravo tu nastaje rizik u našem kasnijem modelu.

### Mehanizam — Krađa i fiksacija nisu ista stvar.

Zaštita obuhvata izdavanje, upotrebu i prestanak važenja sesije.

- **01 · Preuzimanje:** Već izdata važeća sesija dospe pogrešnoj osobi i bude ponovo upotrebljena.
- **02 · Fiksacija:** Aplikacija posle prijave nastavi da koristi ranije poznat ili nametnut identifikator.
- **03 · Predugo važenje:** Sesija ostaje upotrebljiva i nakon trenutka kada je pristup trebalo ukinuti.

Putevi kompromitovanja mogu uključiti nebezbedan prenos, skladištenje ili druge propuste. Na ovom času ih ne izvodimo. HttpOnly otežava čitanje kolačića skriptom, ali kod koji već radi u stranici može i dalje slati radnje. Važeća sesija zato traži i kontrolu životnog veka.

**Za predavača:** Razdvoji dve metafore: ukradena već izdata ulaznica i izdavanje nove ulaznice sa brojem koji druga osoba već zna. Rotacija pri prijavi rešava određeni problem fiksacije, dok poništavanje rešava prestanak važenja.

### Istorija — Duga istorija veb propusnice.

Istorija mehanizma nije isto što i datum prvog napada na njega.

- **1997:** RFC 2109 opisuje HTTP upravljanje stanjem pomoću kolačića.
- **2011:** RFC 6265 opisuje Cookie i Set-Cookie i bezbednosna ograničenja mehanizma.
- **Danas:** OWASP smernice pokrivaju atribute, rotaciju, vremenska ograničenja i poništavanje sesija.

Ovo su datumi standardizacije, ne tvrdnja kada je preuzimanje sesija bilo najpopularnije. U našem modelu relevantnost proizlazi iz načina rada: dok aplikacija priznaje neku propusnicu, mora kontrolisati njeno izdavanje, zaštitu i važenje, bez obzira na tehnologiju interfejsa.

**Za predavača:** Reci: „Stari standard ne znači da je svaki kolačić nebezbedan.“ Važna je upotreba. Ne mešaj obične postavke sajta sa sesijskim identifikatorom koji može nositi pravo pristupa.

### Zaštita — Zaštiti. Ograniči. Poništi.

Različite kontrole štite različite delove životnog veka sesije.

- **Prenos i browser:** HTTPS; Secure za slanje preko HTTPS-a, HttpOnly protiv čitanja iz skripte, odgovarajući SameSite.
- **Izdavanje i rok:** Nepredvidljiv token, rotacija pri prijavi i promeni privilegija, ograničeno trajanje.
- **Prestanak pristupa:** Serverska invalidacija, ispravna odjava i ponovna potvrda identiteta za osetljive radnje.

SameSite ograničava određeno cross-site slanje; ne dokazuje ko poseduje već kompromitovan token. Brisanje prikaza login-a nije odjava ako server i dalje prihvata staru propusnicu. Zaštita je skup kontrola; nijedan atribut naknadno ne razlikuje pravog vlasnika od svakog drugog nosioca.

**Za predavača:** Pitaj šta bi trebalo da se desi ako stara propusnica stigne posle odjave. Očekivanje je odbijanje. U primeru ćemo pokazati upravo to ponašanje na izmišljenom tokenu, bez čitanja pravih kolačića.

### Sada primer

Otvori [početak teorije](https://raf-cyber-lab.vercel.app/#session-teorija-idea), zatim idi redom do [prve ilustracije](https://raf-cyber-lab.vercel.app/#session-slika-1) i [demonstracije](https://raf-cyber-lab.vercel.app/#session-demonstracija).

### Primarni izvori

- [OWASP · sesije](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [RFC 2109 · 1997](https://datatracker.ietf.org/doc/html/rfc2109)
- [RFC 6265 · 2011](https://datatracker.ietf.org/doc/html/rfc6265)

## Savremene pretnje i AI — nastavak

Posle ovih osam poglavlja dolaze ranjivosti i kompromitovanje paketa, promenljivi malver, dokumentovani AI eksperimenti, odbrana, AI pregled koda i prompt injection. Dodatni izvori su u IZVORI_SAVREMENE_PRETNJE.md. Sve demonstracije ostaju lokalni modeli sa izmišljenim podacima.
