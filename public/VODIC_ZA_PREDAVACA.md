# Režija predavanja — RAF Cyber Lab

Glavna prezentacija: https://raf-cyber-lab.vercel.app. Kompletan tok ima 144 slajda; sažeti ima 75. Ovo uputstvo prati aktuelni sajt i offline HTML. Rezervni PowerPoint fajlovi zadržavaju raniji, kraći raspored.

Tekst je uvećan za prikaz publici: Roboto naslovi, Tahoma tekst, glavni opisi 22–26 px na desktopu. U panelu „Šta se ovde dešava?“ klikni ikonu za uvećanje ako želiš celo objašnjenje u većem prozoru; Esc ga zatvara. Automatsko puštanje zastaje dok čitaš. Roboto je ugrađen i u offline HTML, pa radi bez interneta.

Za rezervni PowerPoint izaberi nove kopije `RAF_Cyber_Lab_VELIKI_FONT.pptx` (24 slajda) ili `RAF_Cyber_Lab_50_min_VELIKI_FONT.pptx` (39 slajdova). Tekst je uvećan, animacije i beleške su sačuvane. One zadržavaju kraći raspored ranije prezentacije; svih 144 slajda dostupno je na sajtu i u HTML-u.

## Lično predstavljanje — 30–45 sekundi

Drugi slajd, **Zdravo, ja sam Dušan Šijačić**, pojavljuje se i u sažetom i u kompletnom toku. Automatski prikaz čeka tvoj klik dok se predstavljaš.

Predlog govora: „Zdravo svima, ja sam Dušan Šijačić. Na RAF-u već devet godina radim kao saradnik u nastavi, a programiranje predajem skoro dve decenije. Bavim se razvojem aplikacija, praćenjem ranjivosti i AI integracijama. Danas ćemo prvo razumeti ideju svakog napada, zatim pogledati primer i videti kako se propust popravlja. Slobodno pitajte usput.“

Posle predstavljanja idi **Dalje** na pitanje „Aplikacija radi. Da li radi bezbedno?“. Aktuelan govor je dostupan i u prozoru predavača. Podaci su preuzeti iz biografije i dopune koje je predavač dostavio.

## Priprema

Otvori sajt ili `RAF_Cyber_Lab_OFFLINE.html` iz ISPORUKA. Klikni **Sadržaj** i izaberi **75 min · kompletno** ili **40 min · sažeto**. Prođi glavnim prozorom do početka i klikni **Pusti prezentaciju**. Pregledač na 100% je dobar početak.

Za privatne beleške podesi Win+P → Proširi, klikni **Predavač** i premesti zaseban prozor na svoj ekran. Glavni prozor ide na projektor. Prozor predavača prati slajd, prikazuje uputstvo šta govoriš, objašnjenje i sledeći slajd. Na teorijskim slajdovima „Kompletan govor za ovu temu“ sadrži sva četiri dela teorije.

Detaljna priprema svih osam tema je u `TEORIJA_NAPADA.md`. Primarni izvori su i na svakom teorijskom slajdu, pod **Izvori i skripta za pripremu**. Originalni govor i SQL dopuna nalaze se u `TRANSKRIPT_PREDAVACA.md`; za nov teorijski uvod koristi novu skriptu. Sve simulacije koriste izmišljene podatke.

## Raspored kompletnog toka — oko 75 minuta

| Vreme | Tema | Naglasak pre primera |
|---|---|---|
| 00:00–08:00 | Problem i uloga programera | Ranjivost, pokušaj i posledica; browser/server/baza; identitet i dozvola; pojmovi sesije i kolačića (Secure, HttpOnly, SameSite). |
| 08:00–15:00 | SQL injection | Podatak i SQL struktura; uslovi izvršavanja; parametrizacija i prava. |
| 15:00–22:00 | IDOR | Identifikator nije dozvola; pravilo za korisnika, resurs i radnju. |
| 22:00–31:00 | Napadi na prijavu | Rečnički napad, skup znakova, vreme pogađanja po dužini; online naspram offline zaštite. |
| 31:00–38:00 | Fajlovi (upload) | Bajtovi naspram imena; prijem, obrada, čuvanje i prikaz. |
| 38:00–44:00 | Phishing | Poverenje, hitnost i identitet; nezavisna provera, primer rnicrosoft. |
| 44:00–50:00 | DoS / DDoS | Dostupnost; poplava i skupi zahtevi; granice i zaštita ispred servera. |
| 50:00–56:00 | Man-in-the-middle | Javni Wi-Fi; razglednica naspram zapečaćenog pisma; HTTPS, HSTS, Secure. |
| 56:00–62:00 | Ljudski faktor | Uloga, pritisak, prečica; deset tehnika; istinite priče na mim-karticama; poziv IT podršci. |
| 62:00–70:00 | Savremene pretnje i AI | Paketi, promenljivi malver, dokumentovani eksperimenti, odbrana i AI agenti. |
| 70:00–75:00 | Kviz, RAF i zaključak | Poveži odgovore sa principima zaštite. |

Raspored je procena za vođeno izlaganje; uz detaljnu diskusiju računaj 75–90 minuta. Ako publika postavlja pitanja, prilagodi tempo ili koristi sažeti tok.

## Sažeti tok — oko 40 minuta

Uvod sa pojmovima 6 minuta; SQL, IDOR, napadi na prijavu i fajlovi ukupno 20 minuta; phishing, DoS, man-in-the-middle i ljudski faktor ukupno 8 minuta; savremene pretnje 4 minuta; kviz i završnica 3 minuta. Osnovni teorijski slajd svake teme ostaje i sadrži istorijski trag i procenu mogućnosti sprečavanja. Četiri dodatne teme imaju kraći prikaz; ne tvrdi da si detaljno izveo sve demonstracije. Za proširenje klikni karticu **Mehanizam**, **Istorija** ili **Zaštita**: aplikacija prelazi na kompletan tok.

## Redosled unutar svakog poglavlja

1. **Najava:** postavi pitanje na uvodnom slajdu; još ne otkrivaj konkretan ishod.
2. **Ideja:** definiši napad, granicu poverenja i moguće posledice. Objasni nove termine.
3. **Mehanizam:** prođi tri kartice redom. Pitaj koji uslov nedostaje bezbednom sistemu.
4. **Istorija:** objasni datume i današnju relevantnost. Rang kategorije nije procenat napada; nemoj izmišljati godinu vrhunca popularnosti.
5. **Zaštita:** reci šta popravlja uzrok, šta ograničava posledice i koji rizik ostaje.
6. **Primer:** normalan tok → pokušaj → greška → posledica → popravka, po jedna slika na svaki klik. Sačekaj predviđanje publike pre posledice.
7. **Tvoj potez:** prati numerisane korake integrisane demonstracije. Ponovi isti unos u zaštićenom modelu.
8. **Pouka:** poveži ishod sa teorijom i jednom odlukom programera. Kod čitaj samo koliko pomaže publici.

U phishing poglavlju poređenje **microsoft/rnicrosoft** dolazi tek posle teorije. To je vizuelna ilustracija sa izmišljenim domenima, bez tvrdnje da opisuje konkretan istorijski incident.

## Šta posebno naglasiti u demonstracijama

- SQL: DROP iza ; zahteva podršku drajvera za više naredbi i odgovarajuća prava. Python sqlite3.Cursor.execute prihvata jednu naredbu. Ništa se stvarno ne izvršava.
- IDOR: Marko je već prijavljen. Pristup tuđem privatnom profilu se odbija na osnovu dozvole, ne skrivanja broja.
- Prijava: pre primera prođi rečnik, skup znakova i kalkulator vremena (pomeraj dužinu, pa uključi „u rečniku je“). U demou sačekaj pet događaja; pet pokušaja ne garantuje pogodak.
- Upload: prvo bajtovi na početku fajla, pa četiri stanice puta. U demou se biraju virtuelne datoteke.
- Phishing: uvećaj razliku, pa poveži adresu sa kontekstom poruke i nezavisnom proverom.
- DoS: normalan saobraćaj → poplava (503) → granice (429 za poplavu, 200 za Marka). Animacija, bez mrežnih zahteva.
- Man-in-the-middle: ista prijava preko HTTP-a (posrednik čita) i HTTPS-a (vidi bajtove). Poveži sa oznakom Secure iz uvoda.
- Ljudski faktor: prvo tehnike, pa mim-kartice (publika pogađa, klik otkriva pravu priču), pa poziv IT podršci: bez procedure nalog se predaje, povratni poziv na zvanični broj obara prevaru.

## Kontrole i praktične napomene

- ← / →, Page Up / Page Down i razmak: navigacija. Unos u polja ostaje nesmetan.
- F: ceo ekran; E: objašnjenje; M: sadržaj; N: beleške na trenutnom ekranu.
- Home / End: početak / kraj; Esc: zatvori otvoreni panel.
- Automatski prikaz ima podesiv interval i čeka tvoj klik na interaktivnim slajdovima. Njegov interval nije procena trajanja predavanja.
- Na nižem ekranu duži sadržaj može da se skroluje; donja navigacija ostaje dostupna.

Beleške otvorene tasterom N vidljive su na trenutnom ekranu. Za privatnost koristi odvojen prozor i proširene ekrane. Za najpouzdaniju lokalnu sinhronizaciju pokreni `npm.cmd run dev` i oba prozora otvori na istom `http://127.0.0.1:5173`; ponašanje skladišta za file: adrese zavisi od browsera. Ako nema drugog ekrana, odštampaj skriptu.

Prozor predavača i beleške traže lozinku predavača; u istom pregledaču se unosi jednom. Ako je prozor predavača blokiran, dozvoli iskačući prozor pre predavanja ili koristi odštampane beleške. Offline HTML radi bez mreže; spoljne reference tada čitaj iz ranije pripremljenog materijala. Rezervni PPTX sadrži prethodnu verziju sa 24/39 slajdova; aktuelna prezentacija sa teorijom (144 slajda) je na sajtu i u HTML-u.

## Vibe coding — kako izvodiš dodatak

U uvodu, posle našeg zadatka kao programera, pitaj da li lep ekran i uspešna prijava dokazuju da je aplikacija proverena. Definiši šta u ovom predavanju podrazumevamo pod vibe codingom: prihvatanje AI koda bez dovoljnog razumevanja i provere. Ova poruka prethodi konkretnim napadima.

Posle slajda „AI predlaže. Mi proveravamo.“ dolazi primer sa profilima. Klikni **Sledeći korak** unutar kartice, ukupno tri puta: svoj profil → tuđi profil pogrešno dostupan → pravilo na serveru → ponovljen dozvoljen i zabranjen pristup. Donje dugme **Dalje** vodi na naredni slajd. Automatski prikaz čeka na ovom primeru.

Zatim poveži proveru sa pravima, obradom unosa, tajnama i paketima, pa pročitaj listu pre objave. U sažetom toku ostaju uvod, primer i lista provera. Za dodatak planiraj oko 3–5 minuta, u zavisnosti od pitanja. Detaljan govor, koraci i izvori su u `VIBE_CODING.md`.

Ne tvrdi da je svaka AI aplikacija ranjiva ili da je ručno napisan kod automatski bezbedan. Ne predstavljaj nastavni primer kao stvarni incident određenog proizvoda. OWASP X03 je napomena u „Next Steps“ izdanja 2025, izvan deset glavnih kategorija.
