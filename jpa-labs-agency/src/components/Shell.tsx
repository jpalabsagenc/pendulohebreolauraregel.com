import { useEffect, useState, type ReactNode } from 'react';
import { nav } from '../routes';
import { Icon } from './Icon';
import { navigate, type Route } from '../router';
import { useStore } from '../store/AppStore';

export const LOGO = `${import.meta.env.BASE_URL}brand/logo-256.png`;

export function Shell({ route, children }: { route: Route; children: ReactNode }) {
  const { data, isDemo, state } = useStore();
  const [open, setOpen] = useState(false);
  const base = '/' + (route.segments[0] ?? 'oficina');
  const current = nav.find((n) => n.path === base);
  const unread = data.notifications.filter((n) => !n.read).length;
  const pending = data.approvals.filter((a) => a.status === 'pendiente').length;

  useEffect(() => {
    setOpen(false);
  }, [route.path]);

  const groups = [...new Set(nav.map((n) => n.group))];

  return (
    <div className="shell">
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <a className="brand" href="#/oficina">
          <img src={LOGO} alt="JPA Labs" />
          <div>
            <div className="brand-name">JPA LABS AGENCY</div>
            <div className="brand-sub">AI · Automation · Growth</div>
          </div>
        </a>
        <nav className="nav">
          {groups.map((g) => (
            <div key={g}>
              <div className="nav-group">{g}</div>
              {nav
                .filter((n) => n.group === g)
                .map((n) => (
                  <a key={n.path} href={`#${n.path}`} className={base === n.path ? 'active' : ''}>
                    <Icon name={n.icon} />
                    {n.title}
                    {n.path === '/aprobaciones' && pending > 0 && <span className="count">{pending}</span>}
                    {n.path === '/notificaciones' && unread > 0 && <span className="count">{unread}</span>}
                  </a>
                ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          {isDemo ? (
            <>Modo demo · datos de ejemplo<br />Los cambios no se guardan. Conecta la base de datos en Configuración.</>
          ) : (
            <>v0.2 · Etapa 1 · datos guardados<br />Los agentes responden con Claude. Ninguna acción sale de la app sin ti.</>
          )}
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Abrir menú">
            <Icon name="menu" />
          </button>
          <div>
            <div className="crumb">{current?.group ?? 'JPA Labs'}</div>
            <h1>{current?.title ?? 'JPA LABS AGENCY'}</h1>
          </div>
          <div className="spacer" />
          {isDemo && <a className="demo-pill" href="#/configuracion" title={state.status === 'no-server' ? 'Versión sin servidor' : 'Conecta la base de datos en Configuración'}>Modo demo</a>}
          <button className="icon-btn" onClick={() => navigate('/aprobaciones')} aria-label="Aprobaciones">
            <Icon name="approve" />
            {pending > 0 && <span className="dot" />}
          </button>
          <button className="icon-btn" onClick={() => navigate('/notificaciones')} aria-label="Notificaciones">
            <Icon name="bell" />
            {unread > 0 && <span className="dot" />}
          </button>
        </header>
        <main className="content">{children}</main>
      </div>
      {state.toast && (
        <div className="toast" key={state.toast.id}>
          <Icon name="check" size={16} /> {state.toast.text}
        </div>
      )}
    </div>
  );
}
