import { useLookups, useStore } from '../store/AppStore';
import { Card, Empty, PageHead, Person, Tone, fdate } from '../components/ui';
import { Icon } from '../components/Icon';
import { useEditor } from '../components/EntityForm';
import { blankContent, contentFields, netColor } from './ContentCalendar';
import type { ContentItem } from '../data/types';

const NETWORKS = ['Instagram', 'TikTok', 'LinkedIn', 'YouTube', 'Facebook', 'X'] as const;

export function Social() {
  const { data, toast } = useStore();
  const { clientById } = useLookups();
  const ed = useEditor<ContentItem>({ col: 'content', noun: 'publicación', fields: contentFields, blank: () => blankContent(), prefix: 'k' });
  const list = [...data.content].sort((a, b) => a.date.localeCompare(b.date));
  const count = (n: string, st?: ContentItem['status']) => data.content.filter((c) => c.network === n && (!st || c.status === st)).length;

  return (
    <div className="page">
      <PageHead
        title="Redes sociales"
        desc="Publicaciones que prepara el equipo de Sofia. Ninguna red está conectada todavía: cuando una pieza esté aprobada, la publicas tú. La conexión directa llegará en la etapa 3."
        actions={
          <>
            <button className="btn" onClick={() => toast('La conexión con las redes llega en la etapa 3. Nada se ha conectado ni publicado.')}><Icon name="link" /> Conectar cuentas</button>
            <button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Nueva publicación</button>
          </>
        }
        sim={false}
      />
      <div className="grid g-auto">
        {NETWORKS.map((n) => (
          <Card key={n}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <b className="row" style={{ gap: 8 }}><i className="status-dot" style={{ background: netColor[n] }} />{n}</b>
              <span className="badge"><Icon name="lock" size={12} /> No conectada</span>
            </div>
            <div className="row" style={{ justifyContent: 'space-between', marginTop: 12 }}>
              <span className="muted">Programadas</span><b>{count(n, 'programado')}</b>
            </div>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="muted">Pendientes de aprobar</span><b>{count(n, 'pendiente aprobación')}</b>
            </div>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="muted">Publicadas</span><b>{count(n, 'publicado')}</b>
            </div>
          </Card>
        ))}
      </div>
      <Card title="Publicaciones" sub={<a href="#/calendario">Ver calendario</a>} className="mt">
        {list.length === 0 ? (
          <Empty text="No hay publicaciones planificadas." action={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Planificar publicación</button>} />
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Publicación</th><th>Red</th><th>Cliente</th><th>Formato</th><th>Fecha</th><th>Responsable</th><th>Estado</th></tr></thead>
              <tbody>
                {list.map((c) => (
                  <tr key={c.id} className="click" onClick={() => ed.openEdit(c)}>
                    <td><b>{c.title}</b></td>
                    <td className="muted">{c.network}</td>
                    <td className="muted">{clientById[c.clientId]?.name ?? 'JPA Labs'}</td>
                    <td className="muted">{c.format}</td>
                    <td className="faint">{fdate(c.date)}</td>
                    <td><Person id={c.ownerId} /></td>
                    <td><Tone v={c.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {ed.modal}
    </div>
  );
}
