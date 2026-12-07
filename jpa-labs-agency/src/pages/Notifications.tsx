import { useStore } from '../store/AppStore';
import { Card, Empty, Mono, PageHead, Badge, ago } from '../components/ui';

const kindColor: Record<string, string> = { info: '#60a5fa', aviso: '#f59e0b', 'éxito': '#34d399', 'aprobación': '#d4d4d6' };

export function Notifications() {
  const { data, put, remove } = useStore();
  const list = data.notifications;
  const unread = list.filter((n) => !n.read);
  return (
    <div className="page">
      <PageHead
        title="Notificaciones"
        desc="Avisos del equipo: respuestas a tus órdenes, borradores listos para aprobar y cambios importantes."
        actions={
          <>
            <button className="btn" disabled={!unread.length} onClick={() => unread.forEach((n) => put('notifications', { ...n, read: true }))}>Marcar todo como leído</button>
            <button className="btn ghost" disabled={!list.length || unread.length === list.length} onClick={() => list.filter((n) => n.read).forEach((n) => remove('notifications', n.id))}>Borrar leídas</button>
          </>
        }
      />
      <Card>
        {list.length === 0 && <Empty text="No tienes notificaciones." />}
        {list.map((n) => (
          <div key={n.id} className="list-item" style={{ opacity: n.read ? 0.6 : 1, cursor: 'pointer' }} onClick={() => !n.read && put('notifications', { ...n, read: true })}>
            {n.employeeId && <Mono id={n.employeeId} status={false} />}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row wrap" style={{ gap: 8 }}>
                <b>{n.title}</b>
                <Badge color={kindColor[n.kind]}>{n.kind}</Badge>
                {!n.read && <i className="status-dot" style={{ background: '#f87171' }} />}
              </div>
              <div className="muted">{n.body}</div>
            </div>
            <span className="faint" style={{ whiteSpace: 'nowrap' }}>{ago(n.time)}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}
