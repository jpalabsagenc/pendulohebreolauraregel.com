# Max + n8n · Guía rápida

Max **nunca envía nada solo**. Busca empresas, te dice qué necesitan, prepara el informe diario y redacta emails. Un email solo puede salir cuando tú pulsas **Aprobar**.

## Flujos incluidos

| Archivo | Qué hace |
|---|---|
| `max-informe-diario.json` | De lunes a viernes a las 08:00 prepara el informe y te lo manda **solo a tu email**. |
| `max-eventos.json` | Recibe los avisos de Max. `email.borrador_creado` crea un **borrador** en Gmail. `email.aprobado` es el único evento que envía, y solo si `aprobado_por = usuario` y hay un email real. |

## Cómo conectarlo

1. En n8n: **Workflows → Import from file** (o copia el JSON desde la pantalla «Automatizaciones n8n» de la app y pégalo en el lienzo).
2. Abre cada nodo de Gmail y elige tu credencial de Gmail. Tus claves se quedan en n8n.
3. En el informe diario, cambia `TU_EMAIL@ejemplo.com` por tu email.
4. Activa los flujos. Copia la **Production URL** del nodo «Webhook de Max».
5. En la app: **Automatizaciones n8n → Dirección del webhook → Guardar**. Activa «Mandar los avisos de Max a n8n».

¿Quieres más seguridad? Desactiva el nodo «Gmail · ENVIAR» y envía tú mismo los borradores desde Gmail.

## Ejecutar la demo en tu ordenador

```bash
cd jpa-labs-intel
npm install
npm run dev     # abre http://localhost:5174
```

En el navegador (Chrome o Safari, también en el iPad con la misma red) el micrófono y la voz de Max funcionan, y la conexión con n8n también.
Dentro de Claude el visor bloquea las conexiones externas.

> Demo: las empresas y las personas son ficticias. No hay ninguna integración activa de serie.
