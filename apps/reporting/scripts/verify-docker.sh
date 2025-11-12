#!/bin/bash
# Quick script to verify Docker is set up correctly

echo "🔍 Checking Docker setup..."

# Check if Docker command exists
if ! command -v docker &> /dev/null; then
    echo "❌ Docker command not found"
    echo "   Please install Docker Desktop from: https://www.docker.com/products/docker-desktop/"
    exit 1
fi

echo "✅ Docker command found"

# Check if Docker daemon is running
if ! docker ps &> /dev/null; then
    echo "❌ Docker daemon is not running"
    echo "   Please start Docker Desktop from Applications"
    echo "   Wait until you see 'Docker Desktop is running' in the menu bar"
    exit 1
fi

echo "✅ Docker daemon is running"

# Test Docker with a simple command
if docker run --rm hello-world &> /dev/null; then
    echo "✅ Docker is working correctly!"
    echo ""
    echo "🚀 You can now test your Lambda function locally:"
    echo "   sam local invoke ServiceFunction --event events/test-event.json"
    exit 0
else
    echo "⚠️  Docker is running but may not be fully ready"
    echo "   Try waiting a few more seconds and run this script again"
    exit 1
fi

