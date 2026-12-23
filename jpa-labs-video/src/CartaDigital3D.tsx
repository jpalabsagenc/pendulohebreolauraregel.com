import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import * as THREE from 'three';
import {ACENTO, Cabecera, Idioma} from './Explicativo';

// Reel 3D: cartas digitales para restaurantes (ES / DE). Todo se renderiza con Three.js en Remotion: sin créditos.

const RED = '#FF4D6D';
const GREEN = '#2EE59D';
const font = 'Inter, system-ui, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type Menu = {titulo: string; platos: string[]};
export type CartaProps = {
  idioma: Idioma;
  voz: {carpeta: string; duraciones: number[]};
  textos: {
    gancho: [string, string]; // dos líneas; la segunda en rojo
    escenas: string[]; // rótulo grande de las escenas 1..4
    etiqueta: {problema: string; solucion: string};
    papel: Menu;
    escaneando: string;
    menus: {code: string; nombre: string; menu: Menu}[]; // idiomas que va mostrando el móvil
    unMinuto: string;
    palabra: string; // palabra para comentar
    cta: string;
    cierre: string;
  };
};

export const tramosCarta = (p: CartaProps) => p.voz.duraciones.map((d, i) => Math.ceil((d + (i === p.voz.duraciones.length - 1 ? 1.6 : 0.45)) * 30));
export const duracionCarta = (p: CartaProps) => tramosCarta(p).reduce((a, b) => a + b, 0);

const PRECIOS = ['22.50', '24.00', '16.50', '9.50'];
const COLORES = ['#7bc96f', '#e0893b', '#a8d672', '#c79a6b'];

const lienzo = (w: number, h: number, dibuja: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  dibuja(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

// Carta de papel vieja: manchas y precios tachados
const usePapel = (m: Menu) =>
  useMemo(
    () =>
      lienzo(600, 840, (g) => {
        g.fillStyle = '#f1e6cf';
        g.fillRect(0, 0, 600, 840);
        // manchas de café y salsa
        [[460, 170, 70, 'rgba(120,70,30,.28)'], [140, 640, 55, 'rgba(170,40,30,.22)'], [470, 720, 38, 'rgba(120,70,30,.22)']].forEach(([x, y, r, c]) => {
          g.fillStyle = c as string;
          g.beginPath();
          g.arc(x as number, y as number, r as number, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = 'rgba(110,60,25,.35)';
          g.lineWidth = 5;
          g.stroke();
        });
        g.fillStyle = '#3a2a1c';
        g.textAlign = 'center';
        g.font = 'italic 700 74px Georgia, serif';
        g.fillText(m.titulo, 300, 120);
        g.fillRect(150, 150, 300, 3);
        g.textAlign = 'left';
        m.platos.forEach((p, i) => {
          const y = 270 + i * 140;
          g.font = '600 40px Georgia, serif';
          g.fillStyle = '#3a2a1c';
          g.fillText(p, 60, y);
          g.font = '600 36px Georgia, serif';
          g.fillText(PRECIOS[i], 420, y + 50);
          // tachado + precio a boli
          g.strokeStyle = '#3a2a1c';
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(410, y + 38);
          g.lineTo(530, y + 44);
          g.stroke();
          g.fillStyle = '#1f3fa8';
          g.font = 'italic 34px "Comic Sans MS", cursive';
          g.fillText(String((parseFloat(PRECIOS[i]) + 1.5).toFixed(2)), 300, y + 50);
        });
      }),
    [m.titulo, m.platos.join()]
  );

// Pantalla del móvil: carta digital con fotos de platos
const usePantalla = (m: Menu, cambio = false, cabecera = '') =>
  useMemo(
    () =>
      lienzo(540, 1100, (g) => {
        g.fillStyle = '#0d1117';
        g.fillRect(0, 0, 540, 1100);
        g.fillStyle = '#ffffff';
        g.font = `800 54px ${font}`;
        g.fillText(m.titulo, 40, 110);
        if (cabecera) {
          g.fillStyle = '#00D9FF';
          g.font = `700 30px ${font}`;
          g.fillText(cabecera, 40, 160);
        }
        m.platos.forEach((p, i) => {
          const y = 200 + i * 215;
          g.fillStyle = '#161d27';
          g.beginPath();
          g.roundRect(28, y, 484, 190, 26);
          g.fill();
          // "foto" del plato
          g.fillStyle = '#f4f4f4';
          g.beginPath();
          g.arc(118, y + 95, 70, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = COLORES[i];
          g.beginPath();
          g.arc(118, y + 95, 46, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = '#ffffff';
          g.font = `700 34px ${font}`;
          g.fillText(p, 210, y + 80);
          const nuevo = cambio && i === 0;
          g.fillStyle = nuevo ? GREEN : '#9fb0c3';
          g.font = `800 34px ${font}`;
          g.fillText('CHF ' + (nuevo ? '23.50' : PRECIOS[i]), 210, y + 135);
          if (nuevo) {
            g.strokeStyle = GREEN;
            g.lineWidth = 4;
            g.beginPath();
            g.roundRect(22, y - 6, 496, 202, 30);
            g.stroke();
          }
        });
      }),
    [m.titulo, m.platos.join(), cambio, cabecera]
  );

const usePantallaEscaneo = (texto: string) =>
  useMemo(
    () =>
      lienzo(540, 1100, (g) => {
        g.fillStyle = '#0d1117';
        g.fillRect(0, 0, 540, 1100);
        g.strokeStyle = '#00D9FF';
        g.lineWidth = 10;
        const r = (x: number, y: number, a: number, b: number) => {
          g.beginPath();
          g.moveTo(x, y + b);
          g.lineTo(x, y);
          g.lineTo(x + a, y);
          g.stroke();
        };
        r(110, 330, 70, 70);
        g.save();
        g.translate(540, 0);
        g.scale(-1, 1);
        r(110, 330, 70, 70);
        g.restore();
        g.save();
        g.translate(0, 1100);
        g.scale(1, -1);
        r(110, 440, 70, 70);
        g.translate(540, 0);
        g.scale(-1, 1);
        r(110, 440, 70, 70);
        g.restore();
        g.fillStyle = '#ffffff';
        g.textAlign = 'center';
        g.font = `700 38px ${font}`;
        g.fillText(texto, 270, 860);
      }),
    [texto]
  );

const useQR = () =>
  useMemo(
    () =>
      lienzo(330, 330, (g) => {
        g.fillStyle = '#fff';
        g.fillRect(0, 0, 330, 330);
        g.fillStyle = '#111';
        let s = 7;
        const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
        for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) if (rnd() > 0.52) g.fillRect(15 + x * 12, 15 + y * 12, 12, 12);
        [[15, 15], [15, 231], [231, 15]].forEach(([x, y]) => {
          g.fillStyle = '#fff';
          g.fillRect(x, y, 84, 84);
          g.fillStyle = '#111';
          g.fillRect(x, y, 84, 84);
          g.fillStyle = '#fff';
          g.fillRect(x + 12, y + 12, 60, 60);
          g.fillStyle = '#111';
          g.fillRect(x + 24, y + 24, 36, 36);
        });
      }),
    []
  );

const useEtiqueta = (texto: string, color: string) =>
  useMemo(
    () =>
      lienzo(420, 150, (g) => {
        g.fillStyle = color;
        g.beginPath();
        g.roundRect(4, 4, 412, 142, 70);
        g.fill();
        g.fillStyle = '#06090d';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = `800 64px ${font}`;
        g.fillText(texto, 210, 80);
      }),
    [texto, color]
  );

const Camara: React.FC<{pos: number[]; mira: number[]}> = ({pos, mira}) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(mira[0], mira[1], mira[2]);
  return null;
};

const lerp3 = (f: number, keys: number[], vals: number[][]) => [0, 1, 2].map((k) => interpolate(f, keys, vals.map((v) => v[k]), {...clamp, easing: Easing.inOut(Easing.cubic)}));

const Mesa: React.FC = () => (
  <group>
    <mesh position={[0, -0.08, 0]} receiveShadow>
      <boxGeometry args={[7, 0.16, 4.2]} />
      <meshStandardMaterial color="#7a4e2d" roughness={0.55} />
    </mesh>
    {/* vetas */}
    {[-1.4, -0.4, 0.6, 1.6].map((z) => (
      <mesh key={z} position={[0, 0.002, z * 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7, 0.02]} />
        <meshBasicMaterial color="#5e3a20" transparent opacity={0.5} />
      </mesh>
    ))}
    {[[-3.2, -1.9], [3.2, -1.9], [-3.2, 1.9], [3.2, 1.9]].map(([x, z]) => (
      <mesh key={`${x}${z}`} position={[x, -2.1, z]}>
        <boxGeometry args={[0.2, 4, 0.2]} />
        <meshStandardMaterial color="#5e3a20" />
      </mesh>
    ))}
    <mesh position={[0, -4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#1a1310" />
    </mesh>
  </group>
);

const Vela: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <group position={[-2.6, 0, -1.2]}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.6, 24]} />
        <meshStandardMaterial color="#f5efe2" />
      </mesh>
      <mesh position={[0, 0.7 + Math.sin(f / 3) * 0.01, 0]} scale={[1, 1.6 + Math.sin(f / 2) * 0.1, 1]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color="#ffcf6b" toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0.9, 0]} intensity={6 + Math.sin(f / 2) * 0.6} color="#ffb84d" distance={6} />
    </group>
  );
};

const Copa: React.FC<{p: [number, number, number]}> = ({p}) => (
  <group position={p}>
    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.2, 0.22, 0.04, 24]} />
      <meshPhysicalMaterial color="#ffffff" transparent opacity={0.35} roughness={0} />
    </mesh>
    <mesh position={[0, 0.35, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.65, 12]} />
      <meshPhysicalMaterial color="#ffffff" transparent opacity={0.35} roughness={0} />
    </mesh>
    <mesh position={[0, 0.85, 0]}>
      <cylinderGeometry args={[0.24, 0.12, 0.5, 24, 1, true]} />
      <meshPhysicalMaterial color="#ffffff" transparent opacity={0.3} roughness={0} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.72, 0]}>
      <cylinderGeometry args={[0.19, 0.13, 0.22, 24]} />
      <meshStandardMaterial color="#7a0f22" transparent opacity={0.85} />
    </mesh>
  </group>
);

const Plato: React.FC<{tipo: 'pasta' | 'burger'}> = ({tipo}) => (
  <group>
    <mesh>
      <cylinderGeometry args={[0.75, 0.55, 0.08, 48]} />
      <meshStandardMaterial color="#fafafa" roughness={0.3} />
    </mesh>
    {tipo === 'pasta' ? (
      <group position={[0, 0.2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusKnotGeometry args={[0.32, 0.07, 160, 16, 3, 7]} />
          <meshStandardMaterial color="#e8c35a" roughness={0.6} />
        </mesh>
        {[[0.1, 0.2, 0.1], [-0.15, 0.18, -0.05], [0.05, 0.22, -0.18]].map((q, i) => (
          <mesh key={i} position={q as [number, number, number]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial color="#3f8f3a" />
          </mesh>
        ))}
      </group>
    ) : (
      <group position={[0, 0.06, 0]}>
        {[
          [0.05, 0.4, 0.38, '#c98a3e'],
          [0.15, 0.42, 0.06, '#4a2a1a'],
          [0.22, 0.44, 0.03, '#f2c230'],
          [0.27, 0.43, 0.04, '#5db84a'],
          [0.36, 0.4, 0.16, '#d79a48'],
        ].map(([y, r, h, c], i) => (
          <mesh key={i} position={[0, y as number, 0]}>
            <cylinderGeometry args={[r as number, r as number, h as number, 36]} />
            <meshStandardMaterial color={c as string} roughness={0.7} />
          </mesh>
        ))}
        <mesh position={[0, 0.44, 0]} scale={[1, 0.55, 1]}>
          <sphereGeometry args={[0.4, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#d79a48" roughness={0.7} />
        </mesh>
      </group>
    )}
  </group>
);

const Movil: React.FC<{tex: THREE.Texture}> = ({tex}) => (
  <group>
    <mesh>
      <boxGeometry args={[0.9, 1.84, 0.08]} />
      <meshPhysicalMaterial color="#1b1f26" metalness={0.8} roughness={0.25} clearcoat={1} />
    </mesh>
    <mesh position={[0, 0, 0.042]}>
      <planeGeometry args={[0.82, 1.67]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.79, 0.045]}>
      <planeGeometry args={[0.22, 0.05]} />
      <meshBasicMaterial color="#000" />
    </mesh>
  </group>
);

const Escena3D: React.FC<{p: CartaProps; T: number[]}> = ({p, T}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = p.textos;
  const [a, b, c, d, e, fin] = T; // inicios de escena
  const texPapel = usePapel(t.papel);
  const texQR = useQR();
  const texScan = usePantallaEscaneo(t.escaneando);
  const texIdiomas = t.menus.map((m) => usePantalla(m.menu, false, m.nombre)); // eslint-disable-line react-hooks/rules-of-hooks
  const texPrecio = usePantalla(t.menus[0].menu, true, t.unMinuto);
  const texProblema = useEtiqueta(t.etiqueta.problema, RED);
  const texSolucion = useEtiqueta(t.etiqueta.solucion, GREEN);

  // cámara
  const keys = [a, b - 8, b + 12, c + 6, d, d + 12, e, e + 12, fin, fin + 40];
  const pos = lerp3(f, keys, [
    [0, 5.2, 6.4],
    [0, 2.4, 3.6],
    [0.4, 1.7, 2.6],
    [1.6, 2.1, 3.4],
    [1.2, 1.9, 3.3],
    [0, 1.7, 3.8],
    [0, 1.7, 3.8],
    [-0.8, 1.9, 3.5],
    [-0.6, 1.9, 3.4],
    [0, 4.4, 6.6],
  ]);
  const mira = lerp3(f, keys, [
    [0, 0.4, 0],
    [0, 1.0, 0],
    [0, 1.1, 0],
    [0.3, 1.1, 0.6],
    [0.2, 1.2, 0.7],
    [0, 1.3, 0.9],
    [0, 1.3, 0.9],
    [-0.45, 1.05, 0.6],
    [-0.45, 1.05, 0.6],
    [0, 0.6, 0],
  ]);

  // carta de papel: cae, se queda de pie y sale volando al entrar la solución
  const caida = spring({frame: f - 4, fps, config: {damping: 12, mass: 1.1}});
  const vuela = interpolate(f, [c, c + 22], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const papelPos: [number, number, number] = [vuela * 4.5, interpolate(caida, [0, 1], [5, 1.15]) + vuela * 2.5, 0];
  const papelRot: [number, number, number] = [interpolate(caida, [0, 1], [-1.2, -0.12]), interpolate(caida, [0, 1], [0.8, 0.08]) + vuela * 2, vuela * -1.4];
  const temblor = f > b && f < c ? Math.sin(f / 2.2) * 0.015 : 0;

  // móvil
  const entra = spring({frame: f - c - 8, fps, config: {damping: 13}});
  const movilPos: [number, number, number] = [interpolate(entra, [0, 1], [0.4, 0.15]), interpolate(entra, [0, 1], [3.6, 1.3]), interpolate(entra, [0, 1], [2.2, 0.9])];
  const flota = Math.sin(f / 16) * 0.03;
  const escaneado = f > c + 34;
  let tex = texScan;
  if (escaneado) tex = texIdiomas[0];
  if (f >= d) {
    const n = Math.min(texIdiomas.length - 1, Math.floor(((f - d) / (e - d)) * texIdiomas.length * 1.05));
    tex = texIdiomas[n];
  }
  if (f >= e) tex = texIdiomas[0];
  if (f >= e + Math.round((fin - e) * 0.55)) tex = texPrecio;

  // rayo del QR
  const rayo = interpolate(f, [c + 18, c + 26, c + 34, c + 40], [0, 1, 1, 0], clamp);
  // tarjetas de idioma orbitando
  const orbita = interpolate(f, [d - 4, d + 10, e - 6, e + 6], [0, 1, 1, 0], clamp);
  // plato
  const sube = spring({frame: f - e - 4, fps, config: {damping: 12}});
  const platoOut = interpolate(f, [fin + 10, fin + 30], [1, 0.0001], clamp);
  // etiquetas
  const probOp = interpolate(f, [b, b + 8, c - 4, c + 2], [0, 1, 1, 0], clamp);
  const solOp = interpolate(f, [c + 36, c + 44, d - 4, d + 4], [0, 1, 1, 0], clamp);

  return (
    <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}}>
      <Camara pos={pos} mira={mira} />
      <color attach="background" args={['#120c0a']} />
      <fog attach="fog" args={['#120c0a', 8, 22]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 7, 5]} intensity={1.6} color="#fff1dd" castShadow />
      <pointLight position={[0, 4, 2]} intensity={14} color="#ffd9a8" />
      <pointLight position={[3, 2, -2]} intensity={10} color={ACENTO[p.idioma]} />
      <Mesa />
      <Vela />
      <Copa p={[2.4, 0, -1.0]} />
      {/* carta de papel */}
      {vuela < 1 && (
        <mesh position={[papelPos[0], papelPos[1] + temblor, papelPos[2]]} rotation={papelRot} castShadow>
          <planeGeometry args={[1.5, 2.1]} />
          <meshStandardMaterial map={texPapel} side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      )}
      {probOp > 0 && (
        <sprite position={[0, 2.45, 0.1]} scale={[0.9, 0.32, 1]}>
          <spriteMaterial map={texProblema} transparent opacity={probOp} />
        </sprite>
      )}
      {/* soporte QR */}
      <group position={[1.35, 0, 0.35]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[0.7, 0.06, 0.4]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0, 0.48, -0.05]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.64, 0.86, 0.04]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[0, 0.5, -0.025]} rotation={[-0.12, 0, 0]}>
          <planeGeometry args={[0.52, 0.52]} />
          <meshBasicMaterial map={texQR} toneMapped={false} />
        </mesh>
      </group>
      {rayo > 0 && (
        <mesh position={[0.75, 0.95, 0.65]} rotation={[0, 0, -0.9]}>
          <coneGeometry args={[0.32 * rayo, 1.3, 32, 1, true]} />
          <meshBasicMaterial color="#00D9FF" transparent opacity={0.28 * rayo} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      )}
      {/* móvil */}
      {f > c && (
        <group position={[movilPos[0], movilPos[1] + flota, movilPos[2]]} rotation={[-0.12, -0.12 + (1 - entra) * 1.4, 0]}>
          <Movil tex={tex} />
        </group>
      )}
      {solOp > 0 && (
        <sprite position={[0.15, 2.45, 0.9]} scale={[0.9, 0.32, 1]}>
          <spriteMaterial map={texSolucion} transparent opacity={solOp} />
        </sprite>
      )}
      {/* idiomas orbitando */}
      {orbita > 0 &&
        t.menus.map((m, i) => {
          const ang = (i / t.menus.length) * Math.PI * 2 + f * 0.035;
          return <TarjetaIdioma key={m.code} code={m.code} pos={[Math.cos(ang) * 0.95 * orbita + 0.15, 1.35 + Math.sin(ang) * 0.75, 0.55 + Math.sin(ang) * 0.25]} s={orbita} />;
        })}
      {/* plato que sube girando */}
      {f > e && (
        <group position={[-1.3, interpolate(sube, [0, 1], [-0.5, 0.55]), 0.55]} rotation={[0.35, f * 0.03, 0]} scale={0.8 * sube * platoOut}>
          <Plato tipo={f < e + Math.round((fin - e) * 0.5) ? 'pasta' : 'burger'} />
        </group>
      )}
    </ThreeCanvas>
  );
};

const TarjetaIdioma: React.FC<{code: string; pos: [number, number, number]; s: number}> = ({code, pos, s}) => {
  const tex = useEtiqueta(code, '#ffffff');
  return (
    <sprite position={pos} scale={[0.4 * s, 0.14 * s, 1]}>
      <spriteMaterial map={tex} transparent />
    </sprite>
  );
};

const Rotulo: React.FC<{texto: string; dur: number; arriba?: boolean}> = ({texto, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 14}});
  const out = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', top: 1330, width: '100%', padding: '0 70px', boxSizing: 'border-box', textAlign: 'center', fontFamily: font, fontWeight: 900, fontSize: 76, lineHeight: 1.08, color: 'white', textShadow: '0 6px 30px rgba(0,0,0,.8)', opacity: s * out, transform: `translateY(${(1 - s) * 40}px)`}}>
      {texto}
    </div>
  );
};

const Gancho: React.FC<{l: [string, string]; dur: number}> = ({l, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontFamily: font, fontWeight: 900, fontSize: 104, lineHeight: 1.02, padding: '0 60px', boxSizing: 'border-box', opacity: out}}>
      {l.map((x, i) => {
        const s = spring({frame: f - i * 7, fps, config: {damping: 11}});
        return (
          <div key={i} style={{color: i === 1 ? RED : 'white', transform: `scale(${0.6 + s * 0.4})`, opacity: s, textShadow: '0 8px 40px rgba(0,0,0,.85)'}}>
            {x}
          </div>
        );
      })}
    </div>
  );
};

const CTA: React.FC<{p: CartaProps}> = ({p}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = p.textos;
  const a = ACENTO[p.idioma];
  const s = spring({frame: f - 4, fps, config: {damping: 10}});
  const pulso = 1 + Math.sin(f / 5) * 0.03;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(18,12,10,.15) 20%, rgba(18,12,10,.88) 55%)'}}>
      <div style={{position: 'absolute', top: 980, width: '100%', textAlign: 'center', fontFamily: font}}>
        <div style={{fontWeight: 700, fontSize: 54, color: 'white', opacity: s}}>{t.cta}</div>
        <div style={{display: 'inline-block', marginTop: 30, fontWeight: 900, fontSize: 150, letterSpacing: 6, color: '#06090d', background: a, padding: '10px 60px', borderRadius: 40, transform: `scale(${s * pulso})`, boxShadow: `0 0 80px ${a}88`}}>{t.palabra}</div>
        <div style={{marginTop: 50, fontSize: 40, fontWeight: 600, color: 'rgba(255,255,255,.85)', opacity: s}}>👇</div>
        <div style={{marginTop: 70, fontSize: 34, letterSpacing: 8, fontWeight: 800, color: 'white', opacity: s}}>
          JPA <span style={{color: a}}>LABS</span>
        </div>
        <div style={{fontSize: 28, color: 'rgba(255,255,255,.7)', marginTop: 8, opacity: s}}>{t.cierre}</div>
      </div>
    </AbsoluteFill>
  );
};

export const CartaDigital3D: React.FC<CartaProps> = (p) => {
  const tr = tramosCarta(p);
  const T = tr.map((_, i) => tr.slice(0, i).reduce((x, y) => x + y, 0));
  return (
    <AbsoluteFill style={{background: '#120c0a'}}>
      <Escena3D p={p} T={T} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(18,12,10,.55) 0%, rgba(18,12,10,0) 22%, rgba(18,12,10,0) 62%, rgba(18,12,10,.75) 80%)'}} />
      <Sequence from={0} durationInFrames={tr[0]}>
        <Gancho l={p.textos.gancho} dur={tr[0]} />
      </Sequence>
      {p.textos.escenas.map((x, i) => (
        <Sequence key={i} from={T[i + 1]} durationInFrames={tr[i + 1]}>
          <Rotulo texto={x} dur={tr[i + 1]} />
        </Sequence>
      ))}
      <Sequence from={T[5]}>
        <CTA p={p} />
      </Sequence>
      <Cabecera idioma={p.idioma} />
      {p.voz.duraciones.map((_, i) => (
        <Sequence key={i} from={T[i] + 3}>
          <Audio src={staticFile(`${p.voz.carpeta}/${i}.mp3`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const PortadaCarta3D: React.FC<CartaProps> = (p) => (
  <AbsoluteFill style={{background: '#120c0a'}}>
    <Sequence from={-40}>
      <CartaDigital3D {...p} />
    </Sequence>
  </AbsoluteFill>
);

const menuEs = (titulo: string, platos: string[]): Menu => ({titulo, platos});
export const CARTA: Record<Idioma, CartaProps> = {
  es: {
    idioma: 'es',
    voz: {carpeta: 'voz/carta-es', duraciones: [3.32, 4.83, 6.03, 5.41, 6.61, 3.97]},
    textos: {
      gancho: ['Tu carta de papel', 'pierde ventas'],
      escenas: ['Precios tachados. Manchas. Nadie entiende nada.', 'Escanea el QR y la carta se abre en el móvil', 'En su idioma, con un toque', 'Ve el plato antes de pedir. Precios en 1 minuto.'],
      etiqueta: {problema: 'PROBLEMA', solucion: 'SOLUCIÓN'},
      papel: menuEs('Carta', ['Pasta al pesto', 'Hamburguesa', 'Ensalada', 'Tiramisú']),
      escaneando: 'Escaneando QR…',
      menus: [
        {code: 'ES', nombre: 'Español', menu: menuEs('Carta', ['Pasta al pesto', 'Hamburguesa', 'Ensalada', 'Tiramisú'])},
        {code: 'DE', nombre: 'Deutsch', menu: menuEs('Speisekarte', ['Pasta al Pesto', 'Burger', 'Salat', 'Tiramisu'])},
        {code: 'FR', nombre: 'Français', menu: menuEs('Menu', ['Pâtes au pesto', 'Burger', 'Salade', 'Tiramisu'])},
        {code: 'EN', nombre: 'English', menu: menuEs('Menu', ['Pesto pasta', 'Burger', 'Salad', 'Tiramisu'])},
      ],
      unMinuto: 'Precio actualizado · 1 min',
      palabra: 'CARTA',
      cta: 'Comenta y te enseño una demo',
      cierre: 'Marketing · Automatización · IA',
    },
  },
  de: {
    idioma: 'de',
    voz: {carpeta: 'voz/carta-de', duraciones: [2.51, 5.25, 5.72, 5.96, 7.39, 4.6]},
    textos: {
      gancho: ['Deine Papierkarte', 'kostet Umsatz'],
      escenas: ['Durchgestrichene Preise. Flecken. Keiner versteht etwas.', 'QR scannen und die Karte öffnet sich am Handy', 'In seiner Sprache, mit einem Klick', 'Das Gericht sehen, bevor man bestellt. Preise in 1 Minute.'],
      etiqueta: {problema: 'PROBLEM', solucion: 'LÖSUNG'},
      papel: menuEs('Speisekarte', ['Pasta al Pesto', 'Burger', 'Salat', 'Tiramisu']),
      escaneando: 'QR wird gescannt…',
      menus: [
        {code: 'DE', nombre: 'Deutsch', menu: menuEs('Speisekarte', ['Pasta al Pesto', 'Burger', 'Salat', 'Tiramisu'])},
        {code: 'FR', nombre: 'Français', menu: menuEs('Menu', ['Pâtes au pesto', 'Burger', 'Salade', 'Tiramisu'])},
        {code: 'IT', nombre: 'Italiano', menu: menuEs('Menù', ['Pasta al pesto', 'Hamburger', 'Insalata', 'Tiramisù'])},
        {code: 'EN', nombre: 'English', menu: menuEs('Menu', ['Pesto pasta', 'Burger', 'Salad', 'Tiramisu'])},
      ],
      unMinuto: 'Preis aktualisiert · 1 Min.',
      palabra: 'MENÜ',
      cta: 'Kommentiere und ich zeige dir eine Demo',
      cierre: 'Marketing · Automatisierung · KI',
    },
  },
};
