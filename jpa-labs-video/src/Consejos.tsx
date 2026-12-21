import {AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Plantilla "Reel de consejos": gancho -> N consejos -> cierre con llamada a la acción.
// Cambia solo los textos de defaultProps (Root.tsx) para crear un Reel nuevo.

export type Consejo = {titulo: string; texto: string};
export type ConsejosProps = {
  gancho: string;          // frase de los primeros 3 s
  destacado: string;       // palabra del gancho en cian
  consejos: Consejo[];     // 3 recomendado
  cta: string;             // texto del cierre
  tipo?: 'error' | 'consejo';
  idioma?: 'es' | 'de';
  // Voz en off opcional: carpeta dentro de public/ con 0.mp3 (gancho), 1..N.mp3 (consejos), N+1.mp3 (cierre)
  // y la duración en segundos de cada archivo. Cada parte dura lo que su voz + un pequeño margen.
  voz?: {carpeta: string; duraciones: number[]};
};

const CYAN = '#00D9FF';
const RED = '#FF4D6D';
export const FPS = 30;
export const T_GANCHO = 3.2 * FPS;
export const T_CONSEJO = 5.5 * FPS;
export const T_CIERRE = 4 * FPS;
const MARGEN = 0.45 * FPS;

// Duración en fotogramas de cada parte: [gancho, consejo 1..N, cierre]
export const tramos = (p: ConsejosProps): number[] => {
  const base = [T_GANCHO, ...p.consejos.map(() => T_CONSEJO), T_CIERRE];
  if (!p.voz) return base;
  return base.map((b, i) => {
    const v = p.voz!.duraciones[i];
    if (v === undefined) return b;
    const ultimo = i === base.length - 1;
    return Math.max(i === 0 ? 2.5 * FPS : b * 0.6, Math.ceil(v * FPS + (ultimo ? 1.2 * FPS : MARGEN)));
  });
};
export const duracion = (p: ConsejosProps) => tramos(p).reduce((a, b) => a + b, 0);

const font = 'Inter, system-ui, sans-serif';
const mono = '"JetBrains Mono", ui-monospace, monospace';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Fondo: degradado con rejilla que se desplaza muy lentamente
const Fondo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 35%, #0e2233 0%, #06090d 65%)'}}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(rgba(0,217,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(0,217,255,0.07) 1px, transparent 1px)`,
          backgroundSize: '90px 90px',
          backgroundPosition: `0px ${f * 0.6}px`,
          maskImage: 'radial-gradient(circle at 50% 45%, black 20%, transparent 75%)',
        }}
      />
    </AbsoluteFill>
  );
};

// Marca pequeña arriba durante todo el vídeo
const Marca: React.FC = () => (
  <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontFamily: font, fontWeight: 900, fontSize: 40, color: 'white', letterSpacing: 2}}>
    JPA <span style={{color: CYAN}}>LABS</span>
  </div>
);

const Gancho: React.FC<{texto: string; destacado: string}> = ({texto, destacado}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const palabras = texto.split(' ');
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: '0 90px'}}>
      <div style={{fontFamily: font, fontWeight: 900, fontSize: 100, lineHeight: 1.1, color: 'white', textAlign: 'center'}}>
        {palabras.map((p, i) => {
          const s = spring({frame: f - i * 3, fps, config: {damping: 14, mass: 0.6}});
          const es = destacado.split(' ').includes(p.replace(/[.,:;?¿!¡]/g, ''));
          return (
            <span key={i} style={{display: 'inline-block', marginRight: 24, opacity: s, transform: `translateY(${(1 - s) * 40}px) scale(${0.85 + s * 0.15})`, color: es ? CYAN : 'white', textShadow: es ? `0 0 40px ${CYAN}88` : 'none'}}>
              {p}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Tarjeta: React.FC<{n: number; total: number; c: Consejo; tipo: 'error' | 'consejo'; dur: number; idioma: 'es' | 'de'}> = ({n, total, c, tipo, dur, idioma}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const entra = spring({frame: f, fps, config: {damping: 16}});
  const texto = interpolate(f, [12, 26], [0, 1], clamp);
  const sale = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  const barra = interpolate(f, [0, dur], [0, 1], {...clamp, easing: Easing.linear});
  const color = tipo === 'error' ? RED : CYAN;
  const etiqueta = (tipo === 'error' ? (idioma === 'de' ? 'FEHLER' : 'ERROR') : (idioma === 'de' ? 'TIPP' : 'CONSEJO')) + ` ${n}/${total}`;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: sale}}>
      <div style={{width: 900, transform: `translateX(${(1 - entra) * 120}px)`, opacity: entra}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 30, marginBottom: 40}}>
          <div style={{fontFamily: font, fontWeight: 900, fontSize: 220, lineHeight: 0.9, color, textShadow: `0 0 50px ${color}66`}}>{n}</div>
          <div style={{fontFamily: mono, fontWeight: 800, fontSize: 34, letterSpacing: 6, color, border: `3px solid ${color}`, padding: '10px 18px', borderRadius: 10}}>{etiqueta}</div>
        </div>
        <div style={{fontFamily: font, fontWeight: 900, fontSize: 76, lineHeight: 1.12, color: 'white', marginBottom: 36}}>{c.titulo}</div>
        <div style={{opacity: texto, transform: `translateY(${(1 - texto) * 20}px)`, fontFamily: font, fontWeight: 600, fontSize: 48, lineHeight: 1.35, color: '#C9D6E3', borderLeft: `8px solid ${CYAN}`, paddingLeft: 30}}>
          {c.texto}
        </div>
        <div style={{marginTop: 60, height: 8, width: '100%', background: 'rgba(255,255,255,0.12)', borderRadius: 4}}>
          <div style={{height: 8, width: `${barra * 100}%`, background: CYAN, borderRadius: 4, boxShadow: `0 0 20px ${CYAN}`}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Cierre: React.FC<{cta: string; idioma: 'es' | 'de'}> = ({cta, idioma}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const logo = spring({frame: f, fps, config: {damping: 12}});
  const boton = spring({frame: f - 12, fps, config: {damping: 9}});
  const pulso = 1 + Math.sin(f / 5) * 0.025 * interpolate(f, [25, 35], [0, 1], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{transform: `scale(${logo})`, fontFamily: font, fontWeight: 900, fontSize: 140, color: 'white'}}>
        JPA <span style={{color: CYAN}}>LABS</span>
      </div>
      <div style={{opacity: logo, fontFamily: mono, fontWeight: 800, fontSize: 40, letterSpacing: 22, color: CYAN, marginTop: 6}}>AGENCY</div>
      <div style={{opacity: logo, fontFamily: font, fontWeight: 700, fontSize: 40, color: 'white', marginTop: 30}}>{idioma === 'de' ? 'Marketing · Automatisierung · KI' : 'Marketing · Automatización · IA'}</div>
      <div style={{marginTop: 90, transform: `scale(${boton * pulso})`, background: CYAN, color: '#06090d', fontFamily: font, fontWeight: 900, fontSize: 56, padding: '26px 54px', borderRadius: 20, boxShadow: `0 0 60px ${CYAN}88`, textAlign: 'center', maxWidth: 900}}>
        {cta}
      </div>
    </AbsoluteFill>
  );
};

export const Consejos: React.FC<ConsejosProps> = (props) => {
  const {gancho, destacado, consejos, cta, tipo = 'consejo', voz, idioma = 'es'} = props;
  const t = tramos(props);
  const inicio = t.map((_, i) => t.slice(0, i).reduce((a, b) => a + b, 0));
  const n = consejos.length;
  return (
    <AbsoluteFill>
      <Fondo />
      <Marca />
      <Sequence durationInFrames={t[0]} name="Gancho">
        <Gancho texto={gancho} destacado={destacado} />
      </Sequence>
      {consejos.map((c, i) => (
        <Sequence key={i} from={inicio[i + 1]} durationInFrames={t[i + 1]} name={`Consejo ${i + 1}`}>
          <Tarjeta n={i + 1} total={n} c={c} tipo={tipo} dur={t[i + 1]} idioma={idioma} />
        </Sequence>
      ))}
      <Sequence from={inicio[n + 1]} name="Cierre">
        <Cierre cta={cta} idioma={idioma} />
      </Sequence>
      {voz &&
        t.map((_, i) => (
          <Sequence key={`v${i}`} from={inicio[i] + (i === 0 ? 3 : 6)} name={`Voz ${i}`}>
            <Audio src={staticFile(`${voz.carpeta}/${i}.mp3`)} />
          </Sequence>
        ))}
    </AbsoluteFill>
  );
};
