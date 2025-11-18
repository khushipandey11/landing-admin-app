@echo off
echo.
echo ========================================
echo   Starting Frontend Server
echo ========================================
echo.
echo Frontend will be available at:
echo   http://localhost:5173
echo   http://127.0.0.1:5173
echo.
echo Pages:
echo   Login:  http://localhost:5173/admin
echo   Signup: http://localhost:5173/admin/signup
echo   Home:   http://localhost:5173/home
echo.
cd frontend
npm run dev
