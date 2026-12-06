import * as THREE from 'three';
import { makeGrainTexture, makeWoodGrainTexture } from './textures';

// Paleta inspirada en la referencia: madera de nogal oscuro, piedra gris,
// superficie sólida gris claro, antracita, cuero negro y acero.
// Los mapas de grano se generan por código (sin descargas).
const fine = makeGrainTexture(11, 0.08, 3);
const fabricGrain = makeGrainTexture(23, 0.28, 6);
const rugGrain = makeGrainTexture(41, 0.35, 10);
export const woodGrain = makeWoodGrainTexture();

const std = (color: string, roughness = 0.6, metalness = 0.0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

const walnutGrain = woodGrain.clone();
walnutGrain.repeat.set(2, 1);

export const M = {
  solidSurface: std('#c4c1bc', 0.42, 0, { map: fine }), // tablero tipo Krion
  charcoal: std('#2e2e30', 0.62, 0, { map: fine }), // pedestal / bloques
  walnut: std('#5a3624', 0.6, 0, { map: walnutGrain }), // tótems y muebles de nogal
  walnutDark: std('#3a2418', 0.7, 0, { map: walnutGrain }),
  wallGrey: std('#5c5c5f', 0.9, 0, { map: fine }), // fondo de hornacinas
  stoneDark: std('#46443f', 0.45, 0, { map: fine }),
  steel: std('#c8c8cc', 0.22, 1),
  brushed: std('#9b9ba0', 0.35, 1),
  blackMetal: std('#151515', 0.4, 0.7),
  fabric: std('#7a7875', 1, 0, { map: fabricGrain }), // tapizado de la silla
  fabricDark: std('#4a4947', 1, 0, { map: fabricGrain }),
  leather: std('#141414', 0.38, 0, { map: fine }),
  rug: std('#3d3d40', 1, 0, { map: rugGrain }),
  ceramic: std('#7f7c77', 0.85),
  potStone: std('#8f8c85', 0.85, 0, { map: fabricGrain }),
  leaf: std('#3e7a2d', 0.6, 0, { side: THREE.DoubleSide }),
  leafDark: std('#2d5e22', 0.65, 0, { side: THREE.DoubleSide }),
  trunk: std('#6b5a44', 0.9),
  vase: std('#2b2f2c', 0.18, 0.1),
  book: std('#1c1c1c', 0.7),
  bookLight: std('#d8d4cc', 0.8),
  paper: std('#f2f0eb', 0.9),
  pants: std('#24262b', 0.9, 0, { map: fabricGrain }),
  shoe: std('#120f0d', 0.35),
  sole: std('#e8e4dc', 0.8),
  screenBezel: std('#0b0b0c', 0.3, 0.2),
  monitorBody: std('#c9c9cc', 0.25, 0.85),
  glassClear: new THREE.MeshStandardMaterial({ color: '#cfe3ea', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false }),
  water: new THREE.MeshStandardMaterial({ color: '#dfeef5', roughness: 0.05, transparent: true, opacity: 0.35 }),
  led: new THREE.MeshBasicMaterial({ color: '#fff3df', toneMapped: false }),
  ceilingLight: new THREE.MeshBasicMaterial({ color: '#fffaf0', toneMapped: false, side: THREE.FrontSide }),
  ceiling: std('#e9e7e2', 0.95, 0, { side: THREE.FrontSide }),
  curtain: std('#4c4c4e', 1, 0, { map: fabricGrain }),
  window: new THREE.MeshStandardMaterial({ color: '#c9d4dd', emissive: '#b7c6d2', emissiveIntensity: 0.9, roughness: 0.2 }),
  eyeWhite: std('#f4f1ec', 0.3),
  iris: std('#2a1d14', 0.2),
  lips: std('#a5605a', 0.6),
};
