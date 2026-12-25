// Reel propio de JPA LABS para el servicio de vídeo del sector del automóvil.
// Los coches son imágenes y clips generados con IA; no son de ningún cliente.
// La música va a 120 BPM: los cortes caen en múltiplos de 15 fotogramas.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';

export const DUR_PROMO = 600;
type T = {g1: string; g2: string; serv: string; servSub: string; para: string; fin1: string; fin2: string; cierre: string; contacto: string};
export const PROMO: Record<'es' | 'de', T> = {
  es: {
    g1: 'Hay coches que\nno se explican.', g2: 'Se muestran.', serv: 'Producción de vídeo', servSub: 'para el sector del automóvil',
    para: 'Concesionarios  ·  Alquiler  ·  Detailing', fin1: 'Tus coches,', fin2: 'a la altura de tu marca.', cierre: 'Producción de vídeo  ·  Suiza', contacto: 'Escríbenos por mensaje',
  },
  de: {
    g1: 'Manche Autos muss\nman nicht erklären.', g2: 'Man muss sie zeigen.', serv: 'Videoproduktion', servSub: 'für die Automobilbranche',
    para: 'Autohäuser  ·  Vermietung  ·  Detailing', fin1: 'Deine Autos,', fin2: 'auf dem Niveau deiner Marke.', cierre: 'Videoproduktion  ·  Schweiz', contacto: 'Schreib uns eine Nachricht',
  },
};

const SANS = "'Montserrat', sans-serif";
const SERIF = "'Cormorant', serif";
const ORO = '#d9c08a';
const BLANCO = '#f6f3ec';
const GRADO = 'contrast(1.06) saturate(.86)';
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ap = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...lim, easing: Easing.bezier(0.22, 1, 0.36, 1)});

// Aparición suave: sube un poco, se enfoca y las letras se asientan
const Aparece: React.FC<{f: number; en: number; dur: number; children: React.ReactNode; style?: React.CSSProperties}> = ({f, en, dur, children, style}) => {
  const e = ap(f, en, en + 22);
  const s = 1 - ap(f, dur - 9, dur);
  return <div style={{opacity: e * s, transform: `translateY(${(1 - e) * 26}px)`, filter: `blur(${(1 - e) * 8}px)`, textAlign: 'center', whiteSpace: 'pre-line', ...style}}>{children}</div>;
};
const Titular: React.CSSProperties = {fontFamily: SERIF, fontWeight: 500, fontSize: 112, lineHeight: 1.04, color: BLANCO, textShadow: '0 4px 40px rgba(0,0,0,.8)'};
const Pequeno: React.CSSProperties = {fontFamily: SANS, fontWeight: 500, fontSize: 31, letterSpacing: 5, textTransform: 'uppercase', color: ORO, textShadow: '0 2px 20px rgba(0,0,0,.9)', lineHeight: 1.5};
const Filete: React.FC<{f: number; en: number; dur: number}> = ({f, en, dur}) => (
  <div style={{width: 150 * ap(f, en, en + 24) * (1 - ap(f, dur - 9, dur)), height: 2, background: ORO, margin: '30px auto'}} />
);
const Bloque: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => <div style={{position: 'absolute', left: 60, right: 60, top: y}}>{children}</div>;
const Velo: React.FC = () => (
  <>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 56%, rgba(0,0,0,.8) 88%)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)'}} />
  </>
);
const Foto: React.FC<{src: string; z: [number, number]; dur: number; luz?: number}> = ({src, z, dur, luz = 1}) => {
  const f = useCurrentFrame();
  return <Img src={staticFile(`promo-coches/${src}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `${GRADO} brightness(${luz})`, transform: `scale(${interpolate(f, [0, dur], z)})`}} />;
};
const Plano: React.FC<{clip: string; vel: number; children: (f: number) => React.ReactNode}> = ({clip, vel, children}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile(`promo-coches/${clip}.mp4`)} muted playbackRate={vel} style={{width: '100%', height: '100%', objectFit: 'cover', filter: GRADO}} />
      <Velo />
      {children(f)}
    </AbsoluteFill>
  );
};

const Apertura: React.FC<{t: T}> = ({t}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Foto src="det_faro" z={[1.16, 1.06]} dur={60} luz={interpolate(f, [0, 34], [0.4, 1], {...lim, easing: Easing.inOut(Easing.cubic)})} />
      <Velo />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,0) 30%)'}} />
      <Bloque y={185}><Aparece f={f + 16} en={0} dur={76} style={Titular}>{t.g1}</Aparece></Bloque>
    </AbsoluteFill>
  );
};

// Detalles sin texto: el producto habla solo
const DET = ['det_llanta', 'int_aventador', 'det_rolls', 'int_rolls', 'det_escudo', 'int_urus'];
const Detalles: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {DET.map((d, i) => (
      <Sequence key={d} from={i * 15} durationInFrames={15}><Foto src={d} z={i % 2 ? [1.04, 1.1] : [1.12, 1.06]} dur={15} /></Sequence>
    ))}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,.6) 100%)'}} />
  </AbsoluteFill>
);

const Trio: React.FC<{t: T}> = ({t}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Foto src="trio" z={[1.14, 1.05]} dur={90} />
      <Velo />
      <Bloque y={1290}>
        <Aparece f={f} en={4} dur={90} style={Titular}>{t.fin1}</Aparece>
        <Aparece f={f} en={18} dur={90} style={{...Titular, fontStyle: 'italic', fontSize: 84, color: ORO}}>{t.fin2}</Aparece>
      </Bloque>
    </AbsoluteFill>
  );
};

const Cierre: React.FC<{t: T}> = ({t}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      <AbsoluteFill style={{filter: 'blur(18px) brightness(.28)'}}><Foto src="aventador_atras" z={[1.15, 1.22]} dur={90} /></AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', paddingBottom: 120}}>
        <Aparece f={f} en={0} dur={999} style={{fontFamily: SANS, fontWeight: 600, fontSize: 104, letterSpacing: 16, color: BLANCO, paddingLeft: 16}}>JPA LABS</Aparece>
        <Filete f={f} en={8} dur={999} />
        <Aparece f={f} en={12} dur={999} style={{...Pequeno, color: BLANCO}}>{t.cierre}</Aparece>
        <div style={{height: 120}} />
        <Aparece f={f} en={22} dur={999} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 64, color: ORO}}>{t.contacto}</Aparece>
        <Aparece f={f} en={28} dur={999} style={{fontFamily: SANS, fontWeight: 500, fontSize: 38, letterSpacing: 2, color: BLANCO, marginTop: 14}}>@jpalabsagency</Aparece>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const PromoCoches: React.FC<{idioma: 'es' | 'de'}> = ({idioma}) => {
  const t = PROMO[idioma];
  const f = useCurrentFrame();
  const negro = [60, 150, 240, 330, 420, 510].reduce((m, c) => Math.max(m, interpolate(f, [c - 5, c - 1, c, c + 5], [0, 1, 1, 0], lim)), 0);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{`
@font-face{font-family:'Montserrat';src:url(${staticFile('alabastrum/montserrat.ttf')});font-weight:100 900}
@font-face{font-family:'Cormorant';src:url(${staticFile('alabastrum/cormorant.woff2')}) format('woff2');font-weight:300 700;font-style:normal}
@font-face{font-family:'Cormorant';src:url(${staticFile('alabastrum/cormorant-it.woff2')}) format('woff2');font-weight:300 700;font-style:italic}`}</style>
      <Sequence durationInFrames={60}><Apertura t={t} /></Sequence>
      <Sequence from={60} durationInFrames={90}><Plano clip="aventador" vel={1.25}>{(g) => <Bloque y={1330}><Aparece f={g} en={6} dur={90} style={{...Titular, fontStyle: 'italic'}}>{t.g2}</Aparece></Bloque>}</Plano></Sequence>
      <Sequence from={150} durationInFrames={90}><Detalles /></Sequence>
      <Sequence from={240} durationInFrames={90}><Plano clip="urus" vel={1.25}>{(g) => <Bloque y={1310}><Aparece f={g} en={6} dur={90} style={Titular}>{t.serv}</Aparece><Filete f={g} en={14} dur={90} /><Aparece f={g} en={18} dur={90} style={Pequeno}>{t.servSub}</Aparece></Bloque>}</Plano></Sequence>
      <Sequence from={330} durationInFrames={90}><Plano clip="rolls" vel={1}>{(g) => <Bloque y={1430}><Aparece f={g} en={8} dur={90} style={{...Pequeno, fontSize: 34, letterSpacing: 1.5, color: BLANCO, whiteSpace: 'nowrap'}}>{t.para}</Aparece></Bloque>}</Plano></Sequence>
      <Sequence from={420} durationInFrames={90}><Trio t={t} /></Sequence>
      <Sequence from={510} durationInFrames={90}><Cierre t={t} /></Sequence>
      <AbsoluteFill style={{background: '#000', opacity: negro}} />
      <Audio src={staticFile('promo-coches/musica.mp3')} startFrom={1} volume={interpolate(f, [DUR_PROMO - 20, DUR_PROMO], [1, 0], lim)} />
    </AbsoluteFill>
  );
};

// Portadas: el texto y el coche quedan dentro del recorte 3:4 de la cuadrícula del perfil
const PORTADA = {
  es: {foto: 'aventador', arriba: 'Producción de vídeo', a: 'Tus coches,', b: 'a la altura de tu marca.', abajo: 'Concesionarios  ·  Alquiler  ·  Detailing'},
  de: {foto: 'rolls', arriba: 'Videoproduktion', a: 'Deine Autos,', b: 'auf dem Niveau\ndeiner Marke.', abajo: 'Autohäuser  ·  Vermietung  ·  Detailing'},
};
export const PortadaCoches: React.FC<{idioma: 'es' | 'de'}> = ({idioma}) => {
  const p = PORTADA[idioma];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{`
@font-face{font-family:'Montserrat';src:url(${staticFile('alabastrum/montserrat.ttf')});font-weight:100 900}
@font-face{font-family:'Cormorant';src:url(${staticFile('alabastrum/cormorant.woff2')}) format('woff2');font-weight:300 700;font-style:normal}
@font-face{font-family:'Cormorant';src:url(${staticFile('alabastrum/cormorant-it.woff2')}) format('woff2');font-weight:300 700;font-style:italic}`}</style>
      <Img src={staticFile(`promo-coches/${p.foto}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.1) saturate(.95) brightness(1.08)', transform: 'translateY(-110px) scale(1.12)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.94) 0%, rgba(0,0,0,.9) 21%, rgba(0,0,0,0) 33%, rgba(0,0,0,0) 54%, rgba(0,0,0,.72) 70%, #000 100%)'}} />
      <Bloque y={300}>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 46, letterSpacing: 14, paddingLeft: 14, color: BLANCO, textAlign: 'center'}}>JPA LABS</div>
        <div style={{...Pequeno, fontSize: 28, textAlign: 'center', marginTop: 14}}>{p.arriba}</div>
      </Bloque>
      <Bloque y={idioma === 'de' ? 1130 : 1170}>
        <div style={{...Titular, fontSize: 150, textAlign: 'center'}}>{p.a}</div>
        <div style={{...Titular, fontStyle: 'italic', fontSize: 104, color: ORO, textAlign: 'center', whiteSpace: 'pre-line', marginTop: 4}}>{p.b}</div>
        <div style={{width: 150, height: 2, background: ORO, margin: '34px auto 26px'}} />
        <div style={{...Pequeno, color: BLANCO, fontSize: 28, letterSpacing: 1.5, textAlign: 'center', whiteSpace: 'nowrap'}}>{p.abajo}</div>
      </Bloque>
    </AbsoluteFill>
  );
};
