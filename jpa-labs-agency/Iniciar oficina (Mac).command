#!/bin/bash
# Arranca la oficina virtual de JPA LABS en este ordenador (Mac).
# Doble clic para abrir. La primera vez instala lo necesario y pide la clave de Claude.
cd "$(dirname "$0")" || exit 1
clear
echo "=== JPA LABS · Oficina virtual ==="
echo

if ! command -v node >/dev/null 2>&1; then
  echo "Falta Node.js. Se abre la página de descarga: instala la versión LTS y vuelve a abrir este archivo."
  open "https://nodejs.org/es/download"
  read -r -p "Pulsa Intro para cerrar."
  exit 1
fi

if [ ! -f .env ]; then
  echo "Primera vez: configuración (solo se hace una vez; se guarda en el archivo .env de esta carpeta)."
  echo
  echo "1) Pega tu clave de la API de Claude (empieza por sk-ant-). No se verá al pegarla."
  echo "   Si aún no la tienes, deja esto vacío y pulsa Intro: la IA funcionará en modo simulado."
  read -r -s -p "   Clave: " KEY; echo
  echo
  echo "2) Elige una contraseña para entrar en la oficina (también desde el iPad)."
  read -r -s -p "   Contraseña: " PASS; echo
  SECRET=$(LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom | head -c 48)
  {
    echo "ANTHROPIC_API_KEY=$KEY"
    echo "APP_PASSWORD=$PASS"
    echo "AUTH_SECRET=$SECRET"
  } > .env
  chmod 600 .env
  echo
  echo "Configuración guardada."
fi

if [ ! -d node_modules ]; then
  echo "Instalando componentes (solo la primera vez, 1-3 minutos)..."
  npm install --no-audit --no-fund || { read -r -p "Error al instalar. Pulsa Intro para cerrar."; exit 1; }
fi

IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null)
echo
echo "Oficina en marcha:"
echo "  · En este ordenador: http://localhost:5173"
[ -n "$IP" ] && echo "  · En el iPad (misma wifi): http://$IP:5173"
echo
echo "Deja esta ventana abierta mientras la uses. Para apagarla: cierra la ventana o pulsa Ctrl+C."
(sleep 3 && open "http://localhost:5173") &
npm run dev -- --strictPort
