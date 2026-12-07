import type { ReactNode } from 'react';
import { employeeById, statusMeta } from '../data/employees';
import { departmentById } from '../data/departments';
import { navigate } from '../router';
import { useStore } from '../store/AppStore';

export const eur = (n: number) => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
export const fdate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  new Date(iso + (iso.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('es-ES', opts);

/** Cabecera de página. La etiqueta «Datos simulados» solo aparece en modo demo. */
export function PageHead({ title, desc, actions, sim = true }: { title: string; desc?: string; actions?: ReactNode; sim?: boolean }) {
  return (
    <div className="page-head">
      <div>
        <div className="row" style={{ gap: 10 }}>
          <h2>{title}</h2>
          {sim && <Sim />}
        </div>
        {desc && <p>{desc}</p>}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </div>
  );
}

export function Sim({ label = 'Datos simulados' }: { label?: string }) {
  const { isDemo } = useStore();
  if (!isDemo) return null;
  return <span className="sim" title="Información de demostración: no procede de sistemas reales">{label}</span>;
}

export function Card({ title, sub, children, className = '', onClick }: { title?: ReactNode; sub?: ReactNode; children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div className={`card ${onClick ? 'hover' : ''} ${className}`} onClick={onClick}>
      {title && (
        <h3>
          {title}
          {sub && <span className="sub">{sub}</span>}
        </h3>
      )}
      {children}
    </div>
  );
}

export function Kpi({ label, value, trend, hint }: { label: string; value: string; trend?: number; hint?: string }) {
  return (
    <div className="card kpi">
      <span className="label">{label}</span>
      <span className="value">{value}</span>
      {trend !== undefined ? (
        <span className={`trend ${trend >= 0 ? 'up' : 'down'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)} % <span className="faint">vs. mes anterior</span>
        </span>
      ) : (
        hint && <span className="faint">{hint}</span>
      )}
    </div>
  );
}

export function Badge({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span className="badge" style={color ? { borderColor: color + '55', color } : undefined}>
      {color && <span className="d" style={{ background: color }} />}
      {children}
    </span>
  );
}

export function Progress({ value, color }: { value: number; color?: string }) {
  return (
    <div className="bar">
      <i style={{ width: `${Math.max(0, Math.min(100, value))}%`, ...(color ? { background: color } : {}) }} />
    </div>
  );
}

/** Distintivo de empleado para listados de la interfaz (no se usa en la oficina 3D). */
export function Mono({ id, lg, status = true }: { id: string; lg?: boolean; status?: boolean }) {
  const e = employeeById[id];
  if (!e) return <div className={`monogram ${lg ? 'lg' : ''}`} style={{ background: '#d4d4d6' }}>Tú</div>;
  const dep = departmentById[e.departmentId];
  return (
    <div className={`monogram ${lg ? 'lg' : ''}`} style={{ background: `linear-gradient(135deg, #f4f4f5, ${dep.color})` }} title={`${e.name} · ${e.role}`}>
      {e.name.slice(0, 2).toUpperCase()}
      {status && <span className="st" style={{ background: statusMeta[e.status].color }} />}
    </div>
  );
}

export function Person({ id, sub }: { id: string; sub?: ReactNode }) {
  const e = employeeById[id];
  if (!e) return <span>{id ? 'Tú' : '—'}</span>;
  return (
    <button className="row" style={{ background: 'none', border: 0, padding: 0, textAlign: 'left' }} onClick={(ev) => { ev.stopPropagation(); navigate(`/empleados/${id}`); }}>
      <Mono id={id} />
      <span className="col" style={{ gap: 0 }}>
        <b style={{ fontWeight: 600 }}>{e.name}</b>
        <span className="faint">{sub ?? e.role}</span>
      </span>
    </button>
  );
}

export function StatusBadge({ id }: { id: string }) {
  const e = employeeById[id];
  if (!e) return null;
  const s = statusMeta[e.status];
  return <Badge color={s.color}>{s.label}</Badge>;
}

export function DeptBadge({ id }: { id: keyof typeof departmentById }) {
  const d = departmentById[id];
  return <Badge color={d.color}>{d.short}</Badge>;
}

const toneColor: Record<string, string> = {
  'en curso': '#60a5fa', 'revisión': '#c084fc', 'entregado': '#34d399', 'hecho': '#34d399', 'planificación': '#a9a6a0',
  'en pausa': '#75726d', 'pendiente': '#f59e0b', 'alta': '#f87171', 'media': '#f59e0b', 'baja': '#a9a6a0',
  'programado': '#60a5fa', 'publicado': '#34d399', 'pendiente aprobación': '#f59e0b', 'en producción': '#c084fc', 'idea': '#a9a6a0',
  'pagada': '#34d399', 'vencida': '#f87171', 'aprobado': '#34d399', 'rechazado': '#f87171',
  'excelente': '#34d399', 'buena': '#60a5fa', 'en riesgo': '#f87171',
  'nuevo': '#a9a6a0', 'contactado': '#60a5fa', 'propuesta': '#c084fc', 'negociación': '#f59e0b', 'ganado': '#34d399', 'perdido': '#f87171',
};

/** Pantalla vacía con una acción para empezar. */
export function Empty({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="empty" style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
      <span>{text}</span>
      {action}
    </div>
  );
}

/** Fecha relativa corta para notificaciones («hace 5 min»). Acepta textos ya formateados. */
export function ago(iso: string) {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso;
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'Ahora';
  if (m < 60) return `Hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `Hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'Ayer' : `Hace ${d} días`;
}

export const today = () => new Date().toISOString().slice(0, 10);

export function Tone({ v }: { v: string }) {
  return <Badge color={toneColor[v] ?? '#a9a6a0'}>{v.charAt(0).toUpperCase() + v.slice(1)}</Badge>;
}

/** Gráfico de barras/líneas sencillo en SVG (sin librerías). */
export function MiniBars({ labels, series, height = 180 }: { labels: string[]; series: { name: string; color: string; values: number[] }[]; height?: number }) {
  const max = Math.max(1, ...series.flatMap((s) => s.values)) * 1.1;
  const W = 600;
  const H = height;
  const pad = 26;
  const gw = (W - pad) / labels.length;
  const bw = Math.min(26, (gw - 12) / series.length);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H + 22}`} width="100%" role="img" aria-label={series.map((s) => s.name).join(', ')}>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={pad} x2={W} y1={H - f * (H - 10)} y2={H - f * (H - 10)} stroke="rgba(255,255,255,.06)" />
        ))}
        {labels.map((l, i) => (
          <g key={l}>
            {series.map((s, k) => {
              const h = (s.values[i] / max) * (H - 10);
              const x = pad + i * gw + (gw - bw * series.length - 4 * (series.length - 1)) / 2 + k * (bw + 4);
              return <rect key={s.name} x={x} y={H - h} width={bw} height={h} rx={4} fill={s.color}><title>{`${s.name} · ${l}: ${eur(s.values[i])}`}</title></rect>;
            })}
            <text x={pad + i * gw + gw / 2} y={H + 16} textAnchor="middle" fontSize="11" fill="#75726d">{l}</text>
          </g>
        ))}
      </svg>
      <div className="row" style={{ gap: 16, marginTop: 6 }}>
        {series.map((s) => (
          <span key={s.name} className="row faint" style={{ gap: 6 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: s.color, display: 'inline-block' }} />{s.name}</span>
        ))}
      </div>
    </div>
  );
}

export function Sparkline({ values, color = '#d4d4d6', h = 40 }: { values: number[]; color?: string; h?: number }) {
  const W = 160;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * W},${h - ((v - min) / (max - min || 1)) * (h - 6) - 3}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${h}`} width="100%" height={h} aria-hidden>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
