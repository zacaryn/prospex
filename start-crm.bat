@echo off
echo Starting Prospex CRM...
echo.

REM Start backend in a new window
echo Starting Backend API...
start "Prospex Backend" cmd /k "cd backend && python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend in a new window
echo Starting Frontend...
start "Prospex Frontend" cmd /k "npm start"

echo.
echo ================================
echo       Prospex CRM Started!
echo ================================
echo.
echo Local Access:
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:8000
echo   API Docs: http://localhost:8000/docs
echo.
echo Network Access:
echo   Frontend: http://10.0.0.53:3000
echo   Backend:  http://10.0.0.53:8000
echo   API Docs: http://10.0.0.53:8000/docs
echo.
echo Both services are running in separate windows.
echo Close those windows to stop the services.
echo.
pause
