import { useStore, type Settings } from '../store/AppStore';
import { Card, PageHead } from '../components/ui';
import { Icon } from '../components/Icon';
import { AiStatus } from '../components/AiStatus';
import { useEffect, useState } from 'react';
import { getSession, logout, type SessionInfo } from '../services/session';

function Toggle({ on, onClick, label, hint }: { on: boolean; onClick: () => void; label: string; hint?: string }) {
  return (
    <div className="list-item">
      <div style={{ flex: 1 }}><div>{label}</div>{hint && <div className="faint">{hint}</div>}</div>
      <button className={`switch ${on ? 'on' : ''}`} onClick={onClick} aria-pressed={on} aria-label={label} />
    </div>
  );
}

const integrations: [string, string][] = [
  ['Correo (Gmail)', 'Etapa 2'],
  ['Calendario (Google)', 'Etapa 2'],
  ['Redes sociales', 'Etapa 3'],
  ['Generación de vídeo con IA', 'Etapa 4'],
  ['Pasarela de pago', 'Sin planificar'],
  ['Contabilidad', 'Sin planificar'],
];

export function SettingsPage() {
  const { state, dispatch, isDemo } = useStore();
  const s = state.settings;
  const set = (patch: Partial<Settings>) => dispatch({ type: 'settings/set', patch });
  return (
    <div className="page">
      <PageHead title="Configuración" desc="Base de datos, acceso, integraciones y preferencias de la oficina 3D (estas se guardan en este dispositivo)." sim={false} />
      <DatabaseCard />
      <div className="grid g-2 mt">
        <Card title="Oficina 3D">
          <div className="list-item">
            <div style={{ flex: 1 }}><div>Calidad gráfica</div><div className="faint">Baja recomendada en móviles antiguos</div></div>
            <div className="tabs">
              {(['alta', 'media', 'baja'] as const).map((q) => <button key={q} className={s.quality === q ? 'on' : ''} onClick={() => set({ quality: q })}>{q}</button>)}
            </div>
          </div>
          <div className="list-item">
            <div style={{ flex: 1 }}>Ambiente</div>
            <div className="tabs">
              {(['noche', 'día'] as const).map((q) => <button key={q} className={s.dayNight === q ? 'on' : ''} onClick={() => set({ dayNight: q })}>{q}</button>)}
            </div>
          </div>
          <Toggle label="Placas de nombre en los escritorios" on={s.showLabels} onClick={() => set({ showLabels: !s.showLabels })} />
          <Toggle label="Rotación automática de la cámara" on={s.autoRotate} onClick={() => set({ autoRotate: !s.autoRotate })} />
          <Toggle label="Reducir animaciones" hint="Detiene la animación de los personajes" on={s.reducedMotion} onClick={() => set({ reducedMotion: !s.reducedMotion })} />
        </Card>
        <SecurityCard />
        <Card title="Integraciones">
          <div className="list-item">
            <span style={{ flex: 1 }}>API de Claude (respuestas de los 13 agentes, solo texto)</span>
            <AiStatus />
          </div>
          <div className="list-item">
            <span style={{ flex: 1 }}>Transcripción de notas de voz (dictado del dispositivo)</span>
            <span className="badge" style={{ color: '#6ee7b7' }}><Icon name="check" size={12} /> Activa</span>
          </div>
          {integrations.map(([i, when]) => (
            <div key={i} className="list-item">
              <span style={{ flex: 1 }}>{i}</span>
              <span className="badge"><Icon name="lock" size={12} /> {when}</span>
            </div>
          ))}
        </Card>
        <Card title="Agencia">
          <div className="col">
            <div className="row"><img src={`${import.meta.env.BASE_URL}brand/logo-256.png`} alt="" style={{ width: 56, height: 56, borderRadius: '50%' }} /><div><b>JPA LABS AGENCY</b><div className="faint">AI · Automation · Growth</div></div></div>
            <div className="muted">Versión 0.2 · Etapa 1 (datos reales, notas de voz transcritas y borradores para aprobar)</div>
          </div>
        </Card>
        {isDemo && (
          <Card title="Datos de la demo">
            <p className="muted" style={{ marginTop: 0 }}>Los cambios solo viven en esta pestaña y se restablecen al recargar.</p>
            <button className="btn" onClick={() => window.location.reload()}><Icon name="reset" /> Restablecer datos de demo</button>
          </Card>
        )}
      </div>
    </div>
  );
}

function SecurityCard() {
  const [s, setS] = useState<SessionInfo | null>(null);
  useEffect(() => {
    void getSession().then(setS);
  }, []);
  const text = !s
    ? 'Comprobando…'
    : !s.server
      ? 'Esta versión no tiene servidor propio: la demo publicada en Claude solo la puedes abrir tú con tu cuenta.'
      : s.protected
        ? 'Acceso protegido con contraseña. La sesión de este dispositivo dura 30 días.'
        : 'Sin contraseña: cualquiera que acceda a esta dirección puede entrar. Define APP_PASSWORD en el servidor antes de publicarla en internet.';
  return (
    <Card title="Acceso y seguridad">
      <div className="faint" style={{ marginBottom: 10 }}>{text}</div>
      {s?.protected && (
        <button className="btn" onClick={() => void logout()}>
          <Icon name="lock" /> Cerrar sesión en este dispositivo
        </button>
      )}
    </Card>
  );
}

const statusText: Record<string, { title: string; body: string; ok?: boolean }> = {
  ok: { title: 'Base de datos conectada', body: 'Todo lo que creas o cambias se guarda y aparece en cualquier dispositivo.', ok: true },
  'no-server': { title: 'Versión de demostración', body: 'Esta copia no tiene servidor (por ejemplo, la demo publicada en Claude). Los datos son de ejemplo y no se guardan.' },
  'not-configured': { title: 'Falta conectar la base de datos', body: 'La app funciona en modo demo hasta que añadas SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en Vercel y vuelvas a publicar.' },
  'needs-setup': { title: 'Falta un paso: crear la tabla', body: 'La base de datos está conectada pero vacía. Copia el código de abajo, pégalo en Supabase → SQL Editor y pulsa «Run». Después recarga esta página.' },
  'bad-key': { title: 'La clave de Supabase no es válida', body: 'Revisa SUPABASE_SERVICE_ROLE_KEY en Vercel: debe ser la clave secreta («service_role» o «secret»), no la pública.' },
  error: { title: 'No se pudo conectar con la base de datos', body: 'Revisa SUPABASE_URL en Vercel y que el proyecto de Supabase esté activo (los proyectos gratuitos se pausan tras una semana sin uso).' },
};

function DatabaseCard() {
  const { state } = useStore();
  const t = statusText[state.status] ?? statusText.error;
  const [copied, setCopied] = useState(false);
  return (
    <div className={`banner ${t.ok ? 'ok' : ''}`}>
      <Icon name={t.ok ? 'check' : 'files'} size={20} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <b>{t.title}</b>
        {state.storage && <span className="faint"> · {state.storage === 'supabase' ? 'Supabase' : 'carpeta local (.data)'}</span>}
        <div className="muted">{t.body}</div>
        {state.status === 'needs-setup' && state.setupSql && (
          <>
            <pre className="code" style={{ marginTop: 10 }}>{state.setupSql}</pre>
            <button className="btn sm" onClick={() => void navigator.clipboard?.writeText(state.setupSql ?? '').then(() => setCopied(true))}>
              <Icon name="doc" /> {copied ? 'Copiado' : 'Copiar código'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
