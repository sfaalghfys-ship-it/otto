@echo off
setlocal
cd /d "%~dp0backend"
echo ===============================================
echo OTTO Laravel API - Windows setup
echo ===============================================
where php >nul 2>nul || (echo PHP was not found in PATH. Install PHP 8.3+ and reopen Terminal.& pause & exit /b 1)
where composer >nul 2>nul || (echo Composer was not found in PATH. Install Composer and reopen Terminal.& pause & exit /b 1)
if not exist .env (
  copy .env.example .env >nul
  echo Created backend\.env from .env.example.
  echo Edit backend\.env: database details, APP settings, and a NEW OpenAI secret.
  echo Change OTTO_SEED_ADMIN_PASSWORD before first seeding.
)
notepad .env
echo Save and close Notepad. Confirm MySQL is running and database otto exists.
pause
if not exist vendor\autoload.php (
  echo Installing Laravel dependencies...
  composer install
  if errorlevel 1 (echo Composer install failed.& pause & exit /b 1)
)
for /f "tokens=1,* delims==" %%A in ('findstr /b "APP_KEY=" .env') do set "CURRENT_APP_KEY=%%B"
if not defined CURRENT_APP_KEY (
  echo Generating Laravel application key...
  php artisan key:generate
  if errorlevel 1 (pause & exit /b 1)
)
echo Running MySQL migrations and starter seeder...
php artisan migrate --seed
if errorlevel 1 (echo Migration failed. Check that MySQL is running and backend\.env has correct DB credentials.& pause & exit /b 1)
echo Backend setup completed.
pause
