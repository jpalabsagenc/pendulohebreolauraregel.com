// Crea la versión descargable de Max (funciona sin conexión, guarda cambios en el navegador).
// Uso: node max-app/build-descarga.mjs max-data/2026-12-21.json
import fs from 'node:fs'; import path from 'node:path';
const dir = path.dirname(new URL(import.meta.url).pathname);
const data = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const seed = JSON.stringify({ leads: data.leads, informes: [{ fecha: data.fecha, resumen: data.nota }], cfg: { zona: data.zona, idioma: data.idioma } }).replace(/</g, '\\u003c');
const src = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const body = src.replace('{"leads":[],"informes":[]}', seed);
const page = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>${body}</body></html>`;
const out = path.join(dir, 'descarga', 'Max'); fs.mkdirSync(path.join(out, 'datos'), { recursive: true });
fs.writeFileSync(path.join(out, 'Max.html'), page);
fs.copyFileSync(path.join(dir, 'max.jpg'), path.join(out, 'max.jpg'));
fs.copyFileSync(process.argv[2], path.join(out, 'datos', path.basename(process.argv[2])));
fs.copyFileSync(path.join(dir, '..', 'MAX.md'), path.join(out, 'MAX.md'));
fs.writeFileSync(path.join(out, 'LEEME.txt'), `MAX · asistente comercial de JPA LABS Agency (privado)

1. Abre Max.html con doble clic (Chrome, Safari o Edge).
2. Verás los negocios reales del ${data.fecha}. Los cambios (fase, notas, firma) se guardan en ese navegador.
3. Los botones WhatsApp, Gmail e Instagram abren el mensaje listo: tú pulsas Enviar. Max no envía nada solo.
4. La versión con base de datos compartida (y el informe diario) está en tu app Max de claude.ai.

Carpeta datos/: los negocios en formato JSON.
MAX.md: las reglas de trabajo de Max.
`);
console.log('ok', out);
