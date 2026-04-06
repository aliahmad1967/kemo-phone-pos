@echo off
chcp 65001 >nul
title Kemo Phone POS - Setup & Run

echo =============================================
echo    Kemo Phone POS - Setup & Run
echo    نظام نقطة بيع كيميو فون
echo =============================================
echo.

:: Check Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js found
echo.

:: Step 1: Install Dependencies
echo [STEP 1/4] Installing dependencies...
echo ----------------------------------------
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies!
    pause
    exit /b 1
)
echo [OK] Dependencies installed
echo.

:: Step 2: Build Application
echo [STEP 2/4] Building application...
echo ----------------------------------------
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Failed to build application!
    pause
    exit /b 1
)
echo [OK] Application built
echo.

:: Step 3: Verify Build
echo [STEP 3/4] Verifying build...
echo ----------------------------------------
if not exist "dist\index.html" (
    echo [ERROR] Build files not found!
    pause
    exit /b 1
)
echo [OK] Build verified
echo.

:: Step 4: Run Application
echo [STEP 4/4] Starting application...
echo ----------------------------------------
echo.
echo =============================================
echo    Application is running!
echo =============================================
echo.

npm run electron:dev

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Application crashed or closed unexpectedly
)

pause
