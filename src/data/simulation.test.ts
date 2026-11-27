import { describe, expect, it } from 'vitest';
import { getNotes, getPlan, scenarios, questions, formatMinute } from './scenario';
import { initialDemo, performStep, resultFor, sqlTableRemoved, TEST_COMMENT, TEST_SQL } from './simulation';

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
    expect(getPlan(30).map(p => p.id)).toEqual(['intro', 'architecture', 'sql', 'idor', 'xss', 'brute', 'quick', 'quiz', 'outro']);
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
  it('XSS marker je samo tekst; zaštićeni prikaz ima bezbedan ishod', () => {
    const s = { ...initialDemo(), tested: true, input: TEST_COMMENT };
    expect(resultFor('xss', s).tone).toBe('bad');
    expect(resultFor('xss', { ...s, safe: true }).tone).toBe('good');
    expect(resultFor('xss', { ...s, input: 'Super slika!' }).tone).toBe('good');
  });
  it('puna provera razlikuje JPEG, PDF i sumnjivu virtuelnu datoteku', () => {
    const s = { ...initialDemo(), tested: true, safe: true };
    expect(resultFor('upload', { ...s, selected: 0 }).title).toBe('Provera prošla');
    expect(resultFor('upload', { ...s, selected: 1 }).title).toContain('nije dozvoljen');
    expect(resultFor('upload', { ...s, selected: 2 }).title).toContain('Odbijeno');
    expect(resultFor('upload', { ...s, selected: 2, safe: false }).tone).toBe('bad');
    expect(initialDemo('upload').selected).toBe(0);
  });
  it('zaštitni slojevi ne poništavaju automatski već kompromitovanu sesiju', () => {
    const compromised = performStep('session', 1, initialDemo('session'));
    const protections = performStep('session', 2, compromised);
    expect(protections.safe).toBe(true);
    expect(protections.tested).toBe(false);
    const revoked = performStep('session', 3, protections);
    expect(resultFor('session', revoked).title).toContain('poništena');
  });
});
describe('kviz', () => {
  it('ima pet pitanja sa jednim validnim odgovorom i objašnjenjem', () => {
    expect(questions).toHaveLength(5);
    questions.forEach(q => { expect(q.options[q.correct]).toBeTruthy(); expect(q.explanation.length).toBeGreaterThan(30); });
  });
});
