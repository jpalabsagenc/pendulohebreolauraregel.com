// Estilo común de los gráficos (Recharts) para que todos hablen el mismo idioma visual.
export const AXIS = { stroke: '#202B38', tick: { fill: '#8A98A9', fontSize: 10.5, fontFamily: 'JetBrains Mono' }, tickLine: false } as const;
export const GRID = { stroke: '#18212C', strokeDasharray: '2 4', vertical: false } as const;
export const TOOLTIP = {
  contentStyle: { background: '#10151D', border: '1px solid #202B38', borderRadius: 0, fontSize: 12, color: '#F1F5F9' },
  labelStyle: { color: '#8A98A9', fontFamily: 'JetBrains Mono', fontSize: 10.5 },
  itemStyle: { color: '#F1F5F9' },
  cursor: { fill: 'rgba(22,139,255,0.06)' },
} as const;
export const COLORS = ['#168BFF', '#00D9FF', '#18D69B', '#5B8DEF', '#7FE3F5', '#2E6FB8', '#8A98A9', '#3DB8A0', '#F5B544'];
