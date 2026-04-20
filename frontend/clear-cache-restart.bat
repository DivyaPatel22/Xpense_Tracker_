@echo off
REM Clear Vite cache and restart dev server

cd /d "c:\Users\hp\OneDrive\Desktop\Xpense-Tracker\frontend"

echo.
echo ========================================
echo Clearing Vite cache...
echo ========================================
echo.

REM Delete cache directories
if exist node_modules\.vite rmdir /s /q node_modules\.vite
if exist .vite rmdir /s /q .vite
if exist dist rmdir /s /q dist

echo Cache cleared!
echo.
echo ========================================
echo Restarting dev server...
echo ========================================
echo.

npm run dev

pause
