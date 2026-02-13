#!/bin/bash

echo "🔧 Verifying CO2 Marketplace Setup..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed"
    exit 1
fi

echo "✅ npm version: $(npm --version)"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. Required for full development setup"
else
    echo "✅ Docker version: $(docker --version)"
fi

# Check if we're in the right directory
if [ ! -f "package.json" ] || [ ! -d "packages" ]; then
    echo "❌ Please run this script from the project root directory"
    exit 1
fi

echo "✅ Project structure verified"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check TypeScript configuration
if [ ! -f "apps/web/tsconfig.json" ]; then
    echo "❌ TypeScript configuration missing for web app"
    exit 1
fi

echo "✅ TypeScript configuration verified"

# Check environment files
if [ ! -f "apps/web/.env" ]; then
    echo "📝 Creating environment file..."
    cp apps/web/.env.example apps/web/.env
fi

echo "✅ Environment setup complete"

echo ""
echo "🚀 Ready to start development!"
echo ""
echo "Available commands:"
echo "  npm run dev          - Start all services"
echo "  npm run dev:api      - Start API server only"
echo "  npm run dev:web      - Start web frontend only"
echo "  docker-compose up   - Start with Docker"
echo ""
echo "🌐 Access points:"
echo "  Frontend: http://localhost:3000"
echo "  API:      http://localhost:3001"
echo ""