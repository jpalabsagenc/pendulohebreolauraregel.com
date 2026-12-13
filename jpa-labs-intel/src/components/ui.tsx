import { useState, type ReactNode, type ButtonHTMLAttributes } from 'react';
import { ArrowRight, ChevronDown, Lightbulb } from 'lucide-react';
import { useStore } from '../store';
import { HELP, navById } from '../nav';
import type { LucideIcon } from 'lucide-react';
import type { Certainty, Priority, AgentState } from '../data/demo';

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ');
}

export const chf = (n: number) => `CHF ${Math.round(n).toLocaleString('de-CH')}`;
export const chfK = (n: number) => (n >= 1e6 ? `CHF ${(n / 1e6).toFixed(2)}M` : n >= 1e4 ? `CHF ${Math.round(n / 1e3)}k` : chf(n));

/** Panel con borde fino y esquinas marcadas, sin tarjetas redondeadas. */
export function Panel({
  title,
  icon: Icon,
  actions,
  children,
  className,
  bodyClass,
  corner = true,
}: {
  title?: ReactNode;
  icon?: LucideIcon;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClass?: string;
  corner?: boolean;
}) {
  return (
    <section className={cx('relative border border-line bg-surface/70', className)}>
      {corner && (
        <>
          <span className="pointer-events-none absolute -left-px -top-px h-2 w-2 border-l border-t border-cyan/70" />
          <span className="pointer-events-none absolute -right-px -top-px h-2 w-2 border-r border-t border-cyan/70" />
          <span className="pointer-events-none absolute -bottom-px -left-px h-2 w-2 border-b border-l border-cyan/40" />
          <span className="pointer-events-none absolute -bottom-px -right-px h-2 w-2 border-b border-r border-cyan/40" />
        </>
      )}
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-2.5">
          <div className="flex items-center gap-2">
            {Icon && <Icon size={13} className="text-cyan" strokeWidth={1.75} />}
            <span className="label">{title}</span>
          </div>
          <div className="flex items-center gap-2">{actions}</div>
        </header>
      )}
      <div className={cx('p-4', bodyClass)}>{children}</div>
    </section>
  );
}

export function Btn({
  variant = 'ghost',
  icon: Icon,
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'outline'; icon?: LucideIcon }) {
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-2 px-3 py-1.5 text-[12.5px] font-medium tracking-wide transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-40',
        variant === 'primary' &&
          'border border-blue bg-blue/90 text-white shadow-[0_0_24px_-6px_rgba(22,139,255,0.8)] hover:bg-blue hover:shadow-[0_0_28px_-4px_rgba(22,139,255,0.9)]',
        variant === 'outline' && 'border border-line text-fg hover:border-cyan/60 hover:text-cyan',
        variant === 'ghost' && 'text-muted hover:bg-white/[0.04] hover:text-fg',
        className,
      )}
    >
      {Icon && <Icon size={14} strokeWidth={1.75} />}
      {children}
    </button>
  );
}

export function Badge({ children, tone = 'muted', className }: { children: ReactNode; tone?: 'blue' | 'cyan' | 'green' | 'amber' | 'red' | 'muted'; className?: string }) {
  const tones = {
    blue: 'border-blue/40 text-blue bg-blue/10',
    cyan: 'border-cyan/40 text-cyan bg-cyan/10',
    green: 'border-green/40 text-green bg-green/10',
    amber: 'border-amber/40 text-amber bg-amber/10',
    red: 'border-red/40 text-red bg-red/10',
    muted: 'border-line text-muted bg-white/[0.02]',
  } as const;
  return (
    <span className={cx('inline-flex items-center gap-1 whitespace-nowrap border px-1.5 py-[1px] font-mono text-[10px] uppercase tracking-[0.12em]', tones[tone], className)}>
      {children}
    </span>
  );
}

export const PriorityBadge = ({ p }: { p: Priority }) => <Badge tone={p === 'ALTA' ? 'red' : p === 'MEDIA' ? 'amber' : 'muted'}>{p}</Badge>;

export const CERTAINTY: Record<Certainty, { label: string; tone: 'green' | 'amber' | 'muted' }> = {
  verified: { label: 'Verificado', tone: 'green' },
  indication: { label: 'Indicio', tone: 'amber' },
  hypothesis: { label: 'Hipótesis', tone: 'muted' },
};
export const CertaintyBadge = ({ c }: { c: Certainty }) => <Badge tone={CERTAINTY[c].tone}>{CERTAINTY[c].label}</Badge>;

export const STATE_TONE: Record<AgentState, 'green' | 'cyan' | 'muted' | 'red'> = { ACTIVO: 'green', PROCESANDO: 'cyan', 'EN ESPERA': 'muted', APAGADO: 'red' };

export function Dot({ tone = 'green', pulse }: { tone?: 'green' | 'cyan' | 'blue' | 'amber' | 'red' | 'muted'; pulse?: boolean }) {
  const c = { green: 'bg-green', cyan: 'bg-cyan', blue: 'bg-blue', amber: 'bg-amber', red: 'bg-red', muted: 'bg-dim' }[tone];
  return (
    <span className="relative inline-flex h-1.5 w-1.5">
      {pulse && <span className={cx('absolute inset-0 animate-ping rounded-full opacity-60', c)} />}
      <span className={cx('relative inline-flex h-1.5 w-1.5 rounded-full', c)} />
    </span>
  );
}

/** Barra de puntuación 0-100 con color según el valor. */
export function ScoreBar({ value, width = 'w-20', showValue = true }: { value: number; width?: string; showValue?: boolean }) {
  const color = value >= 82 ? 'bg-green' : value >= 70 ? 'bg-cyan' : value >= 55 ? 'bg-blue' : 'bg-dim';
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cx('relative h-[3px] bg-line', width)}>
        <span className={cx('absolute inset-y-0 left-0', color)} style={{ width: `${value}%` }} />
      </span>
      {showValue && <span className="num w-6 text-right text-[12px] text-fg">{value}</span>}
    </span>
  );
}

/** Anillo de puntuación grande. */
export function ScoreRing({ value, size = 88, label = 'PUNTOS' }: { value: number; size?: number; label?: string }) {
  const r = size / 2 - 5;
  const c = 2 * Math.PI * r;
  const color = value >= 82 ? '#18D69B' : value >= 70 ? '#00D9FF' : '#168BFF';
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#202B38" strokeWidth="3" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="3" fill="none" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} style={{ filter: `drop-shadow(0 0 6px ${color}88)`, transition: 'stroke-dashoffset 0.8s ease' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-[22px] font-medium leading-none text-fg">{value}</span>
        <span className="mt-1 font-mono text-[8.5px] tracking-[0.18em] text-muted">{label}</span>
      </div>
    </div>
  );
}

export function Sparkline({ data, color = '#00D9FF', w = 120, h = 28 }: { data: number[]; color?: string; w?: number; h?: number }) {
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / (max - min || 1)) * (h - 4) - 2}`).join(' ');
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.25" />
      <polyline points={`0,${h} ${pts} ${w},${h}`} fill={color} opacity="0.08" stroke="none" />
    </svg>
  );
}

export function ViewHeader({ title, subtitle, actions }: { code?: string; title: string; subtitle: string; actions?: ReactNode }) {
  const { view } = useStore();
  const n = navById(view);
  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="label mb-1.5 flex items-center gap-2 text-cyan">
            <span className="text-dim">{n.code}</span>
            <span className="h-px w-6 bg-cyan/50" />
            <span>{n.group}</span>
          </div>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-fg">{title}</h1>
          <p className="mt-1 max-w-3xl text-[13.5px] text-muted">{subtitle}</p>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <HelpBox />
    </>
  );
}

/** Recuadro «Cómo usar esta pantalla». Se puede plegar; recuerda la preferencia. */
export function HelpBox() {
  const { view, go } = useStore();
  const h = HELP[view];
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem('jpa-help-' + view) !== '0'; } catch { return true; }
  });
  if (!h) return null;
  const toggle = () => {
    setOpen((o) => {
      try { localStorage.setItem('jpa-help-' + view, o ? '0' : '1'); } catch { /* sin almacenamiento */ }
      return !o;
    });
  };
  return (
    <div className="mb-5 border border-blue/30 bg-blue/[0.05]">
      <button onClick={toggle} className="flex w-full items-center gap-2 px-4 py-2.5 text-left">
        <Lightbulb size={14} className="text-cyan" />
        <span className="text-[12.5px] font-medium text-fg">Cómo usar esta pantalla</span>
        <span className="ml-auto text-[11.5px] text-muted">{open ? 'Ocultar' : 'Mostrar'}</span>
        <ChevronDown size={14} className={cx('text-muted transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="grid gap-4 border-t border-blue/20 px-4 py-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] lg:items-start">
          <p className="text-[13px] leading-relaxed text-fg/90">{h.what}</p>
          <ol className="space-y-1.5">
            {h.steps.map((s, i) => (
              <li key={i} className="flex gap-2.5 text-[12.5px] text-muted">
                <span className="num flex h-5 w-5 shrink-0 items-center justify-center border border-cyan/40 text-[10.5px] text-cyan">{i + 1}</span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
          {h.next && (
            <Btn variant="outline" onClick={() => go(h.next!.id)} className="self-center whitespace-nowrap">
              Siguiente: {h.next.label} <ArrowRight size={13} />
            </Btn>
          )}
        </div>
      )}
    </div>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 border border-dashed border-amber/30 bg-amber/[0.04] px-3 py-2 text-[11.5px] text-amber/90">
      <span className="font-mono text-[10px] tracking-[0.14em]">DEMO</span>
      <span className="text-amber/80">{children}</span>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  'w-full border border-line bg-ink/60 px-2.5 py-1.5 text-[12.5px] text-fg outline-none transition-colors placeholder:text-dim focus:border-cyan/60';

export function Select({ value, onChange, options, className }: { value: string; onChange: (v: string) => void; options: string[]; className?: string }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={cx(inputCls, 'appearance-none pr-6', className)}>
      {options.map((o) => (
        <option key={o} value={o} className="bg-surface">
          {o}
        </option>
      ))}
    </select>
  );
}

export function Meter({ label, value, tone = 'cyan' }: { label: string; value: number; tone?: 'cyan' | 'green' | 'blue' | 'amber' | 'red' }) {
  const c = { cyan: 'bg-cyan', green: 'bg-green', blue: 'bg-blue', amber: 'bg-amber', red: 'bg-red' }[tone];
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[11.5px] text-muted">{label}</span>
        <span className="num text-[11.5px] text-fg">{value}</span>
      </div>
      <div className="relative h-[3px] bg-line">
        <div className={cx('absolute inset-y-0 left-0', c)} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
