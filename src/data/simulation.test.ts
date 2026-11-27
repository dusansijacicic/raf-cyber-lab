import { describe, expect, it } from 'vitest';
import { getNotes, getPlan, scenarios, questions, formatMinute } from './scenario';
import { initialDemo, performStep, resultFor, sqlTableRemoved, TEST_SQL } from './simulation';
import { alphabetSize, crackTime, formatCombinations, log10Combinations, plural } from './deepDive';

describe('plan predavanja', () => {
  it.each([30, 50] as const)('plan od %i minuta nema praznine ni preklapanja', duration => {
    const plan = getPlan(duration);
    expect(plan[0].startMinute).toBe(0);
    for (let i = 1; i < plan.length; i++) expect(plan[i].startMinute).toBe(plan[i-1].startMinute + plan[i-1].durationMinutes);
    expect(plan.at(-1)!.startMinute + plan.at(-1)!.durationMinutes).toBe(duration);
    expect(new Set(plan.map(p => p.id)).size).toBe(plan.length);
    plan.forEach(slide => expect(getNotes(slide.id).length).toBeGreaterThan(0));
  });
  it('osnovni plan prikazuje četiri glavna demoa i zajedničke kartice', () => {
    expect(getPlan(30).map(p => p.id)).toEqual(['intro', 'architecture', 'sql', 'idor', 'brute', 'upload', 'quick', 'quiz', 'outro']);
    expect(getPlan(50).filter(p => scenarios.some(s => s.id === p.id))).toHaveLength(8);
    expect(formatMinute(29.5)).toBe('29:30');
  });
  it('odvaja govor kviza i zaključka bez izostavljanja sadržaja', () => {
    expect(getNotes('quiz').some(n => n.text.includes('Pre nego što završimo'))).toBe(true);
    expect(getNotes('outro').some(n => n.text.includes('Hvala vam na pažnji'))).toBe(true);
    expect(getNotes('quiz').some(n => n.text.includes('Hvala vam na pažnji'))).toBe(false);
  });
});
describe('determinističke simulacije', () => {
  it.each(scenarios.map(s => [s.id, s] as const))('%s: tutorijal završava zaštićenim stanjem i objašnjenim ishodom', (id, scenario) => {
    let state = initialDemo();
    scenario.actions.forEach((_, index) => { state = performStep(id, index, state); });
    expect(state.safe).toBe(true);
    expect(state.tested).toBe(true);
    expect(resultFor(id, state).tone).toBe('good');
    expect(state.step).toBe(scenario.actions.length - 1);
    expect(initialDemo().tested).toBe(false);
    expect(initialDemo().safe).toBe(false);
    expect(scenario.actions.length).toBe(scenario.actionNotes.length);
  });
  it('SQL model reaguje samo na fiksni marker; ne tumači proizvoljan SQL', () => {
    const s = { ...initialDemo(), tested: true, input: TEST_SQL };
    expect(resultFor('sql', s).tone).toBe('bad');
    expect(resultFor('sql', { ...s, safe: true }).tone).toBe('good');
    expect(resultFor('sql', { ...s, input: "anything' OR 'x'='x" }).title).toBe('Nema rezultata');
  });
  it('DROP menja samo vizuelni model nakon pokretanja testa', () => {
    let s = performStep('sql', 1, initialDemo());
    expect(TEST_SQL).toContain('; DROP TABLE demo_users;');
    expect(sqlTableRemoved(s)).toBe(false);
    s = performStep('sql', 2, s);
    expect(sqlTableRemoved(s)).toBe(true);
    expect(resultFor('sql', s).title).toContain('tabela demo_users je uklonjena');
    s = performStep('sql', 4, performStep('sql', 3, s));
    expect(s.input).toBe(TEST_SQL);
    expect(sqlTableRemoved(s)).toBe(false);
    expect(resultFor('sql', s).title).toContain('Tabela je sačuvana');
    expect(sqlTableRemoved(initialDemo())).toBe(false);
  });
  it('proizvoljan DROP tekst se ne parsira niti izvršava u modelu', () => {
    const s = { ...initialDemo(), tested: true, input: "other'; DROP TABLE imaginary_table; --" };
    expect(sqlTableRemoved(s)).toBe(false);
    expect(resultFor('sql', s).title).toBe('Nema rezultata');
  });
  it('IDOR razlikuje dozvoljen sopstveni i tuđi privatni profil', () => {
    const s = { ...initialDemo(), safe: true, tested: true };
    expect(resultFor('idor', s).title).toContain('200');
    expect(resultFor('idor', { ...s, selected: 16 }).title).toContain('403');
    expect(resultFor('idor', { ...s, selected: 17, safe: false }).tone).toBe('bad');
  });
  it('DoS: normalan saobraćaj prolazi, poplava daje 503, zaštita vraća 200 pravom korisniku', () => {
    const normal = performStep('dos', 0, initialDemo('dos'));
    expect(resultFor('dos', normal).title).toContain('200');
    const flood = performStep('dos', 1, normal);
    expect(resultFor('dos', flood).title).toContain('503');
    expect(resultFor('dos', flood).tone).toBe('bad');
    const guarded = performStep('dos', 3, performStep('dos', 2, flood));
    expect(resultFor('dos', guarded).title).toContain('429');
    expect(resultFor('dos', guarded).tone).toBe('good');
  });
  it('puna provera razlikuje JPEG, PDF i sumnjivu virtuelnu datoteku', () => {
    const s = { ...initialDemo(), tested: true, safe: true };
    expect(resultFor('upload', { ...s, selected: 0 }).title).toBe('Provera prošla');
    expect(resultFor('upload', { ...s, selected: 1 }).title).toContain('nije dozvoljen');
    expect(resultFor('upload', { ...s, selected: 2 }).title).toContain('Odbijeno');
    expect(resultFor('upload', { ...s, selected: 2, safe: false }).tone).toBe('bad');
    expect(initialDemo('upload').selected).toBe(0);
  });
  it('MitM: bez HTTPS-a posrednik čita, sa HTTPS-om vidi samo bajtove', () => {
    const connected = performStep('mitm', 0, initialDemo('mitm'));
    expect(connected.revealed).toBe(true);
    expect(resultFor('mitm', connected).tone).toBe('neutral');
    const plain = performStep('mitm', 1, connected);
    expect(resultFor('mitm', plain).tone).toBe('bad');
    const https = performStep('mitm', 2, plain);
    expect(https.safe).toBe(true);
    expect(https.tested).toBe(false);
    expect(resultFor('mitm', performStep('mitm', 3, https)).title).toContain('Šifrovano');
  });
});
describe('ljudski faktor', () => {
  it('poziv bez procedure predaje nalog, a povratni poziv obara prevaru', () => {
    const ringing = performStep('social', 0, initialDemo('social'));
    expect(ringing.revealed).toBe(true);
    expect(resultFor('social', ringing).tone).toBe('neutral');
    const handedOver = performStep('social', 1, ringing);
    expect(resultFor('social', handedOver).title).toContain('predat');
    const procedure = performStep('social', 3, performStep('social', 2, handedOver));
    expect(resultFor('social', procedure).title).toContain('Povratni poziv');
  });
});
describe('računica za pogađanje lozinke', () => {
  it('broji kombinacije kao osnovu na stepen dužine', () => {
    expect(alphabetSize(['digits'])).toBe(10);
    expect(alphabetSize(['lower', 'upper', 'digits'])).toBe(62);
    expect(alphabetSize(['digits', 'lower', 'upper', 'symbols'])).toBe(95);
    expect(formatCombinations(log10Combinations(10, 4))).toBe('10.000');
    expect(formatCombinations(log10Combinations(26, 8))).toBe('≈ 209 milijardi');
  });
  it('vreme raste sa dužinom i zavisi od brzine pogađanja', () => {
    expect(crackTime(26, 8, 1e10).text).toBe('21 sekunda');
    expect(crackTime(26, 16, 1e10).level).toBe('long');
    expect(crackTime(95, 12, 100).text).toBe('duže od starosti svemira');
    expect(crackTime(10, 4, 10 / 60).text).toBe('17 sati');
  });
  it('koristi pravilne srpske oblike uz broj', () => {
    expect([1, 2, 5, 11, 21, 22, 25].map(n => plural(n, 'dan', 'dana', 'dana'))).toEqual(['dan', 'dana', 'dana', 'dana', 'dan', 'dana', 'dana']);
    expect(plural(2, 'godina', 'godine', 'godina')).toBe('godine');
  });
});
describe('kviz', () => {
  it('ima pet pitanja sa jednim validnim odgovorom i objašnjenjem', () => {
    expect(questions).toHaveLength(5);
    questions.forEach(q => { expect(q.options[q.correct]).toBeTruthy(); expect(q.explanation.length).toBeGreaterThan(30); });
  });
});
