import * as THREE from 'three';

// Paleta inspirada en la referencia: madera de nogal oscuro, piedra gris,
// superficie sólida gris claro, antracita, cuero negro y acero.
const std = (color: string, roughness = 0.6, metalness = 0.05) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

export const M = {
  solidSurface: std('#bdbab5', 0.45), // tablero tipo Krion
  charcoal: std('#2c2c2e', 0.7), // pedestal / bloques
  walnut: std('#4a2c1d', 0.75), // listones de madera
  walnutDark: std('#2a1a12', 0.85),
  wallGrey: std('#57575a', 0.9), // fondo de hornacinas
  stoneDark: std('#3d3c3a', 0.8),
  steel: std('#b8b8bc', 0.25, 0.9),
  blackMetal: std('#121212', 0.45, 0.6),
  fabric: std('#6d6c6a', 0.95), // tapizado de la silla
  leather: std('#151515', 0.4, 0.05),
  rug: std('#3b3b3d', 1),
  ceramic: std('#7f7c77', 0.85),
  potStone: std('#8d8a83', 0.9),
  leaf: std('#3f7a2e', 0.7),
  trunk: std('#6b5a44', 0.9),
  vase: std('#2b2f2c', 0.2, 0.2),
  book: std('#1c1c1c', 0.7),
  bookLight: std('#d8d4cc', 0.8),
  pants: std('#262628', 0.85),
  shoe: std('#0b0b0c', 0.6),
  screenBezel: std('#0d0d0e', 0.4, 0.3),
  monitorBody: std('#c9c9cc', 0.3, 0.7),
  led: new THREE.MeshBasicMaterial({ color: '#fff3df', toneMapped: false }),
  curtain: std('#4a4a4c', 1),
  window: new THREE.MeshStandardMaterial({ color: '#c9d4dd', emissive: '#a9b9c7', emissiveIntensity: 0.6, roughness: 0.2 }),
};
