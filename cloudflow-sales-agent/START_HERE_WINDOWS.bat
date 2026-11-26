@echo off
setlocal
cd /d "%~dp0"

echo.
echo  CLOUD FLOW - AI SALES STUDIO
 echo =============================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js was not found.
  echo Install the current Node.js LTS release from https://nodejs.org/ and reopen this file.
  pause
  exit /b 1
)

if not exist ".env.local" (
  copy ".env.local.example" ".env.local" >nul
  echo Created .env.local from the example.
)

if not exist "node_modules" (
  echo Installing project dependencies. This needs an internet connection...
  call npm install
  if errorlevel 1 (
    echo.
    echo Dependency installation failed. Check your internet connection and run npm install manually.
    pause
    exit /b 1
  )
)

echo.
echo Starting CloudFlow at http://localhost:3000
 echo Keep this window open while using the website.
echo.
call npm run dev
pause
