# Marketing Copilot Reporting Service - Architecture Overview

## Executive Summary

The Marketing Copilot Reporting Service is a serverless AWS Lambda function that provides a clean, simplified API for retrieving Google Ads performance reports. It abstracts away the complexity of Google Ads Query Language (GAQL) behind predefined report templates, making it easy for applications to get marketing data without deep GAQL knowledge.

## System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Client[Client Application]
    end
    
    subgraph "API Gateway Layer"
        APIGW[API Gateway<br/>Cognito Auth]
    end
    
    subgraph "Orchestration Layer"
        MainAPI[Main API Lambda]
        Orchestrator[Orchestrator Lambda]
    end
    
    subgraph "Reporting Service Layer"
        ReportsLambda[Reports Service Lambda<br/>This Service]
    end
    
    subgraph "Infrastructure Services"
        Dispatcher[Dispatcher Service<br/>ECS Fargate<br/>OAuth & Rate Limiting]
        SecretsMgr[AWS Secrets Manager<br/>OAuth Tokens]
        CloudWatch[CloudWatch Logs<br/>Structured Logging]
    end
    
    subgraph "External Services"
        GoogleAds[Google Ads API<br/>GAQL Queries]
    end
    
    Client -->|HTTPS Request| APIGW
    APIGW -->|Authenticated Request| MainAPI
    MainAPI -->|Route Request| Orchestrator
    Orchestrator -->|Service Event| ReportsLambda
    ReportsLambda -->|Get OAuth Token| SecretsMgr
    ReportsLambda -->|Execute GAQL Query| Dispatcher
    Dispatcher -->|Rate-Limited Request| GoogleAds
    GoogleAds -->|Report Data| Dispatcher
    Dispatcher -->|Normalized Response| ReportsLambda
    ReportsLambda -->|Structured Logs| CloudWatch
    ReportsLambda -->|Response| Orchestrator
    Orchestrator -->|Response| MainAPI
    MainAPI -->|Response| APIGW
    APIGW -->|Response| Client
```

## Request Flow

```mermaid
sequenceDiagram
    participant Client
    participant APIGW as API Gateway
    participant Orchestrator
    participant Lambda as Reports Lambda
    participant Secrets as Secrets Manager
    participant Dispatcher
    participant GoogleAds as Google Ads API
    
    Client->>APIGW: POST /api/reports
    APIGW->>APIGW: Validate Cognito JWT
    APIGW->>Orchestrator: Forward Request
    Orchestrator->>Lambda: Invoke with Event
    
    Note over Lambda: Event Format:<br/>{action, data, user, mode}
    
    Lambda->>Lambda: Validate Request
    Lambda->>Lambda: Get Template Query
    Lambda->>Secrets: Get OAuth Token
    Secrets-->>Lambda: OAuth Token
    
    Lambda->>Dispatcher: POST /dispatcher/google/reports/search
    Note over Lambda,Dispatcher: Payload: {customer_id, query, page_size}
    
    Dispatcher->>Dispatcher: Refresh OAuth Token
    Dispatcher->>Dispatcher: Apply Rate Limiting
    Dispatcher->>GoogleAds: Execute GAQL Query
    GoogleAds-->>Dispatcher: Report Data
    Dispatcher-->>Lambda: Normalized Response
    
    Lambda->>Lambda: Normalize Response
    Note over Lambda: Convert to snake_case<br/>Add columns, rows, page_info
    
    Lambda-->>Orchestrator: Success Response
    Orchestrator-->>APIGW: Response
    APIGW-->>Client: JSON Response
```

## Component Architecture

```mermaid
graph LR
    subgraph "Lambda Handler (index.js)"
        Handler[Main Handler<br/>Action Router]
    end
    
    subgraph "Core Modules"
        Templates[templates.js<br/>GAQL Query Templates]
        Secrets[secretsManager.js<br/>OAuth Token Retrieval]
        Dispatcher[dispatcherClient.js<br/>HTTP Client & Circuit Breaker]
        Normalizer[responseNormalizer.js<br/>Response Transformation]
        Errors[errorHandler.js<br/>Structured Error Handling]
    end
    
    subgraph "External Dependencies"
        AWS[AWS SDK v2]
        Axios[Axios HTTP Client]
    end
    
    Handler --> Templates
    Handler --> Secrets
    Handler --> Dispatcher
    Handler --> Normalizer
    Handler --> Errors
    
    Templates -->|Hardcoded Queries| Handler
    Secrets -->|AWS SDK| AWS
    Dispatcher -->|HTTP Requests| Axios
    Normalizer -->|Transform Data| Handler
    Errors -->|Error Responses| Handler
```

## Key Components

### 1. Main Handler (`index.js`)
- **Purpose**: Entry point for Lambda invocations
- **Responsibilities**:
  - Route requests by action (`get_report`, `list_templates`, `validate_report`)
  - Validate input parameters
  - Orchestrate the report retrieval flow
  - Handle errors and return structured responses
  - Log all operations with structured JSON

### 2. Templates Module (`templates.js`)
- **Purpose**: Manage GAQL query templates
- **Current State**: Hardcoded templates (Phase 1)
- **Future State**: DynamoDB-backed templates (Phase 2)
- **Functions**:
  - `getQueryForTemplate(templateId)`: Returns GAQL query string
  - `getColumnsForTemplate(templateId)`: Returns expected column names
  - `templateExists(templateId)`: Validates template availability

#### GAQL Query Granularity Pattern

**Principle**: Query at the most granular resource level that makes sense for the data, then aggregate in the application layer.

**Rationale**:
- GAQL uses **implicit segmentation** - metrics are pre-aggregated at the resource level specified in the `FROM` clause
- Querying from granular resources (e.g., `ad_group`, `keyword_view`, `search_term_view`) provides:
  - **Flexibility**: Can show both detailed breakdowns and aggregated totals
  - **Consistency**: All queries follow the same pattern
  - **Field Access**: Can select fields from parent resources (e.g., `campaign.name` from `ad_group`) but not child resources (e.g., `ad_group.name` from `campaign`)
  - **Accuracy**: Application-level aggregation ensures consistent metric calculations

**Pattern Examples**:

1. **Campaign-Level Reports**: Query `FROM ad_group` (not `FROM campaign`)
   - Returns one row per ad group with campaign context
   - Application aggregates to campaign level by grouping on `campaign.id`
   - Allows drill-down to ad group level without additional queries

2. **Keyword Reports**: Query `FROM keyword_view`
   - Returns one row per keyword
   - Includes `ad_group.name` and `campaign.name` as parent context (not aggregation)
   - Metrics are at keyword level

3. **Search Term Reports**: Query `FROM search_term_view`
   - Returns one row per search term
   - Includes `ad_group.name` and `campaign.name` as parent context
   - Metrics are at search term level

**Key Insight**: In GAQL, selecting parent resource fields (like `campaign.name` from `keyword_view`) does **not** aggregate - it only adds context. The `FROM` clause resource determines metric granularity. This is fundamentally different from SQL where you control aggregation with `GROUP BY`.

**Aggregation Guidelines**:
- **Additive Metrics**: Sum directly (`clicks`, `impressions`, `cost_micros`, `conversions`, `conversion_value`)
- **Calculated Metrics**: Recalculate from aggregated values:
  - `ctr` = `sum(clicks) / sum(impressions)`
  - `average_cpc` = `sum(cost_micros) / sum(clicks)`
  - `conversion_rate` = `sum(conversions) / sum(clicks)`
- **Share Metrics**: Weighted average by impressions (e.g., `search_impression_share`)

### 3. Secrets Manager Module (`secretsManager.js`)
- **Purpose**: Retrieve Google OAuth tokens securely
- **Features**:
  - Caches tokens in Lambda execution context
  - Handles AWS Secrets Manager errors gracefully
  - Secret naming: `meridian/google/oauth/{customer_id}`
- **Returns**: `{ refresh_token, client_id, client_secret }`

### 4. Dispatcher Client (`dispatcherClient.js`)
- **Purpose**: HTTP client for Dispatcher service integration
- **Features**:
  - 25-second timeout (5s buffer for 30s Lambda timeout)
  - Circuit breaker pattern (opens after 5 failures)
  - Automatic retry with exponential backoff
  - Maps HTTP status codes to error types
- **Endpoint**: `POST {DISPATCHER_URL}/dispatcher/google/reports/search`

### 5. Response Normalizer (`responseNormalizer.js`)
- **Purpose**: Transform Google Ads API responses to Meridian format
- **Transformations**:
  - Converts camelCase to snake_case
  - Structures response as `{ columns, rows, page_info }`
  - Handles nested objects and arrays
  - Maps Google Ads field paths to column names

### 6. Error Handler (`errorHandler.js`)
- **Purpose**: Centralized error handling and logging
- **Error Types**:
  - `VALIDATION_ERROR`: Invalid input parameters
  - `AUTHENTICATION_ERROR`: OAuth or AWS access issues
  - `QUERY_ERROR`: Invalid GAQL query
  - `RESOURCE_NOT_FOUND`: Template or secret not found
  - `RATE_LIMIT_ERROR`: Google Ads API rate limits
  - `TIMEOUT_ERROR`: Request timeout
  - `NETWORK_ERROR`: Network connectivity issues
  - `INTERNAL_ERROR`: Unexpected errors

## Data Flow

### Request Format
```json
{
  "action": "get_report",
  "data": {
    "customer_id": "1234567890",
    "template_id": "campaign_performance"
  },
  "user": {
    "sub": "user-uuid",
    "email": "user@example.com"
  },
  "mode": "direct"
}
```

### Success Response Format
```json
{
  "success": true,
  "result": {
    "columns": [
      "campaign_id",
      "campaign_name",
      "impressions",
      "clicks",
      "ctr",
      "cost_micros",
      "conversions"
    ],
    "rows": [
      {
        "campaign_id": "12345",
        "campaign_name": "Summer Sale",
        "impressions": 10000,
        "clicks": 500,
        "ctr": 0.05,
        "cost_micros": 5000000,
        "conversions": 25
      }
    ],
    "page_info": {
      "total_results": 1,
      "page_size": 100,
      "has_next_page": false,
      "next_page_token": null
    }
  }
}
```

### Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "customer_id: is required",
    "hint": "Provide a valid Google Ads customer ID in the data object",
    "offending_fields": ["customer_id"]
  }
}
```

## Infrastructure Configuration

### AWS Lambda Configuration
- **Runtime**: Node.js 20.x
- **Timeout**: 30 seconds
- **Memory**: 512 MB
- **VPC**: Private subnets (for Dispatcher access)
- **Tracing**: AWS X-Ray enabled

### Environment Variables
- `ENVIRONMENT`: Deployment environment (dev/staging/prod)
- `DISPATCHER_URL`: Dispatcher service endpoint (from CloudFormation export)
- `POSTGRES_HOST`, `POSTGRES_PORT`: Database connection (for Phase 2)
- `REDIS_HOST`, `REDIS_PORT`: Cache connection (for Phase 2)

### IAM Permissions
- **Secrets Manager**: `secretsmanager:GetSecretValue` for OAuth tokens
- **VPC**: Lambda VPC execution role
- **X-Ray**: Tracing permissions
- **DynamoDB**: Read/write access (Phase 2)
- **S3**: Read/write access (Phase 2)

## Security Features

1. **OAuth Token Management**: Tokens stored securely in AWS Secrets Manager
2. **VPC Isolation**: Lambda runs in private subnets
3. **IAM Least Privilege**: Minimal permissions required
4. **Structured Logging**: No sensitive data in logs
5. **Input Validation**: All inputs validated before processing

## Performance Characteristics

- **Target Latency**: p50 < 1.5s, p95 < 3.5s
- **Timeout Protection**: 25s HTTP timeout (5s buffer)
- **Circuit Breaker**: Prevents cascading failures
- **Secret Caching**: Reduces Secrets Manager API calls
- **Connection Reuse**: AWS SDK clients reused across invocations

## Error Handling Strategy

1. **Validation Errors**: Caught early, clear error messages
2. **AWS Errors**: Mapped to appropriate error types
3. **Network Errors**: Retry logic with exponential backoff
4. **Circuit Breaker**: Opens after 5 failures, resets after 60s
5. **Structured Logging**: All errors logged with context

## Current Implementation Status

### ✅ Phase 1 Complete
- Lambda function setup and configuration
- AWS Secrets Manager integration
- Error handling infrastructure
- Single hardcoded GAQL query (campaign_performance)
- Dispatcher client with circuit breaker
- Response normalization

### 🚧 Phase 1 In Progress
- Additional 8 report templates
- `list_templates` action handler

### 📋 Phase 2 Planned
- DynamoDB template catalog
- Dynamic query building
- Advanced query controls (filters, segments, custom date ranges)
- Response caching

