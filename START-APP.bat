@echo off
title Pickleball Round Robin
cd /d "%~dp0"

echo.
echo  Pickleball Round Robin - Starting...
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo  ERROR: Node.js was not found.
    echo  Please install it from https://nodejs.org then run this file again.
    echo.
    pause
    exit /b 1
)

if not exist "node_modules\" (
    echo  First time setup - downloading app files. This may take 1-2 minutes...
    echo  Please wait...
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo  Setup failed. Make sure Node.js is installed correctly.
        pause
        exit /b 1
    )
    echo.
    echo  Setup complete!
    echo.
)

echo  Starting the app...
echo.
echo  When you see "Ready", open your browser and go to:
echo.
echo     http://localhost:3000
echo.
echo  Keep this window OPEN while you use the app.
echo  To stop the app, close this window or press Ctrl+C.
echo.
echo ----------------------------------------
echo.

call npm run dev

pause
