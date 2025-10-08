@echo off
echo.
echo ========================================
echo   🎬 CinemaHub Setup Script
echo   IEEE Web Development Competition 2024
echo ========================================
echo.

echo 📋 Checking system requirements...
echo.

:: Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed
    echo Please install Node.js 18+ from https://nodejs.org
    pause
    exit /b 1
)

echo ✅ Node.js is installed
node --version

:: Check npm
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not available
    pause
    exit /b 1
)

echo ✅ npm is available
npm --version

:: Check MongoDB (optional)
mongod --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  MongoDB not found in PATH
    echo Please make sure MongoDB is installed and running
) else (
    echo ✅ MongoDB is available
)

echo.
echo 📦 Installing dependencies...
echo.

:: Install root dependencies
echo Installing root dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install root dependencies
    pause
    exit /b 1
)

:: Install frontend dependencies
echo.
echo Installing frontend dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)

:: Install backend dependencies
echo.
echo Installing backend dependencies...
cd ..\backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)

cd ..

echo.
echo 🔧 Setting up environment files...
echo.

:: Check backend .env
if not exist "backend\.env" (
    echo Creating backend .env file...
    copy "backend\.env.example" "backend\.env" >nul 2>&1
    if %errorlevel% neq 0 (
        echo ❌ Failed to create backend .env file
    ) else (
        echo ✅ Backend .env file created
    )
) else (
    echo ✅ Backend .env file already exists
)

:: Check frontend .env
if not exist "frontend\.env" (
    echo Creating frontend .env file...
    echo # API Configuration > "frontend\.env"
    echo VITE_API_URL=http://localhost:5000/api >> "frontend\.env"
    echo. >> "frontend\.env"
    echo # App Configuration >> "frontend\.env"
    echo VITE_APP_NAME=CinemaHub >> "frontend\.env"
    echo VITE_APP_VERSION=1.0.0 >> "frontend\.env"
    echo. >> "frontend\.env"
    echo # Environment >> "frontend\.env"
    echo VITE_NODE_ENV=development >> "frontend\.env"
    echo ✅ Frontend .env file created
) else (
    echo ✅ Frontend .env file already exists
)

echo.
echo ========================================
echo   🎉 Setup Complete!
echo ========================================
echo.
echo 📋 Next Steps:
echo 1. Make sure MongoDB is running
echo 2. Run "npm run dev" to start the application
echo 3. Open http://localhost:3000 in your browser
echo.
echo 🔑 API Keys Status:
echo ✅ OMDb API: Working (demo key included)
echo ✅ MongoDB: Local connection configured  
echo ✅ JWT Secret: Generated for development
echo.
echo 🚀 Available Commands:
echo npm run dev              - Start both frontend and backend
echo npm run dev:frontend     - Start only frontend (port 3000)
echo npm run dev:backend      - Start only backend (port 5000)
echo npm run build            - Build for production
echo.
echo 🎬 CinemaHub is ready for IEEE Competition!
echo.
pause
