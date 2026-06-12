@echo off
setlocal
echo.
echo ======================================
echo   Deployment Script - scenarios_front
echo ======================================
echo.

set SCRIPT_DIR=%~dp0
set REMOTE_HOST=webadmin@edudev.med-game.ru
set REMOTE_DIR=/var/www/mysite/front
set LOG=%SCRIPT_DIR%deploy_last.log

echo [1/5] Building...
cd /d "%SCRIPT_DIR%"
call npm install --prefer-offline >"%LOG%" 2>&1
if %errorlevel% neq 0 ( echo [ERROR] npm install failed & type "%LOG%" & pause & exit /b 1 )

call npm run build >>"%LOG%" 2>&1
if %errorlevel% neq 0 ( echo [ERROR] Build failed & type "%LOG%" & pause & exit /b 1 )
if not exist "%SCRIPT_DIR%dist" ( echo [ERROR] dist/ not found & pause & exit /b 1 )
echo       Build OK

echo [2/5] Archiving dist/...
if exist "%SCRIPT_DIR%dist_deploy.tar.gz" del "%SCRIPT_DIR%dist_deploy.tar.gz"
tar -czf "%SCRIPT_DIR%dist_deploy.tar.gz" -C "%SCRIPT_DIR%dist" .
if %errorlevel% neq 0 ( echo [ERROR] tar failed & pause & exit /b 1 )
echo       Archive ready

echo [3/5] Uploading to %REMOTE_HOST%...
scp -o StrictHostKeyChecking=no -o ConnectTimeout=60 "%SCRIPT_DIR%dist_deploy.tar.gz" %REMOTE_HOST%:/tmp/scenarios_deploy.tar.gz
if %errorlevel% neq 0 ( echo [ERROR] Upload failed & pause & exit /b 1 )
echo       Upload done

echo [4/5] Extracting and setting permissions...
ssh -o StrictHostKeyChecking=no %REMOTE_HOST% "mkdir -p %REMOTE_DIR% && find %REMOTE_DIR% -mindepth 1 -maxdepth 1 ! -name '.backup' -exec rm -rf {} + 2>/dev/null; tar -xzf /tmp/scenarios_deploy.tar.gz -C %REMOTE_DIR%/ && rm -f /tmp/scenarios_deploy.tar.gz && chmod -R a+rX %REMOTE_DIR% && echo OK"
if %errorlevel% neq 0 ( echo [ERROR] Remote extraction failed & pause & exit /b 1 )

echo [5/5] Verifying...
ssh -o StrictHostKeyChecking=no %REMOTE_HOST% "ls -la %REMOTE_DIR%/index.html 2>/dev/null && echo index.html OK || echo WARNING: index.html not found"

del "%SCRIPT_DIR%dist_deploy.tar.gz" 2>/dev/null
echo.
echo [SUCCESS] Deployed: https://edudev.med-game.ru/front/ (or configured path)
echo.
pause
