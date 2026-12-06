import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { employees } from '../data/employees';
import { departmentById } from '../data/departments';
import { seatByEmployee, zoneById } from './layout';
import { Workstation } from './Workstation';
import { OfficeEnvironment } from './Environment';
import type { DepartmentId } from '../data/types';
import type { Settings } from '../store/AppStore';

export type CameraCommand =
  | { kind: 'overview'; n: number }
  | { kind: 'employee'; id: string; n: number }
  | { kind: 'department'; id: DepartmentId; n: number }
  | { kind: 'zoom'; factor: number; n: number };

/** Orden de cámara sin el contador interno. */
export type CameraRequest = CameraCommand extends infer C ? (C extends CameraCommand ? Omit<C, 'n'> : never) : never;

interface Props {
  selectedId: string | null;
  command: CameraCommand;
  settings: Settings;
  onSelectEmployee: (id: string | null) => void;
  onSelectDepartment: (id: DepartmentId) => void;
}

const OVERVIEW = { pos: new THREE.Vector3(11, 17, 22), target: new THREE.Vector3(0, 0, -1) };

export default function OfficeScene({ selectedId, command, settings, onSelectEmployee, onSelectDepartment }: Props) {
  const night = settings.dayNight === 'noche';
  const shadows = settings.quality === 'alta';
  const dpr: [number, number] = settings.quality === 'alta' ? [1, 2] : settings.quality === 'media' ? [1, 1.5] : [0.75, 1];
  const bg = night ? '#141415' : '#3a3936';

  return (
    <Canvas
      shadows={shadows}
      dpr={dpr}
      camera={{ position: OVERVIEW.pos.toArray(), fov: 42, near: 0.1, far: 200 }}
      gl={{ antialias: settings.quality !== 'baja', powerPreference: 'high-performance' }}
      onPointerMissed={() => onSelectEmployee(null)}
      style={{ touchAction: 'none' }}
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 45, 95]} />

      <hemisphereLight args={[night ? '#fff1e0' : '#ffffff', night ? '#4a423c' : '#6a625a', night ? 1.25 : 2.1]} />
      <ambientLight intensity={night ? 0.25 : 0.45} />
      <directionalLight
        position={[12, 22, 14]}
        intensity={night ? 1.4 : 2.8}
        color="#fff1de"
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-camera-far={70}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-14, 10, -6]} intensity={night ? 0.5 : 0.9} color="#cfd8e6" />

      <Suspense fallback={null}>
        <OfficeEnvironment night={night} onSelectDept={(id) => onSelectDepartment(id as DepartmentId)} />
      </Suspense>

      {employees.map((e, i) => {
        const seat = seatByEmployee[e.id];
        return (
          <Workstation
            key={e.id}
            employee={e}
            accent={departmentById[e.departmentId].color}
            position={seat.position}
            rotation={seat.rotation}
            selected={selectedId === e.id}
            showLabel={settings.showLabels}
            animate={!settings.reducedMotion}
            seed={i + 1}
            plate={e.isCoordinator ? 'front' : 'raised'}
            onSelect={(id) => onSelectEmployee(id)}
          />
        );
      })}

      <CameraRig command={command} autoRotate={settings.autoRotate && !selectedId} />
    </Canvas>
  );
}

/** Controles de cámara + vuelos suaves hacia empleados o departamentos. */
function CameraRig({ command, autoRotate }: { command: CameraCommand; autoRotate: boolean }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const fly = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  const dest = useMemo(() => {
    switch (command.kind) {
      case 'overview': {
        // En pantallas verticales (móvil) la cámara se aleja para ver toda la planta.
        const aspect = typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) : 1.6;
        const k = aspect < 1 ? 1.9 : aspect < 1.3 ? 1.35 : 1;
        const pos = OVERVIEW.target.clone().add(OVERVIEW.pos.clone().sub(OVERVIEW.target).multiplyScalar(k));
        return { pos, target: OVERVIEW.target.clone() };
      }
      case 'employee': {
        const s = seatByEmployee[command.id];
        if (!s) return null;
        const [x, y, z] = s.position;
        const front = s.rotation === Math.PI;
        // Desplaza el encuadre a la derecha en escritorio para no quedar bajo el panel de perfil.
        const shift = typeof window !== 'undefined' && window.innerWidth > 760 ? 1.1 : 0;
        if (front) {
          // Puesto de dirección: de frente, con el logotipo al fondo.
          return {
            pos: new THREE.Vector3(x + 1.2 + shift, y + 3.6, z + 7.2),
            target: new THREE.Vector3(x + shift, y + 1.7, z - 1.5),
          };
        }
        // Resto de puestos: por encima del hombro, viendo la pantalla y la placa.
        return {
          pos: new THREE.Vector3(x + 2.6 + shift, y + 3.4, z + 4.6),
          target: new THREE.Vector3(x + shift * 0.6, y + 1.0, z - 0.6),
        };
      }
      case 'department': {
        const zn = zoneById[command.id];
        const [cx, cz] = zn.center;
        return { pos: new THREE.Vector3(cx + 3, 9.5, cz + 11), target: new THREE.Vector3(cx, 0.8, cz) };
      }
      case 'zoom':
        return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command.n]);

  useEffect(() => {
    if (command.kind === 'zoom' && controls.current) {
      const t = controls.current.target;
      const dir = camera.position.clone().sub(t);
      const len = THREE.MathUtils.clamp(dir.length() * command.factor, 4, 60);
      fly.current = { pos: t.clone().add(dir.setLength(len)), target: t.clone() };
    } else if (dest) {
      fly.current = dest;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command.n]);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const cancel = () => (fly.current = null);
    c.addEventListener('start', cancel);
    return () => c.removeEventListener('start', cancel);
  }, []);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    if (fly.current) {
      const k = 1 - Math.pow(0.0015, dt);
      camera.position.lerp(fly.current.pos, k);
      c.target.lerp(fly.current.target, k);
      if (camera.position.distanceTo(fly.current.pos) < 0.03 && c.target.distanceTo(fly.current.target) < 0.03) fly.current = null;
    }
    // mantener el objetivo dentro de la planta
    c.target.x = THREE.MathUtils.clamp(c.target.x, -22, 22);
    c.target.z = THREE.MathUtils.clamp(c.target.z, -16, 16);
    c.target.y = THREE.MathUtils.clamp(c.target.y, 0, 4);
    c.update();
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={3}
      maxDistance={62}
      maxPolarAngle={1.42}
      screenSpacePanning={false}
      autoRotate={autoRotate}
      autoRotateSpeed={0.35}
      target={OVERVIEW.target.toArray() as [number, number, number]}
    />
  );
}
