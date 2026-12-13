import { useMemo, useState } from 'react';
import map from '../data/europeMap.json';
import { COMPANIES, type Company } from '../data/demo';
import { useStore } from '../store';

const CITY = map.city as unknown as Record<string, [number, number]>;

/** Mapa de puntos de Europa con las empresas de la demo como señales luminosas. */
export function EuropeMap({ height = 360 }: { height?: number }) {
  const { openDossier } = useStore();
  const [hover, setHover] = useState<Company | null>(null);

  // Las empresas de una misma ciudad se separan ligeramente en espiral.
  const points = useMemo(() => {
    const seen: Record<string, number> = {};
    return COMPANIES.filter((c) => CITY[c.city]).map((c) => {
      const n = (seen[c.city] = (seen[c.city] ?? -1) + 1);
      const [x, y] = CITY[c.city];
      const a = n * 2.3;
      return { c, x: x + Math.cos(a) * n * 7, y: y + Math.sin(a) * n * 7 };
    });
  }, []);

  // Vista recortada centrada en Europa occidental y central.
  const vb = { x: 170, y: 150, w: 600, h: 440 };
  const swiss = CITY['Zúrich'];

  return (
    <div className="relative" style={{ height }}>
      <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#00D9FF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={swiss[0]} cy={swiss[1]} r="120" fill="url(#glow)" />
        {map.dots.map(([x, y], i) =>
          x >= vb.x && x <= vb.x + vb.w && y >= vb.y && y <= vb.y + vb.h ? <circle key={i} cx={x} cy={y} r="1.35" fill="#2A3A4D" /> : null,
        )}
        {/* arcos desde la base (Zúrich) hacia oportunidades de prioridad alta */}
        {points.filter((p) => p.c.priority === 'ALTA' && p.c.city !== 'Zúrich').map((p) => {
          const mx = (swiss[0] + p.x) / 2, my = Math.min(swiss[1], p.y) - 40;
          return <path key={`a${p.c.id}`} d={`M${swiss[0]},${swiss[1]} Q${mx},${my} ${p.x},${p.y}`} fill="none" stroke="#168BFF" strokeOpacity="0.35" strokeWidth="0.8" strokeDasharray="2 3" />;
        })}
        {points.map(({ c, x, y }) => {
          const col = c.priority === 'ALTA' ? '#18D69B' : c.priority === 'MEDIA' ? '#00D9FF' : '#168BFF';
          return (
            <g key={c.id} className="cursor-pointer" onMouseEnter={() => setHover(c)} onMouseLeave={() => setHover(null)} onClick={() => openDossier(c.id)}>
              <circle cx={x} cy={y} r="4" fill={col} opacity="0.5" className="pulse-ring" style={{ animationDelay: `${(c.score % 10) * 0.2}s` }} />
              <circle cx={x} cy={y} r="2.6" fill={col} style={{ filter: `drop-shadow(0 0 4px ${col})` }} />
              <circle cx={x} cy={y} r="9" fill="transparent" />
            </g>
          );
        })}
      </svg>
      {hover && (
        <div className="pointer-events-none absolute left-3 top-3 border border-line bg-surface/95 px-3 py-2 backdrop-blur">
          <div className="text-[12.5px] text-fg">{hover.name}</div>
          <div className="text-[11px] text-muted">{hover.sub} · {hover.city}</div>
          <div className="mt-1 font-mono text-[10.5px] text-cyan">PUNTOS {hover.score} · {hover.priority}</div>
        </div>
      )}
      <div className="absolute bottom-2 left-3 flex gap-4 font-mono text-[10px] text-muted">
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-green" /> ALTA</span>
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-cyan" /> MEDIA</span>
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-blue" /> BAJA</span>
      </div>
    </div>
  );
}
