@echo off
echo Setting up Freelancer CRM...

echo Installing Python dependencies...
pip install -r requirements.txt

echo Installing Node.js dependencies...
npm install --legacy-peer-deps

echo Setup complete!
echo.
echo To start the application:
echo 1. Run "start-backend.bat" to start the API server
echo 2. Run "start-frontend.bat" to start the React app
echo.
echo The app will be available at:
echo - Frontend: http://localhost:3000
echo - Backend API: http://localhost:8000
echo - API Documentation: http://localhost:8000/docs
pause
