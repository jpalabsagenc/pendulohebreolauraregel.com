import { useId } from 'react';

export type ArtSubject = 'cosmetics' | 'restaurant' | 'fashion' | 'realestate' | 'fitness' | 'tech' | 'luxury';

/**
 * Ilustraciones conceptuales dibujadas en SVG (sin fotos de stock ni imágenes generadas):
 * cada sector tiene su objeto protagonista, luz de estudio, sombra y reflejo.
 * Sirven como maquetas visuales de campañas para marcas ficticias.
 */
const palettes: Record<ArtSubject, [string, string, string][]> = {
  cosmetics: [['#0d0a06', '#3d2c12', '#f0dbb7'], ['#120d0c', '#4a2f2a', '#f2c9b8'], ['#0b0a08', '#2e2a22', '#efe6d2']],
  restaurant: [['#0e0b08', '#3a2614', '#f0c48a'], ['#0b0a07', '#33291a', '#e9cf9a'], ['#0d0908', '#3a1d16', '#f2b48a']],
  fashion: [['#0a0a0b', '#2b2b30', '#f2f2f2'], ['#0c0a09', '#3b2a20', '#e9d2bd'], ['#0b0906', '#3a2e16', '#e3c99c']],
  realestate: [['#0b0906', '#35291a', '#f0dbb7'], ['#0b0b0f', '#3a3a48', '#ffe2b3'], ['#090806', '#2c261c', '#d9c3a0']],
  fitness: [['#0a0806', '#3a2a10', '#e3c99c'], ['#0c0707', '#401c1c', '#ff9b8a'], ['#0a0a0a', '#2e2e2e', '#f2f2f2']],
  tech: [['#070605', '#2e2410', '#d5b584'], ['#07070a', '#24242e', '#e6e1d6'], ['#0a0806', '#3a2a14', '#f0dbb7']],
  luxury: [['#080808', '#2a2418', '#e9cf9a'], ['#0a0806', '#3a2c10', '#d5b584'], ['#0b0708', '#3a1620', '#f2b8c6']],
};

export function ConceptArt({ subject, variant = 0, className, label }: { subject: ArtSubject; variant?: number; className?: string; label?: string }) {
  const uid = useId().replace(/:/g, '');
  const [bg, mid, light] = palettes[subject][variant % 3];
  const id = (n: string) => `${uid}-${n}`;
  const url = (n: string) => `url(#${id(n)})`;

  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={label}>
      <defs>
        <radialGradient id={id('bg')} cx="50%" cy="38%" r="75%">
          <stop offset="0" stopColor={mid} />
          <stop offset="0.65" stopColor={bg} />
          <stop offset="1" stopColor="#020305" />
        </radialGradient>
        <radialGradient id={id('bloom')} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={light} stopOpacity="0.55" />
          <stop offset="1" stopColor={light} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('chrome')} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#6b5426" />
          <stop offset="0.22" stopColor="#fbecc4" />
          <stop offset="0.45" stopColor="#a8873f" />
          <stop offset="0.7" stopColor="#f0dbb7" />
          <stop offset="1" stopColor="#5a4520" />
        </linearGradient>
        <linearGradient id={id('glass')} x1="0" x2="1">
          <stop offset="0" stopColor={light} stopOpacity="0.15" />
          <stop offset="0.25" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.4" stopColor={light} stopOpacity="0.2" />
          <stop offset="0.85" stopColor={light} stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id={id('liquid')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light} stopOpacity="0.9" />
          <stop offset="1" stopColor={mid} stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={id('dark')} x1="0" x2="1">
          <stop offset="0" stopColor="#050608" />
          <stop offset="0.3" stopColor="#3a404b" />
          <stop offset="0.5" stopColor="#101217" />
          <stop offset="1" stopColor="#050608" />
        </linearGradient>
        <linearGradient id={id('floor')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light} stopOpacity="0.18" />
          <stop offset="1" stopColor={light} stopOpacity="0" />
        </linearGradient>
        <filter id={id('soft')} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      <rect width="400" height="500" fill={url('bg')} />
      {/* Luz de estudio y suelo con reflejo */}
      <ellipse cx="200" cy="210" rx="190" ry="170" fill={url('bloom')} />
      <rect y="360" width="400" height="140" fill={url('floor')} opacity="0.6" />
      <ellipse cx="200" cy="392" rx="120" ry="14" fill="#000" opacity="0.55" filter={url('soft')} />

      {subject === 'cosmetics' && <Cosmetics v={variant} url={url} light={light} />}
      {subject === 'restaurant' && <Restaurant v={variant} url={url} light={light} mid={mid} />}
      {subject === 'fashion' && <Fashion url={url} light={light} />}
      {subject === 'realestate' && <RealEstate v={variant} url={url} light={light} />}
      {subject === 'fitness' && <Fitness url={url} light={light} />}
      {subject === 'tech' && <Tech v={variant} url={url} light={light} />}
      {subject === 'luxury' && <Luxury v={variant} url={url} light={light} />}

      {/* Grano fino para un acabado fotográfico */}
      <rect width="400" height="500" fill="none" stroke="#fff" strokeOpacity="0.05" />
    </svg>
  );
}

type P = { url: (n: string) => string; light: string; v?: number; mid?: string };

function Cosmetics({ v = 0, url, light }: P) {
  if (v === 1)
    return (
      <g>
        {/* Trío: tarro, sérum y tubo */}
        <rect x="88" y="292" width="92" height="96" rx="16" fill={url('glass')} stroke="#fff" strokeOpacity="0.35" />
        <rect x="84" y="270" width="100" height="30" rx="8" fill={url('chrome')} />
        <rect x="96" y="320" width="76" height="40" rx="6" fill={url('liquid')} opacity="0.6" />
        <rect x="180" y="170" width="58" height="218" rx="22" fill={url('glass')} stroke="#fff" strokeOpacity="0.4" />
        <rect x="186" y="240" width="46" height="140" rx="18" fill={url('liquid')} opacity="0.8" />
        <rect x="194" y="118" width="30" height="56" rx="8" fill={url('dark')} />
        <rect x="203" y="96" width="12" height="26" rx="6" fill={url('chrome')} />
        <path d="M250 388 L262 196 Q264 184 276 184 L304 184 Q316 184 318 196 L330 388 Z" fill="#f3f1ee" opacity="0.92" />
        <rect x="262" y="170" width="56" height="18" rx="4" fill={url('chrome')} />
        <text x="290" y="300" textAnchor="middle" fontSize="11" letterSpacing="3" fill="#1a1d24" fontFamily="var(--font-display)" transform="rotate(-90 290 300)">VELUNE</text>
        <circle cx="140" cy="200" r="3" fill="#fff" opacity="0.8" />
        <circle cx="330" cy="150" r="2" fill={light} />
      </g>
    );
  if (v === 2)
    return (
      <g>
        {/* Gota sobre ondas de luz */}
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx="200" cy="370" rx={50 + i * 34} ry={9 + i * 5} fill="none" stroke={light} strokeOpacity={0.5 - i * 0.1} />
        ))}
        <path d="M200 120 C230 190 262 230 262 282 C262 318 234 346 200 346 C166 346 138 318 138 282 C138 230 170 190 200 120 Z" fill={url('liquid')} opacity="0.95" />
        <path d="M200 120 C230 190 262 230 262 282 C262 318 234 346 200 346 C166 346 138 318 138 282 C138 230 170 190 200 120 Z" fill={url('glass')} opacity="0.6" />
        <ellipse cx="174" cy="262" rx="10" ry="26" fill="#fff" opacity="0.55" transform="rotate(18 174 262)" />
      </g>
    );
  return (
    <g>
      {/* Frasco cuentagotas con sérum */}
      <rect x="140" y="200" width="120" height="190" rx="26" fill={url('glass')} stroke="#fff" strokeOpacity="0.45" />
      <rect x="148" y="252" width="104" height="130" rx="20" fill={url('liquid')} opacity="0.85" />
      <rect x="166" y="152" width="68" height="54" rx="10" fill={url('dark')} />
      <rect x="160" y="196" width="80" height="12" rx="4" fill={url('chrome')} />
      <path d="M182 152 Q182 92 200 86 Q218 92 218 152 Z" fill={url('dark')} />
      <rect x="152" y="214" width="10" height="160" rx="5" fill="#fff" opacity="0.35" />
      <text x="200" y="318" textAnchor="middle" fontSize="13" letterSpacing="5" fill="#fff" fontFamily="var(--font-display)" opacity="0.92">VELUNE</text>
      <text x="200" y="336" textAnchor="middle" fontSize="7" letterSpacing="3" fill="#fff" opacity="0.7">GLOW SERUM</text>
      <circle cx="292" cy="150" r="6" fill={url('liquid')} />
      <circle cx="110" cy="250" r="3" fill="#fff" opacity="0.6" />
    </g>
  );
}

function Restaurant({ v = 0, url, light }: P) {
  if (v === 2)
    return (
      <g>
        <rect x="110" y="150" width="180" height="230" rx="6" fill="#f2eee6" />
        <rect x="110" y="150" width="180" height="230" rx="6" fill="none" stroke={light} strokeOpacity="0.5" />
        <text x="200" y="214" textAnchor="middle" fontSize="20" letterSpacing="4" fill="#1a1612" fontFamily="var(--font-display)">ORA</text>
        <line x1="150" x2="250" y1="232" y2="232" stroke="#1a1612" strokeOpacity="0.3" />
        {['Tue–Sat', '19:00–23:00', 'Reservations'].map((s, i) => (
          <text key={s} x="200" y={268 + i * 22} textAnchor="middle" fontSize="10" letterSpacing="2" fill="#1a1612" opacity="0.75">{s.toUpperCase()}</text>
        ))}
        <rect x="150" y="338" width="100" height="22" rx="11" fill="#1a1612" />
        <text x="200" y="353" textAnchor="middle" fontSize="8" letterSpacing="2" fill="#f2eee6">BOOK NOW</text>
      </g>
    );
  return (
    <g>
      {/* Plato visto desde arriba */}
      <circle cx="200" cy="250" r="140" fill="#000" opacity="0.4" filter={url('soft')} />
      <circle cx="200" cy="245" r="132" fill="#f4f1ec" />
      <circle cx="200" cy="245" r="132" fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="18" />
      <circle cx="200" cy="245" r="92" fill="#ebe6dd" />
      {v === 1 ? (
        <g>
          <path d="M150 250 Q200 180 250 250 Q200 290 150 250 Z" fill="#b8642a" />
          <path d="M165 250 Q200 205 235 250" stroke="#f0c48a" strokeWidth="3" fill="none" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={160 + i * 20} cy={292 - (i % 2) * 6} r="6" fill={i % 2 ? '#7a8f3a' : '#a33a2a'} />
          ))}
        </g>
      ) : (
        <g>
          <circle cx="200" cy="245" r="42" fill="#c24d2c" />
          <circle cx="200" cy="245" r="42" fill="none" stroke="#f0c48a" strokeWidth="2" strokeDasharray="3 6" />
          <ellipse cx="232" cy="212" rx="16" ry="7" fill="#5f7a2e" transform="rotate(-35 232 212)" />
          <ellipse cx="170" cy="280" rx="14" ry="6" fill="#7a8f3a" transform="rotate(25 170 280)" />
          <circle cx="164" cy="214" r="5" fill="#f0c48a" />
          <circle cx="242" cy="278" r="4" fill="#f0c48a" />
        </g>
      )}
      <rect x="44" y="130" width="8" height="230" rx="4" fill={url('chrome')} />
      <rect x="348" y="130" width="8" height="230" rx="4" fill={url('chrome')} />
      <path d="M340 130 L364 130 L360 190 L344 190 Z" fill={url('chrome')} />
    </g>
  );
}

function Fashion({ url, light }: P) {
  return (
    <g>
      <ellipse cx="200" cy="140" rx="120" ry="40" fill={light} opacity="0.08" />
      <circle cx="200" cy="112" r="24" fill="#111" />
      <path d="M188 134 L212 134 L216 152 L184 152 Z" fill="#1a1a1c" />
      {/* Abrigo largo de líneas limpias */}
      <path d="M160 152 L240 152 L262 250 L274 392 L126 392 L138 250 Z" fill={url('dark')} />
      <path d="M200 152 L186 392" stroke={light} strokeOpacity="0.35" />
      <path d="M160 152 L138 250 L126 392" stroke="#fff" strokeOpacity="0.18" fill="none" />
      <path d="M240 152 L248 200 L222 210 Z" fill="#2c2c31" />
      <path d="M160 152 L152 200 L178 210 Z" fill="#2c2c31" />
      <rect x="182" y="392" width="12" height="8" fill="#111" />
      <rect x="206" y="392" width="12" height="8" fill="#111" />
      <line x1="60" x2="340" y1="400" y2="400" stroke={light} strokeOpacity="0.3" />
      <text x="56" y="88" fontSize="9" letterSpacing="4" fill="#fff" opacity="0.5" fontFamily="var(--font-display)">FW · 27</text>
    </g>
  );
}

function RealEstate({ v = 0, url, light }: P) {
  if (v === 1)
    return (
      <g>
        <path d="M90 250 L200 170 L310 250 L310 392 L90 392 Z" fill="#1a1d24" />
        <path d="M90 250 L200 170 L310 250" stroke={url('chrome')} strokeWidth="6" fill="none" />
        <rect x="120" y="270" width="70" height="80" fill={light} opacity="0.75" />
        <rect x="210" y="270" width="70" height="122" fill={light} opacity="0.35" />
        <line x1="155" x2="155" y1="270" y2="350" stroke="#1a1d24" strokeWidth="3" />
        <line x1="120" x2="190" y1="310" y2="310" stroke="#1a1d24" strokeWidth="3" />
        <rect x="240" y="120" width="70" height="26" rx="13" fill="#fff" />
        <text x="275" y="137" textAnchor="middle" fontSize="9" letterSpacing="2" fill="#0b0b0f" fontFamily="var(--font-display)">NEW</text>
      </g>
    );
  return (
    <g>
      {/* Edificio moderno junto al lago, con reflejo */}
      <polygon points="110,140 250,110 290,130 290,360 110,360" fill="#1a1610" />
      <polygon points="250,110 290,130 290,360 250,360" fill="#100d08" />
      {Array.from({ length: 7 }).map((_, r) =>
        Array.from({ length: 4 }).map((__, c) => (
          <rect key={`${r}-${c}`} x={122 + c * 31} y={150 + r * 29} width="22" height="18" fill={light} opacity={(r * 3 + c * 7) % 5 === 0 ? 0.85 : 0.18} />
        )),
      )}
      <rect x="0" y="360" width="400" height="140" fill="#0d0b07" opacity="0.9" />
      <g opacity="0.35" transform="matrix(1 0 0 -0.6 0 576)">
        <polygon points="110,140 250,110 290,130 290,360 110,360" fill="#2e2614" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={80 + i * 30} x2={320 - i * 20} y1={380 + i * 22} y2={380 + i * 22} stroke={light} strokeOpacity="0.25" />
      ))}
      <path d="M0 360 Q60 300 120 360" fill="#0c1a1a" />
      <path d="M300 360 Q350 290 400 360" fill="#0c1a1a" />
    </g>
  );
}

function Fitness({ url, light }: P) {
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1="40" x2={150 - i * 12} y1={190 + i * 26} y2={190 + i * 26} stroke={light} strokeOpacity={0.5 - i * 0.08} strokeWidth="2" strokeLinecap="round" />
      ))}
      {/* Mancuerna cromada */}
      <rect x="140" y="236" width="140" height="22" rx="6" fill={url('chrome')} />
      <rect x="112" y="196" width="40" height="102" rx="10" fill={url('dark')} />
      <rect x="96" y="210" width="24" height="74" rx="8" fill={url('dark')} />
      <rect x="268" y="196" width="40" height="102" rx="10" fill={url('dark')} />
      <rect x="300" y="210" width="24" height="74" rx="8" fill={url('dark')} />
      <rect x="116" y="202" width="6" height="90" rx="3" fill="#fff" opacity="0.25" />
      <rect x="272" y="202" width="6" height="90" rx="3" fill="#fff" opacity="0.25" />
      <circle cx="200" cy="120" r="34" fill="none" stroke={light} strokeWidth="2" strokeDasharray="4 7" />
      <text x="200" y="125" textAnchor="middle" fontSize="13" fill="#fff" fontFamily="var(--font-display)">06:00</text>
    </g>
  );
}

function Tech({ v = 0, url, light }: P) {
  if (v === 1)
    return (
      <g>
        <rect x="80" y="130" width="240" height="250" rx="22" fill="#120f09" stroke="#fff" strokeOpacity="0.15" />
        <circle cx="200" cy="230" r="62" fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="12" />
        <circle cx="200" cy="230" r="62" fill="none" stroke={light} strokeWidth="12" strokeDasharray="358 390" strokeLinecap="round" transform="rotate(-90 200 230)" />
        <text x="200" y="244" textAnchor="middle" fontSize="40" fill="#fff" fontFamily="var(--font-display)">92</text>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="104" y={318 + i * 18} width={190 - i * 40} height="8" rx="4" fill={light} opacity={0.6 - i * 0.15} />
          </g>
        ))}
      </g>
    );
  return (
    <g>
      {/* Dispositivo con pantalla luminosa */}
      <rect x="138" y="96" width="124" height="268" rx="28" fill={url('chrome')} />
      <rect x="146" y="104" width="108" height="252" rx="22" fill="#05070d" />
      <rect x="152" y="112" width="96" height="236" rx="18" fill={light} opacity="0.12" />
      <circle cx="200" cy="200" r="34" fill={light} opacity="0.75" filter={url('soft')} />
      <circle cx="200" cy="200" r="22" fill="#fff" opacity="0.9" />
      <rect x="176" y="296" width="48" height="6" rx="3" fill="#fff" opacity="0.6" />
      <rect x="186" y="312" width="28" height="5" rx="2.5" fill="#fff" opacity="0.35" />
      <rect x="182" y="112" width="36" height="9" rx="4.5" fill="#000" />
    </g>
  );
}

function Luxury({ v = 0, url, light }: P) {
  if (v === 1)
    return (
      <g>
        {/* Frasco de perfume facetado */}
        <polygon points="200,150 278,200 278,340 200,390 122,340 122,200" fill={url('glass')} stroke="#fff" strokeOpacity="0.5" />
        <polygon points="200,180 254,214 254,326 200,360 146,326 146,214" fill={url('liquid')} opacity="0.7" />
        <polygon points="200,150 278,200 200,230 122,200" fill="#fff" opacity="0.18" />
        <rect x="178" y="104" width="44" height="50" rx="4" fill={url('chrome')} />
        <text x="200" y="290" textAnchor="middle" fontSize="11" letterSpacing="5" fill="#fff" fontFamily="var(--font-display)">ÉLAN</text>
      </g>
    );
  return (
    <g>
      {/* Reloj: esfera, índices y agujas */}
      <rect x="168" y="70" width="64" height="120" rx="14" fill={url('dark')} />
      <rect x="168" y="310" width="64" height="120" rx="14" fill={url('dark')} />
      <circle cx="200" cy="250" r="96" fill={url('chrome')} />
      <circle cx="200" cy="250" r="84" fill="#0b0d12" />
      <circle cx="200" cy="250" r="84" fill="none" stroke={light} strokeOpacity="0.4" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={200 + Math.sin(a) * 70} y1={250 - Math.cos(a) * 70} x2={200 + Math.sin(a) * (i % 3 ? 62 : 56)} y2={250 - Math.cos(a) * (i % 3 ? 62 : 56)} stroke={i % 3 ? '#9aa3b0' : light} strokeWidth={i % 3 ? 2 : 4} strokeLinecap="round" />;
      })}
      <line x1="200" y1="250" x2="200" y2="196" stroke="#f4f6f9" strokeWidth="4" strokeLinecap="round" />
      <line x1="200" y1="250" x2="238" y2="272" stroke="#f4f6f9" strokeWidth="3" strokeLinecap="round" />
      <line x1="200" y1="250" x2="160" y2="214" stroke={light} strokeWidth="1.5" />
      <circle cx="200" cy="250" r="5" fill={light} />
      <rect x="292" y="244" width="14" height="12" rx="3" fill={url('chrome')} />
      <text x="200" y="300" textAnchor="middle" fontSize="7" letterSpacing="3" fill="#9aa3b0">SWISS MADE</text>
    </g>
  );
}

/** Ilustración + rótulos de campaña (marca y titular) por encima. */
export function ArtCard({ subject, variant, headline, brand, className = '', label }: { subject: ArtSubject; variant?: number; headline?: string; brand?: string; className?: string; label?: string }) {
  return (
    <div className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} overflow-hidden ${className}`}>
      <ConceptArt subject={subject} variant={variant} className="absolute inset-0 h-full w-full" label={label ?? `${brand ?? ''} ${headline ?? ''}`.trim()} />
      {brand && <div className="absolute left-4 top-4 font-display text-[11px] font-semibold tracking-[0.32em] text-white/85">{brand}</div>}
      {headline && <div className="absolute bottom-4 left-4 right-4 font-display text-[clamp(14px,2.2vw,22px)] font-bold leading-tight tracking-wide text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">{headline}</div>}
    </div>
  );
}
