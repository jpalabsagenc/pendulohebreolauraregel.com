import { useState } from 'react';
import { useStore } from '../store/AppStore';
import { employeeById } from '../data/employees';
import { Card, Empty, PageHead, Person, Tone, eur, fdate, today } from '../components/ui';
import { Icon } from '../components/Icon';
import { useEditor, type Field } from '../components/EntityForm';
import type { Approval } from '../data/types';

const TYPES: Approval['type'][] = ['Contenido', 'Presupuesto', 'Diseño', 'Despliegue web', 'Gasto', 'Campaña'];

const fields: Field[] = [
  { key: 'title', label: 'Título', type: 'text', required: true, wide: true },
  { key: 'type', label: 'Tipo', type: 'select', options: TYPES },
  { key: 'requestedBy', label: 'Lo propone', type: 'employee' },
  { key: 'amount', label: 'Importe (€, opcional)', type: 'number', min: 0 },
  { key: 'date', label: 'Fecha', type: 'date' },
  { key: 'detail', label: 'Contenido del borrador', type: 'textarea' },
];

export function Approvals() {
  const { data, put, toast } = useStore();
  const [tab, setTab] = useState<'pendiente' | 'resueltas'>('pendiente');
  const [open, setOpen] = useState<string | null>(null);
  const ed = useEditor<Approval>({ col: 'approvals', noun: 'borrador para aprobar', fields, blank: () => ({ title: '', type: 'Contenido', requestedBy: 'alex', detail: '', date: today(), status: 'pendiente' }), prefix: 'a' });
  const list = data.approvals.filter((a) => (tab === 'pendiente' ? a.status === 'pendiente' : a.status !== 'pendiente'));
  const decide = (a: Approval, status: 'aprobado' | 'rechazado') => {
    put('approvals', { ...a, status });
    toast(`${status === 'aprobado' ? 'Aprobado' : 'Rechazado'}: «${a.title}». No se ejecuta ninguna acción externa: si hay que enviarlo o publicarlo, lo haces tú.`);
  };
  return (
    <div className="page">
      <PageHead
        title="Aprobaciones"
        desc="Borradores del equipo (textos, presupuestos, diseños, gastos) que esperan tu decisión. Guarda aquí las respuestas de los agentes desde «Dar órdenes» o «Conversaciones»."
        actions={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Nuevo borrador</button>}
      />
      <div className="tabs" style={{ marginBottom: 16 }}>
        <button className={tab === 'pendiente' ? 'on' : ''} onClick={() => setTab('pendiente')}>Pendientes ({data.approvals.filter((a) => a.status === 'pendiente').length})</button>
        <button className={tab === 'resueltas' ? 'on' : ''} onClick={() => setTab('resueltas')}>Resueltas</button>
      </div>
      <div className="grid g-2">
        {list.map((a) => {
          const long = a.detail.length > 280;
          return (
            <Card key={a.id}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="badge">{a.type}</span>
                {a.status !== 'pendiente' ? <Tone v={a.status} /> : <span className="faint">{fdate(a.date)}</span>}
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, margin: '12px 0 4px' }}>{a.title}</div>
              <p className="muted" style={{ marginTop: 0, whiteSpace: 'pre-wrap' }}>{long && open !== a.id ? a.detail.slice(0, 280) + '…' : a.detail}</p>
              {long && <button className="btn sm ghost" style={{ marginBottom: 10 }} onClick={() => setOpen(open === a.id ? null : a.id)}>{open === a.id ? 'Ver menos' : 'Ver todo'}</button>}
              {!!a.amount && <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>{eur(a.amount)}</div>}
              <div className="row wrap" style={{ justifyContent: 'space-between', gap: 8 }}>
                <Person id={a.requestedBy} sub={employeeById[a.requestedBy]?.role} />
                <div className="row" style={{ gap: 6 }}>
                  <button className="btn ghost sm" onClick={() => void navigator.clipboard?.writeText(a.detail).then(() => toast('Texto copiado.'))} aria-label="Copiar texto"><Icon name="doc" /></button>
                  <button className="btn ghost sm" onClick={() => ed.openEdit(a)} aria-label="Editar"><Icon name="settings" /></button>
                  {a.status === 'pendiente' && (
                    <>
                      <button className="btn bad sm" onClick={() => decide(a, 'rechazado')}><Icon name="x" /> Rechazar</button>
                      <button className="btn ok sm" onClick={() => decide(a, 'aprobado')}><Icon name="check" /> Aprobar</button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
        {list.length === 0 && <Empty text={tab === 'pendiente' ? 'No hay nada pendiente de aprobar.' : 'Todavía no has resuelto ninguna aprobación.'} />}
      </div>
      {ed.modal}
    </div>
  );
}
