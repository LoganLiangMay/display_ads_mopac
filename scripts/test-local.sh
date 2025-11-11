#!/bin/bash
# Local testing script for Marketing Copilot Reporting Service

set -e

echo "🧪 Testing Lambda function locally..."

# Build first
echo "📦 Building application..."
sam build

# Invoke locally with test event
echo "🚀 Invoking function locally..."
sam local invoke ReportsServiceFunction \
    --event events/test-event.json \
    --env-vars env.json 2>/dev/null || \
sam local invoke ReportsServiceFunction \
    --event events/test-event.json

echo "✅ Local test complete!"

