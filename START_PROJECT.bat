@echo off
echo.
echo ========================================
echo   FLIPR PROJECT - STARTUP
echo ========================================
echo.
echo This will open TWO terminal windows:
echo   1. Backend  (Django)  - http://localhost:8000
echo   2. Frontend (React)   - http://localhost:5173
echo.
echo Press any key to start...
pause >nul

start "Backend Server" cmd /k "cd /d %~dp0 & call start-backend.bat"
timeout /t 2 /nobreak >nul
start "Frontend Server" cmd /k "cd /d %~dp0 & call start-frontend.bat"

echo.
echo ========================================
echo   Servers Starting...
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Login:    http://localhost:5173/admin
echo Signup:   http://localhost:5173/admin/signup
echo Home:     http://localhost:5173/home
echo.
echo Press any key to exit this window...
pause >nul
