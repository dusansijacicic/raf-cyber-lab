# Savremene pretnje i AI — izvori predavanja

Provera izvora: **9. novembar 2026.** Novi deo prezentacije nalazi se posle sesija i pre kviza. Namenjen je objašnjenju principa i dokumentovanih primera, bez operativnih uputstava ili izvršavanja malvera.

## Zavisnosti i poznati propusti

- [GitHub Docs — Dependency graph](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-graph): direktne i posredne zavisnosti, njihove verzije i pregled lanca.
- [GitHub Docs — Dependabot alerts](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-alerts): upozorenja o poznatim ranjivostima i informacije za procenu i nadogradnju. Izostanak upozorenja nije dokaz da nepoznati problem ne postoji.
- [React tim — CVE-2025-55182, 3. decembar 2025.](https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components): primer ozbiljne greške u određenim serverskim komponentama. Nije tvrdnja da su svi React projekti pogođeni.
- [GitHub — Our plan for a more secure npm supply chain, 22. septembar 2025.](https://github.blog/security/supply-chain-security/our-plan-for-a-more-secure-npm-supply-chain/): Shai-Hulud kao primer kompromitovanih održavalaca i zlonamernih izmena u paketima.

## Malver koji menja oblik ili ponašanje

- [MITRE ATT&CK — Polymorphic Code](https://attack.mitre.org/techniques/T1027/014/): koncept menjanja izgleda uz očuvanje namene.
- [MITRE ATT&CK — Virtualization/Sandbox Evasion](https://attack.mitre.org/techniques/T1497/): promena ponašanja zavisno od okruženja za analizu.
- [Google GTIG — Advances in Threat Actor Usage of AI Tools, 5. novembar 2025.](https://cloud.google.com/blog/topics/threat-intelligence/threat-actor-usage-of-ai-tools): PROMPTFLUX je u ovom izveštaju označen kao eksperimentalan. U prezentaciji se ne predstavlja kao univerzalno uspešan napad.
- [Google GTIG — Continued Integration of AI for Adversarial Use, 12. februar 2026.](https://cloud.google.com/blog/topics/threat-intelligence/distillation-experimentation-integration-ai-adversarial-use): naknadno dokumentovani eksperimenti, uključujući HONESTCUE.

Promena oblika, samoreplikacija i učenje razdvojeni su pojmovi. Geometrijska animacija u prezentaciji ne menja nikakav izvršivi kod i ne testira antivirus.

## Savremena odbrana i ograničenja AI-ja

- [Microsoft Learn — Next-generation protection](https://learn.microsoft.com/en-us/defender-endpoint/next-generation-protection): kombinovanje analiza i modela za zaštitu uređaja.
- [Microsoft Learn — Behavioral blocking and containment](https://learn.microsoft.com/en-us/defender-endpoint/behavioral-blocking-containment): povezivanje ponašanja, događaja i odgovora kroz EDR.
- [GitHub Docs — Application card: Copilot Agents](https://docs.github.com/en/copilot/responsible-use/agents): AI pregled može propustiti problem ili predložiti neispravnu izmenu; potreban je pregled i testiranje.
- [OWASP — LLM01:2025 Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/): nepoverljiv sadržaj kao pokušaj uticaja na AI sistem, uz potrebu za ograničavanjem ovlašćenja i drugim kontrolama.

U nastavi ne obećavamo potpunu detekciju niti pretpostavljamo da AI automatski popravlja bezbednost aplikacije. Suština ostaje: proverljivost, ograničena prava, testovi, održavanje i odgovornost programera.

## Vibe coding — dopuna proverena 10. novembra 2026.

- [OWASP Top 10:2025 — X03 u Next Steps](https://top10.owasp.org/2025/X01_2025-Next_Steps/#x032025-inappropriate-trust-in-ai-generated-code-vibe-coding): preterano poverenje u AI kod i potreba za razumevanjem i pregledom. X03 je dodatno razmatranje, izvan glavnih kategorija A01–A10.
- [OWASP — Secure Code Review](https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html): pregled pravila, toka podataka i bezbednosnih kontrola uz odgovarajuće alate.
- [OWASP — Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html): čuvanje i kontrola pristupa tajnama tokom životnog veka aplikacije.
- [OWASP — Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html): dozvole zavise od pravila aplikacije i proveravaju se pri pristupu resursima.
- [GitHub — Application card: Copilot Agents](https://docs.github.com/en/copilot/responsible-use/agents): ograničenja generisanog koda, ljudski pregled i tehničke provere.

Predavanje ne iznosi procenat svih ranjivih AI aplikacija niti tvrdi da je kod koji je čovek napisao automatski bezbedan. Mini-primer je namenski, sa izmišljenim profilima i tekstualnim pseudokodom. Detaljan govor i redosled četiri koraka su u `VIBE_CODING.md`.
