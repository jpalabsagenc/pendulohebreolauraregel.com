import * as THREE from 'three';
import type { Employee } from '../data/types';
import { statusMeta } from '../data/employees';

// Todas las texturas (rótulos, pantallas, suelo) se dibujan en <canvas>:
// sin fuentes ni imágenes externas, funciona sin conexión.

const FONT = '"Inter", "Segoe UI", system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif';

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

function toTexture(c: HTMLCanvasElement, anisotropy = 8) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  t.needsUpdate = true;
  return t;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Placa del escritorio (antracita con texto plateado): nombre, cargo y estado. */
export function makeNameplateTexture(e: Employee, accent: string) {
  const [c, ctx] = canvas(1024, 288);
  const grad = ctx.createLinearGradient(0, 0, 0, 288);
  grad.addColorStop(0, '#2a2a2c');
  grad.addColorStop(1, '#161617');
  roundRect(ctx, 4, 4, 1016, 280, 18);
  ctx.fillStyle = grad;
  ctx.fill();
  // marco plateado
  const silver = ctx.createLinearGradient(0, 0, 1024, 288);
  silver.addColorStop(0, '#f2f2f2');
  silver.addColorStop(0.5, '#8d8d8d');
  silver.addColorStop(1, '#e6e6e6');
  ctx.lineWidth = 6;
  ctx.strokeStyle = silver;
  ctx.stroke();
  // línea de color del departamento
  ctx.fillStyle = accent;
  ctx.fillRect(40, 250, 180, 6);

  const txt = ctx.createLinearGradient(0, 40, 0, 140);
  txt.addColorStop(0, '#ffffff');
  txt.addColorStop(1, '#b9b9b9');
  ctx.fillStyle = txt;
  ctx.font = `700 92px ${FONT}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(e.name, 40, 120);

  ctx.fillStyle = '#b5b2ad';
  let size = 40;
  ctx.font = `500 ${size}px ${FONT}`;
  while (ctx.measureText(e.role).width > 940 && size > 26) {
    size -= 2;
    ctx.font = `500 ${size}px ${FONT}`;
  }
  ctx.fillText(e.role, 42, 180);

  const st = statusMeta[e.status];
  ctx.font = `600 34px ${FONT}`;
  const lw = ctx.measureText(st.label.toUpperCase()).width;
  ctx.fillStyle = st.color;
  ctx.beginPath();
  ctx.arc(1024 - 70 - lw, 241, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText(st.label.toUpperCase(), 1024 - 44 - lw, 253);

  if (e.isCoordinator) {
    ctx.font = `700 28px ${FONT}`;
    const label = 'COORDINADOR GENERAL';
    const w = ctx.measureText(label).width + 40;
    roundRect(ctx, 1024 - w - 40, 36, w, 50, 25);
    ctx.fillStyle = silver;
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.fillText(label, 1024 - w - 20, 71);
  }
  return toTexture(c);
}

/** Contenido de la pantalla del ordenador según el departamento. */
export function makeScreenTexture(accent: string, seed: number) {
  const [c, ctx] = canvas(512, 288);
  const rand = mulberry(seed);
  ctx.fillStyle = '#071021';
  ctx.fillRect(0, 0, 512, 288);
  // barra superior
  ctx.fillStyle = '#0f1d38';
  ctx.fillRect(0, 0, 512, 26);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(16 + i * 16, 13, 5, 0, Math.PI * 2);
    ctx.fill();
  });
  // lateral
  ctx.fillStyle = '#0c1830';
  ctx.fillRect(0, 26, 96, 262);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i === 1 ? accent : '#22345a';
    roundRect(ctx, 12, 44 + i * 30, 60 + rand() * 12, 10, 5);
    ctx.fill();
  }
  const kind = Math.floor(rand() * 3);
  if (kind === 0) {
    // gráfico de barras
    for (let i = 0; i < 10; i++) {
      const h = 40 + rand() * 150;
      ctx.fillStyle = i % 3 === 0 ? accent : '#2b4372';
      roundRect(ctx, 120 + i * 36, 260 - h, 22, h, 4);
      ctx.fill();
    }
  } else if (kind === 1) {
    // línea
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    let y = 200;
    for (let x = 120; x <= 490; x += 18) {
      y = Math.max(60, Math.min(250, y + (rand() - 0.55) * 60));
      if (x === 120) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#1a2b4d';
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, 120 + i * 124, 40, 110, 46, 8);
      ctx.fill();
    }
  } else {
    // tarjetas / editor
    for (let r = 0; r < 2; r++)
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = r === 0 && k === 0 ? accent : '#17284a';
        roundRect(ctx, 116 + k * 128, 42 + r * 116, 116, 104, 10);
        ctx.fill();
        ctx.fillStyle = '#2a416c';
        roundRect(ctx, 128 + k * 128, 120 + r * 116, 70, 8, 4);
        ctx.fill();
      }
  }
  const t = toTexture(c, 4);
  return t;
}

/** Tótem de departamento: placa antracita con texto plateado. */
export function makeSignTexture(title: string, subtitle: string, accent: string) {
  const [c, ctx] = canvas(512, 1024);
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#262628');
  g.addColorStop(1, '#141415');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 1024);
  ctx.fillStyle = accent;
  ctx.fillRect(60, 60, 8, 904);
  ctx.save();
  ctx.translate(270, 512);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  const silver = ctx.createLinearGradient(0, -80, 0, 20);
  silver.addColorStop(0, '#ffffff');
  silver.addColorStop(1, '#a9a9a9');
  ctx.fillStyle = silver;
  let size = 108;
  ctx.font = `700 ${size}px ${FONT}`;
  while (ctx.measureText(title.toUpperCase()).width > 900 && size > 48) {
    size -= 4;
    ctx.font = `700 ${size}px ${FONT}`;
  }
  ctx.fillText(title.toUpperCase(), 0, 0);
  ctx.fillStyle = '#a8a39b';
  ctx.font = `500 42px ${FONT}`;
  ctx.fillText(subtitle, 0, 90);
  ctx.restore();
  return toTexture(c);
}

/** Texto del departamento pintado en la alfombra. */
export function makeFloorLabelTexture(title: string) {
  const [c, ctx] = canvas(1024, 160);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e4e1db';
  let size = 86;
  ctx.font = `700 ${size}px ${FONT}`;
  while (ctx.measureText(title.toUpperCase()).width > 1000 && size > 30) {
    size -= 3;
    ctx.font = `700 ${size}px ${FONT}`;
  }
  ctx.globalAlpha = 0.7;
  ctx.fillText(title.toUpperCase(), 10, 84);
  return toTexture(c);
}

/** Suelo de piedra gris en gran formato (como porcelánico 120×120). */
export function makeStoneTexture(night: boolean) {
  const [c, ctx] = canvas(1024, 1024);
  const base = night ? [88, 86, 82] : [112, 109, 104];
  ctx.fillStyle = `rgb(${base.join(',')})`;
  ctx.fillRect(0, 0, 1024, 1024);
  const rand = mulberry(7);
  // veteado suave
  for (let i = 0; i < 9000; i++) {
    const v = (rand() - 0.5) * 22;
    ctx.fillStyle = `rgba(${base[0] + v},${base[1] + v},${base[2] + v},0.35)`;
    const r = 2 + rand() * 18;
    ctx.beginPath();
    ctx.arc(rand() * 1024, rand() * 1024, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // vetas suaves
  for (let v = 0; v < 14; v++) {
    ctx.strokeStyle = `rgba(${base[0] + 40},${base[1] + 40},${base[2] + 38},${0.05 + rand() * 0.08})`;
    ctx.lineWidth = 1 + rand() * 2.5;
    ctx.beginPath();
    let x = rand() * 1024, y = rand() * 1024;
    ctx.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      const nx = x + (rand() - 0.3) * 260, ny = y + (rand() - 0.5) * 200;
      ctx.quadraticCurveTo(x + (rand() - 0.5) * 120, y + (rand() - 0.5) * 120, nx, ny);
      x = nx; y = ny;
    }
    ctx.stroke();
  }
  // juntas
  ctx.strokeStyle = night ? 'rgba(20,20,20,0.55)' : 'rgba(70,68,64,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 1024; i += 512) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(19, 14);
  return t;
}

/** Veta de madera en escala de grises (se tiñe con el color de cada listón). */
export function makeWoodGrainTexture() {
  const [c, ctx] = canvas(128, 1024);
  const rand = mulberry(31);
  ctx.fillStyle = '#e6e6e6';
  ctx.fillRect(0, 0, 128, 1024);
  for (let i = 0; i < 70; i++) {
    const x0 = rand() * 128;
    const shade = 150 + Math.floor(rand() * 90);
    ctx.strokeStyle = `rgba(${shade},${shade},${shade},${0.25 + rand() * 0.45})`;
    ctx.lineWidth = 0.6 + rand() * 2.2;
    ctx.beginPath();
    for (let y = 0; y <= 1024; y += 32) {
      const x = x0 + Math.sin(y / (90 + i * 3) + i) * (2 + rand() * 2);
      if (y === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // nudos
  for (let k = 0; k < 3; k++) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 10);
    g.addColorStop(0, 'rgba(110,110,110,0.7)');
    g.addColorStop(1, 'rgba(110,110,110,0)');
    ctx.save();
    ctx.translate(rand() * 128, rand() * 1024);
    ctx.scale(0.6, 2.2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const t = toTexture(c, 8);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Grano fino en gris (tejidos, superficie sólida, alfombras). */
export function makeGrainTexture(seed: number, strength = 0.12, repeat = 4) {
  const [c, ctx] = canvas(256, 256);
  const img = ctx.createImageData(256, 256);
  const rand = mulberry(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 255 - Math.floor(rand() * 255 * strength);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = toTexture(c, 4);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  return t;
}

function mulberry(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
