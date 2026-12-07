import { useState } from 'react';
import { useLookups, useStore } from '../store/AppStore';
import { employeeById } from '../data/employees';
import { Card, PageHead, Tone, today } from '../components/ui';
import { Icon } from '../components/Icon';
import { useEditor, type Field } from '../components/EntityForm';
import type { ContentItem } from '../data/types';

export const netColor: Record<string, string> = {
  Instagram: '#f472b6', TikTok: '#22d3ee', LinkedIn: '#60a5fa', YouTube: '#f87171', Facebook: '#818cf8', X: '#d4d4d6',
};

export const contentFields: Field[] = [
  { key: 'title', label: 'Título', type: 'text', required: true, wide: true },
  { key: 'network', label: 'Red', type: 'select', options: Object.keys(netColor) },
  { key: 'format', label: 'Formato', type: 'select', options: ['Reel', 'Carrusel', 'Post', 'Vídeo', 'Story', 'Artículo'] },
  { key: 'date', label: 'Fecha de publicación', type: 'date', required: true },
  { key: 'status', label: 'Estado', type: 'select', options: ['idea', 'en producción', 'pendiente aprobación', 'programado', 'publicado'] },
  { key: 'clientId', label: 'Cliente', type: 'client', placeholder: 'JPA Labs (marca propia)' },
  { key: 'ownerId', label: 'Responsable', type: 'employee' },
  { key: 'copy', label: 'Texto de la publicación', type: 'textarea', hint: 'Puedes pedírselo a Olivia (Copywriter) en Conversaciones y pegarlo aquí.' },
];

export const blankContent = (date = today()): Omit<ContentItem, 'id'> => ({ title: '', network: 'Instagram', date, format: 'Reel', status: 'idea', ownerId: 'sofia', clientId: '', copy: '' });

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export function ContentCalendar() {
  const { data, isDemo } = useStore();
  const { clientById } = useLookups();
  const now = new Date();
  const [ym, setYm] = useState(() => (isDemo ? { y: 2026, m: 11 } : { y: now.getFullYear(), m: now.getMonth() }));
  const [selId, setSelId] = useState<string | null>(null);
  const ed = useEditor<ContentItem>({ col: 'content', noun: 'publicación', fields: contentFields, blank: () => blankContent(), prefix: 'k', onSaved: (c) => setSelId(c.id) });
  const sel = data.content.find((c) => c.id === selId) ?? null;

  const first = new Date(ym.y, ym.m, 1);
  const days = new Date(ym.y, ym.m + 1, 0).getDate();
  const offset = (first.getDay() + 6) % 7;
  const cells = Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, i) => i - offset + 1);
  const iso = (n: number) => `${ym.y}-${String(ym.m + 1).padStart(2, '0')}-${String(n).padStart(2, '0')}`;
  const todayIso = today();
  const shift = (d: number) => setYm(({ y, m }) => ({ y: m + d < 0 ? y - 1 : m + d > 11 ? y + 1 : y, m: (m + d + 12) % 12 }));

  return (
    <div className="page">
      <PageHead
        title="Calendario de contenido"
        desc="Planificación editorial. Toca un día para añadir una publicación o una pieza para ver su detalle."
        actions={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Nueva publicación</button>}
      />
      <div className="grid g-3">
        <Card className="span-2">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
            <div className="row" style={{ gap: 6 }}>
              <button className="btn sm ghost" onClick={() => shift(-1)} aria-label="Mes anterior">←</button>
              <b style={{ fontSize: 16, minWidth: 150, textAlign: 'center' }}>{MONTHS[ym.m]} {ym.y}</b>
              <button className="btn sm ghost" onClick={() => shift(1)} aria-label="Mes siguiente">→</button>
            </div>
            <div className="row wrap" style={{ gap: 10 }}>
              {Object.entries(netColor).slice(0, 5).map(([n, c]) => <span key={n} className="row faint" style={{ gap: 5 }}><i className="status-dot" style={{ background: c }} />{n}</span>)}
            </div>
          </div>
          <div className="cal">
            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => <div key={d} className="dow">{d}</div>)}
            {cells.map((n, i) => {
              const inMonth = n >= 1 && n <= days;
              const items = inMonth ? data.content.filter((c) => c.date.slice(0, 10) === iso(n)) : [];
              return (
                <div
                  key={i}
                  className={`day ${inMonth ? '' : 'out'} ${inMonth && iso(n) === todayIso ? 'today' : ''}`}
                  onClick={() => inMonth && ed.openNew({ date: iso(n) })}
                  style={inMonth ? { cursor: 'pointer' } : undefined}
                >
                  <span className="num">{inMonth ? n : ''}</span>
                  {items.map((c) => (
                    <div key={c.id} className="ev" style={{ borderLeftColor: netColor[c.network] }} onClick={(e) => { e.stopPropagation(); setSelId(c.id); }} title={c.title}>
                      {c.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </Card>
        <Card title="Detalle">
          {sel ? (
            <div className="col">
              <div style={{ fontSize: 18, fontWeight: 700 }}>{sel.title}</div>
              <div className="row wrap" style={{ gap: 6 }}>
                <span className="badge" style={{ color: netColor[sel.network] }}>{sel.network}</span>
                <span className="badge">{sel.format}</span>
                <Tone v={sel.status} />
              </div>
              <div className="muted">Cliente: {clientById[sel.clientId]?.name ?? 'JPA Labs (marca propia)'}</div>
              <div className="muted">Fecha: {new Date(sel.date.slice(0, 10) + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
              <div className="muted">Responsable: {employeeById[sel.ownerId]?.name}</div>
              {sel.copy && <div className="transcript">{sel.copy}</div>}
              <div className="faint">Todavía no hay ninguna red conectada: la publicación la haces tú cuando esté aprobada.</div>
              <div className="row" style={{ gap: 8 }}>
                <button className="btn sm" onClick={() => ed.openEdit(sel)}><Icon name="settings" /> Editar</button>
                {sel.copy && <button className="btn sm ghost" onClick={() => void navigator.clipboard?.writeText(sel.copy ?? '')}><Icon name="doc" /> Copiar texto</button>}
              </div>
            </div>
          ) : <div className="empty">Selecciona una pieza o toca un día para crear una.</div>}
        </Card>
      </div>
      {ed.modal}
    </div>
  );
}
