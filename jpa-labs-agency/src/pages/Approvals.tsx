import { useState } from 'react';
import { useStore } from '../store/AppStore';
import { employeeById } from '../data/employees';
import { Card, PageHead, Person, Tone, eur, fdate } from '../components/ui';
import { Icon } from '../components/Icon';

export function Approvals() {
  const { state, dispatch } = useStore();
  const [tab, setTab] = useState<'pendiente' | 'resueltas'>('pendiente');
  const list = state.approvals.filter((a) => (tab === 'pendiente' ? a.status === 'pendiente' : a.status !== 'pendiente'));
  const decide = (id: string, status: 'aprobado' | 'rechazado', title: string) => {
    dispatch({ type: 'approval/decide', id, status });
    dispatch({ type: 'toast', text: `${status === 'aprobado' ? 'Aprobado' : 'Rechazado'}: «${title}». (Simulado: no se ejecuta ninguna acción externa.)` });
  };
  return (
    <div className="page">
      <PageHead title="Aprobaciones" desc="Todo lo que sale de la agencia (contenido, presupuestos, despliegues, gastos) pasa por tu aprobación. Alex las prepara y prioriza." />
      <div className="tabs" style={{ marginBottom: 16 }}>
        <button className={tab === 'pendiente' ? 'on' : ''} onClick={() => setTab('pendiente')}>Pendientes ({state.approvals.filter((a) => a.status === 'pendiente').length})</button>
        <button className={tab === 'resueltas' ? 'on' : ''} onClick={() => setTab('resueltas')}>Resueltas</button>
      </div>
      <div className="grid g-2">
        {list.map((a) => (
          <Card key={a.id}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="badge">{a.type}</span>
              {a.status !== 'pendiente' ? <Tone v={a.status} /> : <span className="faint">{fdate(a.date)}</span>}
            </div>
            <div style={{ fontSize: 17, fontWeight: 700, margin: '12px 0 4px' }}>{a.title}</div>
            <p className="muted" style={{ marginTop: 0 }}>{a.detail}</p>
            {a.amount && <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>{eur(a.amount)}</div>}
            <div className="row wrap" style={{ justifyContent: 'space-between' }}>
              <Person id={a.requestedBy} sub={`Solicita · revisado por ${employeeById.alex.name}`} />
              {a.status === 'pendiente' && (
                <div className="row">
                  <button className="btn bad sm" onClick={() => decide(a.id, 'rechazado', a.title)}><Icon name="x" /> Rechazar</button>
                  <button className="btn ok sm" onClick={() => decide(a.id, 'aprobado', a.title)}><Icon name="check" /> Aprobar</button>
                </div>
              )}
            </div>
          </Card>
        ))}
        {list.length === 0 && <div className="empty">No hay elementos.</div>}
      </div>
    </div>
  );
}
