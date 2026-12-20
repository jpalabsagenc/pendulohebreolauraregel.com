import {AbsoluteFill} from 'remotion';

// Portada de destacada de Instagram (1080x1920). Instagram recorta un círculo en el centro:
// todo lo importante va dentro del círculo central.
const CYAN = '#00D9FF';

// Iconos de trazo (estilo lineal, 24x24)
const ICONOS: Record<string, React.ReactNode> = {
  contacto: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="m3 6.5 9 6.5 9-6.5" />
    </>
  ),
  ia: (
    <>
      <rect x="4" y="8" width="16" height="11" rx="3" />
      <path d="M12 8V4.5" />
      <circle cx="12" cy="3.5" r="1" />
      <circle cx="9" cy="13" r="1.2" />
      <circle cx="15" cy="13" r="1.2" />
      <path d="M9.5 16.5h5" />
      <path d="M2 12.5v2M22 12.5v2" />
    </>
  ),
  marketing: (
    <>
      <path d="M3 20h18" />
      <path d="M6 16v-3M10.5 16v-6M15 16v-4.5M19.5 16V7" />
      <path d="m4 10 5-4 4 3 7-5.5" />
      <path d="M17 3.5h3v3" />
    </>
  ),
  trabajos: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
      <path d="m10 8.5-2 1.5 2 1.5M14 8.5l2 1.5-2 1.5" />
    </>
  ),
  servicios: (
    <>
      <path d="m12 3 9 4.5-9 4.5-9-4.5z" />
      <path d="m3 12 9 4.5 9-4.5" />
      <path d="m3 16.5 9 4.5 9-4.5" />
    </>
  ),
};

export const Icono: React.FC<{icono: string; size: number}> = ({icono, size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={CYAN} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" style={{filter: `drop-shadow(0 0 14px ${CYAN})`}}>
    {ICONOS[icono]}
  </svg>
);

export const Portada: React.FC<{icono: string}> = ({icono}) => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #0e2233 0%, #05070a 55%)', justifyContent: 'center', alignItems: 'center'}}>
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(rgba(0,217,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,217,255,0.08) 1px, transparent 1px)`,
        backgroundSize: '90px 90px',
        backgroundPosition: '45px 15px',
        maskImage: 'radial-gradient(circle at 50% 50%, black 15%, transparent 45%)',
      }}
    />
    <div style={{width: 620, height: 620, borderRadius: '50%', border: `10px solid ${CYAN}`, boxShadow: `0 0 70px ${CYAN}88, inset 0 0 70px ${CYAN}33`, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
      <svg width="330" height="330" viewBox="0 0 24 24" fill="none" stroke={CYAN} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" style={{filter: `drop-shadow(0 0 18px ${CYAN})`}}>
        {ICONOS[icono]}
      </svg>
    </div>
  </AbsoluteFill>
);
