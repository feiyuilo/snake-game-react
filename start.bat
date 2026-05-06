@echo off
setlocal

cd /d "%~dp0"

set "NODE_DIR_SHORT=C:\Progra~1\nodejs"
set "NPM_CMD=%NODE_DIR_SHORT%\npm.cmd"

if exist "%NPM_CMD%" (
  set "PATH=%NODE_DIR_SHORT%;%PATH%"
) else (
  set "NPM_CMD=npm.cmd"
)

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found. Please install Node.js first.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [INFO] First run detected. Installing dependencies...
  call "%NPM_CMD%" install
  if errorlevel 1 (
    echo [ERROR] Dependency installation failed.
    pause
    exit /b 1
  )
)

echo [INFO] Opening browser...
start "" "http://127.0.0.1:5173"
echo [INFO] Starting dev server...
call "%NPM_CMD%" run dev -- --host 127.0.0.1 --port 5173
if errorlevel 1 (
  echo [ERROR] Dev server failed to start.
  pause
  exit /b 1
)

endlocal
