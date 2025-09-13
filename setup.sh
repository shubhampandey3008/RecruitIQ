#!/bin/bash

echo "🚀 Setting up Job Candidate Selection System..."

# Check if we're in the right directory
if [ ! -f "README.md" ]; then
    echo "❌ Please run this script from the project root directory"
    exit 1
fi

# Backend setup
echo "📦 Setting up backend..."
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install Python dependencies
echo "Installing Python dependencies..."
pip install -r requirements.txt

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp env.example .env
    echo "⚠️  Please edit backend/.env with your API keys and email credentials"
fi

cd ..

# Frontend setup
echo "🎨 Setting up frontend..."
cd frontend

# Install Node.js dependencies
echo "Installing Node.js dependencies..."
npm install

cd ..

echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Edit backend/.env with your Gemini API key and email credentials"
echo "2. Start backend: cd backend && source venv/bin/activate && python main.py"
echo "3. In another terminal, start frontend: cd frontend && npm run dev"
echo "4. Load sample data: cd backend && python load_sample_data.py"
echo "5. Open http://localhost:3000 in your browser"
