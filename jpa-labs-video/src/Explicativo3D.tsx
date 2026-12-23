import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {ACENTO, Cabecera, Cierre, ExplicativoProps, Idioma, Rotulo, Tipo, tramosExp} from './Explicativo';
import {Carta, GREEN, RED} from './Escena3D';

// Vídeo explicativo en 3D: showroom con el objeto del sector + "cartas digitales" que giran de PROBLEMA a SOLUCIÓN.
// Reutiliza textos y voces de src/explicativos.json (mismas duraciones que la versión 2D).

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const font = 'Inter, system-ui, sans-serif';
const mono = '"JetBrains Mono", ui-monospace, monospace';

// Iconos de cada cara de la carta según el tipo de escena
const ICONOS: Record<Tipo, [string, string]> = {
  telefono: ['📞', '📅'],
  noshow: ['🚫', '📲'],
  vuelve: ['👋', '🔔'],
  resenas: ['⭐', '🌟'],
  respuesta: ['⏳', '⚡'],
};

// Cámara controlada por fotograma
const Camara: React.FC<{pos: [number, number, number]; mira: [number, number, number]}> = ({pos, mira}) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.lookAt(...mira);
  camera.updateProjectionMatrix();
  return null;
};

// Coche con carrocería redondeada (perfil lateral extruido con bisel)
const CocheBonito: React.FC<{color?: string; position?: [number, number, number]; rotY?: number; escala?: number}> = ({color = '#d62839', position = [0, 0, 0], rotY = 0, escala = 1}) => {
  const {carroceria, cristal} = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.35, 0.25);
    s.lineTo(1.35, 0.25);
    s.quadraticCurveTo(1.45, 0.3, 1.42, 0.62);
    s.quadraticCurveTo(1.35, 0.78, 0.75, 0.8);
    s.lineTo(0.35, 1.2);
    s.quadraticCurveTo(0.25, 1.28, 0.05, 1.28);
    s.lineTo(-0.65, 1.28);
    s.quadraticCurveTo(-0.85, 1.28, -0.95, 1.15);
    s.lineTo(-1.2, 0.82);
    s.quadraticCurveTo(-1.42, 0.78, -1.42, 0.6);
    s.lineTo(-1.35, 0.25);
    const carroceria = new THREE.ExtrudeGeometry(s, {depth: 1.0, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 6, curveSegments: 24});
    carroceria.translate(0, 0, -0.5);
    const w = new THREE.Shape();
    w.moveTo(0.62, 0.84);
    w.lineTo(0.3, 1.18);
    w.lineTo(-0.62, 1.18);
    w.lineTo(-0.88, 0.84);
    w.lineTo(0.62, 0.84);
    const cristal = new THREE.ExtrudeGeometry(w, {depth: 1.26, bevelEnabled: false});
    cristal.translate(0, 0, -0.63);
    return {carroceria, cristal};
  }, []);
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={escala}>
      <mesh geometry={carroceria} castShadow>
        <meshPhysicalMaterial color={color} metalness={0.6} roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>
      <mesh geometry={cristal}>
        <meshPhysicalMaterial color="#0d2433" metalness={0.9} roughness={0.05} />
      </mesh>
      {[
        [0.85, 0.27, 0.62],
        [-0.85, 0.27, 0.62],
        [0.85, 0.27, -0.62],
        [-0.85, 0.27, -0.62],
      ].map((p, i) => (
        <group key={i} position={p as [number, number, number]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.22, 32]} />
            <meshStandardMaterial color="#111418" roughness={0.85} />
          </mesh>
          <mesh position={[0, p[2] > 0 ? 0.112 : -0.112, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.01, 24]} />
            <meshStandardMaterial color="#c9d3dc" metalness={1} roughness={0.2} />
          </mesh>
        </group>
      ))}
      {[0.32, -0.32].map((z) => (
        <mesh key={z} position={[1.5, 0.55, z]}>
          <boxGeometry args={[0.04, 0.1, 0.26]} />
          <meshBasicMaterial color="#fff6c2" toneMapped={false} />
        </mesh>
      ))}
      {[0.35, -0.35].map((z) => (
        <mesh key={z} position={[-1.5, 0.58, z]}>
          <boxGeometry args={[0.04, 0.08, 0.26]} />
          <meshBasicMaterial color="#ff3344" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// Textura con emoji para iconos flotantes (sprites)
const useEmoji = (e: string) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    g.font = '200px "Noto Color Emoji", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(e, 128, 140);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [e]);

// Iconos que suben alrededor de la carta (en la fase de solución)
const Particulas: React.FC<{emoji: string; desde: number; n?: number}> = ({emoji, desde, n = 7}) => {
  const f = useCurrentFrame();
  const tex = useEmoji(emoji);
  return (
    <group>
      {Array.from({length: n}).map((_, i) => {
        const st = f - desde - i * 7;
        if (st < 0) return null;
        const ang = (i / n) * Math.PI * 2 + 0.4;
        const r = 2.1 + (i % 2) * 0.5;
        const y = 1.4 + st * 0.035;
        const o = interpolate(st, [0, 8, 45, 60], [0, 1, 1, 0], clamp);
        return (
          <sprite key={i} position={[Math.cos(ang) * r, y, Math.sin(ang) * 0.8 + 1.2]} scale={[0.6, 0.6, 0.6]}>
            <spriteMaterial map={tex} transparent opacity={o} />
          </sprite>
        );
      })}
    </group>
  );
};

const Escenario: React.FC<{acento: string; fondoRojo?: number}> = ({acento, fondoRojo = 0}) => {
  const f = useCurrentFrame();
  const rojo = new THREE.Color(acento).lerp(new THREE.Color(RED), fondoRojo);
  return (
    <>
      <color attach="background" args={['#05080c']} />
      <fog attach="fog" args={['#05080c', 10, 30]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 9, 6]} intensity={2.4} castShadow />
      <pointLight position={[-5, 3.5, 3]} intensity={40} color={rojo} />
      <pointLight position={[5, 2.5, -2]} intensity={25} color="#ff4d6d" />
      <pointLight position={[0, 5, -6]} intensity={30} color={acento} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#070d13" metalness={0.5} roughness={0.45} />
      </mesh>
      <gridHelper args={[80, 80, acento, '#10293a']} position={[0, 0.003, 0]} />
      <group rotation={[0, f * 0.008, 0]}>
        <mesh position={[0, 0.07, 0]} receiveShadow>
          <cylinderGeometry args={[2.3, 2.4, 0.14, 72]} />
          <meshStandardMaterial color="#0f1a24" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
      <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.25, 2.37, 72]} />
        <meshBasicMaterial color={acento} toneMapped={false} />
      </mesh>
      {/* columnas de luz al fondo */}
      {[-6, -3, 3, 6].map((x) => (
        <mesh key={x} position={[x, 3, -7]}>
          <boxGeometry args={[0.12, 6, 0.12]} />
          <meshBasicMaterial color={acento} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
};

const Objeto3D: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <group rotation={[0, f * 0.008 + 0.6, 0]}>
      <CocheBonito position={[0, 0.14, 0]} />
    </group>
  );
};

// Escena genérica: cámara en movimiento + objeto + carta que gira
const Escena: React.FC<{tipo: Tipo; t: {p: string; s: string}; et: {problema: string; solucion: string}; cambio: number; acento: string; n: number; dur: number}> = ({tipo, t, et, cambio, acento, n, dur}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  // cada escena con un ángulo distinto
  const base = [0.2, -0.9, 0.9, -0.3][n % 4];
  const ang = base + interpolate(f, [0, dur], [0, 0.35]);
  const dist = interpolate(f, [0, dur], [10.5, 9]);
  const giro = interpolate(f, [cambio - 6, cambio + 12], [0, 1], clamp);
  const [ip, is] = ICONOS[tipo];
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height}>
        <Camara pos={[Math.sin(ang) * dist, 3.4, Math.cos(ang) * dist]} mira={[0, 2.6, 0]} />
        <Escenario acento={acento} fondoRojo={1 - giro} />
        <Objeto3D />
        <group rotation={[0, ang, 0]}>
          <Carta position={[0, 4.1, 1.6]} escala={0.95} cambio={cambio} frente={{icono: ip, titulo: '', etiqueta: et.problema}} dorso={{icono: is, titulo: '', etiqueta: et.solucion}} />
          <Particulas emoji={tipo === 'resenas' ? '⭐' : '✅'} desde={cambio + 10} />
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

const Portada3D: React.FC<{idioma: Idioma; t: {etiqueta: string; portada: string[]; destacado: string; rotulo: string}; dur: number}> = ({idioma, t, dur}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const a = ACENTO[idioma];
  const ang = interpolate(f, [0, dur], [-0.5, 0.2]);
  const dist = interpolate(f, [0, dur], [8, 7.2]);
  const e = spring({frame: f, fps, config: {damping: 14}});
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height}>
        <Camara pos={[Math.sin(ang) * dist, 2.2, Math.cos(ang) * dist]} mira={[0, 0.9, 0]} />
        <Escenario acento={a} />
        <Objeto3D />
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,8,12,.0) 45%, rgba(5,8,12,.92) 72%)'}} />
      <div style={{position: 'absolute', top: 330, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: mono, fontWeight: 800, fontSize: 44, letterSpacing: 8, color: '#06090d', background: a, padding: '12px 34px', borderRadius: 14, transform: `scale(${e})`}}>{t.etiqueta}</div>
      </div>
      <div style={{position: 'absolute', top: 440, width: '100%', textAlign: 'center', fontFamily: font, fontWeight: 900, fontSize: 58, letterSpacing: 8, color: a, opacity: e, textShadow: `0 0 30px ${a}`}}>{t.rotulo}</div>
      <div style={{position: 'absolute', top: 1220, width: '100%', textAlign: 'center', fontFamily: font, fontWeight: 900, fontSize: 92, lineHeight: 1.08, color: 'white', padding: '0 70px', boxSizing: 'border-box'}}>
        {t.portada.map((l, i) => {
          const s = spring({frame: f - 6 - i * 5, fps, config: {damping: 13}});
          return (
            <div key={i} style={{opacity: s, transform: `translateY(${(1 - s) * 40}px)`}}>
              {l.split(' ').map((w, j) => (
                <span key={j} style={{color: w.replace(/[,.]/g, '') === t.destacado ? RED : 'white'}}>{w} </span>
              ))}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Explicativo3D: React.FC<ExplicativoProps> = (props) => {
  const {idioma, voz, textos: t, tipos, cambio: CAMBIO} = props;
  const a = ACENTO[idioma];
  const tr = tramosExp(props);
  const inicio = tr.map((_, i) => tr.slice(0, i).reduce((x, y) => x + y, 0));
  return (
    <AbsoluteFill style={{background: '#05080c'}}>
      <Sequence from={0} durationInFrames={tr[0]} name="Portada">
        <Portada3D idioma={idioma} t={t} dur={tr[0]} />
      </Sequence>
      {tipos.map((tipo, i) => {
        const cambio = Math.round(tr[i + 1] * CAMBIO[i]);
        return (
          <Sequence key={i} from={inicio[i + 1]} durationInFrames={tr[i + 1]} name={`Escena ${i + 1} (${tipo})`}>
            <Escena tipo={tipo} t={t.escenas[i]} et={t} cambio={cambio} acento={a} n={i} dur={tr[i + 1]} />
            <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,8,12,0) 58%, rgba(5,8,12,.9) 70%)'}} />
            <Rotulo n={i + 1} textos={t.escenas[i]} t={t} cambio={cambio} acento={a} />
          </Sequence>
        );
      })}
      <Sequence from={inicio[5]} name="Cierre">
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 35%, #0e2233 0%, #05080c 70%)'}} />
        <Cierre idioma={idioma} t={t} />
      </Sequence>
      <Cabecera idioma={idioma} />
      {voz.duraciones.map((_, i) => (
        <Sequence key={i} from={inicio[i] + 4} name={`Voz ${i}`}>
          <Audio src={staticFile(`${voz.carpeta}/${i}.mp3`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const PortadaExplicativo3D: React.FC<ExplicativoProps> = ({idioma, textos}) => (
  <AbsoluteFill style={{background: '#05080c'}}>
    <Sequence from={-60}>
      <Portada3D idioma={idioma} t={textos} dur={120} />
    </Sequence>
    <Cabecera idioma={idioma} />
  </AbsoluteFill>
);

export {GREEN};
