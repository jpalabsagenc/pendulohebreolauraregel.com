import { useStore } from '../store/AppStore';
import { Card, Mono, PageHead, Badge } from '../components/ui';

const kindColor: Record<string, string> = { info: '#60a5fa', aviso: '#f59e0b', 'éxito': '#34d399', 'aprobación': '#d4d4d6' };

export function Notifications() {
  const { state, dispatch } = useStore();
  return (
    <div className="page">
      <PageHead
        title="Notificaciones"
        desc="Avisos del equipo y del sistema."
        actions={<button className="btn" onClick={() => dispatch({ type: 'notif/readAll' })}>Marcar todo como leído</button>}
      />
      <Card>
        {state.notifications.map((n) => (
          <div key={n.id} className="list-item" style={{ opacity: n.read ? 0.6 : 1, cursor: 'pointer' }} onClick={() => dispatch({ type: 'notif/read', id: n.id })}>
            {n.employeeId && <Mono id={n.employeeId} status={false} />}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row wrap" style={{ gap: 8 }}>
                <b>{n.title}</b>
                <Badge color={kindColor[n.kind]}>{n.kind}</Badge>
                {!n.read && <i className="status-dot" style={{ background: '#f87171' }} />}
              </div>
              <div className="muted">{n.body}</div>
            </div>
            <span className="faint" style={{ whiteSpace: 'nowrap' }}>{n.time}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}
