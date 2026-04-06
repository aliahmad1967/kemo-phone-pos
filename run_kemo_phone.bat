@echo off
chcp 65001 >nul
title Kemo Phone POS - تثبيت وتشغيل

echo ============================================
echo    نظام نقطة بيع كيميو فون
echo ============================================
echo.

:: Check if npm is installed
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed! Please install Node.js first.
    pause
    exit /b 1
)

:: Install dependencies
echo [1/3] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies!
    pause
    exit /b 1
)

:: Build the application
echo.
echo [2/3] Building application...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Failed to build application!
    pause
    exit /b 1
)

:: Run the application
echo.
echo [3/3] Starting application...
echo.
echo ============================================
echo    Application is running!
echo ============================================
echo.

call npm run electron:dev

pause
