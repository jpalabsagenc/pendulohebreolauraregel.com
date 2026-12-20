import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Plantilla "Reel de consejos": gancho -> N consejos -> cierre con llamada a la acción.
// Cambia solo los textos de defaultProps (Root.tsx) para crear un Reel nuevo.

export type Consejo = {titulo: string; texto: string};
export type ConsejosProps = {
  gancho: string;          // frase de los primeros 3 s
  destacado: string;       // palabra del gancho en cian
  consejos: Consejo[];     // 3 recomendado
  cta: string;             // texto del cierre
  tipo?: 'error' | 'consejo';
};

const CYAN = '#00D9FF';
const RED = '#FF4D6D';
export const FPS = 30;
export const T_GANCHO = 3.2 * FPS;
export const T_CONSEJO = 5.5 * FPS;
export const T_CIERRE = 4 * FPS;
export const duracion = (n: number) => T_GANCHO + n * T_CONSEJO + T_CIERRE;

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

const Tarjeta: React.FC<{n: number; total: number; c: Consejo; tipo: 'error' | 'consejo'}> = ({n, total, c, tipo}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const entra = spring({frame: f, fps, config: {damping: 16}});
  const texto = interpolate(f, [12, 26], [0, 1], clamp);
  const sale = interpolate(f, [T_CONSEJO - 8, T_CONSEJO], [1, 0], clamp);
  const barra = interpolate(f, [0, T_CONSEJO], [0, 1], {...clamp, easing: Easing.linear});
  const color = tipo === 'error' ? RED : CYAN;
  const etiqueta = tipo === 'error' ? `ERROR ${n}/${total}` : `CONSEJO ${n}/${total}`;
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

const Cierre: React.FC<{cta: string}> = ({cta}) => {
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
      <div style={{opacity: logo, fontFamily: font, fontWeight: 700, fontSize: 40, color: 'white', marginTop: 30}}>Marketing · Automatización · IA</div>
      <div style={{marginTop: 90, transform: `scale(${boton * pulso})`, background: CYAN, color: '#06090d', fontFamily: font, fontWeight: 900, fontSize: 56, padding: '26px 54px', borderRadius: 20, boxShadow: `0 0 60px ${CYAN}88`, textAlign: 'center', maxWidth: 900}}>
        {cta}
      </div>
    </AbsoluteFill>
  );
};

export const Consejos: React.FC<ConsejosProps> = ({gancho, destacado, consejos, cta, tipo = 'consejo'}) => (
  <AbsoluteFill>
    <Fondo />
    <Marca />
    <Sequence durationInFrames={T_GANCHO} name="Gancho">
      <Gancho texto={gancho} destacado={destacado} />
    </Sequence>
    {consejos.map((c, i) => (
      <Sequence key={i} from={T_GANCHO + i * T_CONSEJO} durationInFrames={T_CONSEJO} name={`Consejo ${i + 1}`}>
        <Tarjeta n={i + 1} total={consejos.length} c={c} tipo={tipo} />
      </Sequence>
    ))}
    <Sequence from={T_GANCHO + consejos.length * T_CONSEJO} name="Cierre">
      <Cierre cta={cta} />
    </Sequence>
  </AbsoluteFill>
);
