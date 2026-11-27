# RAF Cyber Lab — jedna prezentacija na sajtu

Glavni prikaz je objedinjena prezentacija sa **144 slajda**, uključujući 32 teorijska uvoda, 40 uzastopnih ilustracija, osam ugrađenih demonstracija i pet kviz pitanja. Sažeti tok ima 75 slajdova i tri pitanja. Svaka tema počinje teorijom, pre konkretnog primera.

## Novo poglavlje: savremene pretnje i AI

Pre kviza dolazi osam novih slajdova: direktne i posredne zavisnosti, poznati propusti naspram kompromitovanih paketa, zaštita lanca isporuke, promenljivi malver, dokumentovani AI eksperimenti, ML/EDR odbrana, AI pregled koda i prompt injection. Svaki slajd ima primarne izvore i poseban govor predavača. Kompletan tok je sada okvirno 75–90 minuta, u zavisnosti od pitanja. Izvori i datumi provere su u `public/IZVORI_SAVREMENE_PRETNJE.md`.

## Kako se koristi

1. Otvori sajt ili samostalni `../ISPORUKA/RAF_Cyber_Lab_OFFLINE.html`.
2. Klikni **Pusti prezentaciju**. Zatim koristi **Dalje**, strelice ili razmak.
3. Uvod objašnjava problem, ranjivosti, napade i našu odgovornost kao programera, pa put browser → server → baza.
4. Svaki napad prvo ima četiri teorijska slajda: ideja, mehanizam, istorija i zaštita. Zatim idu situacija, pokušaj, greška, posledica i popravka — svaka je zaseban animirani slajd sa detaljnim objašnjenjem.
5. Na slajdu **Tvoj potez** demonstracija je već ugrađena. Prati korake desno i uporedi ranjivi i zaštićeni model. **Dalje** nastavlja istu prezentaciju.
6. Phishing uključuje poređenje **microsoft / rnicrosoft**, sa uvećanjem razlike i izmišljenim domenima `.example`.
7. **Sadržaj** otvara sve slajdove i izbor sažetog toka od oko 40 minuta i kompletnog toka od oko 75 minuta (75–90 uz diskusiju).
8. **Predavač** otvara poseban sinhronizovan prozor: trenutna replika, uputstva, sledeći slajd, tajmer i ceo originalni transkript. Prozor predavača i beleške (N) traže lozinku predavača — vidi „Lozinka predavača“.

Klik na ikonu za automatsko puštanje uključuje tajmer. Prezentacija čeka tvoj klik na naslovnoj, glasanju, phishing poređenju, kvizu i demonstracijama. Interval se bira u podešavanjima. Na nižem ekranu pojedini slajdovi i demo sadržaj mogu da se skroluju; navigacija ostaje na ekranu.

## SQL primer sa DROP TABLE

SQL demonstracija koristi tekstualni primer `marko15'; DROP TABLE demo_users; --`. Prikazuje odvojene SELECT i DROP naredbe, zatim uklonjenu tabelu u modelu i sačuvanu tabelu pri parametrizaciji. Više naredbi zavisi od drajvera, podešavanja i prava; Python `sqlite3.Cursor.execute()` ih ne prihvata u jednom pozivu. Nema prave baze niti izvršavanja unosa. Aktuelni govor za ovaj primer je u `src/data/sqlPresenter.json`, a originalni transkript ostaje sačuvan.

## Prečice

- ← / →, Page Up / Page Down: prethodni / sledeći slajd.
- Razmak: sledeći slajd, osim tokom rada u polju ili na dugmetu.
- F: ceo ekran; E: detaljno objašnjenje; M: sadržaj; N: beleške na trenutnom ekranu.
- Home / End: početak / kraj; Esc: zatvori panel.
- Na telefonu možeš koristiti dugmad ili prevlačenje levo/desno.

Za privatne beleške koristi dva proširena ekrana, ne klonirani prikaz. Beleške otvorene tasterom N vide se na trenutnom ekranu. Sinhronizacija dva prozora koristi isti profil pregledača i isti domen; lokalni server je pouzdaniji od `file:` adresa.

## Razvoj

Potreban je Node.js 22.18+ ili kompatibilni noviji LTS.

```sh
npm install
npm run dev
npm test
npm run test:mega
npm run build
npm run preview
```

U Windows PowerShell-u koristi `npm.cmd` ako je blokiran `npm.ps1`. Vite sluša na `http://127.0.0.1:5173`; produkcioni preview podrazumevano na portu 4173. Browser provera podrazumeva pokrenut server; drugu adresu postavi kroz `LAB_TEST_URL`.

`npm test` proverava model simulacija, oba plana i redosled prezentacije. `npm run test:mega` prolazi svih slajdova (144), osam demoa, kviz, prozor predavača, animacije, reduced motion i mobilne rasporede. Za kompatibilnost, prethodni laboratorijski prikaz ostaje na `?lab=1`, sa njegovim proverama `npm run test:browser`. Glavni sajt otvara novu objedinjenu prezentaciju.

## Struktura

- `src/MegaPresentation.tsx`: prikaz i kontrole jedinstvene prezentacije.
- `src/data/megaDeck.ts`: redosled, tekst, detaljna objašnjenja i uputstva za svaki kadar.
- `src/data/attackTheory.ts`: ideja, mehanizam, istorija, zaštita, govor i izvori za svih osam napada.
- `src/components/TheoryVisual.tsx`: teorijske kartice i navigacija kroz četiri dela.
- `src/components/StoryVisual.tsx`: animirane, kodom nacrtane ilustracije osam scenarija.
- `src/components/Demo.tsx`: osam ugrađenih, bezopasnih interaktivnih simulacija.
- `src/data/transcript.json`: ceo govor iz izvornog dokumenta.
- `src/mega.css`: responzivan izgled, animacije i podrška za smanjeno kretanje.
- `src/raf-theme.css`: zajednička svetla paleta inspirisana raf.edu.rs; boje u ostalim stilovima koriste semantičke promenljive iz ovog fajla.
- `src/readability.css`: krupnija tipografija, Roboto naslovi i Tahoma tekst, raspored gustih ilustracija i prikaz celog objašnjenja za čitanje.

## Offline i rezervni fajlovi

```sh
node scripts/make-theory-guide.mjs
npm run build
node scripts/make-offline.mjs
python scripts/package-delivery.py
```

Samostalni HTML sadrži sve biblioteke, stilove i Roboto font, bez mrežnog preuzimanja fontova ili API-ja. PowerPoint fajlovi od 24/39 slajdova ostaju kao kraća rezerva; aktuelna glavna prezentacija na sajtu ima 144 slajda. Interakcije i nova ilustrovana priča rade direktno na sajtu i u ažuriranom HTML fajlu.

Za PowerPoint koristi `RAF_Cyber_Lab_VELIKI_FONT.pptx` ili `RAF_Cyber_Lab_50_min_VELIKI_FONT.pptx` iz `ISPORUKA`. Obe kopije imaju uvećan tekst u Tahomi, kod u Consolasu i sačuvane izvorne animacije (110/174). Originalne datoteke ostaju sačuvane. Skripta `scripts/large-powerpoint.ps1` pravi nove kopije pomoću instaliranog PowerPoint-a i proverava prelivanje svih tekstualnih polja; ne zatvara korisnikove dokumente.

Na desktopu je glavni tekst veb prezentacije 22–26 px, teorijske kartice 18–23 px, a čitač detaljnog objašnjenja 23 px. Dugme za uvećanje u panelu „Šta se ovde dešava?“ otvara celo objašnjenje i pauzira automatski prikaz dok je panel otvoren. Navigacija, beleške, raniji laboratorijski prikaz i offline HTML koriste iste uvećane stilove.

Tipografija prati Roboto naslove i Tahoma tekst sa [RAF sajta](https://raf.edu.rs/). Roboto je preuzet iz [zvaničnog Google Fonts repozitorijuma](https://github.com/google/fonts/tree/main/ofl/roboto), sa podrškom za srpska slova; font i SIL OFL 1.1 licenca su u `public/fonts`. Licenca je uključena i u samostalni HTML. Dodatna provera: `node scripts/typography-check.mjs` uz produkcioni preview na 4173.

Skriptu teorije generiši pre build-a ako menjaš podatke u attackTheory.ts, kako bi i dist dobio novu kopiju. Dodatna provera `node scripts/theory-check.mjs` koristi produkcioni preview na portu 4173 i proverava teoriju na četiri veličine ekrana, kratki tok, izvore, govor i offline HTML.

## Model i objavljivanje

Nema pravog SQL-a, izvršavanja korisničkog JavaScript-a, čitanja kolačića, pravog upload-a ni prikupljanja lozinki. Sve promene su lokalna stanja sa izmišljenim podacima. Nema telemetrije.

Vercel koristi `vercel.json`: Vite, `npm run build`, izlaz `dist`. Promenljive okruženja nisu potrebne. `.vercel` i lokalne `.env` datoteke se ne arhiviraju. Podatke objave i stvarni URL vidi u `../VERCEL_OBJAVA.md` nakon završene objave.

## Teorija pre svakog primera — 10. novembar 2026.

Svih osam poglavlja sada počinje idejom napada, mehanizmom i uslovima, dokumentovanim istorijskim kontekstom i mogućnostima sprečavanja. Tek potom dolaze postojeće ilustracije i demo. Dodata su 32 teorijska slajda sa objašnjenjima i govorom predavača. Sažeti tok zadržava osnovnu teoriju, istorijski trag i odgovor o zaštiti za svih osam tema.

Skripta za pripremu je u `ISPORUKA/TEORIJA_NAPADA.md`, odnosno `public/TEORIJA_NAPADA.md` u izvornom projektu; na slajdovima je dostupna kroz „Izvori i skripta za pripremu“. Istorijski datumi ne predstavljaju tvrdnje o globalnom vrhuncu popularnosti. Zaštita razlikuje preventabilne propuste od rizika koji se smanjuju u više slojeva.

## Vibe coding — dopuna

Četiri slajda: osnovna ideja u uvodu, interaktivna provera prototipa u četiri koraka, povezivanje sa IDOR/SQL/unosom/tajnama/paketima i provere pre javne objave. Detaljna skripta sa govorom i izvorima je u `public/VIBE_CODING.md`; generiše se naredbom `node scripts/make-vibe-guide.mjs` pre build-a. Provera novih kadrova i interakcije: `node scripts/vibe-check.mjs` uz preview na 4173.

Kratko predstavljanje Dušana Šijačića je drugi slajd u oba toka. Podaci koje je predavač dostavio su u `src/data/presenterProfile.ts`, prikaz u `SpeakerIntro.tsx`, a govor u sinhronizovanim beleškama. Uvod ističe devet godina rada kao saradnika u nastavi na RAF-u, skoro dve decenije podučavanja i oblasti relevantne za temu. Datum rođenja i puna radna biografija nisu deo slajda.

## Jedan dokument za Gamma AI

`ISPORUKA/RAF_Cyber_Lab_SADRZAJ_I_SLIKE_ZA_GAMMA.pdf` objedinjuje sadržaj svih 132 slajda, 163 ilustracije i stanja, objašnjenja, kod, odgovore na kviz i 37 primarnih izvora. Svaki korak osam demonstracija i četiri koraka provere prototipa imaju svoju sliku. Tekst se može označiti i kopirati, a PDF ima navigaciju po poglavljima i temama. Kontrole sajta i privatni prozor predavača nisu deo izvoza.

Za ponovno generisanje prvo pokreni produkcioni preview na portu 4173, pa u drugom terminalu:

```powershell
node scripts/collect-gamma-content.mjs
python -X utf8 scripts/make-gamma-pdf.py
python -X utf8 scripts/verify-gamma-pdf.py
```

Izvoz slika koristi instalirani Chrome i Playwright; PDF skripte koriste ReportLab, Pillow, PyMuPDF i pypdf. Međufajlovi i slike za proveru su u `test-results/gamma-export`, a isporučuje se jedan samostalan PDF.

## Računarski fakultet: fotografije, logo i promotivni slajdovi — 27. novembar 2026.

Originalne fotografije i logo fajlovi su u `materijali/slike-original/`. Taj folder ne ide u git ni na Vercel (preko 130 MB). Web verzije pravi:

```sh
python scripts/make-raf-media.py
```

Skripta smanjuje fotografije, briše EXIF i GPS podatke sa telefona i iz AI/PDF logotipa pravi SVG (`raf-logo.svg`, `raf-logo-belo.svg`, `raf-znak.svg`, `raf-znak-belo.svg`). Rezultat je u `public/raf/`, oko 1 MB.

Gde se vide:

- gornja traka na svim slajdovima i u prozoru predavača: krupan beli RAF logo u staklenom „pečatu“ sa odsjajem (na telefonu samo znak); RAF znak je i diskretan vodeni žig u donjem desnom uglu svakog slajda;
- naslovni slajd: plavi logo iznad naslova i fotografija laptopa sa terminalom iza animacije;
- „Zdravo, ja sam…“: fotografija računarske laboratorije u kartici predavača;
- novo poglavlje **Računarski fakultet**, tri slajda posle „Bezbednost je niz dobrih odluka“, u oba toka: šest studijskih programa sa fotografijama i linkovima, galerija (Game Dev Club, Unity, Arduino radionica, muzički studio, dizajn) i „Ne moraš da čekaš maturu“ (RAF Challenge, RAF IT Days, pripremna nastava, prijemni);
- završni slajd: RAF logo.

Podaci su u `src/data/rafPromo.ts`, prikaz u `src/components/RafVisual.tsx`, stil u `src/raf-promo.css`. Opisi programa i datumi preuzeti su sa raf.edu.rs 27. 11. 2026. Pre svakog predavanja proveri da li je neki rok prošao. Samostalni HTML ugrađuje sve RAF slike, pa je sada oko 3 MB.

## Lozinka predavača

Dugme **Predavač**, beleške na ekranu (N) i adrese `?presenter=mega` i `?lab=1&presenter=1` traže lozinku predavača. U pregledaču se unosi jednom. **Zaključaj** u prozoru predavača ili u podešavanjima (dugme sa tastaturom) ponovo zaključava. U kodu je samo SHA-256 heš lozinke; uputstvo za promenu je u `src/presenterAccess.ts`.

Ograničenje: ovo je zaključavanje u pregledaču, za statički sajt. Učenik sa linkom ne može da klikne do beleški, ali tekst beleški je i dalje u JavaScript paketu sajta, a `VODIC_ZA_PREDAVACA.md` i `TRANSKRIPT_PREDAVACA.md` su dostupni preko svoje adrese. Za pravu zaštitu potrebna je serverska provera.

Browser provere (`scripts/*-check.mjs`) dobijaju pristup preko `scripts/presenter-access.mjs`, bez lozinke u kodu.

## Novi redosled napada i listanje knjige — 27. novembar 2026.

Redosled poglavlja: **SQL injection → IDOR → brute-force → fajlovi (upload) → phishing → DoS/DDoS → man-in-the-middle → ljudski faktor**. XSS i CSRF su uklonjeni iz prezentacije. Sesija više nije poseban napad: pojmovi sesije, tokena i kolačića (Secure, HttpOnly, SameSite) objašnjeni su u uvodu, na slajdovima „Prijava jednom. Propusnica za svaki klik.“ i „Tri oznake na ceduljici.“, jer ih koriste brute-force i man-in-the-middle.

- **Brute-force** dobija tri slajda pre primera: rečnički napad (kako „marko“ postaje „Marko2008!“), skup znakova (osnova na stepen dužine) i interaktivni kalkulator vremena pogađanja sa četiri pretpostavljene brzine (online sa ograničenjem i bez njega, ukradena baza sa sporim i brzim hešom) i prekidačem „u rečniku je“. Računica je u `src/data/deepDive.ts` i pokrivena je testovima.
- **Fajlovi** dobijaju dva slajda: prvi bajtovi fajla naspram imena i MIME tipa, i četiri stanice puta fajla (prijem, obrada, čuvanje, prikaz).
- **DoS/DDoS** i **man-in-the-middle** su nova poglavlja sa teorijom, pet ilustracija, interaktivnim demoom i poukom.
- **Ljudski faktor** (društveni inženjering) zamenjuje CSRF: teorija (uloga, pritisak, prečica), slajd sa deset tehnika, šest istinitih priča na mim-karticama koje se okreću klikom (Pentagon 2008, Target 2013, MGM 2023, Uber 2022, Arup 2024, USB eksperiment 2016; izvori su na teorijskim slajdovima) i demo „poziv IT podršci“. Mimovi su originalni, od emodžija — bez tuđih slika i lica stvarnih ljudi.
- Kviz: XSS pitanje je zamenjeno pitanjem o dužini lozinke.

Animacije: prelazak na sledeći ili prethodni slajd je diskretan — kratko pretapanje uz blagi pomak u smeru listanja (View Transitions API, bez duplikata u DOM-u). Uz to: savijeni ugao strane za listanje, brojač koji se prevrne, tekst koji izranja red po red, slika koja se zakreće u 3D, pečat broja poglavlja, odsjaj preko naslova i spori zum fotografija. Uz smanjeno kretanje sve se isključuje, a strana se samo smeni.
