// Reel de muestra para Luxuscar: fila de coches con el logo de cada marca y cuatro planos por coche al ritmo.
// Escenas recreadas con IA a partir de las fotos reales de luxuscar.ch. Música propia a 84 BPM.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';

const B = (60 / 84) * 30;
const b = (n: number) => Math.round(n * B);
export const DUR_FILA = b(26.5);
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const r = (n: string) => staticFile(`luxuscar-fila/${n}`);
const ap = (f: number, a: number, z: number) => interpolate(f, [a, z], [0, 1], {...lim, easing: Easing.bezier(0.22, 1, 0.36, 1)});

// x del coche, techo, logo, fotograma de salida y brillo
const LOGOS = [
  {x: 179, y: 1010, img: 'lambo', h: 178, en: 5, luz: '#ffe9a8'},
  {x: 425, y: 985, img: 'mercedes', h: 172, en: b(1) + 1, luz: '#ffffff'},
  {x: 668, y: 1055, img: 'ferrari', h: 182, en: b(2) + 1, luz: '#fff3a0'},
  {x: 911, y: 1055, img: 'lambo', h: 178, en: b(3) - 1, luz: '#ffe9a8'},
];
const Fila: React.FC = () => {
  const f = useCurrentFrame();
  const D = b(6);
  // La cámara entra rápida, se desliza y sale acelerando
  const x = interpolate(f, [0, 14, D - 12, D], [46, 8, -8, -40], {...lim, easing: Easing.inOut(Easing.quad)});
  const z = interpolate(f, [0, 14, D - 12, D], [1.14, 1.05, 1.05, 1.12], lim);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateX(${x}px) scale(${z})`, transformOrigin: '50% 55%'}}>
        <OffthreadVideo src={r('fila.mp4')} muted style={{width: '100%', height: '100%'}} />
        {LOGOS.map((l, i) => {
          const s = spring({frame: f - l.en, fps: 30, config: {damping: 13, stiffness: 110, mass: 0.8}});
          const fuera = 1 - 0.25 * ap(f, D - 8, D);
          const flota = Math.sin((f + i * 11) / 11) * 5;
          return f < l.en ? null : (
            <div key={i} style={{position: 'absolute', left: l.x, top: interpolate(s, [0, 1], [l.y - 40, 800]) + flota, transform: `translate(-50%, -50%) perspective(700px) scale(${s * fuera}) rotateY(${(1 - s) * 420 + Math.sin((f + i * 9) / 17) * 14}deg)`}}>
              <Img src={r(`${l.img}.png`)} style={{height: l.h, display: 'block', filter: `drop-shadow(0 0 3px ${l.luz}) drop-shadow(0 0 14px ${l.luz}) drop-shadow(0 0 34px ${l.luz}88)`}} />
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SANS = "'Montserrat', sans-serif";
const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const sube = (en: number): React.CSSProperties => ({opacity: ap(f, en, en + 14), transform: `translateY(${(1 - ap(f, en, en + 14)) * 22}px)`, textAlign: 'center'});
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo src={r('fila.mp4')} muted style={{width: '100%', height: '100%', filter: 'blur(5px) brightness(.5)', transform: `scale(${interpolate(f, [0, 100], [1.14, 1.06])})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.35), rgba(0,0,0,.1) 48%, rgba(0,0,0,.55) 75%)'}} />
      <div style={{position: 'absolute', top: 470, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Img src={staticFile('luxuscar/logo.png')} style={{width: 800, opacity: ap(f, 0, 8), transform: `scale(${1.12 - 0.12 * ap(f, 0, 16)})`, filter: 'drop-shadow(0 6px 26px rgba(0,0,0,.8))'}} />
      </div>
      <div style={{position: 'absolute', top: 1270, left: 0, right: 0, fontFamily: SANS, color: '#fff', textShadow: '0 2px 18px rgba(0,0,0,.8)'}}>
        <div style={{...sube(8), fontWeight: 700, fontSize: 52}}>+41 76 447 76 76</div>
        <div style={{...sube(13), fontWeight: 600, fontSize: 38, letterSpacing: 5, marginTop: 18, color: '#e3c37c'}}>LUXUSCAR.CH</div>
        <div style={{...sube(18), fontWeight: 500, fontSize: 32, marginTop: 26}}>Ohne Kaution · Übergabe in Spreitenbach</div>
      </div>
    </AbsoluteFill>
  );
};

const ORDEN = ['11', '12', '13', '14', '21', '22', '23', '24', '31', '32', '33', '34', '41', '42', '43', '44'];
export const LuxuscarFila: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{`@font-face{font-family:'Montserrat';src:url(${staticFile('alabastrum/montserrat.ttf')});font-weight:100 900}`}</style>
      <Sequence durationInFrames={b(6)}><Fila /></Sequence>
      {ORDEN.map((n, i) => (
        <Sequence key={n} from={b(6 + i)} durationInFrames={b(7 + i) - b(6 + i)}><OffthreadVideo src={r(`s${n}.mp4`)} muted style={{width: '100%', height: '100%'}} /></Sequence>
      ))}
      <Sequence from={b(22)}><Cierre /></Sequence>
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [DUR_FILA - 10, DUR_FILA - 1], [0, 1], lim)}} />
      <Audio src={r('musica.mp3')} startFrom={11} volume={interpolate(f, [DUR_FILA - 16, DUR_FILA], [1, 0], lim)} />
    </AbsoluteFill>
  );
};
