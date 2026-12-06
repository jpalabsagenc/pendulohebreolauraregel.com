import { useState } from 'react';
import { content, clientById } from '../data/mock';
import { employeeById } from '../data/employees';
import { Card, PageHead, Tone } from '../components/ui';
import type { ContentItem } from '../data/types';

const netColor: Record<string, string> = {
  Instagram: '#f472b6', TikTok: '#22d3ee', LinkedIn: '#60a5fa', YouTube: '#f87171', Facebook: '#818cf8', X: '#d4d4d6',
};

export function ContentCalendar() {
  const [sel, setSel] = useState<ContentItem | null>(content[0]);
  // Diciembre 2026 empieza en martes. Semana de lunes a domingo.
  const first = new Date(2026, 11, 1);
  const offset = (first.getDay() + 6) % 7;
  const cells = Array.from({ length: 35 }, (_, i) => i - offset + 1);
  const today = 6;
  return (
    <div className="page">
      <PageHead title="Calendario de contenido" desc="Diciembre 2026. Planificación editorial de todos los clientes. Haz clic en una pieza para ver el detalle." />
      <div className="grid g-3">
        <Card className="span-2">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
            <b style={{ fontSize: 16 }}>Diciembre 2026</b>
            <div className="row wrap" style={{ gap: 10 }}>
              {Object.entries(netColor).slice(0, 5).map(([n, c]) => <span key={n} className="row faint" style={{ gap: 5 }}><i className="status-dot" style={{ background: c }} />{n}</span>)}
            </div>
          </div>
          <div className="cal">
            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => <div key={d} className="dow">{d}</div>)}
            {cells.map((n, i) => {
              const inMonth = n >= 1 && n <= 31;
              const items = inMonth ? content.filter((c) => new Date(c.date).getDate() === n) : [];
              return (
                <div key={i} className={`day ${inMonth ? '' : 'out'} ${n === today ? 'today' : ''}`}>
                  <span className="num">{inMonth ? n : ''}</span>
                  {items.map((c) => (
                    <div key={c.id} className="ev" style={{ borderLeftColor: netColor[c.network] }} onClick={() => setSel(c)} title={c.title}>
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
              <div className="muted">Cliente: {clientById[sel.clientId].name}</div>
              <div className="muted">Fecha: {new Date(sel.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
              <div className="muted">Responsable: {employeeById[sel.ownerId].name}</div>
              <div className="faint">La programación es simulada: nada se publicará en redes desde esta demo.</div>
            </div>
          ) : <div className="empty">Selecciona una pieza</div>}
        </Card>
      </div>
    </div>
  );
}
