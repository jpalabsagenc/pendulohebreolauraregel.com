// Reel propio de JPA LABS para vender el servicio de vídeo a concesionarios, alquiler y detailing.
// Todos los coches son imágenes y clips generados con IA (se dice en el propio vídeo). Nada de clientes.
// La música va a 120 BPM: los cortes caen en múltiplos de 15 fotogramas.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';

export const DUR_PROMO = 600;
type T = {
  acento: string; g1: string; g2: string; ritmo: string[]; marca: string; marcaSub: string; para: string[]; paraSub: string;
  giro1: string; giro2: string; giro3: string; cta: string; palabra: string; ctaSub: string; servicios: string;
};
export const PROMO: Record<'es' | 'de', T> = {
  es: {
    acento: '#00D9FF', g1: 'Tu coche es de lujo.', g2: '¿Y tu vídeo?', ritmo: ['Por fuera.', 'Por dentro.', 'Cada detalle.'],
    marca: 'Vídeos con nivel de anuncio', marcaSub: 'para tu Instagram', para: ['Concesionarios', 'Alquiler de coches', 'Detailing'], paraSub: 'en toda Suiza',
    giro1: 'Ningún coche de este vídeo es real.', giro2: 'Está hecho con IA.', giro3: 'Imagínate con los tuyos.',
    cta: 'Comenta', palabra: 'VIDEO', ctaSub: 'y te preparo uno de muestra', servicios: 'Grabación · Edición · IA',
  },
  de: {
    acento: '#FFC145', g1: 'Dein Auto ist Luxus.', g2: 'Und dein Video?', ritmo: ['Von aussen.', 'Von innen.', 'Jedes Detail.'],
    marca: 'Videos wie aus der Werbung', marcaSub: 'für dein Instagram', para: ['Autohäuser', 'Autovermietung', 'Detailing'], paraSub: 'in der ganzen Schweiz',
    giro1: 'Kein Auto in diesem Video ist echt.', giro2: 'Alles mit KI erstellt.', giro3: 'Stell dir das mit deinen vor.',
    cta: 'Kommentiere', palabra: 'VIDEO', ctaSub: 'und ich mache dir ein Muster', servicios: 'Dreh · Schnitt · KI',
  },
};

const SANS = "'Montserrat', sans-serif";
const img = (n: string) => staticFile(`promo-coches/${n}.jpg`);
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ap = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...lim, easing: Easing.bezier(0.22, 1, 0.36, 1)});

const Sombra: React.FC<{abajo?: boolean}> = ({abajo = true}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 58%, rgba(0,0,0,${abajo ? 0.75 : 0.3}) 100%)`}} />
);
// Texto que sube desde detrás de una máscara
const Linea: React.FC<{f: number; en: number; size: number; color?: string; peso?: number; children: React.ReactNode}> = ({f, en, size, color = 'white', peso = 800, children}) => (
  <div style={{overflow: 'hidden', padding: '6px 0 14px'}}>
    <div style={{fontFamily: SANS, fontWeight: peso, fontSize: size, lineHeight: 1.12, color, textAlign: 'center', letterSpacing: -0.5,
      transform: `translateY(${(1 - ap(f, en, en + 12)) * 120}%)`, textShadow: '0 4px 30px rgba(0,0,0,.7)'}}>{children}</div>
  </div>
);
const Bloque: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <div style={{position: 'absolute', left: 80, right: 80, top: y}}>{children}</div>
);
const Clip: React.FC<{src: string; vel?: number}> = ({src, vel = 1}) => {
  const f = useCurrentFrame();
  return <OffthreadVideo src={staticFile(`promo-coches/${src}.mp4`)} muted playbackRate={vel}
    style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${interpolate(f, [0, 5], [1.12, 1], {...lim, easing: Easing.out(Easing.cubic)})})`}} />;
};
const Plena: React.FC<{src: string; z: [number, number]; dur: number; x?: number; brillo?: number}> = ({src, z, dur, x = 0, brillo = 1}) => {
  const f = useCurrentFrame();
  return <Img src={img(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(${brillo})`,
    transform: `translateX(${interpolate(f, [0, dur], [x, -x])}px) scale(${interpolate(f, [0, dur], z, {easing: Easing.out(Easing.quad)})})`}} />;
};

const Gancho: React.FC<{t: T}> = ({t}) => {
  const f = useCurrentFrame();
  // El faro parpadea y se enciende
  const luz = interpolate(f, [0, 3, 6, 9, 12, 16, 30], [0.35, 0.9, 0.3, 1.05, 0.45, 1, 1], lim);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Plena src="det_faro" z={[1.25, 1.05]} dur={60} brillo={luz} />
      <Sombra />
      <Bloque y={250}><Linea f={f + 12} en={0} size={88}>{t.g1}</Linea></Bloque>
    </AbsoluteFill>
  );
};

const RITMO = ['det_llanta', 'det_motor', 'int_aventador', 'int_rolls', 'det_rolls', 'int_urus'];
const Ritmo: React.FC<{t: T}> = ({t}) => {
  const f = useCurrentFrame();
  const i = Math.min(5, Math.floor(f / 15));
  const k = Math.floor(i / 2);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Sequence key={i} from={i * 15} durationInFrames={15} layout="none">
        <AbsoluteFill><Plena src={RITMO[i]} z={i % 2 ? [1.05, 1.18] : [1.28, 1.08]} dur={15} x={i % 2 ? 18 : -18} /></AbsoluteFill>
      </Sequence>
      <Sombra />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,.75) 0%, rgba(0,0,0,.6) 32%, rgba(0,0,0,0) 50%)'}} />
      <Bloque y={1330}><Linea key={k} f={f - k * 30} en={0} size={100}>{t.ritmo[k]}</Linea></Bloque>
    </AbsoluteFill>
  );
};

const Giro: React.FC<{t: T}> = ({t}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Plena src="trio" z={[1.22, 1.06]} dur={90} />
      <Sombra />
      <Bloque y={215}><Linea f={f} en={2} size={84}>{t.giro1}</Linea></Bloque>
      <Bloque y={1290}>
        <Linea f={f} en={28} size={84} color={t.acento}>{t.giro2}</Linea>
        <Linea f={f} en={52} size={56} peso={600}>{t.giro3}</Linea>
      </Bloque>
    </AbsoluteFill>
  );
};

const Cierre: React.FC<{t: T}> = ({t}) => {
  const f = useCurrentFrame();
  const golpe = 1 + 0.07 * interpolate(f, [30, 33, 46], [0, 1, 0], lim);
  return (
    <AbsoluteFill style={{background: '#05070a'}}>
      <AbsoluteFill style={{filter: 'blur(14px) brightness(.38)'}}><Plena src="aventador_atras" z={[1.2, 1.3]} dur={90} /></AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 200}}>
        <Linea f={f} en={0} size={150} peso={900}>JPA <span style={{color: t.acento}}>LABS</span></Linea>
        <Linea f={f} en={5} size={38} peso={600}>{t.servicios}</Linea>
        <div style={{height: 90}} />
        <Linea f={f} en={9} size={60} peso={600}>{t.cta}</Linea>
        <div style={{opacity: ap(f, 11, 20), transform: `scale(${(0.85 + 0.15 * ap(f, 11, 22)) * golpe})`, background: t.acento, color: '#05070a', fontFamily: SANS, fontWeight: 900,
          fontSize: 116, padding: '16px 70px', borderRadius: 26, boxShadow: `0 0 80px ${t.acento}55`, margin: '10px 0 22px'}}>{t.palabra}</div>
        <Linea f={f} en={15} size={48} peso={600}>{t.ctaSub}</Linea>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ConTexto: React.FC<{clip: string; vel?: number; children: (f: number) => React.ReactNode}> = ({clip, vel = 1.3, children}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: '#000'}}><Clip src={clip} vel={vel} /><Sombra />{children(f)}</AbsoluteFill>;
};

export const PromoCoches: React.FC<{idioma: 'es' | 'de'}> = ({idioma}) => {
  const t = PROMO[idioma];
  const f = useCurrentFrame();
  const flash = [60, 150, 240, 330, 420, 510].reduce((m, c) => Math.max(m, interpolate(f, [c - 1, c, c + 6], [0, 0.55, 0], lim)), 0);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{`@font-face{font-family:'Montserrat';src:url(${staticFile('alabastrum/montserrat.ttf')});font-weight:100 900}`}</style>
      <Sequence durationInFrames={60}><Gancho t={t} /></Sequence>
      <Sequence from={60} durationInFrames={90}><ConTexto clip="aventador">{(g) => <Bloque y={1320}><Linea f={g} en={0} size={104} color={t.acento} peso={900}>{t.g2}</Linea></Bloque>}</ConTexto></Sequence>
      <Sequence from={150} durationInFrames={90}><Ritmo t={t} /></Sequence>
      <Sequence from={240} durationInFrames={90}><ConTexto clip="urus">{(g) => <Bloque y={1320}><Linea f={g} en={3} size={84}>{t.marca}</Linea><Linea f={g} en={12} size={56} peso={600} color={t.acento}>{t.marcaSub}</Linea></Bloque>}</ConTexto></Sequence>
      <Sequence from={330} durationInFrames={90}><ConTexto clip="rolls" vel={1.05}>{(g) => <Bloque y={1330}><Linea key={Math.floor(g / 30)} f={g % 30} en={0} size={92}>{t.para[Math.min(2, Math.floor(g / 30))]}</Linea><Linea f={g} en={6} size={52} peso={600} color={t.acento}>{t.paraSub}</Linea></Bloque>}</ConTexto></Sequence>
      <Sequence from={420} durationInFrames={90}><Giro t={t} /></Sequence>
      <Sequence from={510} durationInFrames={90}><Cierre t={t} /></Sequence>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <Audio src={staticFile('promo-coches/musica.mp3')} startFrom={1} volume={interpolate(f, [DUR_PROMO - 15, DUR_PROMO], [1, 0], lim)} />
    </AbsoluteFill>
  );
};
