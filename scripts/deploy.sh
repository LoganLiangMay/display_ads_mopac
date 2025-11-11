#!/bin/bash
# Deployment script for Marketing Copilot Reporting Service

set -e

ENVIRONMENT=${1:-dev}

echo "🚀 Deploying Marketing Copilot Reporting Service to ${ENVIRONMENT}..."

# Build the application
echo "📦 Building application..."
sam build

# Deploy based on environment
if [ "$ENVIRONMENT" == "dev" ]; then
    echo "🔧 Deploying to dev environment..."
    sam deploy --config-env default
elif [ "$ENVIRONMENT" == "staging" ]; then
    echo "🔧 Deploying to staging environment..."
    sam deploy --config-env staging
elif [ "$ENVIRONMENT" == "prod" ]; then
    echo "🔧 Deploying to production environment..."
    sam deploy --config-env prod
else
    echo "❌ Unknown environment: ${ENVIRONMENT}"
    echo "Usage: ./scripts/deploy.sh [dev|staging|prod]"
    exit 1
fi

echo "✅ Deployment complete!"

# Get function name
FUNCTION_NAME=$(aws cloudformation describe-stacks \
    --stack-name "meridian-reports-service-${ENVIRONMENT}" \
    --query 'Stacks[0].Outputs[?OutputKey==`FunctionName`].OutputValue' \
    --output text 2>/dev/null || echo "")

if [ ! -z "$FUNCTION_NAME" ]; then
    echo ""
    echo "📋 Function Name: ${FUNCTION_NAME}"
    echo "🔗 View in AWS Console: https://console.aws.amazon.com/lambda/home?region=us-east-1#/functions/${FUNCTION_NAME}"
fi

