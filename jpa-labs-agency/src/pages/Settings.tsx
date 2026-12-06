import { useStore, type Settings } from '../store/AppStore';
import { Card, PageHead } from '../components/ui';
import { dataSource } from '../services/api';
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

const integrations = ['Correo electrónico', 'Calendario', 'Redes sociales', 'Pasarela de pago', 'Contabilidad', 'Almacenamiento en la nube', 'Modelos de IA'];

export function SettingsPage() {
  const { state, dispatch } = useStore();
  const s = state.settings;
  const set = (patch: Partial<Settings>) => dispatch({ type: 'settings/set', patch });
  return (
    <div className="page">
      <PageHead title="Configuración" desc="Preferencias de la demo (se guardan en este navegador) y estado de las integraciones." sim={false} />
      <div className="grid g-2">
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
          <div className="faint" style={{ margin: '8px 0' }}>El resto de integraciones no están conectadas todavía. Fuente de datos actual: <b>{dataSource.kind === 'mock' ? 'datos simulados en memoria' : 'API'}</b>.</div>
          {integrations.map((i) => (
            <div key={i} className="list-item">
              <span style={{ flex: 1 }}>{i}</span>
              <span className="badge"><Icon name="lock" size={12} /> Sin conectar</span>
            </div>
          ))}
        </Card>
        <Card title="Agencia">
          <div className="col">
            <div className="row"><img src={`${import.meta.env.BASE_URL}brand/logo-256.png`} alt="" style={{ width: 56, height: 56, borderRadius: '50%' }} /><div><b>JPA LABS AGENCY</b><div className="faint">AI · Automation · Growth</div></div></div>
            <div className="muted">Versión de la demo: 0.1 (Fase 1 · validación de diseño y navegación)</div>
          </div>
        </Card>
        <Card title="Datos de la demo">
          <p className="muted" style={{ marginTop: 0 }}>Los cambios (tareas movidas, aprobaciones, notificaciones leídas) solo viven en esta pestaña y se restablecen al recargar.</p>
          <button className="btn" onClick={() => window.location.reload()}><Icon name="reset" /> Restablecer datos de demo</button>
        </Card>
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
