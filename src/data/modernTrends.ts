export type ModernTopic = 'dependencies' | 'supply-chain' | 'package-defense' | 'adaptive-malware' | 'ai-malware' | 'ai-defense' | 'ai-developer' | 'ai-agent';
export type PrimarySource = { title: string; url: string; date?: string };
export type ModernSlide = { id: string; topic: ModernTopic; kicker: string; title: string; description: string; explanation: string; speaker: string; nextHint: string; short: boolean; sources: PrimarySource[] };

export const sourceReviewedAt = '2026-11-09';
export const modernSources = {
  graph: { title: 'GitHub Docs · Dependency graph', url: 'https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-graph' },
  alerts: { title: 'GitHub Docs · Dependabot alerts', url: 'https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-alerts' },
  react: { title: 'React tim · CVE-2025-55182', url: 'https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components', date: '03.12.2025.' },
  npm: { title: 'GitHub · Shai-Hulud i npm lanac isporuke', url: 'https://github.blog/security/supply-chain-security/our-plan-for-a-more-secure-npm-supply-chain/', date: '22.09.2025.' },
  polymorphic: { title: 'MITRE ATT&CK · Polymorphic Code', url: 'https://attack.mitre.org/techniques/T1027/014/' },
  environment: { title: 'MITRE ATT&CK · Sandbox Evasion', url: 'https://attack.mitre.org/techniques/T1497/' },
  promptflux: { title: 'Google GTIG · PROMPTFLUX', url: 'https://cloud.google.com/blog/topics/threat-intelligence/threat-actor-usage-of-ai-tools', date: '05.11.2025.' },
  honestcue: { title: 'Google GTIG · AI eksperimenti i HONESTCUE', url: 'https://cloud.google.com/blog/topics/threat-intelligence/distillation-experimentation-integration-ai-adversarial-use', date: '12.02.2026.' },
  defender: { title: 'Microsoft Learn · ML i analiza ponašanja', url: 'https://learn.microsoft.com/en-us/defender-endpoint/next-generation-protection' },
  edr: { title: 'Microsoft Learn · Behavioral blocking / EDR', url: 'https://learn.microsoft.com/en-us/defender-endpoint/behavioral-blocking-containment' },
  review: { title: 'GitHub Docs · Ograničenja AI pregleda koda', url: 'https://docs.github.com/en/copilot/responsible-use/agents' },
  injection: { title: 'OWASP · LLM01:2025 Prompt Injection', url: 'https://genai.owasp.org/llmrisk/llm01-prompt-injection/' }
} satisfies Record<string, PrimarySource>;

export const modernSlides: ModernSlide[] = [
  {
    id: 'trend-paketi', topic: 'dependencies', kicker: 'SAVREMENE PRETNJE / KOD KOJI NISMO MI NAPISALI',
    title: 'Tvoja aplikacija.\nTuđi sastojci.',
    description: 'Biblioteka koristi drugu biblioteku. Greška može stići kroz paket za koji nisi ni znao da postoji u projektu.',
    explanation: 'Direktnu zavisnost biraš ti; posredna dolazi preko drugog paketa. Zato proveravamo ceo lanac i tačne verzije. Popis zavisnosti, odnosno SBOM kao „spisak sastojaka“, pomaže da znamo šta isporučujemo. Popularnost paketa sama po sebi nije dokaz bezbednosti.',
    speaker: 'Pitaj: „Ako pravim aplikaciju od gotovih delova, da li proveravam samo svoj kod?“ Pokaži kako problem u donjoj kutiji stiže do aplikacije. Objasni posrednu zavisnost bez potrebe da učenici znaju npm.',
    nextHint: 'Greška u paketu ili zlonameran paket?', short: true, sources: [modernSources.graph]
  },
  {
    id: 'trend-lanac-isporuke', topic: 'supply-chain', kicker: 'DVA RAZLIČITA PROBLEMA / PRIMERI IZ 2025.',
    title: 'Greška u biblioteci.\nIli podmetnuta izmena?',
    description: 'Ranjiv paket može imati nenamernu grešku. Kompromitovan paket može sadržati namerno ubačen malver.',
    explanation: 'React tim je 3. decembra 2025. objavio CVE-2025-55182 u React Server Components; problem ne pogađa svaki React projekat. GitHub je u septembru 2025. opisao Shai-Hulud: kompromitovani nalozi održavalaca širili su zlonamerne npm pakete. To su različiti razlozi da pratimo poreklo i verzije.',
    speaker: 'Uporedi slučajnu grešku u sastojku sa podmetnutim sastojkom. CVE je oznaka poznate ranjivosti, ne dokaz da svaki projekat koristi pogođenu funkciju. Drugi slučaj je kompromitovanje lanca isporuke. Ne prikazujemo napadački kod.',
    nextHint: 'Kako programer štiti zavisnosti?', short: false, sources: [modernSources.react, modernSources.npm]
  },
  {
    id: 'trend-provera-paketa', topic: 'package-defense', kicker: 'ODBRANA / PRE I POSLE INSTALACIJE',
    title: 'Znaj šta uvoziš.\nProveri šta menjaš.',
    description: 'Popis → upozorenje → procena uticaja → proverena nadogradnja. Jedan zeleni rezultat nije garancija.',
    explanation: 'SCA alati porede zavisnosti sa poznatim upozorenjima. Proveri pogođenu verziju, dostupnu ispravku i da li je problem relevantan za aplikaciju. Lockfile pomaže ponovljivoj instalaciji, ali ne dokazuje bezbednost. Proveri poreklo, ograniči prava i testiraj nadogradnje pre objave.',
    speaker: 'SCA objasni kao proveru spiska sastojaka prema poznatim problemima. Reci: „Nula prijavljenih propusta znači da provera nije našla poznati problem, ne da nepoznat problem ne postoji.“ Za važne tokene i objavljivanje paketa potrebne su posebne kontrole.',
    nextHint: 'Šta ako malver menja izgled?', short: false, sources: [modernSources.alerts, modernSources.npm]
  },
  {
    id: 'trend-adaptivni-malver', topic: 'adaptive-malware', kicker: 'MALVER / PROMENLJIV IZGLED I PONAŠANJE',
    title: 'Menja oblik.\nNamena ostaje.',
    description: 'Polimorfni malver menja prepoznatljiv izgled koda. Neki malver menja ponašanje kada prepozna okruženje za analizu.',
    explanation: 'To može otežati detekciju oslonjenu samo na poznati potpis. Ovakve tehnike postoje i bez AI-ja: promena oblika, samoreplikacija i učenje nisu ista stvar. Adaptacija ne znači da malver razume ili uspešno zaobilazi svaki bezbednosni proizvod. Na slici menjamo samo geometrijske simbole.',
    speaker: 'Upotrebi poređenje sa osobom koja menja odeću, a zadržava istu nameru. Pokaži A → B → C. Pitaj publiku: „Da li treba da gledamo samo izgled ili i ponašanje?“ Razdvoji ovu stariju ideju od nove upotrebe AI-ja.',
    nextHint: 'Šta je dokumentovano sa AI-jem?', short: true, sources: [modernSources.polymorphic, modernSources.environment]
  },
  {
    id: 'trend-ai-malver', topic: 'ai-malware', kicker: 'AI / DOKUMENTOVANI EKSPERIMENTI 2025–2026.',
    title: 'AI može pomoći\npravljenju varijanti.',
    description: 'Postoje dokumentovani pokušaji upotrebe modela tokom rada malvera. To nije dokaz univerzalnog „nezaustavljivog AI virusa“.',
    explanation: 'Google GTIG je u novembru 2025. opisao eksperimentalni PROMPTFLUX, koji je koristio model za izmene sopstvenog koda. U februaru 2026. opisao je i HONESTCUE, koji generiše deo funkcionalnosti uz model. Nisu sve takve tehnike zrele niti jednako uspešne; razlikujemo posmatranje, eksperiment i dokazani učinak.',
    speaker: 'Navedi izvor i godinu. Za PROMPTFLUX naglasi eksperimentalni status iz izveštaja; ne predstavljaj ga kao dokaz masovne upotrebe ili nepobedivosti. Na animaciji su samo kartice, bez API poziva i generisanja malvera.',
    nextHint: 'Kako moderna odbrana reaguje?', short: false, sources: [modernSources.promptflux, modernSources.honestcue]
  },
  {
    id: 'trend-ai-odbrana', topic: 'ai-defense', kicker: 'ODBRANA / GLEDAMO I ŠTA PROGRAM RADI',
    title: 'Novi izgled.\nSumnjivo ponašanje.',
    description: 'Savremena zaštita kombinuje potpise, heuristiku, analizu ponašanja, mašinsko učenje i povezivanje događaja.',
    explanation: 'EDR je praćenje i odgovor na događaje na uređajima: povezuje signale iz procesa, fajlova i mreže. ML može pomoći da se izdvoje sumnjivi obrasci i nepoznate varijante. Alat može blokirati ili izolovati u skladu sa pravilima. Lažni alarmi i propušteni napadi i dalje su mogući, pa ostaju važni ažuriranje i ljudska procena.',
    speaker: 'Reci: „Ne pitamo samo da li smo već videli ovu datoteku. Pitamo i šta pokušava da uradi.“ Prođi kroz tok signali → analiza → upozorenje → odgovor. Naglasi da endpoint zaštita ne popravlja automatski IDOR ili pogrešnu poslovnu logiku sajta.',
    nextHint: 'AI i naš svakodnevni programerski rad', short: true, sources: [modernSources.defender, modernSources.edr]
  },
  {
    id: 'trend-ai-programer', topic: 'ai-developer', kicker: 'PROGRAMER + AI / BRŽE PROVERAVANJE',
    title: 'AI predlaže.\nMi proveravamo.',
    description: 'Asistent može pomoći u pregledu koda i predlaganju izmena. Predlog prolazi iste provere kao i naš kod.',
    explanation: 'Kombinujemo skeniranje zavisnosti, statičku analizu, testove i AI pomoć pri objašnjenju nalaza ili popravci. AI može propustiti problem, prijaviti nepostojeći ili predložiti nebezbednu izmenu. Provera ponašanja, porekla paketa i ljudski pregled ostaju deo prihvatanja promene.',
    speaker: 'Poveži sa prethodnim demoima: AI može predložiti proveru dozvole, ali mi moramo potvrditi da pravilo odgovara stvarnoj aplikaciji. Predlog nije dokaz ispravnosti. Ne šaljemo tajne u alat koji za to nije odobren.',
    nextHint: 'Proverimo jedan brzi prototip', short: false, sources: [modernSources.review]
  },
  {
    id: 'trend-ai-agent', topic: 'ai-agent', kicker: 'AI APLIKACIJE / NOVA GRANICA POVERENJA',
    title: 'Dokument je podatak.\nNije dozvola.',
    description: 'AI agent čita poruku ili dokument koji sadrži tuđa uputstva. Sadržaj ne sme automatski da dobije pravo da upravlja alatima.',
    explanation: 'Prompt injection pokušava da nepoverljivim tekstom promeni ponašanje AI sistema. Zaštita uključuje razdvajanje sadržaja od pravila, ograničena prava alata i potvrdu za osetljive radnje. Samo reći modelu „ignoriši loše poruke“ nije potpuna zaštita. Ovo je isti princip koji smo učili kod unosa i dozvola.',
    speaker: 'Pitaj: „Ako agent pročita rečenicu u tuđem dokumentu, da li je korisnik time odobrio svaku radnju?“ Istakni serversku proveru prava. Primer na slici je bezopasna ilustracija odbijenog zahteva, ne stvarni agent.',
    nextHint: 'Mini-kviz: proverimo šta pamtimo', short: true, sources: [modernSources.injection]
  }
];
