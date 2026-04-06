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
    echo [خطأ] npm غير موجود! يرجى تثبيت Node.js
    pause
    exit /b 1
)

:: Install dependencies
echo [1/3] جاري تثبيت الحزم...
npm install
if %errorlevel% neq 0 (
    echo [خطأ] فشل تثبيت الحزم!
    pause
    exit /b 1
)

:: Build the application
echo.
echo [2/3] جاري بناء التطبيق...
npm run build
if %errorlevel% neq 0 (
    echo [خطأ] فشل بناء التطبيق!
    pause
    exit /b 1
)

:: Run the application
echo.
echo [3/3] جاري تشغيل التطبيق...
echo.
echo ============================================
echo    التطبيق يعمل الآن!
echo ============================================
echo.

npm run electron:dev

if %errorlevel% neq 0 (
    echo.
    echo [خطأ] حدث خطأ اثناء التشغيل!
    pause
    exit /b 1
)

pause
