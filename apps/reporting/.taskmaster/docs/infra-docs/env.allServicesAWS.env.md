# 🧭 Newmarin AWS Service Infrastructure  
*(Master Reference for All Teams)*

This document provides all shared and per-service configuration details for connecting Newmarin’s services to their AWS infrastructure.

---

## 🏗️ Shared Infrastructure (from Terraform Outputs)

| Resource | Terraform Output | Description |
|-----------|------------------|-------------|
| **VPC ID** | `vpc_id` | Network container for all Lambdas and data services |
| **Private Subnets** | `private_subnets` | Used by Lambdas, Redis, Dynamo |
| **IAM Role ARN** | `sam_service_role_arn` | Shared execution role for all services |
| **Redis Endpoint** | `redis_endpoint` | ElastiCache endpoint for caching and coordination |
| **DynamoDB Tables** | `dynamodb_tables` | Tenant-partitioned tables (see per-service section) |
| **S3 Buckets** | `s3_buckets` | Service-specific object storage |
| **Cognito User Pool ID** | `cognito_user_pool_id` | Auth provider for API Gateway |
| **SNS Topic ARN** | `sns_topic_arn` | Alerts and notifications |
| **EventBridge Rule ARN** | `nightly_event_rule_arn` | Nightly sync schedule placeholder |

---

## 🧩 Environment Setup

app_security_group_id = "sg-0b180ca45f97047b6"
cognito_user_pool_id = "us-east-1_FA62iLyCN"
dynamodb_tables = {
  "ad_fraud" = "newmarin-dev-ad-fraud"
  "bulk_jobs" = "newmarin-dev-bulk-jobs"
  "campaign_mgmt" = "newmarin-dev-campaign-mgmt"
  "copyrefresh_jobs" = "newmarin-dev-copyrefresh-jobs"
  "gdisplay_jobs" = "newmarin-dev-gdisplay-jobs"
  "reporting_cache" = "newmarin-dev-reporting-cache"
}
private_subnets = [
  "subnet-009de94587aeac21b",
]
redis_endpoint = "newmarin-dev-redis.ggng2r.0001.use1.cache.amazonaws.com"
s3_buckets = {
  "bulk" = "newmarin-dev-bulk-bucket"
  "copy-refresh" = "newmarin-dev-copy-refresh-bucket"
  "frontend" = "newmarin-dev-frontend-bucket"
  "google-display" = "newmarin-dev-google-display-bucket"
  "logs" = "newmarin-dev-logs-bucket"
  "reporting" = "newmarin-dev-reporting-bucket"
}
sam_service_role_arn = "arn:aws:iam::971422717446:role/newmarin-dev-sam-service-role"
sns_topic_arn = "arn:aws:sns:us-east-1:971422717446:newmarin-dev-alerts"
vpc_id = "vpc-0b97fea8c7fdee532"

## S3 Buckets
$ aws s3 ls | grep newmarin-dev
2025-11-10 19:06:17 newmarin-dev-bulk-bucket
2025-11-10 19:06:15 newmarin-dev-copy-refresh-bucket
2025-11-10 19:06:18 newmarin-dev-frontend-bucket
2025-11-10 19:06:16 newmarin-dev-google-display-bucket
2025-11-10 19:06:16 newmarin-dev-logs-bucket
2025-11-10 19:06:17 newmarin-dev-reporting-bucket

## DnamoDB tables

$ aws dynamodb list-tables --query "TableNames[?contains(@, 'newmarin-dev')]"
[
    "newmarin-dev-ad-fraud",
    "newmarin-dev-bulk-jobs",
    "newmarin-dev-campaign-mgmt",
    "newmarin-dev-copyrefresh-jobs",
    "newmarin-dev-gdisplay-jobs",
    "newmarin-dev-reporting-cache"
]

Copy values into the appropriate `.env` or configuration files in each service directory.

---

## 🗂️ 1. Campaign Management Service

### Overview
Handles creation, synchronization, and lifecycle of ad campaigns.  
Integrates with the Dispatcher service to communicate with external ad networks.

### Environment Variables
| Variable | Example Value | Description |
|-----------|---------------|-------------|
| `AWS_REGION` | `us-east-1` | Region |
| `REDIS_HOST` | `<redis_endpoint>` | Cache |
| `DYNAMO_TABLE_CAMPAIGNS` | `<dynamodb_tables.campaign_mgmt>` | Primary table |
| `S3_BUCKET_REPORTS` | `<s3_buckets.reporting>` | Optional export location |
| `COGNITO_USER_POOL_ID` | `<cognito_user_pool_id>` | For JWT validation |
| `IAM_ROLE_ARN` | `<sam_service_role_arn>` | Lambda execution role |
| `DISPATCHER_ENDPOINT` | `https://dispatcher.newmarin.internal` | External ECS service |
| `VPC_SUBNET_IDS` | `["subnet-xxxx","subnet-yyyy"]` | From `private_subnets` |

### AWS Resources
- DynamoDB: `newmarin-dev-campaign-mgmt`
- Redis: `newmarin-dev-redis`
- IAM Role: `newmarin-dev-sam-service-role`
- S3: `newmarin-dev-reporting-bucket`

### Connectivity Test
```bash
redis-cli -h $REDIS_HOST ping
aws dynamodb describe-table --table-name newmarin-dev-campaign-mgmt
```

---

## 🧠 2. Copy Refresh Service

### Overview
Optimizes ad headlines and text using RAG + Pinecone embeddings.

### Environment Variables
| Variable | Example | Description |
|-----------|----------|-------------|
| `REDIS_HOST` | `<redis_endpoint>` | Cache for embedding lookups |
| `DYNAMO_TABLE_COPY` | `<dynamodb_tables.copyrefresh_jobs>` | Job storage |
| `S3_BUCKET_COPY` | `<s3_buckets.copy-refresh>` | Optional asset storage |
| `COGNITO_USER_POOL_ID` | `<cognito_user_pool_id>` | Auth |
| `IAM_ROLE_ARN` | `<sam_service_role_arn>` | Lambda role |
| `PINECONE_API_KEY` | `/sam/dev/pinecone/api-key` | In Secrets Manager |
| `OPENROUTER_API_KEY` | `/sam/dev/openrouter/api-key` | In Secrets Manager |

### AWS Resources
- DynamoDB: `newmarin-dev-copyrefresh-jobs`
- Redis: `newmarin-dev-redis`
- IAM Role: `newmarin-dev-sam-service-role`
- S3: `newmarin-dev-copy-refresh-bucket`

### Connectivity Test
```bash
aws dynamodb describe-table --table-name newmarin-dev-copyrefresh-jobs
```

---

## 🖼️ 3. Google Display Service

### Overview
Generates RDA (Responsive Display Ad) images and creatives.

### Environment Variables
| Variable | Example | Description |
|-----------|----------|-------------|
| `REDIS_HOST` | `<redis_endpoint>` | Cache/queue |
| `DYNAMO_TABLE_GDISPLAY` | `<dynamodb_tables.gdisplay_jobs>` | Job tracking |
| `S3_BUCKET_GDISPLAY` | `<s3_buckets.google-display>` | Image storage |
| `COGNITO_USER_POOL_ID` | `<cognito_user_pool_id>` | Auth |
| `IAM_ROLE_ARN` | `<sam_service_role_arn>` | Lambda role |
| `OPENROUTER_API_KEY` | `/sam/dev/openrouter/api-key` | Prompt generation |
| `DISPATCHER_ENDPOINT` | `https://dispatcher.newmarin.internal` | Google Ads upload |

### AWS Resources
- DynamoDB: `newmarin-dev-gdisplay-jobs`
- S3: `newmarin-dev-google-display-bucket`
- Redis: `newmarin-dev-redis`

---

## 📊 4. Reporting Service

### Overview
Collects metrics from Google Ads via Dispatcher and returns normalized analytics.

### Environment Variables
| Variable | Example | Description |
|-----------|----------|-------------|
| `REDIS_HOST` | `<redis_endpoint>` | Cache GAQL results |
| `DYNAMO_TABLE_REPORTS` | `<dynamodb_tables.reporting_cache>` | Cached reports |
| `S3_BUCKET_REPORTS` | `<s3_buckets.reporting>` | Exported data |
| `COGNITO_USER_POOL_ID` | `<cognito_user_pool_id>` | Auth |
| `IAM_ROLE_ARN` | `<sam_service_role_arn>` | Lambda role |
| `DISPATCHER_ENDPOINT` | `https://dispatcher.newmarin.internal` | Google Ads connection |

### AWS Resources
- DynamoDB: `newmarin-dev-reporting-cache`
- S3: `newmarin-dev-reporting-bucket`
- Redis: `newmarin-dev-redis`

### Connectivity Test
```bash
aws dynamodb describe-table --table-name newmarin-dev-reporting-cache
```

---

## 🕵️‍♂️ 5. Ad Fraud Detection Service

### Overview
Analyzes impression and click data for anomalies and suspicious activity.

### Environment Variables
| Variable | Example | Description |
|-----------|----------|-------------|
| `REDIS_HOST` | `<redis_endpoint>` | Cache recent metrics |
| `DYNAMO_TABLE_ADFRAUD` | `<dynamodb_tables.ad_fraud>` | Anomaly data |
| `S3_BUCKET_LOGS` | `<s3_buckets.logs>` | Raw logs |
| `COGNITO_USER_POOL_ID` | `<cognito_user_pool_id>` | Auth |
| `IAM_ROLE_ARN` | `<sam_service_role_arn>` | Lambda role |

### AWS Resources
- DynamoDB: `newmarin-dev-ad-fraud`
- S3: `newmarin-dev-logs-bucket`
- Redis: `newmarin-dev-redis`

---

## ⚙️ 6. Bulk Worker Service

### Overview
Processes queued bulk jobs for campaign and creative operations.

### Environment Variables
| Variable | Example | Description |
|-----------|----------|-------------|
| `REDIS_HOST` | `<redis_endpoint>` | Queue coordination |
| `DYNAMO_TABLE_BULK` | `<dynamodb_tables.bulk_jobs>` | Job tracking |
| `S3_BUCKET_BULK` | `<s3_buckets.bulk>` | Input/output storage |
| `SNS_TOPIC_ALERTS` | `<sns_topic_arn>` | Notifications |
| `COGNITO_USER_POOL_ID` | `<cognito_user_pool_id>` | Auth |
| `IAM_ROLE_ARN` | `<sam_service_role_arn>` | Lambda role |

### AWS Resources
- DynamoDB: `newmarin-dev-bulk-jobs`
- S3: `newmarin-dev-bulk-bucket`
- SNS: `newmarin-dev-alerts`
- Redis: `newmarin-dev-redis`

### Connectivity Test
```bash
aws sns list-topics --query "Topics[?contains(TopicArn, 'newmarin-dev-alerts')].TopicArn"
```

---

## ✅ Verification Checklist (for any service)

| Check | Command | Expected |
|--------|----------|----------|
| Redis reachable | `redis-cli -h $REDIS_HOST ping` | `PONG` |
| Dynamo table exists | `aws dynamodb describe-table --table-name <table>` | JSON output |
| Bucket reachable | `aws s3 ls s3://<bucket>` | empty list or contents |
| IAM role attached | `aws iam get-role --role-name newmarin-dev-sam-service-role` | role JSON |
| Cognito user pool | `aws cognito-idp describe-user-pool --user-pool-id <id>` | shows Name + Id |

---

## 📘 Notes

- All services share the same Redis and IAM role for MVP simplicity.  
- Each service has its own Dynamo table and S3 bucket.  
- Dispatcher remains the single external API bridge.  
- For secrets (Pinecone, OpenRouter, Google Ads tokens), use AWS Secrets Manager paths under `/sam/dev/<service>/...`.

aws secretsmanager create-secret \
  --name "/sam/dev/openrouter/api-key" \
  --secret-string '{"api_key":"sk-your-openrouter-key"}'


aws secretsmanager create-secret \
  --name "/sam/dev/pinecone/api-key" \
  --secret-string '{"api_key":"your-pinecone-key"}'

aws secretsmanager create-secret \
  --name "/sam/dev/pinecone/environment" \
  --secret-string '{"env":"us-east1-gcp"}'


aws secretsmanager create-secret \
  --name "/sam/dev/dispatcher/google-ads" \
  --secret-string '{"token":"<your-google-oauth-or-service-key>"}'