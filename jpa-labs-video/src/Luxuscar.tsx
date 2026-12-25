// Reel de muestra para Luxuscar Zürich (alquiler de coches de lujo).
// Solo material real de luxuscar.ch: fotos de estudio, logo, eslogan «Drive Your Dream», datos de contacto y precio publicado.
// 100 % fotos reales: sin IA en la imagen. El movimiento son efectos de montaje (zoom, luz, entradas).
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';

export const DUR_LUX = 600;
const GOLD = '#d6b46a';
const WHITE = '#f5f2ea';
const SANS = "'Montserrat', 'Inter', sans-serif";
const SERIF = "'Cormorant', 'DejaVu Serif', serif";
const BG = '#07090e';

const fuentes = `
@font-face{font-family:'Cormorant';src:url(${staticFile('alabastrum/cormorant.woff2')}) format('woff2');font-weight:300 700}
@font-face{font-family:'Montserrat';src:url(${staticFile('alabastrum/montserrat.ttf')});font-weight:100 900}
`;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const ap = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

const Revela: React.FC<{f: number; desde: number; hasta?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({f, desde, hasta, children, style}) => {
  const e = ap(f, desde, desde + 14);
  const s = hasta ? 1 - ap(f, hasta - 8, hasta) : 1;
  return <div style={{opacity: e * s, transform: `translateY(${(1 - e) * 24}px)`, filter: `blur(${(1 - e) * 6}px)`, ...style}}>{children}</div>;
};

// Alemán principal + inglés debajo
const Dos: React.FC<{de: string; en: string; size: number; serif?: boolean}> = ({de, en, size, serif}) => (
  <div style={{textAlign: 'center', textShadow: '0 4px 24px rgba(0,0,0,0.8)'}}>
    <div style={{fontFamily: serif ? SERIF : SANS, fontWeight: serif ? 500 : 700, fontSize: size, color: WHITE, letterSpacing: serif ? 0 : 1, lineHeight: 1.05}}>{de}</div>
    <div style={{fontFamily: SANS, fontWeight: 500, fontSize: Math.max(26, size * 0.42), color: GOLD, letterSpacing: 3, marginTop: 12, textTransform: 'uppercase'}}>{en}</div>
  </div>
);

const Acabado: React.FC = () => (
  <>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.7) 100%)'}} />
  </>
);

// 1 · Apertura: su foto real del Huracán aparece desde la oscuridad con un barrido de luz
const Escena1: React.FC = () => {
  const f = useCurrentFrame();
  const luz = interpolate(f, [0, 40], [0.05, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const z = interpolate(f, [0, 150], [1.12, 0.98], {easing: Easing.out(Easing.cubic)});
  const barrido = interpolate(f, [30, 70], [-30, 130], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #1a2232 0%, #0b0f17 55%, #05070b 100%)', opacity: luz}} />
      <Img src={staticFile('luxuscar/huracan.jpg')} style={{position: 'absolute', width: 1180, left: '50%', top: '46%',
        transform: `translate(-50%, -50%) scale(${z})`, filter: `brightness(${luz}) contrast(1.08)`,
        WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 70%, transparent 100%)',
        maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 70%, transparent 100%)'}} />
      {f > 30 && f < 70 && (
        <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.45,
          background: `linear-gradient(105deg, transparent ${barrido - 14}%, rgba(255,240,210,0.9) ${barrido}%, transparent ${barrido + 14}%)`}} />
      )}
      <Acabado />
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 170}}>
        <Revela f={f} desde={10}>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: 12, color: GOLD}}>LUXUSCAR · ZÜRICH</div>
        </Revela>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 270}}>
        <Revela f={f} desde={60}>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 124, color: WHITE, textShadow: '0 6px 30px rgba(0,0,0,0.8)'}}>Drive Your Dream.</div>
        </Revela>
        <Revela f={f} desde={76}>
          <div style={{textAlign: 'center', marginTop: 18}}>
            <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 4, color: WHITE}}>LUXUSAUTOS & SPORTWAGEN MIETEN</div>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 26, letterSpacing: 4, color: GOLD, marginTop: 10}}>LUXURY & SUPERCAR RENTAL</div>
          </div>
        </Revela>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 2 · Detalles reales en cortes rápidos con «golpe» de zoom
const DETALLES = ['det_freno', 'det_faro_g63', 'det_ferrari', 'det_rolls', 'det_rueda_rr', 'det_volante_amg', 'det_asiento_ferrari'];
const POR_D = 15;
const Escena2: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(DETALLES.length - 1, Math.floor(f / POR_D));
  const lf = f - i * POR_D;
  const z = interpolate(lf, [0, 4, POR_D], [1.35, 1.12, 1.04], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const rot = i % 2 ? -2 : 2;
  const flash = interpolate(lf, [0, 3], [0.6, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      <Img src={staticFile(`luxuscar/${DETALLES[i]}.jpg`)} style={{position: 'absolute', height: '100%', left: '50%', top: 0,
        transform: `translateX(-50%) scale(${z}) rotate(${interpolate(lf, [0, POR_D], [rot, 0])}deg)`}} />
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <Acabado />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.6) 25%, rgba(0,0,0,0) 45%)'}} />
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 300}}>
        <Revela f={f} desde={2}>
          <Dos de="Jedes Detail zählt." en="Every detail matters" size={92} serif />
        </Revela>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 3 · Desfile de la flota: cada coche entra con estela de movimiento
type Coche = {img: string; nombre: string; extra?: {de: string; en: string}};
const FLOTA: Coche[] = [
  {img: 'urus_negro', nombre: 'Lamborghini Urus'},
  {img: 'urus_verde', nombre: 'Lamborghini Urus SE'},
  {img: 'g63', nombre: 'Mercedes-AMG G63', extra: {de: 'ab CHF 750 / 24h · ohne Kaution', en: 'from CHF 750 / 24h · no deposit'}},
  {img: 'ferrari', nombre: 'Ferrari 488 Spider'},
  {img: 'maybach', nombre: 'Mercedes-Maybach S680'},
  {img: 'bentley', nombre: 'Bentley Bentayga S'},
  {img: 'range', nombre: 'Range Rover LWB'},
];
const POR_C = 32;
const Escena3: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(FLOTA.length - 1, Math.floor(f / POR_C));
  const lf = f - i * POR_C;
  const c = FLOTA[i];
  const dir = i % 2 ? -1 : 1;
  const x = interpolate(lf, [0, 9], [dir * 1100, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const vel = Math.abs(interpolate(lf, [0, 9], [1, 0], {extrapolateRight: 'clamp'}));
  const z = interpolate(lf, [0, POR_C], [1.0, 1.08]);
  const salida = interpolate(lf, [POR_C - 4, POR_C], [0, -dir * 260], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  const foto = (dx: number, op: number) => (
    <Img src={staticFile(`luxuscar/${c.img}.jpg`)} style={{position: 'absolute', width: 1500, left: '50%', top: '50%', opacity: op,
      transform: `translate(-50%, -50%) translateX(${x + salida + dx}px) scale(${z})`,
      WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 70%, transparent 100%)',
      maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 70%, transparent 100%)'}} />
  );
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #1a2232 0%, #0b0f17 55%, #05070b 100%)', overflow: 'hidden'}}>
      {vel > 0.05 && [3, 2, 1].map((k) => foto(dir * k * 70 * vel, 0.18 * vel))}
      {foto(0, 1)}
      <Acabado />
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 210}}>
        <Revela f={f} desde={0}>
          <Dos de="Unsere Flotte" en="Our fleet" size={84} serif />
        </Revela>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 330}}>
        <div key={i} style={{opacity: ap(lf, 6, 13), transform: `translateY(${(1 - ap(lf, 6, 13)) * 18}px)`, textAlign: 'center'}}>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 52, color: WHITE, letterSpacing: 1}}>{c.nombre}</div>
          {c.extra && (
            <>
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 34, color: GOLD, marginTop: 16}}>{c.extra.de}</div>
              <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 26, color: WHITE, opacity: 0.8, marginTop: 6}}>{c.extra.en}</div>
            </>
          )}
        </div>
        <div style={{display: 'flex', gap: 12, marginTop: 28}}>
          {FLOTA.map((_, k) => <div key={k} style={{width: k === i ? 34 : 10, height: 4, borderRadius: 2, background: k <= i ? GOLD : 'rgba(255,255,255,0.3)'}} />)}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 4 · Cierre con logo real y datos de contacto reales
const Escena4: React.FC = () => {
  const f = useCurrentFrame();
  const brillo = interpolate(f, [10, 40], [-40, 140], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill style={{filter: 'blur(16px) brightness(0.35)'}}>
        <Img src={staticFile('luxuscar/huracan.jpg')} style={{position: 'absolute', height: '100%', left: '50%', transform: `translateX(-50%) scale(${interpolate(f, [0, 120], [1.1, 1.2])})`}} />
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 120}}>
        <div style={{position: 'relative', opacity: ap(f, 0, 14), transform: `scale(${interpolate(ap(f, 0, 20), [0, 1], [0.92, 1])})`}}>
          <Img src={staticFile('luxuscar/logo.png')} style={{width: 760, display: 'block', filter: 'drop-shadow(0 8px 30px rgba(0,0,0,0.8))'}} />
          <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen',
            background: `linear-gradient(110deg, transparent ${brillo - 12}%, rgba(255,236,180,0.85) ${brillo}%, transparent ${brillo + 12}%)`,
            WebkitMaskImage: `url(${staticFile('luxuscar/logo.png')})`, WebkitMaskSize: '100% 100%',
            maskImage: `url(${staticFile('luxuscar/logo.png')})`, maskSize: '100% 100%'}} />
        </div>
        <Revela f={f} desde={22} style={{marginTop: 44}}>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 80, color: WHITE}}>Drive Your Dream.</div>
        </Revela>
        <Revela f={f} desde={32} style={{marginTop: 34}}>
          <Dos de="Ohne Kaution · Übergabe in Spreitenbach" en="No deposit · Handover near Zurich" size={36} />
        </Revela>
        <Revela f={f} desde={44} style={{marginTop: 46}}>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: GOLD, letterSpacing: 2, textAlign: 'center'}}>WhatsApp +41 76 447 76 76</div>
          <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 32, color: WHITE, letterSpacing: 6, marginTop: 14, textAlign: 'center'}}>LUXUSCAR.CH</div>
        </Revela>
        <Revela f={f} desde={56} style={{marginTop: 40}}>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 24, color: WHITE, opacity: 0.75, letterSpacing: 5}}>10 JAHRE · 10 YEARS · SINCE 2016</div>
        </Revela>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Corte: React.FC<{en: number; blanco?: boolean}> = ({en, blanco}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [en - 3, en, en + 5], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: blanco ? '#fff' : '#000', opacity: o * (blanco ? 0.7 : 1)}} />;
};

export const LuxuscarReel: React.FC = () => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 6, DUR_LUX - 24, DUR_LUX], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: BG}}>
      <style>{fuentes}</style>
      <Sequence durationInFrames={150}><Escena1 /></Sequence>
      <Sequence from={150} durationInFrames={105}><Escena2 /></Sequence>
      <Sequence from={255} durationInFrames={225}><Escena3 /></Sequence>
      <Sequence from={480} durationInFrames={120}><Escena4 /></Sequence>
      <Corte en={150} blanco /><Corte en={255} /><Corte en={480} />
      <Audio src={staticFile('luxuscar/musica.mp3')} volume={vol} />
    </AbsoluteFill>
  );
};
