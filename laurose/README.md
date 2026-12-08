# Laurose: ficha de identificación de la tienda

> Fase 1: solo identificación y documentación. **No se ha modificado nada en la tienda.**
> Fecha del análisis: 8 de diciembre de 2026. Fuente: Shopify Admin API (conector oficial de Shopify, solo lectura).
>
> ⚠️ Este repositorio es **público**. Aquí no se guardan costes de proveedor, márgenes, correos,
> direcciones ni credenciales. Esos datos se consultan siempre en vivo desde Shopify.

## 1. Identidad verificada

| Campo | Valor |
|---|---|
| Nombre de la tienda | **Laurose** |
| ID de Shopify | `gid://shopify/Shop/103154286974` |
| Dominio interno (myshopify) | `rwt5mk-bc.myshopify.com` |
| Dominio principal | `https://laurose.shop` (SSL activo) |
| Plan | Basic |
| País / mercado | Suiza (mercado "Suiza", activo) |
| Moneda | CHF (única moneda activa) |
| Zona horaria | Europe/Zurich (CET, UTC+1) |
| Envíos a | Solo Suiza (CH) |
| Impuestos | Precios con IVA incluido |
| Idioma principal de la tienda | Español (`es`), único idioma publicado |
| Creada | 8 de noviembre de 2026 |
| Ubicación de inventario | 1 ubicación activa en Biberist (CH) |

**Regla del proyecto:** cualquier integración, agente o script debe comprobar antes de actuar que la tienda
conectada devuelve `Shop/103154286974` y `rwt5mk-bc.myshopify.com`. Si no coincide, se detiene.

## 2. Estado comercial

- Pedidos: **0** · Clientes: **0** (tienda recién creada, aún sin ventas).
- Productos: **21** (4 activos, 17 en borrador).
- Colecciones: **5**.
- Canales de venta: Tienda online, Shop (app) y Punto de venta (POS).

## 3. Catálogo

### Productos activos (a la venta, publicados en Tienda online y Shop)

| Producto | Precio CHF | Colección | Imágenes |
|---|---|---|---|
| Laurose Frost & Glow – Kälte- & Licht-Gesichtsgerät | 49.00 | Home Spa | 2 |
| Laurose Head Spa – Kopfhaut-Massagegerät mit Wärme | 44.00 | Home Spa | 2 |
| Laurose Night Smooth – Silikon-Pads Set (18 Stück) | 24.90 | Home Spa | 2 |
| Laurose Silk Warmth – Wärmende Augenmaske aus Seide | 49.00 | Home Spa | 2 |

Los 4 son de dropshipping (importados con app de proveedor), permiten vender sin stock, y sus
descripciones prometen: envío gratis a toda Suiza, entrega en 2–3 semanas y sin aduanas para el cliente.

### Productos en borrador (17, sin imágenes ni coste)

Winter Glow Set (34.90) · Beauty Sleep Set (39.90) · Night Glow Box (39.90) · Night Glow System (79.00) ·
Laurose Glow Mask – LED (59.00) · Cryo Glow Sticks (19.90) · Gua Sha aus Edelstahl (14.90) ·
Kühlmasken-Duo (17.90) · Warm Lash Curler (24.90) · Night Smooth Set – Silikon-Pads (24.90) ·
Silikon-Maskenhülle (9.90) · Heatless Curl Set (19.90) · Herz-Bürste Rosé (19.90) ·
Korean Pony-Roller Set (12.90) · Satin-Schlafhaube (14.90) · Satin-Scrunchie-Set (9.90) ·
Mood Nails – Farbwechsel-Nägel (14.90, 3 variantes: Rose, Nude, Lila).

### Colecciones

| Colección | Handle | Productos |
|---|---|---|
| Página de inicio | `frontpage` | 1 |
| Geschenke unter CHF 50 | `geschenke-unter-50` | 15 |
| Gesicht | `gesicht` | 10 |
| Schlaf | `schlaf` | 7 |
| Home Spa | `home-spa` | 4 |

Posicionamiento: belleza y bienestar en casa ("home spa"), rituales de noche y cuidado facial,
con productos virales de inspiración coreana. Público objetivo: mujeres en Suiza (contenido en alemán).

## 4. Tienda online

- Tema publicado: **Horizon** (tema por defecto de Shopify, sin personalizar desde su creación).
- Tema personalizado **"Laurose"**: existe, pero está **sin publicar** (última edición: 18 nov 2026).
- Menú principal: Inicio · Catálogo · Contacto. Pie: Buscar.
- Páginas: solo "Contacto".
- Políticas: solo "Política de privacidad".

## 5. Envíos

- Perfil general: zona Suiza, tarifa "Standard" CHF 7.00 y "Standard" CHF 0.00 (envío gratis).
- Perfil "Dropshipper-AI Shipping": tarifa "Standard Shipping" gratis, zona mundial.

## 6. Apps instaladas

| App | Función |
|---|---|
| Dropshipper-ai | Creación de tienda / importación de productos con IA |
| BuckyDrop | Proveedor y gestión de pedidos de dropshipping |
| Messaging (Shopify) | Comunicaciones con clientes |
| Shopify Claude Connector App | Conexión con Claude (la que usamos para este análisis) |

## 7. Puntos a revisar antes de lanzar (no aplicados, solo detectados)

1. **Idioma incoherente:** la tienda tiene el español como único idioma, pero productos, colecciones y
   descripciones están en alemán, y los menús y la colección de inicio en español. Para Suiza conviene el
   alemán como idioma principal (y quizá francés/italiano).
2. **Tema:** el tema "Laurose" está preparado pero no publicado; la web en vivo usa el Horizon por defecto.
3. **Páginas legales:** faltan Impressum (obligatorio en tiendas online suizas), condiciones generales (AGB),
   política de devoluciones y política de envíos.
4. **Handles (URL) de los productos activos:** son textos largos en inglés del proveedor
   (p. ej. `cross-border-hot-and-cold-ice-hammer-...`). Malo para SEO y confianza.
5. **SEO vacío:** ningún producto tiene título ni descripción SEO; los activos no tienen tipo ni etiquetas,
   por eso no entran en las colecciones automáticas (Gesicht, Schlaf…).
6. **Duplicado:** "Night Smooth Set – Silikon-Pads" (borrador) y "Laurose Night Smooth" (activo) son el mismo producto.
7. **Precio comparativo a 0.00** en los 4 productos activos (mejor vacío).
8. **Borradores sin imágenes ni coste:** no pueden activarse hasta tener proveedor, foto y coste.
9. **Envíos:** dos tarifas con el mismo nombre "Standard" (7 CHF y gratis) en la zona Suiza; revisar las
   condiciones para que coincida con la promesa de "envío gratis" de las fichas.
10. **Plazo de 2–3 semanas:** largo para el cliente suizo; a tener en cuenta en marketing y atención al cliente.
11. **Pagos:** el conector no tiene permiso para ver Shopify Payments; hay que confirmarlo en el admin.
12. **Relación con esta web:** la web de Laura Regel enlaza a `tienda.pendulohebreolauraregel.com`.
    Hay que confirmar si ese subdominio apunta a Laurose (dominio principal: `laurose.shop`).

## 8. Base para la arquitectura de IA

Todos los departamentos trabajarán sobre esta tienda (ID `Shop/103154286974`):

| Departamento IA | Qué gestiona de Laurose |
|---|---|
| Producto / catálogo | 21 productos, 5 colecciones, fichas en alemán, proveedores BuckyDrop / Dropshipper-ai |
| Marketing | Mercado suizo, CHF, público femenino, ángulos "home spa", "noche", "regalos < CHF 50" |
| Operaciones / pedidos | Fulfillment por dropshipping, envíos solo CH, plazo 2–3 semanas |
| Atención al cliente | Seguimiento de envíos largos, devoluciones, app Messaging |
| Legal / cumplimiento | Impressum, AGB, devoluciones, avisos "no es producto médico" |
| Panel CEO | Ventas, pedidos, márgenes (leídos en vivo desde Shopify, nunca guardados aquí) |

Modo actual: **solo lectura**. Cualquier cambio en la tienda requerirá aprobación explícita.
