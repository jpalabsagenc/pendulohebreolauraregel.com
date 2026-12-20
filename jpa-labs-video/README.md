# JPA LABS · Vídeos con Remotion

Vídeos de la agencia hechos con código (React). Formato Reel 1080×1920, 30 fps.

## Uso
```bash
npm install        # una vez
npm run studio     # editor visual en el navegador (http://localhost:3000)
npm run render     # genera out/intro.mp4
npm run still      # genera una imagen fija (portada)
npm run consejos   # genera out/consejos.mp4 (Reel de consejos)
```

## Estructura
- `src/Root.tsx` – lista de composiciones (vídeos)
- `src/Intro.tsx` – plantilla de prueba: logo JPA LABS animado
- `src/Consejos.tsx` – plantilla Reel de consejos: gancho (3 s) → consejos (5,5 s cada uno) → cierre con «Comenta INFO» (4 s)

## Crear un Reel de consejos nuevo
En `src/Root.tsx`, cambia los textos de `restaurante` (gancho, palabra destacada, consejos y cierre).
`tipo: 'error'` muestra los números en rojo; `tipo: 'consejo'`, en cian. La duración se ajusta sola al número de consejos.

### Voz en off (opcional)
1. Genera un mp3 por parte (gancho, cada consejo, cierre) y guárdalos como `public/voz/<tema>/0.mp3`, `1.mp3`, … en orden.
2. Mide su duración: `ffprobe -v error -show_entries format=duration -of csv=p=0 archivo.mp3`
3. En `Root.tsx` añade `voz: {carpeta: 'voz/<tema>', duraciones: [...]}`. Cada parte dura lo que su voz + un margen.
4. Tras renderizar, normaliza el volumen para redes:
   `ffmpeg -i out/consejos.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=9 -c:a aac -b:a 192k out/final.mp4`

Sin voz, el vídeo no lleva sonido: añade un audio en tendencia en Instagram o TikTok.

## Licencia de Remotion
Gratis para personas y empresas de hasta 3 empleados. Por encima hace falta licencia de empresa: https://www.remotion.dev/license

## Los 8 Reels de consejos (src/temas.json)
Cada tema genera una composición `Consejos-<id>`. Textos, voz y duraciones están en `src/temas.json`
y los mp3 en `public/voz/<id>/`. Para renderizar uno: `npx remotion render Consejos-peluqueria out/peluqueria.mp4`
