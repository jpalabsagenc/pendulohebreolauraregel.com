'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { createChromeMaterial, createBrushedGoldMaterial, createDotTexture, createEnvironment, createLogoGeometry, isLowPower } from './logo';

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const env = createEnvironment(gl);
    scene.environment = env;
    return () => env.dispose();
  }, [gl, scene]);
  return null;
}

function Logo({ low }: { low: boolean }) {
  const geo = useMemo(() => createLogoGeometry(low ? 'low' : 'high'), [low]);
  const mat = useMemo(() => {
    const ms = [createBrushedGoldMaterial(), createChromeMaterial()];
    for (const m of ms) {
      m.transparent = true;
      m.opacity = 0;
    }
    return ms;
  }, []);
  const count = low ? 1800 : 4200;

  // Destino de cada partícula: un punto de la superficie del logo. Origen: una esfera amplia.
  const { from, to, delay, pointsGeo } = useMemo(() => {
    const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).build();
    const from = new Float32Array(count * 3);
    const to = new Float32Array(count * 3);
    const delay = new Float32Array(count);
    const p = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      sampler.sample(p);
      to.set([p.x, p.y, p.z], i * 3);
      const r = 5 + Math.random() * 6;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      from.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.6, r * Math.cos(ph) - 2], i * 3);
      delay[i] = Math.random() * 0.55;
    }
    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(from.slice(), 3));
    return { from, to, delay, pointsGeo };
  }, [geo, count]);

  const dot = useMemo(() => createDotTexture(), []);
  const pMat = useMemo(
    () => new THREE.PointsMaterial({ size: low ? 0.05 : 0.04, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#f6e5bd' }),
    [dot, low],
  );

  const group = useRef<THREE.Group>(null);
  const warm1 = useRef<THREE.PointLight>(null);
  const warm2 = useRef<THREE.PointLight>(null);
  const start = useRef<number | null>(null);

  useEffect(
    () => () => {
      geo.dispose();
      mat.forEach((m) => m.dispose());
      pointsGeo.dispose();
      pMat.dispose();
      dot.dispose();
    },
    [geo, mat, pointsGeo, pMat, dot],
  );

  useFrame((state) => {
    if (start.current === null) start.current = state.clock.elapsedTime;
    const t = state.clock.elapsedTime - start.current;

    // 1) Partículas que se reúnen formando el símbolo (0,2 s → 2,2 s)
    const pos = pointsGeo.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const k = easeInOut(clamp01((t - 0.2 - delay[i]) / 1.45));
      const swirl = (1 - k) * 1.4;
      const fx = from[i * 3], fy = from[i * 3 + 1], fz = from[i * 3 + 2];
      const x = fx + (to[i * 3] - fx) * k;
      const z = fz + (to[i * 3 + 2] - fz) * k;
      arr[i * 3] = x * Math.cos(swirl) - z * Math.sin(swirl);
      arr[i * 3 + 1] = fy + (to[i * 3 + 1] - fy) * k;
      arr[i * 3 + 2] = x * Math.sin(swirl) + z * Math.cos(swirl);
    }
    pos.needsUpdate = true;
    pMat.opacity = clamp01(t / 0.4) * (1 - clamp01((t - 2.1) / 0.7));
    pMat.size = (low ? 0.05 : 0.04) * (1 + clamp01((t - 1.6) / 0.6) * 0.6);

    // 2) El metal aparece con un destello (1,7 s → 2,6 s)
    const op = easeOut(clamp01((t - 1.7) / 0.9));
    for (const m of mat) {
      m.opacity = op;
      m.transparent = op < 1;
    }
    mat[1].emissive.setRGB(0.9, 0.62, 0.3);
    mat[1].emissiveIntensity = Math.max(0, 1 - Math.abs(t - 2.2) / 0.45) * 0.7;

    // 3) Giro suave con luces doradas que recorren el metal
    if (group.current) {
      group.current.rotation.y = -0.9 * (1 - easeOut(clamp01(t / 3))) + Math.sin(t * 0.6) * 0.12;
      group.current.rotation.x = Math.sin(t * 0.4) * 0.05;
      const s = 0.92 + 0.08 * easeOut(clamp01((t - 1.5) / 1.5));
      group.current.scale.setScalar(s);
    }
    const a = t * 1.1;
    warm1.current?.position.set(Math.cos(a) * 3.2, Math.sin(a * 0.7) * 1.2, 2.4);
    warm2.current?.position.set(Math.cos(a + Math.PI) * 3, -1, 2 + Math.sin(a) * 0.8);
  });

  return (
    <group ref={group}>
      <mesh geometry={geo} material={mat} />
      <points geometry={pointsGeo} material={pMat} />
      <pointLight ref={warm1} color="#d9a866" intensity={40} distance={12} />
      <pointLight ref={warm2} color="#f3d2a0" intensity={28} distance={12} />
    </group>
  );
}

export default function IntroScene() {
  const low = isLowPower();
  return (
    <Canvas
      dpr={low ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0, 6], fov: 40 }}
      gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <Env />
      <ambientLight intensity={0.15} />
      <directionalLight position={[2, 3, 4]} intensity={1.4} />
      <Logo low={low} />
    </Canvas>
  );
}
