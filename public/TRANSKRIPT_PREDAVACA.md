# RAF Cyber Lab — kompletan govor i scenska uputstva

# DEO D — KOMPLETAN TRANSKRIPT ZA PREDAVAČA

> **Uputstvo:** Tekst pod oznakom **GOVORI** možeš izgovarati gotovo doslovno. Sve u `[uglastim zagradama]` su uputstva za scenu/klik i **ne izgovaraju se**. Predloženi odgovori učenika su mogući primeri, ne tvrdnja da će ih publika dati. Pauze su uračunate u raspored.

## D1. 00:00–03:00 — Otvaranje: „Da li biste uspeli da prevarite aplikaciju?“

**[Slajd: NASLOV. Prikaži pozadinsku ilustraciju browsera i pitanje „Može li bez lozinke?“]**

**GOVORI:**

„Zdravo svima! Drago mi je što se danas družimo. Za početak, samo jedno kratko pitanje. Koliko vas koristi Instagram? TikTok? Discord? A koliko vas se makar jednom prijavilo na neku aplikaciju preko korisničkog imena i lozinke?“

**[Podigni ruku i sačekaj da i učenici podignu.]**

„Odlično. Znači, skoro svi. E sad, zamislite da imate svoj nalog, svoje poruke i fotografije. Sigurno ne želite da neko drugi može tek tako da dođe do njih. Pa hajde da vas pitam nešto zanimljivije: da li mislite da je moguće videti tuđe privatne podatke, a da ne znate tuđu lozinku?“

**[Dva izbora na ekranu: MOŽE / NE MOŽE. Kratko glasanje.]**

„Neki kažu može, neki ne može. I to je super, jer upravo to danas istražujemo. Pokazaću vam aplikaciju koju sam napravio samo za ovo predavanje. U njoj su svi korisnici izmišljeni, ništa ne povezujemo sa pravim sajtovima i sve što testiramo ostaje ovde.“

„Danas nećemo učiti kako da ugrozimo tuđe naloge. Naučićemo kako programeri slučajno naprave propust i kako stručnjaci za bezbednost takav propust, uz dozvolu, pronalaze i popravljaju. I obećavam vam: ne morate već da znate da programirate da biste razumeli ove primere.“

„Na kraju ćete vi meni reći: da li biste radije pravili aplikacije, ili tražili greške u njima?“

**[Klik: „Kako radi aplikacija?“]**

## D2. 03:00–06:00 — Šta se događa iza dugmeta „Prijavi se“?

**[Slajd: tri velike kartice BROWSER → SERVER → BAZA. Animiraj tok.]**

**GOVORI:**

„Kada otvarate veb aplikaciju, vidite dugmad, slike, polja za unos i profile. To je ono što vam prikazuje browser, odnosno internet pregledač. Ali sve što vidite na ekranu nije cela aplikacija.“

„Kada kliknete na ‘Prijavi se’, vaš browser šalje zahtev serveru. Server je računar koji obrađuje taj zahtev i izvršava programski kod. On može da pita bazu podataka: ‘Da li postoji ovaj korisnik?’, ‘Da li je prijava ispravna?’, ‘Koje podatke sme da vidi?’ Zatim šalje odgovor nazad browseru.“

**[Klik redom: Browser, Server, Baza.]**

„Pogledajte, ovde su tri dela. U prvom je korisnik. U drugom je logika aplikacije. U trećem su podaci. Najveći deo zaštite ne sme da zavisi samo od toga šta piše na ekranu. Prava provera mora da se obavlja na serveru.“

„Zašto? Zato što korisnik može da promeni ono što šalje. Može da ukuca neobičan tekst, da izmeni broj u adresi ili da ponovi zahtev. Aplikacija zato mora da bude pripremljena za to.“

„Zapamtite jednu rečenicu: **korisnički unos je podatak, a ne naredba**. Hajde sada da vidimo šta se desi kada programer to zaboravi.“

**[Klik: Demo 1 — SQL injection.]**

## D3. 06:00–12:00 — SQL Injection: podatak koji želi da bude naredba

**[Ekran: demonstraciona pretraga korisnika. Režim „Ranjivo“.]**

**GOVORI:**

„Pred vama je mala aplikacija. Zamislite da postoji školski portal sa nekoliko korisnika. Ja želim da pronađem profil korisnika Marko. Upišem ‘marko15’ i kliknem ‘Pretraži’.“

**[Upiši `marko15`, klikni Pretraži. Pojavi se rezultat Marko.]**

„Sve deluje normalno. Ali šta se zapravo dogodilo? Naš server je pripremio upit prema bazi. Jezik za razgovor sa relacionom bazom naziva se SQL. Njime možemo da tražimo i menjamo podatke.“

**[Klik: „Pokaži upit“.]**

„Pogledajte ovaj primer. Naredba kaže otprilike: pronađi red u tabeli korisnika čije je korisničko ime jednako onome što je ukucano. To je potpuno normalna upotreba baze. Ali u ovoj verziji programer nije napravio razliku između teksta SQL naredbe i teksta koji je uneo korisnik.“

„Hajde da pretpostavimo da korisnik ne unese običan nadimak, već posebno pripremljen tekst koji pokušava da promeni značenje upita. Ne morate da pamtite taj tekst — važan je princip.“

**[Klik: „Specijalno pripremljen test unos“. UI prikaže bezopasan, unapred pripremljen primer i označi delove upita različitim bojama. Ne izvršavaj sastavljeni SQL.]**

„U našoj **simulaciji** vidite da je podatak završio tamo gde je trebalo da ostane samo programska naredba. I odjednom ne dobijamo rezultat koji je programer očekivao.“

**[Klik: „Prikaži simulirani ishod“. Pojavi se ‘Neplanirano vraćen zapis’.]**

„E sad, pitanje za vas: da li je ovo problem baze podataka ili načina na koji je programer napravio upit?“

**[Pauza za odgovore.]**

„Tako je — problem je u načinu pisanja programa. Baza radi ono što dobije kao naredbu. Ako smo joj poslali pogrešno sastavljenu naredbu, možemo dobiti nepredviđen rezultat.“

**[Prebaci na „Zaštićeno“; prikaži parametrizovani upit.]**

„Kako to popravljamo? Tako što kažemo: ovo je struktura upita, a ovo je korisnički podatak. Oni ne smeju da se mešaju. Za to služe parametrizovani upiti. Sada je čak i neobičan tekst samo tekst. Ne može da promeni samu SQL naredbu.“

**[Ponovi isti test, prikaži ‘Nema neplaniranog rezultata’.]**

„Dakle, jedan isti unos; dve različite implementacije; dva različita ishoda. **Bezbednost nije magija. Bezbednost je pažljivo programiranje.**“

„Ipak, čak ni najbolji SQL upit ne rešava sve. Na primer, šta ako aplikacija pronađe baš onaj podatak koji ste tražili, ali vi nemate pravo da ga vidite?“

**[Klik: Demo 2 — IDOR.]**

## D4. 12:00–17:00 — IDOR: promeniš broj i vidiš tuđe podatke

**[Ekran: kartica Markovog profila; izmišljena adresa `skola.local/profil?id=15`.]**

**GOVORI:**

„Sada je naš korisnik Marko uspešno prijavljen. Ima svoj profil, ime, poruke i školske podatke. Pogledajte adresu: na kraju piše ‘id jednako 15’. Šta mislite da je broj 15?“

**[Sačekaj.]**

„Tako je, identifikacioni broj profila. A sada, bez ikakvog komplikovanog alata, imamo jedno pitanje: šta ako taj broj promenimo u 16?“

**[Traži glasanje: ‘Greška’, ‘Tuđi profil’, ‘Neće se ništa desiti’. Zatim izaberi ID 16.]**

„U ovoj namerno loše zamišljenoj verziji aplikacije — evo — prikazali su se Anini privatni podaci. Ali mi smo i dalje prijavljeni kao Marko. Nismo znali Aninu lozinku. Samo smo promenili broj!“

**[UI pokazuje natpis: SIMULIRANO NEOVLAŠĆENO ČITANJE.]**

„Ovaj tip propusta se često naziva IDOR, kada aplikacija direktno izlaže identifikator objekta, a ne proverava pravilno ko sme da pristupi samom objektu. Širi problem zove se neispravna kontrola pristupa.“

„Pazite sad na dve reči koje zvuče slično, a znače različite stvari. **Autentikacija** je pitanje ‘Ko si ti?’ — na primer, da li si se uspešno prijavio. **Autorizacija** je pitanje ‘Šta ti smeš da uradiš?’ — da li smeš da čitaš baš te podatke.“

„Marko je autentikovan. Ali to ne znači da je autorizovan da čita Anin privatni profil.“

**[Prebaci na „Zaštićeno“, ponovi promenu ID 15 → 16. Prikaži `403 — Zabranjen pristup`.]**

„Sada server proverava da li prijavljeni korisnik ima pravo na traženi profil. Za svoje podatke dobija odgovor. Za tuđe privatne podatke dobija zabranu. I to je ispravno.“

„Važna stvar: samo sakrivanje linka u interfejsu ne bi bilo dovoljno. Provera mora postojati na serveru, za svaki zahtev.“

„Dobro, imali smo SQL, imali smo brojeve u adresi. A šta je sa nečim potpuno običnim — recimo komentarom ispod objave?“

**[Klik: Demo 3 — XSS.]**

## D5. 17:00–21:00 — XSS: komentar koji ne želi da bude samo komentar

**[Ekran: izmišljena društvena mreža, komentar sekcija.]**

**GOVORI:**

„Zamislite da koristite neku društvenu mrežu. Vidite fotografiju i ispod nje komentare. Neko napiše ‘Super slika!’, neko pošalje smajli, neko napiše nešto duže. Deluje bezazleno.“

**[Klik: ‘Običan komentar’.]**

„A sada zamislite da neko unese tekst koji liči na HTML ili JavaScript. Browser inače ume da tumači takav kod. Ako aplikacija tuđ komentar ubaci na stranicu kao aktivan kod, umesto da ga prikaže kao običan tekst, dobili smo ozbiljan problem.“

**[Klik: ‘Test komentar koji liči na kod’.]**

„To se zove XSS — Cross-Site Scripting. U praksi posledice mogu biti različite, od promene izgleda stranice do ozbiljnijih problema, zavisno od ranjivosti i dostupnih zaštita.“

**[Klik: ‘Simuliraj nebezbedan prikaz’. Prikaži edukativnu animaciju, ne izvršavaj skriptu.]**

„Evo, naša simulacija pokazuje šta bi moglo da pođe naopako ako komentar prestane da bude samo komentar i postane deo koda koji browser izvršava.“

„Sad vas pitam: da li treba potpuno zabraniti komentare da bismo bili bezbedni?“

**[Kratka pauza.]**

„Naravno da ne. Treba ih pravilno prikazivati. Korisnički tekst ostaje tekst. Ne sme automatski da postane aktivan HTML ili JavaScript. Uz to, postoji još nekoliko važnih zaštita, kao što je pravilan način obrade i ograničavanje izvršavanja skripti.“

**[Prebaci na „Zaštićeno“. Isti komentar prikaži doslovno, kao tekst.]**

„Isti unos, ali sada bezbedno prikazan. Nema nikakvog iznenadnog ponašanja. Ovo je primer koliko sitna odluka u kodu može da bude važna.“

„A sada da se vratimo na nešto što svi poznajemo: lozinke. Šta ako neko ne zna vašu lozinku, ali pokušava da je pogodi mnogo puta?“

**[Klik: Demo 4 — Brute-force.]**

## D6. 21:00–24:00 — Brute-force: nije dovoljno samo imati lozinku

**[Ekran: izmišljena login forma, brojač pokušaja.]**

**GOVORI:**

„Evo još jedne situacije. Neko želi da se prijavi na nalog, ali ne zna lozinku. Šta može da pokuša? Recimo, da isprobava različite kombinacije. Kada se to radi sistematski, govorimo o napadima pogađanja lozinki, kao što je brute-force. Kada se pokušavaju lozinke procurile sa drugih mesta, često govorimo o credential stuffing napadima.“

„Da li mislite da je dovoljno da aplikacija samo kaže ‘Pogrešna lozinka’, i tako neograničen broj puta?“

**[Pauza.]**

„Nije. U našem primeru simuliraćemo pet pokušaja, bez ikakvog stvarnog pogađanja naloga.“

**[Klik: „Pokreni simulaciju“. Brojač 1/5 do 5/5.]**

„Vidite da aplikacija bez dodatne zaštite prihvata svaki novi pokušaj. To može povećati rizik, naročito ako ljudi koriste slabe ili ponovljene lozinke.“

**[Prebaci na „Zaštićeno“.]**

„Sada uvodimo ograničenje broja pokušaja u vremenskom periodu i dodatne provere. Tu pomaže i višefaktorska autentikacija — dodatna potvrda identiteta, ne samo lozinka.“

„Jednostavno trajno zaključavanje nije idealno, jer bi neko mogao namerno da zaključava tuđe naloge. Zato dobar sistem mora da vodi računa i o bezbednosti i o dostupnosti.“

„Dakle, čak i kada je provera lozinke ispravno napisana, moramo razmišljati o tome kako će se sistem ponašati kada neko ponavlja zahteve.“

**[Klik: „Još četiri opasnosti“.]**

## D7. 24:00–26:00 — Četiri brze opasnosti (CSRF, upload, phishing, sesije)

**[Jedan slajd: četiri velike kartice koje se otkrivaju redom. Svaka 25–30 sekundi.]**

**GOVORI:**

„Do sada smo detaljno videli četiri problema. Ali lista se tu ne završava. Hoću za dva minuta da vam pokažem još četiri ideje koje će vam biti poznate iz svakodnevnog korišćenja interneta.“

**[Kartica 1 — CSRF: ‘Prijavljeni ste, ali zahtev niste nameravali’.]**

„Prvo: zamislite da ste prijavljeni na neki sajt, a drugi sajt pokuša da navede vaš browser da pošalje zahtev koji niste želeli. U određenim okolnostima to je problem koji zovemo CSRF. Zato ozbiljne aplikacije imaju posebne provere takvih zahteva.“

**[Kartica 2 — Upload: ‘Fajl ne mora biti ono što piše u nazivu’.]**

„Drugo: ako neko šalje fajl, da li je dovoljno da se on završava sa `.jpg` pa da verujemo da je bezbedna slika? Nije. Aplikacija mora proveriti i sadržaj i način skladištenja.“

**[Kartica 3 — Phishing: ‘Lažna stranica’.]**

„Treće: nekad napadač uopšte ne napada program, nego pokušava da prevari čoveka. Lažna poruka i slična adresa sajta mogu navesti osobu da otkrije svoje podatke. To se zove phishing.“

**[Kartica 4 — Sesija: ‘Digitalna propusnica’.]**

„Četvrto: nakon prijavljivanja, aplikacija često koristi sesiju, nešto poput digitalne propusnice. Ako takva propusnica bude kompromitovana, postoji rizik zloupotrebe. Zato se sesije pažljivo štite.“

„Vidite? Neke greške su u SQL-u, neke u proveri pristupa, neke u prikazivanju teksta, a neke u tome kako radimo sa ljudima i sesijama.“

**[Klik: „Kviz“.]**

## D8. 26:00–30:00 — Kviz i završna poruka

**[Kviz: koristi pitanja 1, 2 i 5 iz Dela B5 za 2,5 minuta.]**

**GOVORI:**

„Pre nego što završimo, tri brza pitanja. Bez ocena, samo da vidimo šta smo zapamtili.“

„Prvo: ako je korisnik prijavljen, da li automatski sme da vidi sve tuđe privatne profile?“

**[Učenici glasaju. Otkrij: Ne.]**

„Tako je. Prijava govori ko si, a dozvola govori šta smeš.“

„Drugo: šta pomaže da korisnički tekst ne promeni značenje SQL upita?“

**[Učenici glasaju. Otkrij: Parametrizovani upiti.]**

„Odlično. Razdvajamo podatke od naredbe.“

„I treće: ako primetite nešto neobično na tuđem sajtu, da li je u redu da nastavite sa testiranjem bez dozvole?“

**[Učenici glasaju. Otkrij: Ne.]**

„Tako je. Testiramo svoje sisteme ili one za koje imamo izričitu dozvolu. Profesionalna sajber bezbednost znači i odgovornost.“

**[Pređi na završni slajd: „Da biste razumeli kako se aplikacija napada, morate razumeti kako se pravi.“]**

„I za kraj, želim da zapamtite jednu rečenicu: **da biste razumeli kako se aplikacija napada, prvo morate razumeti kako se aplikacija pravi**.“

„Zato su programiranje, baze podataka, računarske mreže i rad veb aplikacija toliko važni. To su stvari koje se uče i izučavaju na Računarskom fakultetu, i kasnije možete da se usmerite ka razvoju softvera, sajber bezbednosti ili nekoj sasvim drugoj oblasti računarstva.“

„A sada, kao što sam obećao na početku: podignite ruku ako biste više voleli da pravite aplikacije. A sada oni koji bi više voleli da pronalaze greške u njima?“

**[Nasmej se, sačekaj reakciju.]**

„Sjajno. I jedni i drugi su nam potrebni. Hvala vam na pažnji!“

---

# DEO D9 — PROŠIRENI TRANSKRIPT ZA 45–55 MINUTA

> U proširenom režimu **zameni D7** ovim četirima potpunim demonstracijama. Zatim se vrati na kviz i zaključak iz D8. Uz ove dodatke brojati oko 20 minuta više, u zavisnosti od interakcije.

## D9.1. CSRF — „Ako sam prijavljen, može li neko drugi da pošalje zahtev?“ (4–5 min)

**[Demo 5: dve ilustrativne kartice. Levo je SkolaNet, desno „nepouzdana stranica“. Na SkolaNet-u je simulirani korisnik već prijavljen.]**

**GOVORI:**

„Zamislite da ste se upravo prijavili na svoj nalog na jednoj veb aplikaciji. Sve je u redu; server zna ko ste. Onda, dok ste i dalje prijavljeni, otvorite još neku stranicu.“

„Sada dolazimo do jednog zanimljivog pitanja. Ako ta druga stranica pokuša da izazove zahtev prema prvom sajtu, kako prvi sajt zna da li ste baš vi želeli tu radnju?“

**[Pokaži dve kartice. Pitanje publici: ‘Da li je dovoljno što je korisnik prijavljen?’]**

„Nije uvek dovoljno. Ako aplikacija ne proverava da li je zahtev očekivan i odobren, može nastati problem poznat kao CSRF, odnosno Cross-Site Request Forgery.“

„Recimo da imamo izmišljenu igru. U njoj korisnik može da promeni neku postavku profila. Naš demo prikazuje pokušaj da se to uradi bez očekivane potvrde. Važno: ništa se stvarno ne šalje; ovo je samo simulacija promena stanja.“

**[Klik: „Simuliraj neželjeni zahtev“; prikaži da se u ranjivom modelu postavka menja.]**

„Ovde vidimo da je u našoj namerno pogrešnoj verziji radnja prihvaćena. Server se oslonio na to što je korisnik prijavljen, ali nije dovoljno proverio sam zahtev.“

**[Prebaci na „Zaštićeno“. Klikni ponovo; ‘Odbijeno — token se ne poklapa’.]**

„Kada uvedemo provere, kao što su CSRF tokeni, i pravilno podesimo kolačiće, aplikacija može odbiti zahtev koji ne prolazi zaštitu. Bitno je da se zaštita projektuje za konkretan način prijavljivanja i slanja zahteva.“

„Pouka: **nije svaki zahtev koji stiže iz vašeg browsera nužno nešto što ste vi nameravali da uradite**.“

## D9.2. File Upload — „Fotografija koja nije fotografija“ (4–5 min)

**[Demo 6: tri virtuelne datoteke, bez pravog upload polja.]**

**GOVORI:**

„Koliko vas je nekad poslalo domaći zadatak, CV ili fotografiju preko neke aplikacije? Sigurno veliki broj.“

„A kako server zna da je fajl zaista ono što piše u njegovom nazivu? Recimo, ako se zove `slika.jpg`, znači li to da je automatski bezbedna slika?“

**[Sačekaj odgovore.]**

„Ne. Naziv i ekstenzija su samo jedan trag. Programer mora da proveri šta se zaista šalje, koje tipove datoteka sistem dozvoljava, kolika sme da bude veličina i gde se fajl bezbedno čuva.“

**[Klik: obična slika. Prikaži ‘Provera prošla’. Zatim ‘sumnjivi_fajl.jpg’; prikaži oznaku da se ilustrovani sadržaj ne poklapa sa očekivanim tipom.]**

„Vidite, naziv kaže jedno, ali naši edukativni podaci prikazuju drugo. Ako se aplikacija osloni samo na tri slova na kraju naziva, može napraviti ozbiljan propust.“

**[Prebaci na „Zaštićeno“.]**

„Dobra aplikacija proverava dozvoljeni format i sadržaj, ograničava veličinu, čuva fajlove na bezbedan način, često pod novim imenima, i nikada ih ne tretira kao program koji treba izvršiti.“

„Pouka: **nemojte verovati fajlu samo zato što mu ime izgleda poznato**.“

## D9.3. Phishing — „Najlakši put je ponekad preko čoveka“ (4–5 min)

**[Demo 7: dve kartice sa izmišljenim brendom SkolaNet. Jedna legitimna `skolanet.local`, druga upozoravajuća `skolanet-prijava.example`, obe samo kao tekst.]**

**GOVORI:**

„Do sada smo gledali greške u programiranju. Ali šta ako napadač uopšte ne mora da pronađe grešku u kodu? Šta ako uspe da prevari čoveka?“

„Zamislite da dobijete poruku: ‘Vaš nalog će biti ugašen za deset minuta. Odmah se prijavite na ovom linku.’ Kako biste reagovali?“

**[Pauza; pitaj nekoliko učenika.]**

„Taj osećaj hitnosti je jedan od znakova upozorenja. Ovde su dve stranice koje na prvi pogled imaju slična imena. Ali pažljivije pogledajte njihove adrese.“

**[Klik: „Pronađi znakove upozorenja“; istakni razlike u domenu i poruci. Ne postoji login forma.]**

„Lažna stranica može pokušati da navede korisnika da sam otkrije podatke. To se zove phishing. U takvoj situaciji najvažnije je ne ići slepo preko linka iz neočekivane poruke. Otvorite aplikaciju preko poznate adrese ili zvaničnog kanala i proverite da li postoji stvarno obaveštenje.“

„Dodatna potvrda prijavljivanja može smanjiti rizik, ali nije zamena za oprez.“

„Pouka: **ne mora svaka prevara da napadne računar — nekad pokušava da prevari osobu koja ga koristi**.“

## D9.4. Session Hijacking — „Zašto ne kucamo lozinku za svaki klik?“ (4–5 min)

**[Demo 8: browser i server, konceptualna sesijska propusnica `DEMO-TOKEN-123`.]**

**GOVORI:**

„Kada se prijavite na aplikaciju, zašto ne morate da ukucavate lozinku svaki put kada kliknete na novu stranicu?“

**[Sačekaj ideje.]**

„Zato što aplikacija obično održava sesiju. Možete da je zamislite kao privremenu digitalnu propusnicu. Server pomoću nje može da prepozna da je korisnik već uspešno prijavljen.“

**[Klik: „Prikaži put sesije“.]**

„I sada razmislite: šta bi se desilo kada bi neko neovlašćeno došao do važeće sesijske propusnice? U nekim slučajevima mogao bi pokušati da se predstavi kao prijavljeni korisnik. To je jedna od opasnosti koju povezujemo sa otmicom sesije.“

**[Klik: „Simuliraj kompromitovanu sesiju“; prikazati samo ilustrativno upozorenje, nikakve prave tokene.]**

„Ali u dobroj aplikaciji sesija se pažljivo štiti. Veza koristi HTTPS, sesijski kolačići imaju odgovarajuća zaštitna podešavanja, propusnice imaju ograničen životni vek, a odjava može da poništi sesiju.“

**[Prebaci na „Zaštićeno“; prikaži zaštitne oznake.]**

„Ove mere ne daju magičnu garanciju, ali značajno smanjuju određene rizike. Zato bezbednost nije samo ekran za prijavu: važan je i svaki sledeći zahtev.“

„Pouka: **važno je zaštititi i način na koji aplikacija pamti da ste prijavljeni**.“

---

# DEO E — PRAKTIČNA REŽIJA I PRIPREMA

## Šta predavač radi pre dolaska učenika

1. Pokrene aplikaciju lokalno (`npm run dev`) i proveri da radi bez interneta.
2. Otvori prezentacioni režim, namesti 100% ili 110% zoom prema projektoru.
3. Prođe kroz sve demonstracije i `Resetuj` ih.
4. Izabere režim od 30 minuta.
5. Proveri da su na ekranu isključivo izmišljeni podaci; nema pravih korisničkih naloga ni lozinki.
6. Po mogućstvu koristi drugi ekran za beleške predavača; ako to nije dostupno, odštampa ovaj transkript.
7. Za slučaj da neko pitanje potraje, prioritet su SQL injection, IDOR i XSS; brute-force može skratiti na jedan minut, a ostala četiri scenarija pomenuti kroz kartice.

## Uobičajena pitanja učenika — spremni odgovori

**„Mogu li ovo da probam na Instagramu?“**  
„Ne bez izričite dozvole. Za učenje postoje namenske edukativne aplikacije i laboratorije; ovde koristimo takvu simulaciju.“

**„Znači li da SQL injection radi na svakoj stranici?“**  
„Ne. Postoji samo kada su prisutne odgovarajuće greške u obradi unosa i izgradnji upita. Moderni sistemi mogu biti dobro zaštićeni.“

**„Da li je dovoljno da sakrijemo broj korisnika u adresi?“**  
„Ne. Ključna je provera ovlašćenja na serveru; ne može se osloniti na to da neko neće primetiti identifikator.“

**„Ako imam jaku lozinku, da li sam potpuno bezbedan?“**  
„Jaka jedinstvena lozinka i višefaktorska autentikacija mnogo pomažu, ali aplikacija mora biti dobro napravljena, a korisnik pažljiv prema prevarama.“

**„Da li su svi hakeri kriminalci?“**  
„Ne. Postoje stručnjaci koji uz dozvolu istražuju bezbednost i prijavljuju propuste kako bi bili popravljeni.“

## Formulacije koje treba izbegavati

- Ne govoriti „jedan tekst otvara svaki nalog“, „svaka aplikacija može da se hakne ovako“, „HTTPS znači da je sajt bezbedan“, „svako ko zna SQL može da uđe u bazu“.
- Razlikovati **ranjivost** (greška), **napad** (pokušaj iskorišćavanja), **demonstraciju** (kontrolisani prikaz) i **zaštitu** (ublažavanje rizika).
- Naglasiti da „ranjivi režim“ aplikacije prikazuje **model posledice**, a ne stvarno izveden napad.

## Završni podsetnik za Codex

**Izgradi aplikaciju, ne samo statičan dokument ili slajdove.** Isporuči radiocu, samostalnu interaktivnu veb prezentaciju sa svim navedenim simulacijama, režimom predavača i kompletnim transkriptom iz Dela D. Obezbedi kvalitetan UX za rad uživo pred srednjoškolcima, bez pravih eksploatacija i bez zahteva za internet konekcijom.


# Aktuelna SQL demonstracija — zamena govora D3

Ova dopuna prati primer sa DROP TABLE u aktuelnoj aplikaciji. Izvorni dokument iznad ostaje sačuvan.

[Otvori SQL poglavlje. Kreni normalnim unosom marko15.]

„Pred vama je mala aplikacija. Zamislite školski imenik. Tražim korisnika Marko, unesem marko15 i dobijem njegov izmišljeni profil. Za sada sve radi kako očekujemo.“

[Pokaži SELECT naredbu i mesto gde završava korisnički unos.]

„Server priprema upit za bazu. U ovoj namerno pogrešnoj ilustraciji programer spaja tekst koji je korisnik uneo sa SQL naredbom. Tu se gubi razlika između podatka i programa.“

[Prikaži test unos: marko15'; DROP TABLE demo_users; --. Pokaži redom navodnik, ; i DROP TABLE.]

„Šta ako neko ne unese samo ime? Ovde navodnik završava tekstualnu vrednost, a tačka-zarez odvaja naredbe. Posle prve pretrage pojavljuje se pokušaj druge naredbe: DROP TABLE demo_users. DROP TABLE znači uklanjanje cele tabele. Mi taj tekst ovde samo prikazujemo.“

[Zastani na slajdu sa dve naredbe. Obavezno objasni uslove.]

„Ovo ne radi isto u svakoj biblioteci. Drajver mora da dozvoli više naredbi u jednom pozivu, a nalog baze mora da ima pravo uklanjanja tabele. Na primer, Python sqlite3.Cursor.execute prihvata jednu naredbu i odbija više njih u istom pozivu. Zato prikazujemo moguću posledicu određene loše implementacije, a ne trik koji radi svuda.“

[Prikaži simulirani ishod. Vizuelni model tabele nestaje. SQL se ne izvršava i izmišljeni podaci se ne menjaju.]

„Tražili smo profil, a u našem modelu tabela više nije dostupna. Važno je da DROP nije samo brisanje jednog reda. Pitam vas: da li je aplikaciji koja samo pretražuje imenik uopšte potrebno pravo da uklanja tabele?“

[Sačekaj odgovor publike. Uključi Zaštićeno i ponovi isti unos.]

„Parametrizovani upit kaže: ovo je fiksna naredba, a ovo je vrednost. Sada ceo unos, sa tačkom-zarezom i DROP tekstom, ostaje jedna vrednost korisničkog imena. Takvog korisnika nema, ali tabela ostaje sačuvana. Zaštita nije u tome da zabranimo samo jednu reč, nego da pravilno odvojimo podatke i naredbu.“

[Pokaži sačuvanu tabelu. Po želji otvori Pokaži kod.]

„Uz to, nalog aplikacije dobija samo prava koja su mu potrebna. Parametrizacija ne rešava automatski ni dozvole naših korisnika. Zapamtite: korisnički unos je podatak, a ne naredba. I za sledeći primer — šta ako pronađemo pravi podatak, ali korisnik nema pravo da ga vidi?“

[Pređi na IDOR. Resetuj demonstraciju ako želiš ponovo da pokažeš početno stanje.]