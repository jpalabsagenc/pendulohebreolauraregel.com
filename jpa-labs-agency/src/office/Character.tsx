import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Employee } from '../data/types';
import { departments } from '../data/departments';
import { M } from './materials';

interface Props {
  employee: Employee;
  animate: boolean;
  highlight: boolean;
}

type Outfit = 'blazer' | 'sweater' | 'shirt';

const leads = new Set(departments.map((d) => d.leadId));
const PANTS = ['#23262d', '#3a3f4a', '#2f2a26', '#4a4640', '#1d2230'];

// Perfil del torso (radio, altura) para LatheGeometry: cintura, pecho y hombros.
const TORSO_PROFILE = [
  [0.0, 0.0], [0.135, 0.0], [0.15, 0.06], [0.142, 0.16], [0.15, 0.27], [0.168, 0.38], [0.172, 0.45], [0.15, 0.52], [0.09, 0.565], [0.0, 0.57],
].map(([r, y]) => new THREE.Vector2(r, y));
const torsoGeo = new THREE.LatheGeometry(TORSO_PROFILE, 28);

/**
 * Persona sentada (mira a -Z) con proporciones humanas: cabeza ovalada con rasgos,
 * torso modelado, brazos articulados y manos sobre el teclado.
 * Hecha con geometría procedural; en fases futuras puede cambiarse por un modelo GLB.
 */
export function Character({ employee, animate, highlight }: Props) {
  const { look, status } = employee;
  const idx = useMemo(() => employee.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0), [employee.id]);
  const outfit: Outfit = leads.has(employee.id) ? 'blazer' : idx % 2 ? 'sweater' : 'shirt';

  const mats = useMemo(() => {
    const skin = new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.55 });
    const hair = new THREE.MeshStandardMaterial({ color: look.hair, roughness: 0.75, flatShading: look.hairStyle === 'curly' });
    const top = new THREE.MeshStandardMaterial({ color: look.shirt, roughness: outfit === 'sweater' ? 1 : 0.8, emissive: '#ffffff', emissiveIntensity: 0, map: M.fabric.map });
    const inner = new THREE.MeshStandardMaterial({ color: outfit === 'blazer' ? '#f1efe9' : look.shirt, roughness: 0.85 });
    const pants = new THREE.MeshStandardMaterial({ color: PANTS[idx % PANTS.length], roughness: 0.9, map: M.pants.map });
    const brow = new THREE.MeshStandardMaterial({ color: look.hair, roughness: 0.9 });
    return { skin, hair, top, inner, pants, brow };
  }, [look, outfit, idx]);

  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const lFore = useRef<THREE.Group>(null);
  const rFore = useRef<THREE.Group>(null);
  const rArm = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);

  const resting = status === 'pausa';
  const phase = (idx % 17) * 0.61;

  useFrame((s) => {
    const target = highlight ? 0.1 : 0;
    mats.top.emissiveIntensity += (target - mats.top.emissiveIntensity) * 0.15;
    if (!animate) return;
    const t = s.clock.elapsedTime + phase;
    if (torso.current) torso.current.scale.y = 1 + Math.sin(t * 1.5) * 0.008; // respiración
    if (head.current) {
      // mira la pantalla, de vez en cuando gira hacia un lado
      const glance = Math.max(0, Math.sin(t * 0.23)) ** 6;
      head.current.rotation.y = (status === 'reunion' ? Math.sin(t * 0.5) * 0.25 : 0) + glance * 0.5 * (idx % 2 ? 1 : -1);
      head.current.rotation.x = resting ? -0.08 : 0.1 + Math.sin(t * 0.7) * 0.02;
    }
    if (eyes.current) eyes.current.scale.y = (t * 0.9) % 4.2 < 0.12 ? 0.1 : 1; // parpadeo
    if (!resting && lFore.current && rFore.current) {
      const typing = status === 'reunion' ? 0.006 : 0.045;
      lFore.current.rotation.x = 0.82 + Math.max(0, Math.sin(t * 13)) * typing;
      rFore.current.rotation.x = 0.82 + Math.max(0, Math.sin(t * 13 + 2.1)) * typing;
    }
    if (rArm.current && !resting) rArm.current.rotation.y = Math.sin(t * 0.4) * 0.06; // mano al ratón
  });

  const swing = resting ? 0.25 : 0.62;
  const bend = resting ? 1.25 : 0.82;

  return (
    <group>
      {/* ---------- Piernas ---------- */}
      {[-0.1, 0.1].map((x) => (
        <group key={x}>
          {/* muslo */}
          <mesh castShadow position={[x, 0.595, -0.07]} rotation={[Math.PI / 2, 0, 0]} material={mats.pants}>
            <cylinderGeometry args={[0.075, 0.088, 0.44, 14]} />
          </mesh>
          {/* rodilla */}
          <mesh castShadow position={[x, 0.585, -0.29]} material={mats.pants}>
            <sphereGeometry args={[0.072, 14, 10]} />
          </mesh>
          {/* pierna */}
          <mesh castShadow position={[x, 0.33, -0.31]} rotation={[0.05, 0, 0]} material={mats.pants}>
            <cylinderGeometry args={[0.064, 0.052, 0.5, 14]} />
          </mesh>
          {/* zapato */}
          <group position={[x, 0.045, -0.37]}>
            <mesh castShadow position={[0, 0.02, 0]} scale={[0.85, 0.7, 1.7]} material={M.shoe}>
              <sphereGeometry args={[0.065, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            <mesh position={[0, 0.006, 0]} material={M.sole}>
              <boxGeometry args={[0.105, 0.014, 0.22]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* ---------- Torso, cabeza y brazos ---------- */}
      <group ref={torso} position={[0, 0.58, 0.17]} rotation={[resting ? 0.14 : -0.07, 0, 0]}>
        {/* cadera */}
        <mesh castShadow position={[0, 0.03, 0]} scale={[1, 0.6, 0.78]} material={mats.pants}>
          <sphereGeometry args={[0.16, 20, 12]} />
        </mesh>
        <mesh castShadow scale={[1, 1, 0.68]} geometry={torsoGeo} material={mats.top} />
        {outfit === 'blazer' && (
          <>
            {/* camisa visible en la apertura de la americana */}
            <mesh position={[0, 0.42, -0.105]} rotation={[0.18, 0, Math.PI]} material={mats.inner}>
              <coneGeometry args={[0.06, 0.2, 3]} />
            </mesh>
            {[-1, 1].map((sd) => (
              <mesh key={sd} position={[sd * 0.05, 0.43, -0.1]} rotation={[0.2, 0, sd * 0.45]} material={mats.top}>
                <boxGeometry args={[0.035, 0.2, 0.012]} />
              </mesh>
            ))}
          </>
        )}
        {/* cuello de camisa */}
        <mesh position={[0, 0.56, 0]} rotation={[Math.PI / 2, 0, 0]} material={outfit === 'sweater' ? mats.top : mats.inner}>
          <torusGeometry args={[0.058, 0.016, 8, 20]} />
        </mesh>
        {/* cuello */}
        <mesh castShadow position={[0, 0.62, 0.005]} material={mats.skin}>
          <cylinderGeometry args={[0.045, 0.052, 0.12, 14]} />
        </mesh>

        {/* Cabeza */}
        <group ref={head} position={[0, 0.775, -0.005]}>
          <mesh castShadow scale={[0.92, 1.12, 1]} material={mats.skin}>
            <sphereGeometry args={[0.105, 32, 24]} />
          </mesh>
          {/* mandíbula */}
          <mesh position={[0, -0.055, -0.02]} scale={[0.8, 0.62, 0.86]} material={mats.skin}>
            <sphereGeometry args={[0.1, 24, 16]} />
          </mesh>
          {/* nariz */}
          <mesh position={[0, -0.005, -0.105]} rotation={[-0.35, 0, 0]} material={mats.skin}>
            <coneGeometry args={[0.016, 0.05, 10]} />
          </mesh>
          {/* orejas */}
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.097, 0.0, 0.0]} scale={[0.35, 1, 0.7]} material={mats.skin}>
              <sphereGeometry args={[0.03, 12, 10]} />
            </mesh>
          ))}
          {/* ojos */}
          <group ref={eyes} position={[0, 0.022, 0]}>
            {[-0.036, 0.036].map((x) => (
              <group key={x} position={[x, 0, -0.088]}>
                <mesh scale={[1.25, 0.8, 0.6]} material={M.eyeWhite}>
                  <sphereGeometry args={[0.014, 12, 10]} />
                </mesh>
                <mesh position={[0, 0, -0.007]} material={M.iris}>
                  <sphereGeometry args={[0.0085, 10, 8]} />
                </mesh>
              </group>
            ))}
          </group>
          {/* cejas */}
          {[-0.037, 0.037].map((x) => (
            <mesh key={x} position={[x, 0.052, -0.094]} rotation={[0.25, 0, x > 0 ? -0.1 : 0.1]} material={mats.brow}>
              <boxGeometry args={[0.034, 0.007, 0.008]} />
            </mesh>
          ))}
          {/* boca */}
          <mesh position={[0, -0.06, -0.088]} rotation={[0.2, 0, 0]} material={M.lips}>
            <boxGeometry args={[0.034, 0.008, 0.008]} />
          </mesh>
          <Hair style={look.hairStyle} mat={mats.hair} />
          {status === 'reunion' && <Headset />}
        </group>

        {/* Brazos */}
        {[-1, 1].map((sd) => (
          <group key={sd} ref={sd > 0 ? rArm : undefined} position={[sd * 0.19, 0.49, 0]}>
            <group rotation={[swing, 0, sd * 0.06]}>
              {/* hombro */}
              <mesh castShadow material={mats.top}>
                <sphereGeometry args={[0.062, 16, 12]} />
              </mesh>
              {/* brazo */}
              <mesh castShadow position={[0, -0.14, 0]} material={mats.top}>
                <cylinderGeometry args={[0.056, 0.047, 0.28, 14]} />
              </mesh>
              <group ref={sd < 0 ? lFore : rFore} position={[0, -0.28, 0]} rotation={[bend, 0, 0]}>
                {/* codo */}
                <mesh castShadow material={mats.top}>
                  <sphereGeometry args={[0.048, 14, 10]} />
                </mesh>
                {/* antebrazo (manga hasta la muñeca) */}
                <mesh castShadow position={[0, -0.12, 0]} material={mats.top}>
                  <cylinderGeometry args={[0.047, 0.038, 0.24, 14]} />
                </mesh>
                {outfit === 'blazer' && (
                  <mesh position={[0, -0.235, 0]} material={mats.inner}>
                    <cylinderGeometry args={[0.037, 0.037, 0.02, 12]} />
                  </mesh>
                )}
                {/* mano: palma y pulgar */}
                <group position={[0, -0.29, 0.005]} rotation={[0.25, 0, 0]}>
                  <mesh castShadow scale={[1, 1.35, 0.45]} material={mats.skin}>
                    <sphereGeometry args={[0.04, 14, 10]} />
                  </mesh>
                  <mesh position={[-sd * 0.032, 0.012, -0.01]} rotation={[0, 0, sd * 0.6]} material={mats.skin}>
                    <capsuleGeometry args={[0.011, 0.035, 4, 8]} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

function Headset() {
  return (
    <group>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[0, 0.02, 0]} material={M.blackMetal}>
        <torusGeometry args={[0.122, 0.01, 6, 24, Math.PI]} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 0.112, -0.005, 0]} rotation={[0, 0, Math.PI / 2]} material={M.blackMetal}>
          <cylinderGeometry args={[0.04, 0.04, 0.03, 16]} />
        </mesh>
      ))}
      <mesh position={[-0.09, -0.07, -0.06]} rotation={[0.9, 0.3, 0.4]} material={M.blackMetal}>
        <cylinderGeometry args={[0.005, 0.005, 0.13, 6]} />
      </mesh>
    </group>
  );
}

function Hair({ style, mat }: { style: Employee['look']['hairStyle']; mat: THREE.Material }) {
  const r = style === 'buzz' ? 0.108 : style === 'curly' ? 0.122 : 0.114;
  const segs: [number, number] = style === 'curly' ? [12, 8] : [32, 16];
  return (
    <group scale={[0.94, 1.1, 1.02]}>
      {/* casquete: deja libre la cara */}
      <mesh castShadow rotation={[0.88, 0, 0]} position={[0, 0.012, 0.008]} material={mat}>
        <sphereGeometry args={[r, segs[0], segs[1], 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* nuca */}
      <mesh position={[0, -0.015, 0.035]} scale={[1, 0.95, 0.85]} material={mat}>
        <sphereGeometry args={[r * 0.93, segs[0], segs[1], 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      </mesh>
      {style === 'long' && (
        <>
          <mesh castShadow position={[0, -0.12, 0.05]} scale={[1.05, 1, 0.5]} material={mat}>
            <capsuleGeometry args={[0.1, 0.16, 6, 16]} />
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.09, -0.07, -0.02]} scale={[0.35, 1, 0.6]} material={mat}>
              <capsuleGeometry args={[0.05, 0.12, 4, 10]} />
            </mesh>
          ))}
        </>
      )}
      {style === 'bun' && (
        <mesh castShadow position={[0, 0.1, 0.1]} material={mat}>
          <sphereGeometry args={[0.05, 16, 12]} />
        </mesh>
      )}
      {style === 'curly' &&
        [...Array(7)].map((_, i) => (
          <mesh key={i} position={[Math.cos(i * 0.9) * 0.085, 0.06 + (i % 3) * 0.015, 0.02 + Math.sin(i * 0.9) * 0.06]} material={mat}>
            <icosahedronGeometry args={[0.04, 0]} />
          </mesh>
        ))}
    </group>
  );
}
