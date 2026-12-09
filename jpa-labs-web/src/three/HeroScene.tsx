'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createChromeMaterial, createBrushedGoldMaterial, createDotTexture, createEnvironment, createLogoGeometry, isLowPower } from './logo';

function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const env = createEnvironment(gl);
    scene.environment = env;
    return () => env.dispose();
  }, [gl, scene]);
  return null;
}

function Rig({ still, low }: { still: boolean; low: boolean }) {
  const geo = useMemo(() => createLogoGeometry(low ? 'low' : 'high'), [low]);
  const mat = useMemo(() => [createBrushedGoldMaterial(), createChromeMaterial()], []);
  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#d5b584', transparent: true, opacity: 0.55 }), []);
  const ringMat2 = useMemo(() => new THREE.MeshBasicMaterial({ color: '#f3e3bd', transparent: true, opacity: 0.22 }), []);
  const dot = useMemo(() => createDotTexture(), []);
  const dust = useMemo(() => {
    const n = low ? 260 : 600;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 6 - 1], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    return g;
  }, [low]);
  const dustMat = useMemo(() => new THREE.PointsMaterial({ size: 0.035, map: dot, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, color: '#f0dbb7' }), [dot]);

  useEffect(() => () => [geo, ...mat, ringMat, ringMat2, dot, dust, dustMat].forEach((x) => x.dispose()), [geo, mat, ringMat, ringMat2, dot, dust, dustMat]);

  const group = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);
  const light = useRef<THREE.PointLight>(null);
  const { pointer, size, camera } = useThree();
  // Encaje responsive: el logo cabe siempre en el lienzo y, en pantallas anchas, se desplaza a la derecha.
  const aspect = size.width / Math.max(1, size.height);
  const wide = size.width > 760 && aspect > 0.95;
  useEffect(() => {
    camera.position.z = Math.max(wide ? 7.6 : 6.4, 4.6 / (0.728 * aspect));
    camera.updateProjectionMatrix();
  }, [aspect, wide, camera]);
  const offsetX = wide ? Math.min(1.9, 0.9 + (aspect - 1.2) * 1.2) : 0;

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (!group.current) return;
    const tx = still ? 0 : pointer.y * -0.18;
    const ty = still ? -0.35 : Math.sin(t * 0.35) * 0.45 + pointer.x * 0.35;
    group.current.rotation.x += (tx - group.current.rotation.x) * Math.min(1, dt * 3);
    group.current.rotation.y += (ty - group.current.rotation.y) * Math.min(1, dt * 3);
    group.current.position.y = still ? 0 : Math.sin(t * 0.8) * 0.06;
    if (rings.current && !still) {
      rings.current.rotation.z = t * 0.08;
      rings.current.rotation.x = 1.25 + Math.sin(t * 0.3) * 0.08;
    }
    if (dustRef.current && !still) dustRef.current.rotation.y = t * 0.015;
    if (light.current) light.current.position.set(Math.cos(t * 0.7) * 3.4, Math.sin(t * 0.5) * 1.4, 2.6);
  });

  return (
    <>
      <group position={[offsetX, 0, 0]}>
      <group ref={group}>
        <mesh geometry={geo} material={mat} />
      </group>
      <group ref={rings} rotation={[1.25, 0, 0]}>
        <mesh material={ringMat}>
          <torusGeometry args={[2.55, 0.006, 8, 160]} />
        </mesh>
        <mesh material={ringMat2} rotation={[0, 0.25, 0]}>
          <torusGeometry args={[3.1, 0.004, 8, 160]} />
        </mesh>
      </group>
      </group>
      <points ref={dustRef} geometry={dust} material={dustMat} />
      <pointLight ref={light} color="#d9a866" intensity={45} distance={14} />
      <pointLight position={[-3, -2, 3]} color="#f3dcb6" intensity={18} distance={12} />
    </>
  );
}

export default function HeroScene({ reduced }: { reduced: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const low = isLowPower();

  // Pausa el render cuando el hero no está en pantalla: ahorra batería y CPU.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={visible ? (reduced ? 'demand' : 'always') : 'never'}
        dpr={low ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 6.2], fov: 40 }}
        gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
      >
        <Env />
        <ambientLight intensity={0.2} />
        <directionalLight position={[2, 3, 4]} intensity={1.3} />
        <Rig still={reduced} low={low} />
      </Canvas>
    </div>
  );
}
