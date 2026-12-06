import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Employee } from '../data/types';
import { M } from './materials';

interface Props {
  employee: Employee;
  animate: boolean;
  highlight: boolean;
}

/**
 * Personaje low-poly sentado, mirando a -Z, con las manos en el teclado.
 * Construido con primitivas para no depender de modelos externos; en fases
 * posteriores puede sustituirse por un modelo GLB con el mismo punto de anclaje.
 */
export function Character({ employee, animate, highlight }: Props) {
  const { look, status } = employee;
  const mats = useMemo(() => {
    const skin = new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.65 });
    const hair = new THREE.MeshStandardMaterial({ color: look.hair, roughness: 0.85, flatShading: look.hairStyle === 'curly' });
    const shirt = new THREE.MeshStandardMaterial({ color: look.shirt, roughness: 0.75, emissive: '#ffffff', emissiveIntensity: 0 });
    return { skin, hair, shirt };
  }, [look]);

  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const lArm = useRef<THREE.Group>(null);
  const rArm = useRef<THREE.Group>(null);
  const lFore = useRef<THREE.Group>(null);
  const rFore = useRef<THREE.Group>(null);

  const resting = status === 'pausa';
  const phase = useMemo(() => employee.id.charCodeAt(0) * 0.37, [employee.id]);

  useFrame((s) => {
    const target = highlight ? 0.12 : 0;
    mats.shirt.emissiveIntensity += (target - mats.shirt.emissiveIntensity) * 0.15;
    if (!animate) return;
    const t = s.clock.elapsedTime + phase;
    if (torso.current) torso.current.scale.y = 1 + Math.sin(t * 1.6) * 0.012;
    if (head.current) {
      head.current.rotation.y = Math.sin(t * 0.35) * (status === 'reunion' ? 0.35 : 0.15);
      head.current.rotation.x = resting ? -0.1 : 0.06 + Math.sin(t * 0.8) * 0.03;
    }
    if (!resting && lFore.current && rFore.current) {
      const typing = status === 'reunion' ? 0.01 : 0.07;
      lFore.current.rotation.x = 0.8 + Math.sin(t * 11) * typing;
      rFore.current.rotation.x = 0.8 + Math.sin(t * 11 + 1.9) * typing;
    }
  });

  const shoulderSwing = resting ? 0.25 : 0.7;
  const elbowBend = resting ? 1.15 : 0.8;

  return (
    <group>
      {/* Piernas */}
      {[-0.11, 0.11].map((x) => (
        <group key={x}>
          <mesh castShadow position={[x, 0.6, -0.08]} rotation={[Math.PI / 2, 0, 0]} material={M.pants}>
            <capsuleGeometry args={[0.075, 0.36, 4, 10]} />
          </mesh>
          <mesh castShadow position={[x, 0.33, -0.3]} material={M.pants}>
            <capsuleGeometry args={[0.065, 0.38, 4, 10]} />
          </mesh>
          <mesh position={[x, 0.045, -0.36]} material={M.shoe}>
            <boxGeometry args={[0.11, 0.08, 0.24]} />
          </mesh>
        </group>
      ))}

      {/* Torso, cabeza y brazos */}
      <group ref={torso} position={[0, 0.62, 0.16]} rotation={[resting ? 0.12 : -0.08, 0, 0]}>
        <mesh castShadow position={[0, 0.3, 0]} scale={[1.18, 1, 0.78]} material={mats.shirt}>
          <capsuleGeometry args={[0.165, 0.32, 6, 14]} />
        </mesh>
        <mesh position={[0, 0.6, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.055, 0.06, 0.1, 10]} />
        </mesh>

        <group ref={head} position={[0, 0.76, -0.02]}>
          <mesh castShadow material={mats.skin}>
            <sphereGeometry args={[0.145, 24, 18]} />
          </mesh>
          {/* Ojos */}
          {[-0.05, 0.05].map((x) => (
            <mesh key={x} position={[x, 0.015, -0.135]} material={M.shoe}>
              <sphereGeometry args={[0.016, 8, 6]} />
            </mesh>
          ))}
          <Hair style={look.hairStyle} mat={mats.hair} />
          {status === 'reunion' && (
            <group>
              <mesh rotation={[0, Math.PI / 2, 0]} material={M.blackMetal}>
                <torusGeometry args={[0.165, 0.014, 6, 24, Math.PI]} />
              </mesh>
              {[-0.16, 0.16].map((x) => (
                <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M.blackMetal}>
                  <cylinderGeometry args={[0.05, 0.05, 0.04, 14]} />
                </mesh>
              ))}
              <mesh position={[-0.12, -0.08, -0.08]} rotation={[0.9, 0, 0.3]} material={M.blackMetal}>
                <cylinderGeometry args={[0.008, 0.008, 0.18, 6]} />
              </mesh>
            </group>
          )}
        </group>

        {[
          { x: -0.23, ref: lArm, fore: lFore },
          { x: 0.23, ref: rArm, fore: rFore },
        ].map(({ x, ref, fore }) => (
          <group key={x} ref={ref} position={[x, 0.46, 0]} rotation={[shoulderSwing, 0, x < 0 ? -0.08 : 0.08]}>
            <mesh castShadow position={[0, -0.14, 0]} material={mats.shirt}>
              <capsuleGeometry args={[0.058, 0.2, 4, 10]} />
            </mesh>
            <group ref={fore} position={[0, -0.28, 0]} rotation={[elbowBend, 0, 0]}>
              <mesh castShadow position={[0, -0.15, 0]} material={mats.shirt}>
                <capsuleGeometry args={[0.05, 0.2, 4, 10]} />
              </mesh>
              <mesh position={[0, -0.31, 0]} material={mats.skin}>
                <sphereGeometry args={[0.052, 12, 10]} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

function Hair({ style, mat }: { style: Employee['look']['hairStyle']; mat: THREE.Material }) {
  const r = style === 'buzz' ? 0.151 : style === 'curly' ? 0.172 : 0.158;
  const segs: [number, number] = style === 'curly' ? [9, 6] : [24, 12];
  return (
    <group>
      <mesh castShadow rotation={[0.55, 0, 0]} position={[0, 0.012, 0.008]} material={mat}>
        <sphereGeometry args={[r, segs[0], segs[1], 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* nuca */}
      <mesh position={[0, -0.02, 0.06]} rotation={[0.2, 0, 0]} scale={[1, 0.8, 0.75]} material={mat}>
        <sphereGeometry args={[r * 0.95, segs[0], segs[1]]} />
      </mesh>
      {style === 'long' && (
        <mesh castShadow position={[0, -0.16, 0.08]} scale={[1.05, 1, 0.55]} material={mat}>
          <capsuleGeometry args={[0.13, 0.2, 4, 12]} />
        </mesh>
      )}
      {style === 'bun' && (
        <mesh castShadow position={[0, 0.12, 0.13]} material={mat}>
          <sphereGeometry args={[0.07, 14, 10]} />
        </mesh>
      )}
    </group>
  );
}
