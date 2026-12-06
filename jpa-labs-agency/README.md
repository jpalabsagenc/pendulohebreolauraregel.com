# JPA LABS AGENCY — Demo Fase 1

Demo visual y navegable de la plataforma: **oficina virtual 3D** con los 13 empleados y 21 secciones de gestión (incluida «Dar órdenes» por texto o nota de voz).
Todo funciona con **datos simulados**: no hay agentes reales, integraciones, envíos, publicaciones ni pagos.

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

## Arquitectura

```
src/
  data/          Modelos (types.ts) y datos de demostración
                 departments.ts · employees.ts (cargos editables) · mock.ts
  services/api.ts  Único punto de acceso a datos. Hoy: datos simulados.
                 Fase 2: implementar el mismo contrato contra una API real.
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

- **Funciona de verdad (en el navegador):** navegación entre las 21 secciones, oficina 3D (zoom, giro,
  desplazamiento, selección de empleados, vuelo a departamentos, día/noche, calidad gráfica),
  mover tareas en el tablero, aprobar/rechazar, marcar notificaciones, chat interno local,
  filtros, preferencias guardadas en el navegador, **Dar órdenes**: escribir o grabar una nota de voz
  con el micrófono del dispositivo, enviarla a una persona o departamento y que se cree la tarea.
  El audio se queda en el navegador y no se sube a ningún sitio.
- **Simulado:** todos los datos (clientes, cifras, proyectos, métricas), los perfiles y estados de los
  empleados y las respuestas del chat. Los cambios se pierden al recargar.
- **No existe todavía:** transcripción real de voz, agentes de IA, cuentas de redes, correo, pagos, contabilidad, almacenamiento,
  usuarios y permisos, base de datos.

Los cargos de los 13 empleados están en `src/data/employees.ts` y son **provisionales** hasta
validarlos con el documento maestro.

## Personas 3D (créditos y licencia)

Las 13 personas de la oficina (`public/models/*.glb`) se generaron con **ara3d** a partir de datos de
**MakeHuman (CC0, dominio público)**, con la animación «sentado en silla» de la base de datos de
captura de movimiento de **CMU** (uso comercial permitido). Se pueden usar comercialmente sin atribución;
ver `public/models/LICENSE-modelos.txt`. Si un modelo no carga, el puesto muestra la persona procedural
de `src/office/Character.tsx`.
