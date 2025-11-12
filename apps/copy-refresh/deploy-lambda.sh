#!/bin/bash
# Deploy Copy Refresh Lambda Functions to AWS

set -e  # Exit on error

# Load environment variables from .env.lambda
if [ ! -f .env.lambda ]; then
  echo "❌ Error: .env.lambda file not found!"
  echo "Please create .env.lambda with your AWS configuration."
  exit 1
fi

source .env.lambda

echo "🚀 Deploying Copy Refresh Lambda Functions..."
echo "   Region: ${AWS_REGION}"
echo "   VPC Subnet: ${SUBNET_ID}"
echo ""

# Build Lambda functions
echo "📦 Building Lambda functions..."
sam build

# Deploy to AWS
echo "☁️  Deploying to AWS..."
sam deploy \
  --stack-name copy-refresh-lambdas \
  --region ${AWS_REGION} \
  --capabilities CAPABILITY_IAM \
  --resolve-s3 \
  --no-confirm-changeset \
  --parameter-overrides \
    SubnetId=${SUBNET_ID} \
    SecurityGroupId=${SECURITY_GROUP_ID} \
    RedisEndpoint=${REDIS_ENDPOINT}

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📋 Function URLs:"
aws cloudformation describe-stacks \
  --stack-name copy-refresh-lambdas \
  --region ${AWS_REGION} \
  --query 'Stacks[0].Outputs[*].[OutputKey,OutputValue]' \
  --output table
