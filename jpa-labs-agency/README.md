# JPA LABS AGENCY — Versión 0.2 (Etapa 1)

Plataforma de gestión de la agencia: **oficina virtual 3D** con los 13 empleados y 21 secciones (incluida «Dar órdenes» por texto o nota de voz).

- **Con base de datos conectada (modo real):** empieza vacía; clientes, proyectos, tareas, facturas, archivos,
  órdenes, conversaciones y aprobaciones se guardan de verdad (Supabase o, en local, la carpeta `.data/`).
- **Sin base de datos (modo demo):** muestra datos de ejemplo marcados como «Modo demo»; los cambios no se guardan.
- La IA (API de Claude) redacta respuestas de texto. **No envía, publica ni compra nada**: lo útil se guarda
  en Aprobaciones y lo ejecutas tú. Correo, calendario, redes y vídeo llegan en las etapas 2 a 4.

## Cómo iniciarla

Requisitos: [Node.js](https://nodejs.org) 20 o superior.

```bash
cd jpa-labs-agency
npm install        # solo la primera vez
npm run dev        # abre http://localhost:5173
```

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run build` | Comprueba tipos y genera la versión optimizada en `dist/` |
| `npm run preview` | Sirve la versión de `dist/` para probarla |

Para probarla en el móvil o la tablet dentro de la misma red wifi, abre la dirección «Network» que muestra `npm run dev`.

### Conectar la IA (API de Claude)

1. Crea una cuenta en [console.anthropic.com](https://console.anthropic.com), añade un método de pago y,
   si quieres, un límite de gasto mensual. Es una cuenta distinta de la suscripción de Claude.ai.
2. Inicia sesión desde el ordenador donde arrancas la app (recomendado, sin copiar claves):
   ```bash
   ant auth login      # abre el navegador; o bien: copia .env.example como .env y pega tu clave
   ```
   Si usas Claude Code y avisa de que su propio inicio de sesión (`/login`) caduca o ha caducado, ejecuta
   `/login` antes de seguir: si no, Claude Code puede pasar a usar este otro inicio de sesión sin preguntar,
   y entonces la conversación se envía a la organización de la Consola y se cobra allí.
3. Arranca con `npm run dev` (o `npm run preview`). En Conversaciones verás «IA real conectada · Claude».

### Contraseña de acceso

En el archivo `.env` (cópialo de `.env.example`):

```bash
APP_PASSWORD=una-contraseña-larga-que-solo-sepas-tú
AUTH_SECRET=un-texto-largo-y-aleatorio   # opcional: mantiene las sesiones al reiniciar
```

- Con `APP_PASSWORD` definida, la app muestra una pantalla de acceso y el servidor rechaza cualquier uso
  de la IA sin sesión. Sin ella (solo recomendable en tu ordenador), no pide contraseña.
- La sesión dura 30 días por dispositivo (cookie firmada, `HttpOnly`). Cambiar `APP_PASSWORD` cierra todas.
- Tras 5 intentos fallidos se bloquea 5 minutos. «Cerrar sesión» está en Configuración.
- Al publicarla en internet (Vercel), la contraseña será obligatoria y se protegerán también los archivos
  de la app, no solo la IA.

Cómo funciona la IA: el navegador habla con `/api/chat`, que atiende el servidor de la app (`server/api.ts`, montado
dentro de Vite). Ese servidor es el único que tiene la clave y llama a Claude (modelo `claude-opus-5-5`,
esfuerzo bajo, máximo 4.000 tokens por respuesta). Sin credenciales, o en la demo publicada (que no tiene
servidor), la app usa las respuestas simuladas, marcadas como «Simulada». Cada respuesta cuesta del orden
de 1–3 céntimos.

## Publicar en Vercel (app para el iPad)

El proyecto ya está preparado para Vercel (`vercel.json`, funciones en `api/`, protección en `middleware.ts`).
Se publica como **proyecto aparte**: la rama `main` de este repositorio es la web de pendulohebreolauraregel.com
y no se toca.

1. Publicar: desde este directorio, `npx vercel deploy --prod` (o Claude lo hace con tu token de Vercel).
2. En Vercel → el proyecto → **Settings → Environment Variables** (entorno *Production*), añade:
   - `APP_PASSWORD`: la contraseña para entrar. **Sin ella la app no se muestra.**
   - `ANTHROPIC_API_KEY`: clave de console.anthropic.com (para que los agentes respondan de verdad).
   - `AUTH_SECRET`: texto largo aleatorio (firma de sesiones).
3. **Deployments → ⋯ → Redeploy** para aplicar las variables.
4. En el iPad: abre la dirección en **Safari → Compartir → Añadir a pantalla de inicio**.

Qué queda protegido: todas las páginas, scripts y modelos 3D (middleware) y la IA (servidor). Solo el logo,
los iconos y el manifiesto son públicos, para poder dibujar la pantalla de acceso.

## Base de datos (Supabase, gratis)

1. Crea una cuenta y un proyecto en [supabase.com](https://supabase.com) (plan Free).
2. En el proyecto: **SQL Editor → New query**, pega este SQL y pulsa **Run**
   (también aparece en la app, en Configuración, con un botón para copiarlo):

```sql
create table if not exists public.items (
  collection text not null,
  id text not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);
alter table public.items enable row level security;
grant all on table public.items to service_role;
insert into storage.buckets (id, name, public)
values ('files', 'files', false)
on conflict (id) do nothing;
```

3. En **Project Settings → API** copia la *Project URL* y la clave **secreta** (`service_role` o `sb_secret_…`;
   nunca la pública).
4. En Vercel → proyecto → **Settings → Environment Variables** (Production) añade `SUPABASE_URL` y
   `SUPABASE_SERVICE_ROLE_KEY`, y haz **Redeploy**.
5. En la app, Configuración debe mostrar «Base de datos conectada».

Diseño: una sola tabla `items` (colección + id + JSON) y un bucket privado `files` para audios y archivos.
La tabla tiene RLS activado y ninguna política: solo el servidor, con la clave secreta, puede leerla o escribirla.
El navegador nunca habla con Supabase directamente; todo pasa por `/api/data` y `/api/blob` detrás de la contraseña.

En local, sin variables de Supabase, los datos se guardan en `.data/` (ignorada por git).

## Arquitectura

```
api/             Funciones de Vercel (/api/chat, /api/login…): reutilizan server/api.ts
middleware.ts    En Vercel: exige la contraseña para ver cualquier página o archivo
server/auth.ts   Contraseña, sesión firmada de 30 días y bloqueo tras 5 intentos
server/api.ts    Servidor de IA: perfiles de los 13 empleados y llamada a la API de Claude.
server/storage.ts  Almacenamiento: Supabase (REST) o carpeta local .data/
server/data.ts   /api/data (leer, guardar, borrar) y /api/blob (audios y archivos, máx. 3 MB)
src/
  data/          Modelos (types.ts) y datos de demostración
                 departments.ts · employees.ts (cargos editables) · mock.ts
  services/data.ts  Único punto de acceso a datos: carga, guarda y sube archivos.
                 Si no hay base de datos, usa los datos de demostración.
  services/ai.ts   Cliente de la IA: llama a /api/chat y, si no hay IA, usa la simulación.
  store/         Estado global (React Context + reducer): tareas, aprobaciones,
                 notificaciones y preferencias
  router.ts      Router por hash (#/ruta), sin dependencias
  routes.ts      Las 21 secciones del menú
  components/    Shell (menú y barra superior), iconos SVG, componentes de UI
  pages/         Una pantalla por sección
  office/        Oficina 3D (Three.js + React Three Fiber)
    layout.ts      Planta: zonas de departamento y asignación de puestos
    Environment.tsx  Paredes de listones, hornacinas, logo, palmeras, lounge...
    Workstation.tsx  Escritorio, silla, ordenador y placa con nombre/cargo/estado
    Character.tsx    Personaje sentado y animado (primitivas, sin modelos externos)
    textures.ts      Rótulos, pantallas y suelo dibujados por código
public/brand/    Logotipo de JPA Labs
```

Dependencias de ejecución: `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`.
La oficina 3D se carga solo al entrar en ella.

## Qué es real y qué es simulado

- **Real (con base de datos):** alta, edición y borrado en clientes, proyectos, tareas, CRM, calendario,
  campañas, producciones, webs, automatizaciones, finanzas, archivos y aprobaciones; órdenes con nota de voz
  (el audio se guarda y se **transcribe con el dictado del navegador**, editable); respuestas de la IA guardadas
  como borradores para aprobar; notificaciones internas.
- **Solo registro interno:** finanzas (no hay banco ni contabilidad), automatizaciones (descripciones, no se ejecutan),
  redes sociales (se muestran como «No conectada»).
- **No existe todavía:** envío de correo, calendario de Google, publicación en redes, generación de vídeo,
  varios usuarios. Están planificados en las etapas 2 a 4 y necesitan tu aprobación antes de construirse.

Los cargos de los 13 empleados están en `src/data/employees.ts` y son **provisionales** hasta
validarlos con el documento maestro.

## Personas 3D (créditos y licencia)

Las 13 personas de la oficina (`public/models/*.glb`) se generaron con **ara3d** a partir de datos de
**MakeHuman (CC0, dominio público)**, con la animación «sentado en silla» de la base de datos de
captura de movimiento de **CMU** (uso comercial permitido). Se pueden usar comercialmente sin atribución;
ver `public/models/LICENSE-modelos.txt`. Si un modelo no carga, el puesto muestra la persona procedural
de `src/office/Character.tsx`.
