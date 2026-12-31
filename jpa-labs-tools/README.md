# Herramientas gratuitas de JPA LABS

| Herramienta | Estado | Licencia |
|---|---|---|
| Claude SEO 3.0.1 (`.claude/skills/seo*`) | Activa. Adaptada de AgriciDaniel/claude-seo (63e1a59): sin hooks, agentes ni módulos de pago | MIT |
| Marketing skills (`.claude/skills/`) | Activas 16. De coreyhaines31/marketingskills (47035bb) | MIT |
| Factura suiza QR (`factura/`) | Lista. Falta el IBAN real | MIT (swissqrbill) |
| Umami (`umami/`) | Probado en local. Falta servidor | MIT |
| Reservas: Easy!Appointments (`reservas/`) | Probado en local. Falta servidor | GPL-3.0 |
| Cal.diy | No usado: su README lo recomienda solo para uso personal, no en producción | MIT |

## Claude SEO
En una máquina nueva: `.claude/skills/seo/scripts/claude-seo setup` (una vez).
En la nube de Claude Code: `export CLAUDE_SEO_TRUSTED_PROXIES=$(echo $HTTPS_PROXY | sed 's#.*//##;s#/$##')`.

## Factura
`cd factura && npm install`, copiar `ejemplo.json` a `privado/` (Git no lo sube), rellenar datos reales, quitar `"demo": true`
y ejecutar `node factura.mjs privado/2027-001.json privado/2027-001.pdf`.

## Umami y reservas
Crear `.env` con claves de `openssl rand -hex 32` y `docker compose up -d`. Poner delante un proxy con HTTPS.
Cambiar en el primer minuto las claves iniciales (`admin`/`umami` y `administrator`/`administrator`).
Reservas: instalar con `docker compose exec app php index.php console install` y fijar zona Europe/Zurich, 24 h y semana desde el lunes.
