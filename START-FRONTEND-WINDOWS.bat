@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Installing Next.js dependencies...
  npm install
  if errorlevel 1 (pause & exit /b 1)
)
if not exist .env.local copy .env.example .env.local >nul
npm run dev
pause
