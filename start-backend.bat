@echo off
echo.
echo ========================================
echo   Starting Backend Server
echo ========================================
echo.
echo Backend will be available at:
echo   http://localhost:8000
echo   http://127.0.0.1:8000
echo.
echo API Endpoints:
echo   http://localhost:8000/api/projects/
echo   http://localhost:8000/admin/
echo.
cd backend
python manage.py runserver
