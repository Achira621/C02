@echo off
echo 🔧 Verifying CO2 Marketplace Setup...

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+
    exit /b 1
)

echo ✅ Node.js version: 
node --version

REM Check if npm is installed
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ npm is not installed
    exit /b 1
)

echo ✅ npm version: 
npm --version

REM Check if Docker is installed
where docker >nul 2>nul
if %errorlevel% neq 0 (
    echo ⚠️  Docker is not installed. Required for full development setup
) else (
    echo ✅ Docker version: 
    docker --version
)

REM Check if we're in the right directory
if not exist "package.json" (
    echo ❌ Please run this script from the project root directory
    exit /b 1
)

if not exist "packages" (
    echo ❌ Please run this script from the project root directory
    exit /b 1
)

echo ✅ Project structure verified

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
)

REM Check TypeScript configuration
if not exist "apps\web\tsconfig.json" (
    echo ❌ TypeScript configuration missing for web app
    exit /b 1
)

echo ✅ TypeScript configuration verified

REM Check environment files
if not exist "apps\web\.env" (
    echo 📝 Creating environment file...
    copy "apps\web\.env.example" "apps\web\.env"
)

echo ✅ Environment setup complete

echo.
echo 🚀 Ready to start development!
echo.
echo Available commands:
echo   npm run dev          - Start all services
echo   npm run dev:api      - Start API server only
echo   npm run dev:web      - Start web frontend only
echo   docker-compose up   - Start with Docker
echo.
echo 🌐 Access points:
echo   Frontend: http://localhost:3000
echo   API:      http://localhost:3001
echo.

pause