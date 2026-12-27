import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icono} from './Portada';

// Historia de Instagram (1080x1920) para las destacadas.
// Zona segura: deja libres ~250 px arriba y ~300 px abajo (la interfaz de historias los tapa).
export type HistoriaProps = {
  icono: string;
  etiqueta: string;     // nombre de la destacada
  titulo: string;
  puntos: string[];     // aparecen uno a uno al ritmo de la voz
  cta: string;
  voz?: string;         // mp3 en public/
  duracionVoz?: number; // segundos
  minimo?: number;      // duración mínima en segundos (10 por defecto)
};

const CYAN = '#00D9FF';
const font = 'Inter, system-ui, sans-serif';
const mono = '"JetBrains Mono", ui-monospace, monospace';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const FPS = 30;
export const duracionHistoria = (p: HistoriaProps) => Math.ceil(Math.max(p.minimo ?? 10, (p.duracionVoz ?? 9) + 2.8) * FPS);

export const Historia: React.FC<HistoriaProps> = ({icono, etiqueta, titulo, puntos, cta, voz, duracionVoz = 9}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const ini = 0.4 * fps;
  const entra = spring({frame: f, fps, config: {damping: 14}});
  const tit = spring({frame: f - 6, fps, config: {damping: 14}});
  // los puntos se reparten a lo largo de la voz
  const paso = (duracionVoz * fps * 0.9) / Math.max(1, puntos.length);
  const ctaIn = spring({frame: f - (ini + duracionVoz * fps - 6), fps, config: {damping: 10}});
  const pulso = 1 + Math.sin(f / 5) * 0.02;
  const barra = f / durationInFrames;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, #0e2233 0%, #05070a 65%)', fontFamily: font}}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(rgba(0,217,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(0,217,255,0.07) 1px, transparent 1px)`,
          backgroundSize: '90px 90px',
          backgroundPosition: `0px ${f * 0.6}px`,
          maskImage: 'radial-gradient(circle at 50% 40%, black 20%, transparent 75%)',
        }}
      />
      <div style={{position: 'absolute', top: 270, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{transform: `scale(${entra})`, width: 220, height: 220, borderRadius: '50%', border: `7px solid ${CYAN}`, boxShadow: `0 0 50px ${CYAN}88`, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
          <Icono icono={icono} size={120} />
        </div>
        <div style={{opacity: entra, marginTop: 34, fontFamily: mono, fontWeight: 800, fontSize: 32, letterSpacing: 8, color: CYAN}}>{etiqueta.toUpperCase()}</div>
        <div style={{opacity: tit, transform: `translateY(${(1 - tit) * 30}px)`, marginTop: 20, padding: '0 80px', textAlign: 'center', fontWeight: 900, fontSize: 84, lineHeight: 1.1, color: 'white'}}>{titulo}</div>
        <div style={{marginTop: 56, width: 860, display: 'flex', flexDirection: 'column', gap: 22}}>
          {puntos.map((p, i) => {
            const s = spring({frame: f - (ini + i * paso), fps, config: {damping: 15}});
            return (
              <div key={i} style={{opacity: s, transform: `translateX(${(1 - s) * 80}px)`, display: 'flex', alignItems: 'center', gap: 24, background: 'rgba(0,217,255,0.08)', border: `2px solid ${CYAN}55`, borderRadius: 18, padding: '20px 28px'}}>
                <div style={{width: 16, height: 16, borderRadius: 8, background: CYAN, boxShadow: `0 0 16px ${CYAN}`, flexShrink: 0}} />
                <div style={{fontWeight: 700, fontSize: 46, color: 'white'}}>{p}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 330, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${ctaIn * pulso})`, background: CYAN, color: '#05070a', fontWeight: 900, fontSize: 54, padding: '24px 50px', borderRadius: 20, boxShadow: `0 0 60px ${CYAN}88`}}>{cta}</div>
      </div>
      <div style={{position: 'absolute', bottom: 250, width: '100%', textAlign: 'center', opacity: interpolate(f, [10, 25], [0, 1], clamp), fontWeight: 900, fontSize: 36, color: 'white'}}>
        JPA <span style={{color: CYAN}}>LABS</span> <span style={{fontFamily: mono, fontSize: 24, letterSpacing: 8, color: CYAN}}>AGENCY</span>
      </div>
      <div style={{position: 'absolute', bottom: 0, left: 0, height: 6, width: `${barra * 100}%`, background: CYAN}} />
      {voz && (
        <Sequence from={Math.round(ini)}>
          <Audio src={staticFile(voz)} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
