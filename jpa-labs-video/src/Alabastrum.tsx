// Reel promocional (muestra) para Alabastrum, tienda de especialidades gallegas en Biberist.
// Solo material real de alabastrum.ch: fotos de producto, logo y datos de su web.
// El plano 1 es un clip de IA que termina exactamente en su foto real del Baenis.
import React from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame,
} from 'remotion';

export const FPS_ALAB = 30;
export const DUR_ALAB = 600; // 20 s

const GOLD = '#d9b86c';
const CREAM = '#f4ecdc';
const SERIF = "'Cormorant', 'DejaVu Serif', serif";
const SANS = "'Montserrat', 'Inter', sans-serif";

type Bi = {de: string; es: string};
export type AlabProps = {
  kicker1: string; titulo1: Bi;
  marca2: string; dato2a: Bi; dato2b: Bi;
  titulo3: Bi; productos: {img: string; nombre: Bi}[];
  claim4: Bi; info4: Bi; web4: string;
};

// Alemán grande + español debajo, más pequeño y en dorado
const Dos: React.FC<{t: Bi; size: number; italic?: boolean; pad?: number}> = ({t, size, italic, pad = 70}) => (
  <div style={{padding: `0 ${pad}px`, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>
    <div style={{fontFamily: SERIF, fontStyle: italic ? 'italic' : 'normal', fontWeight: 500, fontSize: size, color: CREAM, lineHeight: 1.06}}>{t.de}</div>
    <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: Math.max(34, Math.round(size * 0.56)), color: GOLD, lineHeight: 1.1, marginTop: 14}}>{t.es}</div>
  </div>
);

const fuentes = `
@font-face{font-family:'Cormorant';src:url(${staticFile('alabastrum/cormorant.woff2')}) format('woff2');font-weight:300 700;font-style:normal}
@font-face{font-family:'Cormorant';src:url(${staticFile('alabastrum/cormorant-it.woff2')}) format('woff2');font-weight:300 700;font-style:italic}
@font-face{font-family:'Montserrat';src:url(${staticFile('alabastrum/montserrat.ttf')});font-weight:100 900}
`;

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const ap = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

// Texto que entra subiendo con desenfoque, como en los anuncios de lujo
const Revela: React.FC<{f: number; desde: number; hasta?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({f, desde, hasta, children, style}) => {
  const e = ap(f, desde, desde + 18);
  const s = hasta ? 1 - ap(f, hasta - 10, hasta) : 1;
  return (
    <div style={{opacity: e * s, transform: `translateY(${(1 - e) * 28}px)`, filter: `blur(${(1 - e) * 8}px)`, ...style}}>
      {children}
    </div>
  );
};

const Linea: React.FC<{f: number; desde: number; ancho?: number}> = ({f, desde, ancho = 120}) => (
  <div style={{height: 2, width: ancho * ap(f, desde, desde + 22), background: GOLD, margin: '22px auto'}} />
);

// Viñeta + grano fino para dar textura de cine
const Acabado: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,5,20,0.65) 100%)'}} />
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay',
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' seed='${f % 7}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`}} />
    </>
  );
};

// Barrido de luz dorada en diagonal
const Destello: React.FC<{f: number; desde: number; dur?: number; opacidad?: number}> = ({f, desde, dur = 28, opacidad = 0.35}) => {
  const p = interpolate(f, [desde, desde + dur], [-60, 160], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  if (f < desde || f > desde + dur) return null;
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: opacidad,
      background: `linear-gradient(115deg, transparent ${p - 18}%, rgba(255,224,160,0.9) ${p}%, transparent ${p + 18}%)`}} />
  );
};

const Foto: React.FC<{src: string; escala: number; x?: number; y?: number; transparente?: boolean}> = ({src, escala, x = 0, y = 0, transparente}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: transparente ? 'transparent' : '#0a1730'}}>
    <Img src={staticFile(src)} style={{position: 'absolute', height: '100%', left: '50%', top: 0,
      ...(transparente ? {WebkitMaskImage: 'radial-gradient(ellipse 46% 48% at 50% 50%, #000 62%, transparent 100%)', maskImage: 'radial-gradient(ellipse 46% 48% at 50% 50%, #000 62%, transparent 100%)'} : {}),
      transform: `translateX(-50%) translate(${x}px, ${y}px) scale(${escala})`, transformOrigin: '50% 50%'}} />
  </AbsoluteFill>
);

// 1 · La botella cae (clip IA que acaba en su foto real) + gancho
const Escena1: React.FC<AlabProps> = (p) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile('alabastrum/caida.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <Destello f={f} desde={78} dur={30} opacidad={0.25} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(2,6,18,0.75) 0%, rgba(2,6,18,0) 35%)', opacity: ap(f, 80, 100)}} />
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 250, textAlign: 'center'}}>
        <Revela f={f} desde={84}>
          <div style={{fontFamily: SANS, fontWeight: 600, letterSpacing: 9, fontSize: 30, color: GOLD}}>{p.kicker1}</div>
        </Revela>
        <Linea f={f} desde={90} />
        <Revela f={f} desde={94}>
          <Dos t={p.titulo1} size={112} italic />
        </Revela>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 2 · Primer plano de la etiqueta real con los datos del premio
const Escena2: React.FC<AlabProps> = (p) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 180], [1.05, 1.55], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const y = interpolate(f, [0, 180], [0, -260], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Foto src="alabastrum/baenis.jpg" escala={z} y={y} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,12,30,0.9) 0%, rgba(4,12,30,0.55) 28%, rgba(4,12,30,0) 45%)'}} />
      <Destello f={f} desde={20} dur={40} opacidad={0.3} />
      <Destello f={f} desde={110} dur={40} opacidad={0.22} />
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 170, textAlign: 'center'}}>
        <Revela f={f} desde={6}>
          <div style={{fontFamily: SANS, fontWeight: 600, letterSpacing: 9, fontSize: 28, color: GOLD}}>{p.marca2}</div>
        </Revela>
        <Linea f={f} desde={12} />
        <Revela f={f} desde={16} hasta={92}>
          <Dos t={p.dato2a} size={70} />
        </Revela>
        <div style={{position: 'absolute', top: 290, width: '100%'}}>
          <Revela f={f} desde={96}>
            <Dos t={p.dato2b} size={70} />
          </Revela>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 3 · Ráfaga de productos reales, cada uno «cae» en su sitio
const POR = 25;
const Escena3: React.FC<AlabProps> = (p) => {
  const f = useCurrentFrame();
  const i = Math.min(p.productos.length - 1, Math.floor(f / POR));
  const lf = f - i * POR;
  const caida = interpolate(lf, [0, 9], [-260, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.4))});
  const esc = interpolate(lf, [0, 9, POR], [1.18, 1.04, 1.0], {extrapolateRight: 'clamp'});
  const flash = interpolate(lf, [0, 4], [0.55, 0], {extrapolateRight: 'clamp'});
  const prod = p.productos[i];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: 'blur(18px) brightness(0.55)'}}><Foto src={prod.img} escala={1.3} /></AbsoluteFill>
      <Foto src={prod.img} escala={esc * 0.8} y={caida + 40} transparente />
      <AbsoluteFill style={{background: '#fff4dc', opacity: flash, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,12,30,0.8) 0%, rgba(4,12,30,0) 30%, rgba(4,12,30,0) 70%, rgba(4,12,30,0.85) 100%)'}} />
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 130, textAlign: 'center'}}>
        <Revela f={f} desde={0}>
          <Dos t={p.titulo3} size={58} italic pad={90} />
        </Revela>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 200}}>
        <div key={i} style={{opacity: ap(lf, 3, 10), transform: `translateY(${(1 - ap(lf, 3, 10)) * 16}px)`,
          fontFamily: SANS, fontWeight: 600, letterSpacing: 8, fontSize: 30, color: GOLD, textTransform: 'uppercase'}}>
          {prod.nombre.de}
        </div>
        <div style={{opacity: ap(lf, 5, 12), fontFamily: SERIF, fontStyle: 'italic', fontSize: 34, color: CREAM, marginTop: 8}}>{prod.nombre.es}</div>
        <div style={{display: 'flex', gap: 14, marginTop: 26}}>
          {p.productos.map((_, k) => (
            <div key={k} style={{width: k === i ? 34 : 10, height: 4, borderRadius: 2, background: k <= i ? GOLD : 'rgba(244,236,220,0.35)'}} />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 4 · Cierre con el logo real
const Escena4: React.FC<AlabProps> = (p) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 120], [1.25, 1.35]);
  const mask = interpolate(f, [8, 40], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: 'blur(14px) brightness(0.45)'}}>
        <Foto src="alabastrum/baenis.jpg" escala={z} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(10,25,55,0.2) 0%, rgba(3,8,22,0.85) 80%)'}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
        <div style={{position: 'relative', width: 820}}>
          <Img src={staticFile('alabastrum/logo_blanco.png')} style={{width: 820,
            WebkitMaskImage: `linear-gradient(90deg, #000 ${mask - 10}%, transparent ${mask + 10}%)`,
            maskImage: `linear-gradient(90deg, #000 ${mask - 10}%, transparent ${mask + 10}%)`}} />
        </div>
        <Destello f={f} desde={38} dur={30} opacidad={0.45} />
        <Linea f={f} desde={42} ancho={160} />
        <Revela f={f} desde={46}>
          <Dos t={p.claim4} size={72} italic />
        </Revela>
        <Revela f={f} desde={58}>
          <div style={{fontFamily: SANS, fontWeight: 400, letterSpacing: 2, fontSize: 28, color: CREAM, opacity: 0.85, marginTop: 34}}>{p.info4.de}</div>
          <div style={{fontFamily: SANS, fontWeight: 400, letterSpacing: 2, fontSize: 26, color: GOLD, opacity: 0.9, marginTop: 10}}>{p.info4.es}</div>
        </Revela>
        <Revela f={f} desde={68}>
          <div style={{fontFamily: SANS, fontWeight: 600, letterSpacing: 6, fontSize: 34, color: GOLD, marginTop: 44}}>{p.web4}</div>
        </Revela>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Fundido muy breve a negro entre escenas
const Corte: React.FC<{en: number}> = ({en}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [en - 5, en, en + 6], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#02060f', opacity: o, pointerEvents: 'none'}} />;
};

export const AlabastrumReel: React.FC<AlabProps> = (p) => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 8, DUR_ALAB - 30, DUR_ALAB], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#02060f'}}>
      <style>{fuentes}</style>
      <Sequence durationInFrames={150}><Escena1 {...p} /></Sequence>
      <Sequence from={150} durationInFrames={180}><Escena2 {...p} /></Sequence>
      <Sequence from={330} durationInFrames={150}><Escena3 {...p} /></Sequence>
      <Sequence from={480} durationInFrames={120}><Escena4 {...p} /></Sequence>
      <Corte en={150} /><Corte en={330} /><Corte en={480} />
      <Acabado />
      <Audio src={staticFile('alabastrum/musica.mp3')} volume={vol} />
    </AbsoluteFill>
  );
};

export const ALAB_BI: AlabProps = {
  kicker1: 'RÍAS BAIXAS · GALICIA',
  titulo1: {de: 'Galicien im Glas.', es: 'Galicia en una copa.'},
  marca2: 'BAENIS · ADEGA DO VIMBIO',
  dato2a: {de: 'Jahrgang 2022: Bester Weisswein der Castes', es: 'Añada 2022: mejor blanco de la feria Castes'},
  dato2b: {de: 'Nur ca. 2.000 Flaschen pro Jahr', es: 'Solo unas 2.000 botellas al año'},
  titulo3: {de: 'Persönlich ausgewählt bei kleinen Produzenten', es: 'Elegidos a mano de pequeños productores'},
  productos: [
    {img: 'alabastrum/acordo.jpg', nombre: {de: 'Wein', es: 'Vino'}},
    {img: 'alabastrum/sardinas.jpg', nombre: {de: 'Konserven aus den Rías', es: 'Conservas de las Rías'}},
    {img: 'alabastrum/aceite.jpg', nombre: {de: 'Olivenöl', es: 'Aceite de oliva'}},
    {img: 'alabastrum/jamon.jpg', nombre: {de: 'Schinken vom Porco Celta', es: 'Jamón de porco celta'}},
    {img: 'alabastrum/tamtum.jpg', nombre: {de: 'Tresterbrand', es: 'Aguardiente de orujo'}},
    {img: 'alabastrum/sacrapastas.jpg', nombre: {de: 'Gebäck', es: 'Galletas'}},
  ],
  claim4: {de: 'Von Galicien in die Schweiz', es: 'De Galicia a Suiza'},
  info4: {de: 'Laden in Biberist · Versand in die ganze Schweiz', es: 'Tienda en Biberist · Envíos a toda Suiza'},
  web4: 'ALABASTRUM.CH',
};
