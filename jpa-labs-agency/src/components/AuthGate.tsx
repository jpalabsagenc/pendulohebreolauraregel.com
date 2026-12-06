import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { getSession, login, type SessionInfo } from '../services/session';
import { LOGO } from './Shell';
import { Icon } from './Icon';

/** Muestra la pantalla de acceso si el servidor pide contraseña y no hay sesión. */
export function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionInfo | null>(null);
  useEffect(() => {
    void getSession().then(setSession);
  }, []);

  if (!session) return <div className="login-screen" aria-busy="true" />;
  if (session.authed) return <>{children}</>;
  return <LoginScreen onDone={() => setSession({ ...session, authed: true })} />;
}

function LoginScreen({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError(null);
    const r = await login(password);
    setBusy(false);
    if (r.ok) onDone();
    else {
      setError(r.message);
      setPassword('');
    }
  };

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={submit}>
        <img src={LOGO} alt="JPA LABS" />
        <div className="login-title">JPA LABS AGENCY</div>
        <div className="faint" style={{ marginBottom: 18 }}>Acceso privado a la sede virtual</div>
        <label className="sec-title" htmlFor="pw">Contraseña</label>
        <input
          id="pw"
          className="input"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <div className="login-error">{error}</div>}
        <button className="btn primary" type="submit" disabled={!password || busy} style={{ width: '100%', marginTop: 14, justifyContent: 'center' }}>
          <Icon name="lock" /> {busy ? 'Comprobando…' : 'Entrar'}
        </button>
        <div className="faint" style={{ marginTop: 14, fontSize: 11 }}>La sesión se recuerda 30 días en este dispositivo.</div>
      </form>
    </div>
  );
}
