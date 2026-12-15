@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 22.13 ou plus recent est requis : https://nodejs.org
  pause
  exit /b 1
)
if not exist ".env" (
  echo Fichier .env introuvable : copiez .env.example en .env puis renseignez ADMIN_EMAIL.
  pause
  exit /b 1
)
node server\server.js
pause
