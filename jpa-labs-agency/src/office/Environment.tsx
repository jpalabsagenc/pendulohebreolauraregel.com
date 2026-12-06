import { useLayoutEffect, useMemo, useRef } from 'react';
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { departments } from '../data/departments';
import { employees } from '../data/employees';
import { FLOOR, zones } from './layout';
import { M, woodGrain } from './materials';
import { makeFloorLabelTexture, makeSignTexture, makeStoneTexture } from './textures';

const [FW, FD] = FLOOR;
const BACK_Z = -FD / 2;
const WALL_H = 5.2;
const LOGO_URL = `${import.meta.env.BASE_URL}brand/logo-circle.png`;

/* ------------------------------------------------------------------ */
/* Suelo                                                               */
/* ------------------------------------------------------------------ */
export function Floor({ night }: { night: boolean }) {
  const tex = useMemo(() => makeStoneTexture(night), [night]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[FW, FD]} />
      <meshStandardMaterial map={tex} roughness={0.32} metalness={0.02} envMapIntensity={0.8} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Listones de madera (un único InstancedMesh para todas las paredes)  */
/* ------------------------------------------------------------------ */
interface SlatPanel {
  /** centro del panel */
  x: number;
  z: number;
  width: number;
  height: number;
  /** rotación Y del panel (0 = mirando a +Z) */
  ry: number;
}

function Slats({ panels }: { panels: SlatPanel[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const out: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    const gap = 0.09;
    const q = new THREE.Quaternion();
    const base = new THREE.Color('#4a2c1d');
    panels.forEach((p, pi) => {
      const n = Math.floor(p.width / gap);
      q.setFromEuler(new THREE.Euler(0, p.ry, 0));
      for (let i = 0; i < n; i++) {
        const local = new THREE.Vector3(-p.width / 2 + gap / 2 + i * gap, p.height / 2, 0.03);
        local.applyQuaternion(q);
        const m = new THREE.Matrix4().compose(
          new THREE.Vector3(p.x + local.x, local.y, p.z + local.z),
          q,
          new THREE.Vector3(1, p.height, 1),
        );
        const v = Math.sin(i * 12.9898 + pi * 78.233) * 43758.5453;
        const f = 0.82 + (v - Math.floor(v)) * 0.32;
        out.push({ m, c: base.clone().multiplyScalar(f) });
      }
    });
    return out;
  }, [panels]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((it, i) => {
      mesh.setMatrixAt(i, it.m);
      mesh.setColorAt(i, it.c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow receiveShadow>
      <boxGeometry args={[0.055, 1, 0.05]} />
      <meshStandardMaterial roughness={0.62} metalness={0} map={woodGrain} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ */
/* Hornacina con estantes retroiluminados                              */
/* ------------------------------------------------------------------ */
function Niche({ x, width, seed }: { x: number; width: number; seed: number }) {
  const z = BACK_Z;
  const shelves = [1.25, 2.35, 3.45];
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, WALL_H / 2, 0.02]} receiveShadow material={M.wallGrey}>
        <boxGeometry args={[width, WALL_H, 0.04]} />
      </mesh>
      {/* mueble bajo */}
      <mesh castShadow receiveShadow position={[0, 0.42, 0.3]} material={M.walnutDark}>
        <boxGeometry args={[width - 0.1, 0.84, 0.56]} />
      </mesh>
      {shelves.map((y, i) => (
        <group key={y} position={[0, y, 0.22]}>
          <mesh castShadow material={M.charcoal}>
            <boxGeometry args={[width - 0.1, 0.07, 0.42]} />
          </mesh>
          {/* tira LED bajo el estante */}
          <mesh position={[0, -0.04, 0.1]} material={M.led}>
            <boxGeometry args={[width - 0.3, 0.012, 0.02]} />
          </mesh>
          {/* objetos decorativos */}
          {(i + seed) % 3 === 0 && (
            <group position={[-width / 4, 0.04, 0]}>
              <mesh position={[0, 0.2, 0]} material={M.vase}>
                <cylinderGeometry args={[0.1, 0.13, 0.36, 18]} />
              </mesh>
              <mesh position={[0.24, 0.12, 0.04]} material={M.vase}>
                <sphereGeometry args={[0.12, 18, 14]} />
              </mesh>
            </group>
          )}
          {(i + seed) % 3 === 1 && (
            <group position={[width / 4, 0.04, 0]}>
              {Array.from({ length: 5 }).map((_, k) => (
                <mesh key={k} position={[k * 0.07, 0.16, 0]} material={k % 2 ? M.bookLight : M.book}>
                  <boxGeometry args={[0.05, 0.32 - (k % 2) * 0.04, 0.24]} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Pared principal con el logotipo                                     */
/* ------------------------------------------------------------------ */
function LogoWall() {
  const logo = useLoader(THREE.TextureLoader, LOGO_URL);
  logo.colorSpace = THREE.SRGBColorSpace;
  logo.anisotropy = 8;
  return (
    <group position={[0, 0, BACK_Z]}>
      {/* panel antracita */}
      <mesh receiveShadow position={[0, WALL_H / 2, 0.06]} material={M.charcoal}>
        <boxGeometry args={[6.4, WALL_H, 0.12]} />
      </mesh>
      {/* aro metálico tras el logo */}
      <mesh position={[0, 2.95, 0.13]}>
        <torusGeometry args={[1.66, 0.035, 12, 96]} />
        <meshStandardMaterial color="#e8e8ea" metalness={1} roughness={0.18} emissive="#ffffff" emissiveIntensity={0.15} />
      </mesh>
      <mesh position={[0, 2.95, 0.14]}>
        <circleGeometry args={[1.62, 96]} />
        <meshBasicMaterial map={logo} toneMapped={false} />
      </mesh>
      {/* halo de luz */}
      <mesh position={[0, 2.95, 0.125]}>
        <circleGeometry args={[2.1, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.05} toneMapped={false} />
      </mesh>
      {/* tira LED inferior */}
      <mesh position={[0, 0.06, 0.13]} material={M.led}>
        <boxGeometry args={[6.2, 0.02, 0.02]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Ventanales con cortina (pared derecha)                              */
/* ------------------------------------------------------------------ */
function Windows() {
  const x = FW / 2;
  const items = [-10, -2, 6];
  return (
    <group>
      {items.map((z) => (
        <group key={z} position={[x - 0.05, 0, z]}>
          <mesh position={[0, WALL_H / 2, 0]} rotation={[0, -Math.PI / 2, 0]} material={M.window}>
            <planeGeometry args={[4.6, WALL_H - 0.4]} />
          </mesh>
          {/* cortina recogida a un lado (pliegues) */}
          {Array.from({ length: 6 }).map((_, i) => (
            <mesh key={i} position={[-0.12, WALL_H / 2, 2.45 + i * 0.09]} material={M.curtain}>
              <cylinderGeometry args={[0.06, 0.06, WALL_H - 0.1, 10]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Palmera en maceta de piedra                                         */
/* ------------------------------------------------------------------ */
export function Palm({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const fronds = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        ry: (i / 18) * Math.PI * 2 * 1.618,
        tilt: 0.35 + (i % 4) * 0.22,
        len: 1.0 + ((i * 7) % 5) * 0.14,
        y: 1.45 + ((i * 3) % 6) * 0.14,
      })),
    [],
  );
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow position={[0, 0.3, 0]} material={M.potStone}>
        <cylinderGeometry args={[0.36, 0.3, 0.6, 24]} />
      </mesh>
      <mesh position={[0, 0.6, 0]} material={M.walnutDark}>
        <cylinderGeometry args={[0.33, 0.33, 0.02, 20]} />
      </mesh>
      {[0, 0.06, -0.05].map((dx, i) => (
        <mesh key={i} castShadow position={[dx, 1.15 + i * 0.1, dx]} rotation={[dx, 0, -dx]} material={M.trunk}>
          <cylinderGeometry args={[0.025, 0.035, 1.1 + i * 0.2, 6]} />
        </mesh>
      ))}
      {fronds.map((f, i) => (
        <group key={i} position={[0, f.y, 0]} rotation={[0, f.ry, 0]}>
          <mesh castShadow position={[0, 0, f.len / 2]} rotation={[Math.PI / 2 + f.tilt, 0, 0]} scale={[1, 1, 0.12]} material={M.leaf}>
            <coneGeometry args={[0.2, f.len, 5]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Banco de piel negra con estructura de acero                         */
/* ------------------------------------------------------------------ */
function Bench({ position, ry = 0 }: { position: [number, number, number]; ry?: number }) {
  return (
    <group position={position} rotation={[0, ry, 0]}>
      <mesh castShadow receiveShadow position={[0, 0.42, 0]} material={M.leather}>
        <boxGeometry args={[2.4, 0.16, 0.7]} />
      </mesh>
      {[-1.05, 1.05].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.17, 0.32]} material={M.steel}>
            <boxGeometry args={[0.04, 0.34, 0.03]} />
          </mesh>
          <mesh position={[0, 0.17, -0.32]} material={M.steel}>
            <boxGeometry args={[0.04, 0.34, 0.03]} />
          </mesh>
          <mesh position={[0, 0.02, 0]} material={M.steel}>
            <boxGeometry args={[0.04, 0.03, 0.68]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Lámpara lineal colgante negra                                       */
/* ------------------------------------------------------------------ */
function Pendant({ position, length = 3 }: { position: [number, number, number]; length?: number }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]}>
      {[-length / 2 + 0.2, length / 2 - 0.2].map((dx) => (
        <mesh key={dx} position={[dx, 0.5, 0]} material={M.blackMetal}>
          <cylinderGeometry args={[0.005, 0.005, 1.0, 4]} />
        </mesh>
      ))}
      <mesh castShadow material={M.blackMetal}>
        <boxGeometry args={[length, 0.05, 0.06]} />
      </mesh>
      {[-length / 2, length / 2].map((dx) => (
        <mesh key={dx} position={[dx, 0, 0]} material={M.blackMetal}>
          <boxGeometry args={[0.1, 0.09, 0.09]} />
        </mesh>
      ))}
      <mesh position={[0, -0.027, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.led}>
        <planeGeometry args={[length - 0.1, 0.03]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Zona de departamento: alfombra, rótulo en el suelo, tótem y lámpara */
/* ------------------------------------------------------------------ */
function DepartmentZone({ zoneIndex, onSelect }: { zoneIndex: number; onSelect: (id: string) => void }) {
  const z = zones[zoneIndex];
  const dep = departments.find((d) => d.id === z.id)!;
  const count = employees.filter((e) => e.departmentId === z.id).length;
  const sign = useMemo(
    () => makeSignTexture(dep.short, `${count} ${count === 1 ? 'persona' : 'personas'}`, dep.color),
    [dep, count],
  );
  const floorLabel = useMemo(() => makeFloorLabelTexture(dep.name), [dep.name]);
  const [cx, cz] = z.center;
  const [w, d] = z.size;
  const isDirection = z.id === 'direccion';
  const accent = useMemo(
    () => new THREE.MeshBasicMaterial({ color: dep.color, toneMapped: false, transparent: true, opacity: 0.85 }),
    [dep.color],
  );

  return (
    <group>
      {/* plataforma o alfombra */}
      {isDirection ? (
        <mesh receiveShadow castShadow position={[cx, z.elevation / 2, cz]} material={M.stoneDark}>
          <boxGeometry args={[w, z.elevation, d]} />
        </mesh>
      ) : (
        <mesh receiveShadow position={[cx, 0.012, cz]} material={M.rug}>
          <boxGeometry args={[w, 0.02, d]} />
        </mesh>
      )}
      {/* filete de color del departamento */}
      <mesh position={[cx, z.elevation + 0.026, cz + d / 2 - 0.05]} material={accent}>
        <boxGeometry args={[w - 0.2, 0.006, 0.03]} />
      </mesh>
      {/* nombre del departamento en el suelo */}
      <mesh
        position={[cx - w / 2 + 0.25 + 2.6, z.elevation + 0.03, cz + d / 2 - 0.42]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(dep.id);
        }}
      >
        <planeGeometry args={[5.2, 0.81]} />
        <meshBasicMaterial map={floorLabel} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* tótem de nogal con placa antracita */}
      <group
        position={[cx + w / 2 - 0.35, z.elevation, cz + d / 2 - 0.35]}
        rotation={[0, isDirection ? 0 : -0.35, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(dep.id);
        }}
      >
        <mesh castShadow position={[0, 1.15, 0]} material={M.walnut}>
          <boxGeometry args={[0.62, 2.3, 0.14]} />
        </mesh>
        <mesh position={[0, 1.22, 0.072]}>
          <planeGeometry args={[0.52, 1.04 * 1.95]} />
          <meshBasicMaterial map={sign} toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.22, -0.072]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.52, 1.04 * 1.95]} />
          <meshBasicMaterial map={sign} toneMapped={false} />
        </mesh>
      </group>

      {!isDirection && <Pendant position={[cx, 3.4, cz + 0.2]} length={Math.min(w - 1.2, 5.4)} />}
      <pointLight position={[cx, 3.1, cz + 0.4]} intensity={10} distance={8} color="#fff1dc" />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Techo con luminarias empotradas (solo visible desde abajo)          */
/* ------------------------------------------------------------------ */
function Ceiling() {
  const lights = useMemo(() => {
    const out: [number, number][] = [];
    for (let x = -19; x <= 19; x += 6.4) for (let z = -12; z <= 13; z += 5) out.push([x, z]);
    return out;
  }, []);
  return (
    <group position={[0, WALL_H, 0]}>
      {/* plano mirando hacia abajo: desde la vista aérea no se dibuja (cara trasera) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={M.ceiling}>
        <planeGeometry args={[FW, FD]} />
      </mesh>
      {lights.map(([x, z]) => (
        <mesh key={`${x}:${z}`} position={[x, -0.01, z]} rotation={[Math.PI / 2, 0, 0]} material={M.ceilingLight}>
          <planeGeometry args={[2.4, 0.12]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Silla de reunión sencilla                                           */
/* ------------------------------------------------------------------ */
function MeetingChair({ position, ry }: { position: [number, number, number]; ry: number }) {
  return (
    <group position={position} rotation={[0, ry, 0]}>
      <mesh castShadow position={[0, 0.46, 0]} material={M.leather}>
        <boxGeometry args={[0.5, 0.07, 0.48]} />
      </mesh>
      <mesh castShadow position={[0, 0.75, 0.23]} rotation={[-0.12, 0, 0]} material={M.leather}>
        <boxGeometry args={[0.48, 0.5, 0.06]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} material={M.steel}>
        <cylinderGeometry args={[0.025, 0.025, 0.44, 10]} />
      </mesh>
      <mesh position={[0, 0.015, 0]} material={M.steel}>
        <cylinderGeometry args={[0.26, 0.26, 0.02, 24]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Sala de reuniones acristalada                                       */
/* ------------------------------------------------------------------ */
function MeetingRoom() {
  const label = useMemo(() => makeFloorLabelTexture('Sala de reuniones'), []);
  const cx = 17.6, cz = 12.6, w = 9.2, d = 7.4, h = 3.0;
  const seats: [number, number, number][] = [];
  [-1.5, 0, 1.5].forEach((x) => {
    seats.push([x, 0, -1.05]);
    seats.push([x, Math.PI, 1.05]);
  });
  return (
    <group position={[cx, 0, cz]}>
      <mesh receiveShadow position={[0, 0.012, 0]} material={M.rug}>
        <boxGeometry args={[w - 0.4, 0.02, d - 0.4]} />
      </mesh>
      {/* tabiques de vidrio con perfilería negra (lados interior y frontal) */}
      {[
        { p: [-w / 2, h / 2, 0], s: [0.03, h, d] },
        { p: [0, h / 2, -d / 2], s: [w, h, 0.03] },
      ].map((g, i) => (
        <group key={i}>
          <mesh position={g.p as [number, number, number]} material={M.glassClear}>
            <boxGeometry args={g.s as [number, number, number]} />
          </mesh>
          <mesh position={[g.p[0], h, g.p[2]]} material={M.blackMetal}>
            <boxGeometry args={[Math.max(g.s[0], 0.05), 0.05, Math.max(g.s[2], 0.05)]} />
          </mesh>
          <mesh position={[g.p[0], 0.03, g.p[2]]} material={M.blackMetal}>
            <boxGeometry args={[Math.max(g.s[0], 0.05), 0.05, Math.max(g.s[2], 0.05)]} />
          </mesh>
        </group>
      ))}
      {[-w / 2, w / 2 - 0.2].map((x) =>
        [-d / 2, d / 2 - 0.2].map((z) => (
          <mesh key={`${x}${z}`} position={[x, h / 2, z]} material={M.blackMetal}>
            <boxGeometry args={[0.05, h, 0.05]} />
          </mesh>
        )),
      )}
      {/* mesa de reuniones */}
      <mesh castShadow receiveShadow position={[0, 0.74, 0]} material={M.walnut}>
        <boxGeometry args={[4.6, 0.06, 1.5]} />
      </mesh>
      {[-1.6, 1.6].map((x) => (
        <mesh key={x} castShadow position={[x, 0.36, 0]} material={M.charcoal}>
          <boxGeometry args={[0.12, 0.72, 1.1]} />
        </mesh>
      ))}
      {seats.map(([x, ry, z], i) => (
        <MeetingChair key={i} position={[x, 0, z]} ry={ry} />
      ))}
      {/* pantalla de presentaciones en la pared */}
      <mesh position={[w / 2 - 0.12, 1.65, 0]} rotation={[0, -Math.PI / 2, 0]} material={M.screenBezel}>
        <boxGeometry args={[2.2, 1.25, 0.05]} />
      </mesh>
      <mesh position={[w / 2 - 0.15, 1.65, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.1, 1.15]} />
        <meshBasicMaterial color="#1b1b1e" toneMapped={false} />
      </mesh>
      <Pendant position={[0, 2.55, 0]} length={3.4} />
      {/* rótulo en el vidrio */}
      <mesh position={[-w / 2 - 0.02, 1.9, -1.6]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.6, 0.25]} />
        <meshBasicMaterial map={label} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Zona de café                                                        */
/* ------------------------------------------------------------------ */
function CoffeeBar() {
  return (
    <group position={[-19.2, 0, 12.4]} rotation={[0, Math.PI / 2, 0]}>
      {/* mueble trasero de nogal con encimera */}
      <mesh castShadow receiveShadow position={[0, 0.45, -1.6]} material={M.walnutDark}>
        <boxGeometry args={[5.6, 0.9, 0.62]} />
      </mesh>
      <mesh castShadow position={[0, 0.92, -1.6]} material={M.solidSurface}>
        <boxGeometry args={[5.7, 0.05, 0.66]} />
      </mesh>
      {/* cafetera espresso */}
      <group position={[-1.4, 0.945, -1.65]}>
        <mesh castShadow position={[0, 0.2, 0]} material={M.brushed}>
          <boxGeometry args={[0.55, 0.4, 0.4]} />
        </mesh>
        <mesh position={[0, 0.12, 0.21]} material={M.blackMetal}>
          <boxGeometry args={[0.4, 0.06, 0.06]} />
        </mesh>
        {[-0.12, 0.12].map((x) => (
          <mesh key={x} position={[x, 0.03, 0.15]} material={M.paper}>
            <cylinderGeometry args={[0.03, 0.025, 0.06, 12]} />
          </mesh>
        ))}
      </group>
      {/* tazas y frutero */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-0.6 + i * 0.12, 0.98, -1.75]} material={M.paper}>
          <cylinderGeometry args={[0.035, 0.03, 0.07, 12]} />
        </mesh>
      ))}
      <mesh position={[0.6, 0.98, -1.6]} material={M.vase}>
        <cylinderGeometry args={[0.18, 0.1, 0.09, 20]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0.55 + (i % 2) * 0.1, 1.04, -1.65 + (i > 1 ? 0.1 : 0)]} material={i % 2 ? M.leaf : M.lips}>
          <sphereGeometry args={[0.045, 12, 10]} />
        </mesh>
      ))}
      {/* barra central con taburetes */}
      <mesh castShadow receiveShadow position={[0, 0.52, 0.2]} material={M.charcoal}>
        <boxGeometry args={[3.4, 1.04, 0.5]} />
      </mesh>
      <mesh castShadow position={[0, 1.06, 0.25]} material={M.solidSurface}>
        <boxGeometry args={[3.6, 0.05, 0.75]} />
      </mesh>
      {[-1.1, 0, 1.1].map((x) => (
        <group key={x} position={[x, 0, 0.95]}>
          <mesh castShadow position={[0, 0.74, 0]} material={M.leather}>
            <cylinderGeometry args={[0.19, 0.17, 0.07, 24]} />
          </mesh>
          <mesh position={[0, 0.37, 0]} material={M.steel}>
            <cylinderGeometry args={[0.022, 0.022, 0.72, 10]} />
          </mesh>
          <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.steel}>
            <torusGeometry args={[0.15, 0.01, 6, 24]} />
          </mesh>
          <mesh position={[0, 0.012, 0]} material={M.steel}>
            <cylinderGeometry args={[0.2, 0.2, 0.02, 24]} />
          </mesh>
        </group>
      ))}
      {[-1, 0, 1].map((x) => (
        <group key={x} position={[x * 1.1, 2.4, 0.25]}>
          <mesh position={[0, 0.6, 0]} material={M.blackMetal}>
            <cylinderGeometry args={[0.004, 0.004, 1.2, 4]} />
          </mesh>
          <mesh castShadow material={M.blackMetal}>
            <coneGeometry args={[0.16, 0.2, 24, 1, true]} />
          </mesh>
          <mesh position={[0, -0.09, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.led}>
            <circleGeometry args={[0.13, 20]} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 2.0, 0.3]} intensity={6} distance={6} color="#ffe2b8" />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Conjunto                                                            */
/* ------------------------------------------------------------------ */
export function OfficeEnvironment({ night, onSelectDept }: { night: boolean; onSelectDept: (id: string) => void }) {
  // Pared del fondo: hornacina, listones, hornacina, listones, [LOGO], listones, hornacina, listones, hornacina
  const backModules = useMemo(() => {
    // 6,4 m de panel del logotipo en el centro; 19,8 m a cada lado.
    const pattern: ('slats' | 'niche')[] = ['niche', 'slats', 'niche', 'slats'];
    const widths = [5.2, 4.7, 5.2, 4.7]; // suma = 19.8
    const left: { kind: 'slats' | 'niche'; x: number; w: number }[] = [];
    let cursor = -FW / 2;
    pattern.forEach((k, i) => {
      left.push({ kind: k, x: cursor + widths[i] / 2, w: widths[i] });
      cursor += widths[i];
    });
    const right = left.map((m) => ({ ...m, x: -m.x }));
    return [...left, ...right];
  }, []);

  const slatPanels = useMemo<SlatPanel[]>(() => {
    const back = backModules.filter((m) => m.kind === 'slats').map((m) => ({ x: m.x, z: BACK_Z + 0.04, width: m.w, height: WALL_H, ry: 0 }));
    const left: SlatPanel = { x: -FW / 2 + 0.04, z: 0, width: FD, height: WALL_H, ry: Math.PI / 2 };
    const rightSegments: SlatPanel[] = [
      { x: FW / 2 - 0.04, z: -14.5, width: 2.0, height: WALL_H, ry: -Math.PI / 2 },
      { x: FW / 2 - 0.04, z: -6, width: 1.4, height: WALL_H, ry: -Math.PI / 2 },
      { x: FW / 2 - 0.04, z: 2, width: 1.4, height: WALL_H, ry: -Math.PI / 2 },
      { x: FW / 2 - 0.04, z: 12.5, width: 9, height: WALL_H, ry: -Math.PI / 2 },
    ];
    return [...back, left, ...rightSegments];
  }, [backModules]);

  return (
    <group>
      <Floor night={night} />

      {/* Paredes base (detrás de los listones) */}
      <mesh position={[0, WALL_H / 2, BACK_Z - 0.06]} receiveShadow material={M.walnutDark}>
        <boxGeometry args={[FW, WALL_H, 0.1]} />
      </mesh>
      <mesh position={[-FW / 2 - 0.05, WALL_H / 2, 0]} receiveShadow material={M.walnutDark}>
        <boxGeometry args={[0.1, WALL_H, FD]} />
      </mesh>
      <mesh position={[FW / 2 + 0.05, WALL_H / 2, 0]} receiveShadow material={M.walnutDark}>
        <boxGeometry args={[0.1, WALL_H, FD]} />
      </mesh>
      {/* zócalo de luz en la pared izquierda */}
      <mesh position={[-FW / 2 + 0.1, 0.05, 0]} material={M.led}>
        <boxGeometry args={[0.02, 0.02, FD - 0.4]} />
      </mesh>

      <Slats panels={slatPanels} />
      {backModules
        .filter((m) => m.kind === 'niche')
        .map((m, i) => (
          <Niche key={m.x} x={m.x} width={m.w} seed={i} />
        ))}
      <LogoWall />
      <Windows />
      <Ceiling />
      <MeetingRoom />
      <CoffeeBar />

      {zones.map((_, i) => (
        <DepartmentZone key={zones[i].id} zoneIndex={i} onSelect={onSelectDept} />
      ))}

      {/* Zona lounge central */}
      <group position={[0, 0, 3.4]}>
        <mesh receiveShadow position={[0, 0.012, 0]} material={M.rug}>
          <cylinderGeometry args={[3.4, 3.4, 0.02, 64]} />
        </mesh>
        <Bench position={[0, 0, -1.4]} />
        <Bench position={[0, 0, 1.4]} ry={Math.PI} />
        <mesh castShadow receiveShadow position={[0, 0.2, 0]} material={M.solidSurface}>
          <boxGeometry args={[1.6, 0.4, 0.9]} />
        </mesh>
        <mesh position={[0.3, 0.52, 0.1]} material={M.vase}>
          <sphereGeometry args={[0.13, 18, 14]} />
        </mesh>
        <mesh position={[-0.35, 0.48, -0.1]} material={M.book}>
          <boxGeometry args={[0.36, 0.05, 0.26]} />
        </mesh>
        <Palm position={[2.6, 0, -2.2]} />
        <Palm position={[-2.6, 0, 2.2]} scale={0.9} />
      </group>

      {/* Palmeras perimetrales */}
      <Palm position={[-21.6, 0, -15.6]} scale={1.2} />
      <Palm position={[21.4, 0, -15.6]} scale={1.2} />
      <Palm position={[-21.6, 0, 8.0]} scale={1.1} />
      <Palm position={[12.2, 0, 16.2]} scale={1.0} />
      <Palm position={[-4.6, 0, -15.3]} />
      <Palm position={[4.6, 0, -15.3]} />
      <Palm position={[21.4, 0, -6]} scale={0.95} />
      <Palm position={[-21.6, 0, -2]} scale={0.95} />
    </group>
  );
}
