import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, KeyRound, LockKeyhole } from 'lucide-react';
import { unlockPresenter } from '../presenterAccess';
import '../presenter-lock.css';

/** Polje za lozinku predavača. Poziva onUnlock samo posle tačne lozinke. */
export function PresenterPasswordForm({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (unlockPresenter(value)) { setError(false); onUnlock(); return; }
    setError(true); setValue(''); input.current?.focus();
  };
  return <form className="m-lock-form" onSubmit={submit}>
    <label htmlFor="presenter-password">Lozinka predavača</label>
    <div className="m-lock-row">
      <input ref={input} id="presenter-password" type="password" inputMode="numeric" autoComplete="off" value={value} onChange={e => { setValue(e.target.value); setError(false); }} aria-invalid={error} aria-describedby={error ? 'presenter-password-error' : undefined} />
      <button className="m-button primary" type="submit" disabled={!value.trim()}><KeyRound size={17} />Otključaj</button>
    </div>
    {error && <p id="presenter-password-error" className="m-lock-error" role="alert">Lozinka nije tačna. Pokušaj ponovo.</p>}
    <small>Beleške, ceo govor i tajmer vidi samo predavač. U ovom pregledaču se lozinka unosi jednom.</small>
  </form>;
}

/** Ceo ekran za zaključan prozor predavača (otvoren direktno preko adrese). */
export function PresenterLockScreen({ onUnlock }: { onUnlock: () => void }) {
  const back = () => { const url = new URL(location.href); url.search = ''; location.href = url.toString(); };
  return <div className="m-lock-screen">
    <section className="m-lock-card" aria-labelledby="m-lock-title">
      <img className="m-lock-logo" src="./raf/raf-logo.svg" alt="Računarski fakultet" />
      <span className="m-lock-icon"><LockKeyhole size={30} strokeWidth={1.6} /></span>
      <span className="m-eyebrow">PRISTUP ZA PREDAVAČA</span>
      <h1 id="m-lock-title">Prozor predavača je zaključan.</h1>
      <p>Ovde su privatne beleške i govor za predavanje. Učenici prezentaciju prate na glavnom ekranu.</p>
      <PresenterPasswordForm onUnlock={onUnlock} />
      <button className="m-lock-back" onClick={back}><ArrowLeft size={16} />Nazad na prezentaciju</button>
    </section>
  </div>;
}
