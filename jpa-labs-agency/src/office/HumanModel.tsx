import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { artifactModelIds } from './artifactModels';

/** Altura y posición de la cadera de una persona sentada en la silla del puesto (coordenadas locales). */
const HIP = new THREE.Vector3(0, 0.64, 0.16);

/** `npm run build:artifact` usa los adjuntos del artefacto; el resto de builds, public/models. */
export const modelUrl = (id: string) =>
  import.meta.env.VITE_MODELS === 'artifact' && artifactModelIds[id] ? `/_blob/${artifactModelIds[id]}` : `./models/${id}.glb`;

/**
 * Persona 3D realista (MakeHuman, CC0) con su animación «sentado en silla».
 * Mira a -Z como el resto del puesto: el modelo viene mirando a +Z y se gira 180°.
 * La cadera se coloca automáticamente sobre el asiento, sea cual sea la estatura.
 */
export function HumanModel({ id, animate, phase }: { id: string; animate: boolean; phase: number }) {
  const gltf = useGLTF(modelUrl(id), false, true);
  const scene = useMemo(() => {
    const s = cloneSkinned(gltf.scene);
    s.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
        m.frustumCulled = false; // las mallas con esqueleto cambian de forma al animarse
      }
    });
    return s;
  }, [gltf.scene]);

  const root = useRef<THREE.Group>(null);
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene]);

  useEffect(() => {
    const clip = gltf.animations.find((a) => /sit idle/i.test(a.name)) ?? gltf.animations[0];
    if (!clip) return;
    const action = mixer.clipAction(clip);
    action.play();
    mixer.setTime((phase * 1.37) % clip.duration); // cada persona en un momento distinto

    // Coloca la cadera sobre el asiento con la postura ya aplicada.
    scene.position.set(0, 0, 0);
    scene.parent?.updateWorldMatrix(true, false);
    scene.updateMatrixWorld(true);
    let hips: THREE.Object3D | undefined;
    scene.traverse((o) => {
      if (!hips && (o as THREE.Bone).isBone && /hips|pelvis/i.test(o.name)) hips = o;
    });
    if (hips) {
      const p = hips.getWorldPosition(new THREE.Vector3());
      if (scene.parent) scene.parent.worldToLocal(p);
      // El grupo exterior gira 180° (rotación Y = π), así que z local del modelo se invierte.
      scene.position.set(-p.x, HIP.y - p.y, -HIP.z - p.z);
    }
    return () => {
      action.stop();
    };
  }, [gltf.animations, mixer, scene, phase]);

  useFrame((_, dt) => {
    if (animate) mixer.update(Math.min(dt, 0.1));
  });

  return (
    <group ref={root} rotation={[0, Math.PI, 0]}>
      <primitive object={scene} />
    </group>
  );
}
