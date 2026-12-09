import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Monograma JPA en 3D, dibujado con formas (sin fuentes externas) a partir del logotipo:
 * J con barra superior, P de cuenco redondeado y A angular sin travesaño.
 */
function letterShapes() {
  const J = new THREE.Shape();
  J.moveTo(0.1, 2);
  J.lineTo(1.32, 2);
  J.lineTo(1.32, 0.5);
  J.quadraticCurveTo(1.32, 0, 0.82, 0);
  J.lineTo(0, 0);
  J.lineTo(0.2, 0.4);
  J.lineTo(0.78, 0.4);
  J.quadraticCurveTo(0.92, 0.4, 0.92, 0.54);
  J.lineTo(0.92, 1.62);
  J.lineTo(0.28, 1.62);
  J.closePath();

  const P = new THREE.Shape();
  const px = 1.58;
  P.moveTo(px, 0);
  P.lineTo(px + 0.4, 0);
  P.lineTo(px + 0.4, 0.7);
  P.lineTo(px + 1.02, 0.7);
  P.quadraticCurveTo(px + 1.62, 0.7, px + 1.62, 1.35);
  P.quadraticCurveTo(px + 1.62, 2, px + 1.02, 2);
  P.lineTo(px, 2);
  P.closePath();
  const hole = new THREE.Path();
  hole.moveTo(px + 0.4, 1.08);
  hole.lineTo(px + 0.98, 1.08);
  hole.quadraticCurveTo(px + 1.22, 1.08, px + 1.22, 1.35);
  hole.quadraticCurveTo(px + 1.22, 1.62, px + 0.98, 1.62);
  hole.lineTo(px + 0.4, 1.62);
  hole.closePath();
  P.holes.push(hole);

  const A = new THREE.Shape();
  const ax = 3.42;
  A.moveTo(ax, 0);
  A.lineTo(ax + 0.95, 2);
  A.lineTo(ax + 1.45, 2);
  A.lineTo(ax + 2.42, 0);
  A.lineTo(ax + 1.97, 0);
  A.lineTo(ax + 1.2, 1.6);
  A.lineTo(ax + 0.45, 0);
  A.closePath();

  return [J, P, A];
}

export function createLogoGeometry(detail: 'high' | 'low' = 'high') {
  const parts = letterShapes().map(
    (s) =>
      new THREE.ExtrudeGeometry(s, {
        depth: 0.42,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.035,
        bevelSegments: detail === 'high' ? 4 : 2,
        curveSegments: detail === 'high' ? 28 : 12,
      }),
  );
  // Conservamos los grupos de cada letra: 0 = caras planas (oro cepillado), 1 = laterales y bisel (oro pulido).
  const groups: { start: number; count: number; mat: number }[] = [];
  let offset = 0;
  for (const part of parts) {
    for (const g of part.groups) groups.push({ start: offset + g.start, count: g.count, mat: g.materialIndex ?? 0 });
    offset += part.index ? part.index.count : part.getAttribute('position').count;
  }
  const geo = mergeGeometries(parts, false)!;
  parts.forEach((p) => p.dispose());
  geo.clearGroups();
  for (const g of groups) geo.addGroup(g.start, g.count, g.mat);
  geo.computeBoundingBox();
  const c = new THREE.Vector3();
  geo.boundingBox!.getCenter(c);
  geo.translate(-c.x, -c.y, -c.z);
  geo.scale(0.62, 0.62, 0.62);
  geo.computeVertexNormals();
  return geo;
}

/** Oro cepillado para las caras del monograma: satinado, contrasta con los cantos pulidos. */
export function createBrushedGoldMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#b8955f'),
    metalness: 1,
    roughness: 0.42,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
    envMapIntensity: 1.15,
  });
}

/** Material oro pulido (cantos y bisel): metal con capa de barniz para reflejos nítidos. */
export function createChromeMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#e2c79a'),
    metalness: 1,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.25,
  });
}

/** Entorno de reflejos generado en el navegador (sin descargar imágenes HDR). */
export function createEnvironment(gl: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(gl);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return env;
}

/** Textura circular suave para las partículas. */
export function createDotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,228,170,0.9)');
  grd.addColorStop(1, 'rgba(212,160,55,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const isLowPower = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency ?? 8) <= 4);
