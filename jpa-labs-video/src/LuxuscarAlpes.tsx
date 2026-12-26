// Reel de muestra para Luxuscar Zürich: sus coches en los Alpes suizos.
// Los coches se han recreado con IA a partir de sus fotos reales; el paisaje es IA.
// Logo, eslogan, precio y contacto son los de luxuscar.ch.
// Música a 100 BPM: un compás son 72 fotogramas y el golpe fuerte cae en el 72.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';

export const DUR_LUX_ALPES = 588;
const C = 72;
const FIN = C * 6;
const ORO = '#e3c37c';
const BLANCO = '#fbf8f1';
const SANS = "'Montserrat', sans-serif";
const SERIF = "'Cormorant', serif";
const GRADO = 'contrast(1.05) saturate(1.04)';
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ap = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...lim, easing: Easing.bezier(0.22, 1, 0.36, 1)});
const r = (n: string) => staticFile(`luxuscar-alpes/${n}`);

const Aparece: React.FC<{f: number; en: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({f, en, dur = 9999, children, style}) => {
  const e = ap(f, en, en + 20);
  return <div style={{opacity: e * (1 - ap(f, dur - 8, dur)), transform: `translateY(${(1 - e) * 24}px)`, filter: `blur(${(1 - e) * 7}px)`, textAlign: 'center', ...style}}>{children}</div>;
};
const sombra = '0 2px 6px rgba(0,0,0,.55), 0 6px 40px rgba(0,0,0,.75)';
const Titular: React.CSSProperties = {fontFamily: SERIF, fontWeight: 600, fontSize: 108, lineHeight: 1.02, color: BLANCO, textShadow: sombra};
const Sub: React.CSSProperties = {fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: 4, color: ORO, textShadow: sombra, marginTop: 16};
const Texto: React.FC<{f: number; de: string; en: string; italica?: boolean; dur?: number}> = ({f, de, en, italica, dur = C}) => (
  <div style={{position: 'absolute', left: 50, right: 50, top: 1470}}>
    <Aparece f={f} en={4} dur={dur} style={{...Titular, fontStyle: italica ? 'italic' : 'normal'}}>{de}</Aparece>
    <Aparece f={f} en={11} dur={dur} style={Sub}>{en}</Aparece>
  </div>
);
const Velo: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,10,16,.72) 0%, rgba(8,10,16,.4) 16%, rgba(8,10,16,0) 32%, rgba(8,10,16,0) 60%, rgba(8,10,16,.72) 84%, rgba(8,10,16,.85) 100%)'}} />;

const Clip: React.FC<{src: string; vel: number; desde?: number; sube?: number; de: string; en: string; italica?: boolean}> = ({src, vel, desde = 0, sube = 0, de, en, italica}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo src={r(src)} muted startFrom={desde} playbackRate={vel} style={{width: '100%', height: '100%', objectFit: 'cover', filter: GRADO, transformOrigin: '50% 0%', transform: `translateY(${-sube}px) scale(${1 + sube / 1920})`}} />
      <Velo />
      <Texto f={f} de={de} en={en} italica={italica} />
    </AbsoluteFill>
  );
};
const Foto: React.FC<{src: string; z: [number, number]; y?: [number, number]; de: string; en: string; origen?: string}> = ({src, z, de, en, origen = '50% 60%'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Img src={r(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: GRADO, transformOrigin: origen, transform: `scale(${interpolate(f, [0, C], z)})`}} />
      <Velo />
      <Texto f={f} de={de} en={en} />
    </AbsoluteFill>
  );
};

const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const brillo = interpolate(f, [12, 48], [-40, 140], lim);
  const logo = `url(${staticFile('luxuscar/logo.png')})`;
  return (
    <AbsoluteFill style={{background: '#07090e', overflow: 'hidden'}}>
      <Img src={r('duo.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(14px) brightness(.42)', transform: `scale(${interpolate(f, [0, 156], [1.08, 1.16])})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(5,7,11,.45) 0%, rgba(5,7,11,.8) 100%)'}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 130}}>
        <div style={{position: 'relative', opacity: ap(f, 0, 14), transform: `scale(${0.93 + 0.07 * ap(f, 0, 24)})`}}>
          <Img src={staticFile('luxuscar/logo.png')} style={{width: 780, display: 'block', filter: 'drop-shadow(0 8px 30px rgba(0,0,0,.8))'}} />
          <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', background: `linear-gradient(110deg, transparent ${brillo - 12}%, rgba(255,236,180,.85) ${brillo}%, transparent ${brillo + 12}%)`, WebkitMaskImage: logo, WebkitMaskSize: '100% 100%', maskImage: logo, maskSize: '100% 100%'}} />
        </div>
        <Aparece f={f} en={12} style={{...Titular, fontStyle: 'italic', fontWeight: 500, fontSize: 92, marginTop: 40}}>Drive Your Dream.</Aparece>
        <Aparece f={f} en={20} style={{marginTop: 44}}>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 34, color: BLANCO}}>Ohne Kaution · Übergabe in Spreitenbach</div>
          <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 27, color: ORO, marginTop: 10}}>No deposit · Handover near Zurich</div>
        </Aparece>
        <Aparece f={f} en={28} style={{marginTop: 60}}>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 48, color: ORO, letterSpacing: 1}}>WhatsApp +41 76 447 76 76</div>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 36, color: BLANCO, letterSpacing: 6, marginTop: 18}}>LUXUSCAR.CH</div>
        </Aparece>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const LuxuscarAlpes: React.FC = () => {
  const f = useCurrentFrame();
  const negro = Math.max(interpolate(f, [0, 16], [1, 0], lim), ...[C, FIN].map((c) => interpolate(f, [c - 5, c - 1, c, c + 5], [0, 1, 1, 0], lim)));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{`
@font-face{font-family:'Montserrat';src:url(${staticFile('alabastrum/montserrat.ttf')});font-weight:100 900}
@font-face{font-family:'Cormorant';src:url(${staticFile('alabastrum/cormorant.woff2')}) format('woff2');font-weight:300 700;font-style:normal}
@font-face{font-family:'Cormorant';src:url(${staticFile('alabastrum/cormorant-it.woff2')}) format('woff2');font-weight:300 700;font-style:italic}`}</style>
      <Sequence durationInFrames={C}><Foto src="detalle.jpg" z={[1.09, 1]} origen="50% 0%" de="Die Alpen warten." en="The Alps are waiting" /></Sequence>
      <Sequence from={C} durationInFrames={C}><Clip src="duo.mp4" vel={1.45} de="Drive Your Dream." en="Luxusautos & Sportwagen mieten" italica /></Sequence>
      <Sequence from={C * 2} durationInFrames={C}><Clip src="ferrari.mp4" vel={1} de="Ferrari 488 Spider" en="Offen durch die Berge · Top down" /></Sequence>
      <Sequence from={C * 3} durationInFrames={C}><Clip src="huracan.mp4" vel={1} de="Lamborghini Huracán" en="Pure Emotion" /></Sequence>
      <Sequence from={C * 4} durationInFrames={C}><Clip src="g63.mp4" vel={1} desde={42} sube={190} de="Mercedes-AMG G63" en="ab CHF 750 / 24h · ohne Kaution" /></Sequence>
      <Sequence from={C * 5} durationInFrames={C}><Foto src="urus.jpg" z={[1.06, 1.16]} origen="50% 100%" de="Lamborghini Urus SE" en="Jede Fahrt ein Erlebnis" /></Sequence>
      <Sequence durationInFrames={FIN}>
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 215}}>
          <Img src={staticFile('luxuscar/logo.png')} style={{width: 500, opacity: ap(f, 10, 34), filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.7)) drop-shadow(0 6px 26px rgba(0,0,0,.7))'}} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={FIN}><Cierre /></Sequence>
      <AbsoluteFill style={{background: '#000', opacity: negro}} />
      <Audio src={r('musica.mp3')} startFrom={C} volume={interpolate(f, [DUR_LUX_ALPES - 20, DUR_LUX_ALPES], [1, 0], lim)} />
    </AbsoluteFill>
  );
};
