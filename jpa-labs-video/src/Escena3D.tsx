import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';

// Piezas 3D reutilizables (Three.js dentro de Remotion: se renderiza gratis, sin IA de vídeo)

export const CYAN = '#00D9FF';
export const RED = '#FF4D6D';
export const GREEN = '#2EE59D';

// Textura de canvas para escribir texto/emoji sobre una cara de la carta
export const useTexturaCarta = (opts: {icono: string; titulo: string; etiqueta: string; color: string; fondo?: string}) =>
  useMemo(() => {
    const W = 768;
    const H = 1024;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, opts.fondo ?? '#132433');
    grad.addColorStop(1, '#070c12');
    g.fillStyle = grad;
    g.beginPath();
    g.roundRect(0, 0, W, H, 70);
    g.fill();
    g.lineWidth = 14;
    g.strokeStyle = opts.color;
    g.beginPath();
    g.roundRect(10, 10, W - 20, H - 20, 62);
    g.stroke();
    // etiqueta
    g.font = '800 46px "JetBrains Mono", monospace';
    g.textAlign = 'center';
    g.fillStyle = opts.color;
    g.fillText(opts.etiqueta, W / 2, 120);
    // icono
    g.font = '300px "Noto Color Emoji", sans-serif';
    g.fillText(opts.icono, W / 2, 500);
    // título (ajuste de líneas)
    g.font = '900 64px Inter, sans-serif';
    g.fillStyle = 'white';
    const palabras = opts.titulo.split(' ');
    const lineas: string[] = [];
    let l = '';
    for (const p of palabras) {
      const t = l ? l + ' ' + p : p;
      if (g.measureText(t).width > W - 110) {
        lineas.push(l);
        l = p;
      } else l = t;
    }
    if (l) lineas.push(l);
    const y0 = 690 - ((lineas.length - 1) * 76) / 2;
    lineas.forEach((ln, i) => g.fillText(ln, W / 2, y0 + i * 76));
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [opts.icono, opts.titulo, opts.etiqueta, opts.color, opts.fondo]);

// Carta digital de dos caras que gira de PROBLEMA a SOLUCIÓN
export const Carta: React.FC<{
  frente: {icono: string; titulo: string; etiqueta: string};
  dorso: {icono: string; titulo: string; etiqueta: string};
  cambio: number;
  position?: [number, number, number];
  escala?: number;
}> = ({frente, dorso, cambio, position = [0, 0, 0], escala = 1}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tF = useTexturaCarta({...frente, color: RED, fondo: '#2a1219'});
  const tD = useTexturaCarta({...dorso, color: GREEN, fondo: '#0f2a22'});
  const entrada = spring({frame: f, fps, config: {damping: 14}});
  const giro = spring({frame: f - cambio, fps, config: {damping: 11, mass: 0.9}});
  const flota = Math.sin(f / 18) * 0.06;
  const balanceo = Math.sin(f / 25) * 0.12 * (1 - giro * 0.5);
  return (
    <group position={[position[0], position[1] + flota + (1 - entrada) * -3, position[2]]} scale={escala * (0.6 + entrada * 0.4)} rotation={[0.05, balanceo + giro * Math.PI, 0]}>
      <mesh>
        <boxGeometry args={[2.4, 3.2, 0.06]} />
        <meshStandardMaterial color="#0b141c" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[2.36, 3.15]} />
        <meshBasicMaterial map={tF} transparent toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.032]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.36, 3.15]} />
        <meshBasicMaterial map={tD} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

// Coche low-poly
export const Coche3D: React.FC<{color?: string; position?: [number, number, number]; rotY?: number; escala?: number}> = ({color = '#d62839', position = [0, 0, 0], rotY = 0, escala = 1}) => (
  <group position={position} rotation={[0, rotY, 0]} scale={escala}>
    <mesh position={[0, 0.45, 0]} castShadow>
      <boxGeometry args={[2.6, 0.55, 1.2]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.25} />
    </mesh>
    <mesh position={[-0.15, 0.92, 0]} castShadow>
      <boxGeometry args={[1.4, 0.45, 1.05]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.25} />
    </mesh>
    <mesh position={[-0.15, 0.93, 0]}>
      <boxGeometry args={[1.42, 0.34, 1.07]} />
      <meshStandardMaterial color="#9fd8ef" metalness={0.9} roughness={0.05} transparent opacity={0.85} />
    </mesh>
    {[
      [0.85, 0.22, 0.6],
      [-0.85, 0.22, 0.6],
      [0.85, 0.22, -0.6],
      [-0.85, 0.22, -0.6],
    ].map((p, i) => (
      <mesh key={i} position={p as [number, number, number]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.2, 24]} />
        <meshStandardMaterial color="#15191f" roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[1.31, 0.5, 0.38]}>
      <boxGeometry args={[0.02, 0.1, 0.22]} />
      <meshBasicMaterial color="#fff6c2" />
    </mesh>
    <mesh position={[1.31, 0.5, -0.38]}>
      <boxGeometry args={[0.02, 0.1, 0.22]} />
      <meshBasicMaterial color="#fff6c2" />
    </mesh>
  </group>
);

// Suelo de showroom con rejilla y plataforma giratoria
export const Showroom: React.FC<{acento: string}> = ({acento}) => {
  const f = useCurrentFrame();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#070d13" metalness={0.4} roughness={0.6} />
      </mesh>
      <gridHelper args={[60, 60, acento, '#123040']} position={[0, 0.002, 0]} />
      <mesh position={[0, 0.06, 0]} rotation={[0, f * 0.01, 0]} receiveShadow>
        <cylinderGeometry args={[2.2, 2.3, 0.12, 64]} />
        <meshStandardMaterial color="#111c26" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.15, 2.25, 64]} />
        <meshBasicMaterial color={acento} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const Luces: React.FC<{acento: string}> = ({acento}) => (
  <>
    <ambientLight intensity={0.5} />
    <directionalLight position={[4, 8, 5]} intensity={2.2} castShadow />
    <pointLight position={[-4, 3, 3]} intensity={25} color={acento} />
    <pointLight position={[4, 2, -3]} intensity={18} color="#ff4d6d" />
  </>
);

// Prueba: showroom + coche girando + carta que gira
export const Prueba3D: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const cam = interpolate(f, [0, 150], [0, 0.6]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 35%, #0e2233 0%, #06090d 70%)'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [Math.sin(cam) * 9, 3.2, Math.cos(cam) * 9], fov: 45}} onCreated={({camera}) => camera.lookAt(0, 1.5, 0)}>
        <Luces acento={CYAN} />
        <Showroom acento={CYAN} />
        <group rotation={[0, f * 0.01, 0]}>
          <Coche3D position={[0, 0.12, 0]} />
        </group>
        <Carta
          position={[0, 3.6, 2]}
          escala={0.9}
          cambio={70}
          frente={{icono: '⏳', titulo: '3 horas sin respuesta', etiqueta: 'PROBLEMA'}}
          dorso={{icono: '⚡', titulo: 'Respuesta en 1 minuto', etiqueta: 'SOLUCIÓN'}}
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
