# Kemo Phone POS - Setup and Run Script
# نظام نقطة بيع كيميو فون

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "   نظام نقطة بيع كيميو فون" -ForegroundColor Red
Write-Host "   Kemo Phone POS" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js installation
Write-Host "[1/4] فحص تثبيت Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>$null
    if ($nodeVersion) {
        Write-Host "   Node.js: $nodeVersion" -ForegroundColor Green
    } else {
        throw "Node.js not found"
    }
} catch {
    Write-Host "   [خطأ] Node.js غير موجود!" -ForegroundColor Red
    Write-Host "   يرجى تثبيت Node.js من: https://nodejs.org/" -ForegroundColor Red
    Read-Host "   اضغط Enter للإغلاق"
    exit 1
}

# Check npm installation
Write-Host "[2/4] فحص تثبيت npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version 2>$null
    if ($npmVersion) {
        Write-Host "   npm: $npmVersion" -ForegroundColor Green
    } else {
        throw "npm not found"
    }
} catch {
    Write-Host "   [خطأ] npm غير موجود!" -ForegroundColor Red
    Read-Host "   اضغط Enter للإغلاق"
    exit 1
}

# Install dependencies
Write-Host ""
Write-Host "[3/4] جاري تثبيت الحزم..." -ForegroundColor Yellow
npm install 2>&1 | ForEach-Object { Write-Host "   $_" }
if ($LASTEXITCODE -ne 0) {
    Write-Host "   [خطأ] فشل تثبيت الحزم!" -ForegroundColor Red
    Read-Host "   اضغط Enter للإغلاق"
    exit 1
}
Write-Host "   تم تثبيت الحزم بنجاح!" -ForegroundColor Green

# Build application
Write-Host ""
Write-Host "[4/4] جاري بناء التطبيق..." -ForegroundColor Yellow
npm run build 2>&1 | ForEach-Object { Write-Host "   $_" }
if ($LASTEXITCODE -ne 0) {
    Write-Host "   [خطأ] فشل بناء التطبيق!" -ForegroundColor Red
    Read-Host "   اضغط Enter للإغلاق"
    exit 1
}
Write-Host "   تم بناء التطبيق بنجاح!" -ForegroundColor Green

# Run application
Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "   جاري تشغيل التطبيق..." -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""

# Start Electron
npm run electron:dev

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[خطأ] حدث خطأ اثناء التشغيل!" -ForegroundColor Red
    Read-Host "   اضغط Enter للإغلاق"
    exit 1
}
