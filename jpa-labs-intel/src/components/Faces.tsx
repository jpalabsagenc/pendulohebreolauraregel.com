// Caras de Max (vídeo del avatar) y de los agentes (holograma dibujado).
import { useEffect, useRef } from 'react';
import { cx } from './ui';

const base = import.meta.env.BASE_URL;
export const MAX_MEDIA = { idle: `${base}max/idle.mp4`, speak: `${base}max/speak.mp4`, poster: `${base}max/poster.jpg` };

/** Avatar de Max: bucle en reposo y bucle hablando, con fundido entre los dos. */
export function MaxAvatar({ speaking = false, listening = false, className, round = false }: { speaking?: boolean; listening?: boolean; className?: string; round?: boolean }) {
  const idle = useRef<HTMLVideoElement>(null);
  const talk = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = speaking ? talk.current : idle.current;
    v?.play().catch(() => {});
  }, [speaking]);
  const vid = 'absolute inset-0 h-full w-full object-cover transition-opacity duration-500';
  return (
    <div className={cx('relative overflow-hidden bg-[#061420]', round ? 'rounded-full' : '', className)}>
      <img src={MAX_MEDIA.poster} alt="" className={vid} />
      <video ref={idle} src={MAX_MEDIA.idle} poster={MAX_MEDIA.poster} autoPlay muted loop playsInline className={cx(vid, speaking ? 'opacity-0' : 'opacity-100')} />
      <video ref={talk} src={MAX_MEDIA.speak} autoPlay muted loop playsInline className={cx(vid, speaking ? 'opacity-100' : 'opacity-0')} />
      {!round && <div className="max-scan pointer-events-none absolute inset-0" />}
      <div className={cx('pointer-events-none absolute inset-0 transition-shadow duration-500', round ? 'rounded-full' : '', listening ? 'shadow-[inset_0_0_0_2px_#18D69B,inset_0_0_40px_rgba(24,214,155,0.45)]' : speaking ? 'shadow-[inset_0_0_0_2px_#00D9FF,inset_0_0_40px_rgba(0,217,255,0.45)]' : 'shadow-[inset_0_0_0_1px_rgba(0,217,255,0.35)]')} />
    </div>
  );
}

/** Cara holográfica de un agente (dibujada en SVG, sin coste). */
export function AgentFace({ color, name, size = 56, speaking = false, female = false }: { color: string; name: string; size?: number; speaking?: boolean; female?: boolean }) {
  const id = `g-${name}`;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} className="block">
        <defs>
          <radialGradient id={id} cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor="#03070C" stopOpacity="1" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="49" fill={`url(#${id})`} stroke={color} strokeOpacity="0.6" strokeWidth="1.2" />
        {/* hombros */}
        <path d="M18 96 C22 76 36 70 50 70 C64 70 78 76 82 96" fill="#0B1A26" stroke={color} strokeOpacity="0.7" strokeWidth="1.2" />
        <path d="M32 84 L44 78 M68 84 L56 78" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
        {/* cuello mecánico */}
        <path d="M43 62 L43 72 M50 63 L50 73 M57 62 L57 72" stroke={color} strokeOpacity="0.8" strokeWidth="1.3" />
        {/* cabeza */}
        <ellipse cx="50" cy="42" rx="15" ry="19" fill="#13212D" stroke={color} strokeOpacity="0.5" strokeWidth="1" />
        {/* pelo */}
        {female
          ? <path d="M34 44 C32 22 46 18 52 19 C64 20 70 30 66 48 C64 40 60 30 50 29 C42 30 37 36 34 44 Z" fill="#1E2C3A" />
          : <path d="M35 38 C35 24 46 20 52 21 C62 22 67 28 65 38 C61 31 55 29 50 29 C44 29 39 32 35 38 Z" fill="#1E2C3A" />}
        {/* placa cibernética de la mandíbula */}
        <path d="M57 46 L65 44 L63 55 L54 60" fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 2px ${color})` }} />
        {/* ojos */}
        <circle cx="44" cy="41" r="1.6" fill={color} />
        <circle cx="56" cy="41" r="1.6" fill={color} />
        {/* boca: se mueve al hablar */}
        <rect x="45" y="51" width="10" height="1.6" rx="0.8" fill={color} className={speaking ? 'face-talk' : ''} style={{ transformOrigin: '50px 51.8px', transformBox: 'view-box' }} />
        {/* auricular */}
        <path d="M33 34 C33 20 67 20 67 34" fill="none" stroke="#DDE7EE" strokeOpacity="0.7" strokeWidth="2" />
        <rect x="30" y="36" width="5" height="10" rx="2.5" fill="#DDE7EE" stroke={color} strokeWidth="1" />
      </svg>
      {speaking && <span className="pointer-events-none absolute inset-0 animate-ping rounded-full border" style={{ borderColor: color }} />}
    </div>
  );
}
