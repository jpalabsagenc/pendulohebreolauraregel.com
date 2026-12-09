# JPA LABS — Web (premium digital experience)

Web pública de JPA LABS: Next.js 16 (App Router) + TypeScript + Tailwind v4 + GSAP + Motion + React Three Fiber.
Bilingüe (`/en`, `/es`), paleta negra y dorada.

## Arrancar

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Qué es real y qué es demostración

| Parte | Estado |
|---|---|
| Intro 3D, hero, animaciones, configurador de precios | Real (funciona en el navegador) |
| Sectores (inmobiliaria, belleza, restaurantes…) | Propuestas de servicio por sector, con ilustraciones conceptuales |
| Social Media Lab (marca VELUNE), proyectos VELUNE / MAISON ORA / HELVETIA HOMES | **Ficticios**, marcados como CONCEPT / DEMO PROJECT |
| Automation Lab | Diagramas explicativos; no ejecuta ninguna automatización |
| Testimonios | Vacío hasta tener testimonios verificables |
| Formulario de contacto y newsletter | Real **solo si** se configuran las variables de abajo; si no, responde 503 y la web avisa de que no se envió |
| Política de privacidad | Plantilla pendiente de revisión legal |

No hay clientes, cifras ni testimonios inventados. No hay integraciones de pago conectadas.

## Variables de entorno (todas opcionales)

| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL canónica (SEO, sitemap, Open Graph) |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_WHATSAPP`, `NEXT_PUBLIC_CONTACT_LOCATION` | Datos de contacto visibles. Si no se ponen, no se muestran |
| `SUPABASE_URL` + `SUPABASE_SECRET_KEY` (o `SUPABASE_SERVICE_ROLE_KEY`) | Guarda contactos en la tabla `items` de la app de la agencia (colecciones `leads`, `notifications`, `subscribers`) |
| `CONTACT_WEBHOOK_URL` (+ `CONTACT_WEBHOOK_SECRET`) | Alternativa: envía cada contacto a un webhook (n8n, Make, Zapier…) |

Las claves nunca van en el código ni en el chat: se añaden en el panel de Vercel.

## Contenido

Todo el texto está en `src/content/` (objetos `{ en, es }`). `src/lib/repository.ts` es el punto único de lectura,
preparado para cambiarlo por un CMS más adelante.

**A revisar por JPA LABS:** los contenidos de cada paquete, el desglose de branding y los tramos de automatización
en `src/content/services.ts` son una propuesta; los precios del brief están tal cual.
