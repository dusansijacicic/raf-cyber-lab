// Provere u pregledaču otvaraju prozor predavača, koji je zaključan lozinkom.
// Umesto lozinke, svaki novi kontekst dobija isti zapis koji aplikacija čuva
// posle tačne lozinke (ključ i heš se čitaju iz src/presenterAccess.ts).
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../src/presenterAccess.ts', import.meta.url), 'utf8');
const key = source.match(/PRESENTER_ACCESS_KEY = '([^']+)'/)?.[1];
const hash = source.match(/PRESENTER_HASH = '([0-9a-f]{64})'/)?.[1];
if (!key || !hash) throw new Error('Nije pronađen ključ ili heš u src/presenterAccess.ts');

export function grantPresenterAccess(browser) {
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async options => {
    const context = await newContext(options);
    await context.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch { /* file: bez storage-a */ } }, [key, hash]);
    return context;
  };
  return browser;
}
