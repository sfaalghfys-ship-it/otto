@echo off
cd /d "%~dp0backend"
if not exist vendor\autoload.php (
  echo Laravel dependencies are missing. Run SETUP-BACKEND-WINDOWS.bat first.
  pause
  exit /b 1
)
"C:\php83\php.exe" artisan serve --host=127.0.0.1 --port=8000
pause
