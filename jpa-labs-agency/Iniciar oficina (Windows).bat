@echo off
rem Arranca la oficina virtual de JPA LABS en este ordenador (Windows).
rem Doble clic para abrir. La primera vez instala lo necesario y pide la clave de Claude.
chcp 65001 >nul
cd /d "%~dp0"
echo === JPA LABS - Oficina virtual ===
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Falta Node.js. Se abre la pagina de descarga: instala la version LTS y vuelve a abrir este archivo.
  start "" "https://nodejs.org/es/download"
  pause
  exit /b 1
)

if not exist ".env" (
  echo Primera vez: configuracion ^(solo se hace una vez; se guarda en el archivo .env de esta carpeta^).
  echo.
  echo 1^) Pega tu clave de la API de Claude ^(empieza por sk-ant-^).
  echo    Si aun no la tienes, deja esto vacio y pulsa Intro: la IA funcionara en modo simulado.
  set /p KEY="   Clave: "
  echo.
  echo 2^) Elige una contrasena para entrar en la oficina ^(tambien desde el iPad^).
  set /p PASS="   Contrasena: "
  for /f %%i in ('powershell -NoProfile -Command "-join ((48..57)+(65..90)+(97..122) | Get-Random -Count 48 | %% {[char]$_})"') do set SECRET=%%i
  setlocal EnableDelayedExpansion
  > .env echo ANTHROPIC_API_KEY=!KEY!
  >> .env echo APP_PASSWORD=!PASS!
  >> .env echo AUTH_SECRET=!SECRET!
  endlocal
  cls
  echo Configuracion guardada.
)

if not exist "node_modules" (
  echo Instalando componentes ^(solo la primera vez, 1-3 minutos^)...
  call npm install --no-audit --no-fund
  if errorlevel 1 ( echo Error al instalar. & pause & exit /b 1 )
)

echo.
echo Oficina en marcha:
echo   - En este ordenador: http://localhost:5173
echo   - En el iPad ^(misma wifi^): la direccion "Network" que aparece abajo
echo.
echo Deja esta ventana abierta mientras la uses. Para apagarla, cierrala.
start "" cmd /c "timeout /t 4 >nul & start http://localhost:5173"
call npm run dev -- --strictPort
pause
