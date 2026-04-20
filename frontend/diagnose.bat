@echo off
REM Diagnostic script for frontend issues

echo ========================================
echo ExpenseIQ Frontend Diagnostic
echo ========================================
echo.

echo Checking Node version...
node --version
npm --version

echo.
echo Checking key files...

if exist "src\main.jsx" (
    echo [OK] src\main.jsx exists
) else (
    echo [ERROR] src\main.jsx missing!
)

if exist "src\App.jsx" (
    echo [OK] src\App.jsx exists
) else (
    echo [ERROR] src\App.jsx missing!
)

if exist "src\context\AuthContext.jsx" (
    echo [OK] src\context\AuthContext.jsx exists
) else (
    echo [ERROR] src\context\AuthContext.jsx missing!
)

if exist "public\index.html" (
    echo [OK] public\index.html exists
) else (
    echo [ERROR] public\index.html missing!
)

if exist "vite.config.js" (
    echo [OK] vite.config.js exists
) else (
    echo [ERROR] vite.config.js missing!
)

echo.
echo Cleaning cache...
rmdir /s /q node_modules\.vite 2>nul
rmdir /s /q .vite 2>nul
echo Cache cleared.

echo.
echo ========================================
echo To start dev server, run:
echo   npm run dev
echo ========================================
echo.

pause
