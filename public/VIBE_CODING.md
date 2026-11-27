# Vibe coding — od prototipa do odgovorne objave

Provera izvora: 2026-11-10.

Dodatak RAF Cyber Lab predavanju. Osnovna ideja dolazi u uvodu, pre napada. Primer, povezivanje sa propustima i provere pre objave dolaze posle slajda „AI predlaže. Mi proveravamo.“.

## Vibe coding: „Radi“ nije cela provera.

AI može brzo da napravi prototip. Pre objave moramo razumeti i proveriti kako aplikacija čuva podatke i sprovodi pravila.

Ovde izraz „vibe coding“ koristimo za pristup u kome AI piše kod, a autor prihvata rezultat bez dovoljnog razumevanja i provere. Glavni rizik je preterano poverenje u rezultat: uspešan klik ili lep ekran ne proveravaju dozvole, tajne i sve druge puteve kroz aplikaciju. OWASP u dopuni „Next Steps“ izdanja 2025. opisuje ovu temu kao X03; to nije kategorija sa liste A01–A10.

**Za predavača:** Pitaj: „Ako za nekoliko minuta dobijem lep sajt i uspešno se prijavim, šta još nisam proverio?“ Sačekaj dva odgovora. Objasni da ćemo u nastavku učiti baš provere koje nedostaju običnom prolasku kroz demo. Korišćenje AI-ja uz razumevanje, pregled i testiranje može biti koristan deo razvoja. I ručno napisan kod traži iste provere.

[Otvori slajd](https://raf-cyber-lab.vercel.app/#vibe-coding-uvod)

## Svoj profil radi. A tuđi privatni profil?

Namenski primer: prototip prođe očekivani tok, a provera drugog korisnika otkrije propuštenu autorizaciju.

Ovo je izmišljen nastavni slučaj, ne rezultat testiranja određenog AI alata. Marko sme da vidi samo svoj privatni profil. U prvom modelu server proverava prijavu, ali ne i pravo nad traženim profilom. Posle popravke ponavljamo dozvoljen i zabranjen zahtev. Nema stvarnog servera, mrežnih zahteva ni tuđih podataka.

**Za predavača:** Reci: „Zamislimo da prihvatimo prototip čim prikaže moj profil.“ Prvi korak prolazi. Pre drugog pitaj da li će promena traženog profila biti odbijena. Zatim pokaži pravilo na serveru i ponovljeni test. Poveži sa IDOR poglavljem: problem je isti bez obzira na to ko je napisao kod. Sačekaj publiku na svakom koraku.

[Otvori slajd](https://raf-cyber-lab.vercel.app/#vibe-coding-primer)

### Korak 1 — Svoj profil

**Zahtev ili pravilo:** Marko traži Markov profil

**Ishod:** 200 · Markov privatni profil

Prototip radi u očekivanom slučaju. Provera tuđeg pristupa tek predstoji.

Ilustrativni pseudokod, bez izvršavanja:

```text
if (loggedIn) return getProfile(requestedId);
```

### Korak 2 — Tuđi profil

**Zahtev ili pravilo:** Marko traži Anin privatni profil

**Ishod:** 200 · Anin privatni profil

Model pogrešno vraća tuđe podatke. Prijava je proverena; dozvola nedostaje.

Ilustrativni pseudokod, bez izvršavanja:

```text
if (loggedIn) return getProfile(requestedId);
```

### Korak 3 — Pravilo na serveru

**Zahtev ili pravilo:** Privatni profil vidi samo njegov vlasnik

**Ishod:** Dozvola se proverava na serveru

Pravilo važi za ovaj primer. Stvarne aplikacije definišu i uloge i druga ovlašćenja.

Ilustrativni pseudokod, bez izvršavanja:

```text
if (requestedId !== session.userId) return 403;
```

### Korak 4 — Ponovljen test

**Zahtev ili pravilo:** Ista Markova sesija; proveravamo oba zahteva

**Ishod:** Markov profil: 200 · Anin profil: 403

Sopstveni profil ostaje dostupan. Zahtev za tuđim privatnim profilom se odbija.

Ilustrativni pseudokod, bez izvršavanja:

```text
assert(ownProfile === 200); assert(otherProfile === 403);
```

## Brz razvoj. Poznate granice poverenja.

Iza gotovog interfejsa proveravamo pristup, obradu unosa, tajne i zavisnosti — kao i u svakom drugom projektu.

Ovo su tačke pregleda, a ne tvrdnja da se svaka javlja u svakom generisanom projektu. Skriveno dugme ne sprovodi autorizaciju. Nepoverljiv unos ne sme postati SQL ili aktivni sadržaj. Tajna ubačena u browser paket postaje dostupna posetiocu; naziv promenljive okruženja to ne menja. Predloženi paket proveravamo po poreklu, verziji i upozorenjima.

**Za predavača:** Prođi četiri kartice i za svaku traži vezu sa ranijim primerom. Pojasni da ovde govorimo o poverljivim serverskim ključevima; nisu svi javni identifikatori tajne. Podseti da ni dobra provera unosa ne nadoknađuje nedostajuće dozvole. Ne nagađamo procenat ranjivih aplikacija na internetu.

[Otvori slajd](https://raf-cyber-lab.vercel.app/#vibe-coding-rizici)

- **IDOR / DOZVOLE — Ko sme da pristupi?** Autorizaciju proverava server za svaku radnju i konkretan resurs.
- **SQL / UNOS — Kako se koristi unos?** Vrednosti ostaju podaci; prikaz i upit traže odgovarajuće zaštite.
- **TAJNE / PODACI — Šta stiže u browser?** Poverljivi serverski ključevi ne ulaze u javni paket, repozitorijum ni logove.
- **PAKETI / ODRŽAVANJE — Šta smo uvezli?** Proveri poreklo, verzije i poznate probleme; planiraj bezbedne nadogradnje.

## Pre objave: pokaži dokaze provere.

Javna aplikacija traži provere zasnovane na podacima, korisnicima i mogućim posledicama.

Napiši pravila pristupa pre testiranja. Pregledaj izmene i podatke koji se šalju ili čuvaju. Testiraj dozvoljene i zabranjene radnje, više korisnika i neprijavljen pristup. Kombinuj pregled sa proverama koda, tajni i zavisnosti. Testiraj na izdvojenom okruženju sa demo podacima i planiraj održavanje. Ni sam prompt „napravi bezbedno“ ni rezultat jednog skenera nisu dokaz potpune bezbednosti.

**Za predavača:** Pitaj: „Ko će sutra razumeti grešku, popraviti je i proveriti da nije pokvario dozvole?“ Objasni da je odgovornost za prihvaćeni kod na timu koji ga isporučuje. Ove tačke važe i za kod koji smo sami napisali. Za osetljive podatke i složena poslovna pravila potreban je pregled stručnjaka odgovarajuće oblasti.

[Otvori slajd](https://raf-cyber-lab.vercel.app/#vibe-coding-pre-objave)

1. **Pravila i kod:** Objasni tok podataka i dozvole. Pregledaj i razumi prihvaćene izmene.
2. **Više identiteta:** Svoj i tuđ resurs, neprijavljen pristup, čitanje i izmene, važne uloge.
3. **Tehničke provere:** Testovi, analiza koda, tajni i zavisnosti. Proveri i konfiguraciju servisa.
4. **Objava i održavanje:** Izdvojeni test podaci, nadzor, ažuriranja i mogućnost povratka prethodne verzije.

## Granice primera

Primer koristi isključivo izmišljene podatke i lokalna stanja. Ne opisuje određeni proizvod, ne šalje zahtev pravom serveru i ne izvršava prikazani pseudokod. Ne iznosimo procenu procenta svih ranjivih AI aplikacija. OWASP X03 u „Next Steps“ je dodatno razmatranje, izvan deset glavnih kategorija A01–A10.

## Primarni izvori

- [OWASP · X03:2025, poverenje u AI kod](https://top10.owasp.org/2025/X01_2025-Next_Steps/#x032025-inappropriate-trust-in-ai-generated-code-vibe-coding)
- [OWASP · Secure Code Review](https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html)
- [OWASP · čuvanje tajni](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [GitHub · ograničenja AI agenata](https://docs.github.com/en/copilot/responsible-use/agents)
- [OWASP · autorizacija](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
