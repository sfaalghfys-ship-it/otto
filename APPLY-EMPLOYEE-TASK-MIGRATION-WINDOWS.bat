@echo off
setlocal
cd /d "%~dp0backend"
if not exist ".env" (
  echo backend\.env was not found. No database changes were made.
  pause
  exit /b 1
)
if exist "C:\php83\php.exe" (
  "C:\php83\php.exe" artisan migrate --force
) else (
  php artisan migrate --force
)
if errorlevel 1 (
  echo Migration did not complete. Check the Laravel and database error above.
  pause
  exit /b 1
)
echo Employee task assignment database update completed.
pause
endlocal
