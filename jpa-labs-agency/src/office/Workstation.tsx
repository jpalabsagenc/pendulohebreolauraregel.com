import { Component, Suspense, useMemo, useRef, useState, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Employee } from '../data/types';
import { makeNameplateTexture, makeScreenTexture } from './textures';
import { Character } from './Character';
import { HumanModel } from './HumanModel';
import { M } from './materials';

interface Props {
  employee: Employee;
  accent: string;
  position: [number, number, number];
  rotation: number;
  selected: boolean;
  showLabel: boolean;
  animate: boolean;
  seed: number;
  plate?: 'raised' | 'front';
  onSelect: (id: string) => void;
}

/**
 * Puesto completo en coordenadas locales: la persona está en el origen mirando a -Z,
 * la silla detrás (+Z) y el escritorio delante (-Z).
 */
export function Workstation({ employee, accent, position, rotation, selected, showLabel, animate, seed, plate = 'raised', onSelect }: Props) {
  const [hover, setHover] = useState(false);
  const ring = useRef<THREE.Mesh>(null);
  const plateTex = useMemo(() => makeNameplateTexture(employee, accent), [employee, accent]);
  const screen = useMemo(() => makeScreenTexture(accent, seed * 977 + 13), [accent, seed]);
  const accentMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.9, toneMapped: false }),
    [accent],
  );
  const ringMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }),
    [accent],
  );

  useFrame((s) => {
    if (!ring.current) return;
    const target = selected ? 0.6 : hover ? 0.4 : 0.0;
    ringMat.opacity += (target - ringMat.opacity) * 0.15;
    const k = 1 + (selected ? Math.sin(s.clock.elapsedTime * 3) * 0.05 : 0);
    ring.current.scale.setScalar(k);
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHover(true);
    document.body.style.cursor = 'pointer';
  };
  const handleOut = () => {
    setHover(false);
    document.body.style.cursor = '';
  };
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(employee.id);
  };

  return (
    <group
      position={position}
      rotation={[0, rotation, 0]}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      {/* Anillo de selección en el suelo */}
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -0.25]} material={ringMat}>
        <ringGeometry args={[1.05, 1.2, 48]} />
      </mesh>

      {/* ---------- Escritorio (tablero de superficie sólida + bloque antracita) ---------- */}
      <group position={[0, 0, -0.62]}>
        <mesh castShadow receiveShadow position={[0, 0.75, 0]} material={M.solidSurface}>
          <boxGeometry args={[2.0, 0.08, 0.86]} />
        </mesh>
        {/* pata lateral del mismo material */}
        <mesh castShadow receiveShadow position={[-0.96, 0.37, 0]} material={M.solidSurface}>
          <boxGeometry args={[0.08, 0.74, 0.86]} />
        </mesh>
        {/* bloque antracita que sobresale hacia delante, como en la referencia */}
        <mesh castShadow receiveShadow position={[0.74, 0.355, -0.08]} material={M.charcoal}>
          <boxGeometry args={[0.42, 0.71, 1.0]} />
        </mesh>
        <mesh position={[-0.2, 0.709, 0.432]} material={accentMat}>
          <boxGeometry args={[1.2, 0.012, 0.006]} />
        </mesh>

        {/* Monitor plateado */}
        <group position={[0, 0.79, -0.2]}>
          <mesh position={[0, 0.006, 0]} material={M.monitorBody}>
            <boxGeometry args={[0.24, 0.012, 0.18]} />
          </mesh>
          <mesh position={[0, 0.18, -0.03]} rotation={[-0.1, 0, 0]} material={M.monitorBody}>
            <boxGeometry args={[0.16, 0.34, 0.02]} />
          </mesh>
          <mesh castShadow position={[0, 0.42, 0]} material={M.monitorBody}>
            <boxGeometry args={[1.12, 0.64, 0.03]} />
          </mesh>
          <mesh position={[0, 0.44, 0.016]} material={M.screenBezel}>
            <planeGeometry args={[1.09, 0.6]} />
          </mesh>
          <mesh position={[0, 0.445, 0.018]}>
            <planeGeometry args={[1.05, 0.56]} />
            <meshBasicMaterial map={screen} toneMapped={false} />
          </mesh>
        </group>

        {/* Teclado, ratón y portalápices */}
        <mesh position={[0, 0.8, 0.17]} material={M.monitorBody}>
          <boxGeometry args={[0.46, 0.014, 0.14]} />
        </mesh>
        <mesh position={[0.34, 0.8, 0.18]} material={M.monitorBody}>
          <boxGeometry args={[0.065, 0.018, 0.1]} />
        </mesh>
        <group position={[-0.7, 0.79, 0.02]}>
          <mesh material={M.charcoal}>
            <cylinderGeometry args={[0.055, 0.05, 0.11, 18]} />
          </mesh>
          {[-0.02, 0.015, 0.03].map((x, i) => (
            <mesh key={i} position={[x, 0.1, i * 0.01 - 0.01]} rotation={[0.15 * (i - 1), 0, 0.2 * (i - 1)]} material={i === 1 ? M.trunk : M.blackMetal}>
              <cylinderGeometry args={[0.006, 0.006, 0.16, 6]} />
            </mesh>
          ))}
        </group>
        <DeskProps seed={seed} />

        {/* Rótulo con nombre, cargo y estado: elevado sobre el monitor (doble cara)
            o en el frontal del escritorio (puesto de dirección). */}
        {showLabel && plate === 'raised' && (
          <group position={[0, 1.8, -0.41]}>
            {[-0.82, 0.82].map((x) => (
              <mesh key={x} position={[x, -0.5, 0]} material={M.steel}>
                <boxGeometry args={[0.025, 1.0, 0.025]} />
              </mesh>
            ))}
            <mesh position={[0, 0, 0.006]}>
              <planeGeometry args={[1.6, 0.45]} />
              <meshBasicMaterial map={plateTex} toneMapped={false} transparent />
            </mesh>
            <mesh position={[0, 0, -0.006]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.6, 0.45]} />
              <meshBasicMaterial map={plateTex} toneMapped={false} transparent />
            </mesh>
          </group>
        )}
        {showLabel && plate === 'front' && (
          <mesh position={[-0.2, 0.5, -0.44]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.6, 0.45]} />
            <meshBasicMaterial map={plateTex} toneMapped={false} transparent />
          </mesh>
        )}
      </group>

      {/* ---------- Silla tapizada con patas de madera oscura ---------- */}
      <group position={[0, 0, 0.12]}>
        {[
          [-0.23, -0.21],
          [0.23, -0.21],
          [-0.23, 0.21],
          [0.23, 0.21],
        ].map(([x, z], i) => (
          <mesh key={i} castShadow position={[x, 0.24, z]} rotation={[z > 0 ? -0.12 : 0.12, 0, x > 0 ? 0.08 : -0.08]} material={M.walnutDark}>
            <cylinderGeometry args={[0.018, 0.013, 0.5, 8]} />
          </mesh>
        ))}
        <mesh castShadow position={[0, 0.5, 0]} material={seed % 3 === 1 ? M.fabricDark : M.fabric}>
          <boxGeometry args={[0.56, 0.08, 0.52]} />
        </mesh>
        <mesh castShadow position={[0, 0.82, 0.27]} rotation={[-0.16, 0, 0]} material={seed % 3 === 1 ? M.fabricDark : M.fabric}>
          <boxGeometry args={[0.54, 0.5, 0.07]} />
        </mesh>
        <mesh position={[0, 0.82, 0.31]} rotation={[-0.16, 0, 0]} material={accentMat}>
          <boxGeometry args={[0.3, 0.012, 0.004]} />
        </mesh>
      </group>

      {/* Persona 3D realista; mientras carga (o si falla) se muestra la versión procedural. */}
      <ModelBoundary fallback={<Character employee={employee} animate={animate} highlight={hover || selected} />}>
        <Suspense fallback={<Character employee={employee} animate={animate} highlight={hover || selected} />}>
          <HumanModel id={employee.id} animate={animate} phase={seed} />
        </Suspense>
      </ModelBoundary>
    </group>
  );
}

/** Objetos personales del escritorio, distintos según el puesto. */
function DeskProps({ seed }: { seed: number }) {
  const v = seed % 4;
  return (
    <group position={[0, 0.79, 0]}>
      {/* libreta y bolígrafo */}
      <group position={[-0.42, 0.004, 0.16]} rotation={[0, 0.25 - (seed % 3) * 0.2, 0]}>
        <mesh material={M.charcoal}>
          <boxGeometry args={[0.15, 0.012, 0.21]} />
        </mesh>
        <mesh position={[0, 0.0065, 0]} material={M.paper}>
          <boxGeometry args={[0.14, 0.002, 0.2]} />
        </mesh>
        <mesh position={[0.1, 0.008, 0]} rotation={[Math.PI / 2, 0, 0.15]} material={M.steel}>
          <cylinderGeometry args={[0.004, 0.004, 0.14, 8]} />
        </mesh>
      </group>
      {/* vaso de agua */}
      <mesh position={[0.5, 0.05, 0.12]} material={M.glassClear}>
        <cylinderGeometry args={[0.035, 0.03, 0.1, 16, 1, true]} />
      </mesh>
      <mesh position={[0.5, 0.035, 0.12]} material={M.water}>
        <cylinderGeometry args={[0.032, 0.029, 0.065, 16]} />
      </mesh>
      {v === 0 && (
        // portátil abierto
        <group position={[-0.5, 0, -0.24]} rotation={[0, 0.3, 0]}>
          <mesh position={[0, 0.006, 0]} material={M.monitorBody}>
            <boxGeometry args={[0.32, 0.012, 0.22]} />
          </mesh>
          <mesh position={[0, 0.11, -0.11]} rotation={[-0.25, 0, 0]} material={M.monitorBody}>
            <boxGeometry args={[0.32, 0.21, 0.008]} />
          </mesh>
          <mesh position={[0, 0.11, -0.105]} rotation={[-0.25, 0, 0]} material={M.screenBezel}>
            <planeGeometry args={[0.29, 0.18]} />
          </mesh>
        </group>
      )}
      {v === 1 && (
        // auriculares
        <group position={[-0.6, 0.03, -0.15]} rotation={[0, 0.6, Math.PI / 2]}>
          <mesh material={M.blackMetal}>
            <torusGeometry args={[0.08, 0.008, 6, 20, Math.PI]} />
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M.blackMetal}>
              <cylinderGeometry args={[0.035, 0.035, 0.03, 14]} />
            </mesh>
          ))}
        </group>
      )}
      {v === 2 && (
        // lámpara de escritorio
        <group position={[-0.62, 0, -0.22]}>
          <mesh position={[0, 0.008, 0]} material={M.blackMetal}>
            <cylinderGeometry args={[0.07, 0.07, 0.016, 20]} />
          </mesh>
          <mesh position={[0.04, 0.2, 0]} rotation={[0, 0, -0.2]} material={M.blackMetal}>
            <cylinderGeometry args={[0.008, 0.008, 0.4, 8]} />
          </mesh>
          <mesh position={[0.15, 0.38, 0]} rotation={[0, 0, -1.4]} material={M.blackMetal}>
            <cylinderGeometry args={[0.008, 0.008, 0.24, 8]} />
          </mesh>
          <mesh position={[0.26, 0.36, 0]} material={M.blackMetal}>
            <coneGeometry args={[0.06, 0.08, 20, 1, true]} />
          </mesh>
          <mesh position={[0.26, 0.33, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.led}>
            <circleGeometry args={[0.05, 20]} />
          </mesh>
        </group>
      )}
      {v === 3 && (
        // jarrón y libros apilados
        <group position={[-0.6, 0, -0.22]}>
          <mesh material={M.vase} position={[0, 0.09, 0]}>
            <sphereGeometry args={[0.07, 18, 14]} />
          </mesh>
          <mesh material={M.vase} position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.03, 0.05, 0.06, 16]} />
          </mesh>
          {[0, 1].map((k) => (
            <mesh key={k} position={[0.15, 0.015 + k * 0.03, 0.05]} rotation={[0, k * 0.2, 0]} material={k ? M.bookLight : M.book}>
              <boxGeometry args={[0.16, 0.028, 0.22]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

/** Si el modelo no se puede cargar, se queda la persona procedural. */
class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
