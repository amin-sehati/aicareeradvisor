#!/bin/bash

echo "Setting up Resume Analysis AI..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
    echo "Creating .env.local file..."
    cat > .env.local << EOL
# OpenAI API Key (required)
OPENAI_API_KEY=your_openai_api_key_here

# Python PDF Service URL (for Docker setup)
PYTHON_PDF_SERVICE_URL=http://pdf-service:8000
EOL
    echo "Please edit .env.local and add your OpenAI API key"
fi

echo "Setup complete!"
echo ""
echo "To start the services:"
echo "1. For Docker: docker-compose up -d"
echo "2. For local development:"
echo "   - Start PDF service: cd python-pdf-service && ./start.sh"
echo "   - Start Next.js app: pnpm dev"
echo ""
echo "The application will be available at http://localhost:3000"