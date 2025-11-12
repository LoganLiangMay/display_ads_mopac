#!/bin/bash
# Verify CloudFormation exports required for deployment

ENVIRONMENT=${1:-dev}
REGION=${2:-us-east-1}

echo "Verifying CloudFormation exports for environment: $ENVIRONMENT"
echo "Region: $REGION"
echo ""

EXPORTS=(
  "MeridianDispatcherUrl-${ENVIRONMENT}"
  "MeridianLambdaSG-${ENVIRONMENT}"
  "MeridianPrivateSubnet1-${ENVIRONMENT}"
  "MeridianPrivateSubnet2-${ENVIRONMENT}"
  "MeridianPostgresHost-${ENVIRONMENT}"
  "MeridianPostgresPort-${ENVIRONMENT}"
  "MeridianRedisHost-${ENVIRONMENT}"
  "MeridianRedisPort-${ENVIRONMENT}"
  "MeridianClickEventsTable-${ENVIRONMENT}"
  "MeridianJobStatusTable-${ENVIRONMENT}"
  "MeridianContentBucket-${ENVIRONMENT}"
)

MISSING=0

for export_name in "${EXPORTS[@]}"; do
  if aws cloudformation list-exports --region $REGION --query "Exports[?Name=='${export_name}'].Name" --output text | grep -q "$export_name"; then
    echo "✅ $export_name"
  else
    echo "❌ $export_name (MISSING)"
    MISSING=$((MISSING + 1))
  fi
done

echo ""
if [ $MISSING -eq 0 ]; then
  echo "✅ All required exports are available"
  exit 0
else
  echo "⚠️  $MISSING export(s) missing. Deployment may fail."
  echo "   You can hardcode ports (PostgreSQL: 5432, Redis: 6379) if needed."
  exit 1
fi
