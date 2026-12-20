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
El vídeo no lleva música: añádela en Instagram o TikTok con un audio en tendencia.

## Licencia de Remotion
Gratis para personas y empresas de hasta 3 empleados. Por encima hace falta licencia de empresa: https://www.remotion.dev/license
