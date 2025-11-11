# Marketing Copilot Reporting Service - Technical Deep Dive

## Implementation Details

This document provides a comprehensive technical overview of how the Lambda function processes requests, handles errors, and integrates with external services.

## Request Processing Flow

```mermaid
flowchart TD
    Start[Lambda Invoked] --> ValidateEvent{Validate Event}
    ValidateEvent -->|Invalid| ReturnError[Return Validation Error]
    ValidateEvent -->|Valid| RouteAction{Route by Action}
    
    RouteAction -->|get_report| ValidateInput{Validate Input}
    RouteAction -->|list_templates| ReturnTemplates[Return Template List]
    RouteAction -->|validate_report| ReturnValidation[Return Validation Result]
    RouteAction -->|Unknown| ReturnUnknown[Return Unknown Action Error]
    
    ValidateInput -->|Missing customer_id| ReturnError
    ValidateInput -->|Missing template_id| ReturnError
    ValidateInput -->|Valid| CheckTemplate{Template Exists?}
    
    CheckTemplate -->|No| ReturnNotFound[Return Template Not Found]
    CheckTemplate -->|Yes| GetQuery[Get GAQL Query]
    
    GetQuery --> GetOAuth[Get OAuth Token from Secrets Manager]
    GetOAuth -->|Error| HandleAWSError[Handle AWS Error]
    GetOAuth -->|Success| CallDispatcher[Call Dispatcher Service]
    
    CallDispatcher -->|Error| HandleDispatcherError[Handle Dispatcher Error]
    CallDispatcher -->|Success| NormalizeResponse[Normalize Response]
    
    NormalizeResponse --> ReturnSuccess[Return Success Response]
    
    HandleAWSError --> ReturnError
    HandleDispatcherError --> ReturnError
    ReturnTemplates --> End[End]
    ReturnValidation --> End
    ReturnUnknown --> End
    ReturnNotFound --> End
    ReturnSuccess --> End
    ReturnError --> End
```

## Module-by-Module Breakdown

### 1. Main Handler (`index.js`)

#### Entry Point
```javascript
exports.handler = async (event, context) => {
  const requestId = context.requestId || context.awsRequestId;
  const startTime = Date.now();
  // ... processing ...
}
```

#### Key Responsibilities

**Request Logging**
- Logs structured JSON at request start
- Includes: requestId, action, environment, user, timestamp
- Logs environment configuration (without sensitive values)

**Action Routing**
- Routes to appropriate handler based on `event.action`
- Supported actions: `get_report`, `list_templates`, `validate_report`
- Returns validation error for unknown actions

**Input Validation**
- Validates `customer_id` presence
- Validates `template_id` presence
- Validates template exists using `templateExists()`

**Error Handling**
- Top-level try-catch for unexpected errors
- Action-specific error handling
- Structured error responses via `errorHandler.js`
- Duration tracking in finally block

### 2. Templates Module (`templates.js`)

#### Current Implementation (Phase 1)

**Hardcoded Query**
```javascript
const CAMPAIGN_PERFORMANCE_QUERY = 
  'SELECT campaign.id, campaign.name, metrics.impressions, metrics.clicks, ' +
  'metrics.ctr, metrics.cost_micros, metrics.conversions ' +
  'FROM campaign ' +
  'WHERE segments.date DURING LAST_7_DAYS';
```

**Template Functions**

1. **`getQueryForTemplate(templateId)`**
   - Returns GAQL query string for given template
   - Currently supports: `campaign_performance`, `campaign_basic`
   - Returns `null` if template not found

2. **`getColumnsForTemplate(templateId)`**
   - Returns array of expected column names
   - Maps GAQL field paths to snake_case column names
   - Example: `campaign.id` → `campaign_id`

3. **`templateExists(templateId)`**
   - Validates template availability
   - Used for input validation

#### Future Implementation (Phase 2)
- Load templates from DynamoDB `meridian-template-catalog`
- Support dynamic query building
- Support filters, segments, custom date ranges

### 3. Secrets Manager Module (`secretsManager.js`)

#### Architecture

**Client Initialization**
```javascript
const secretsManager = new AWS.SecretsManager({
  region: process.env.AWS_REGION || 'us-east-1'
});
```
- Initialized outside handler for connection reuse
- Reused across invocations in same container

**Secret Caching**
```javascript
const secretCache = {};
```
- Cache scoped to Lambda execution context
- Persists within single container
- Resets on cold starts
- Reduces Secrets Manager API calls

#### Secret Retrieval Flow

```mermaid
sequenceDiagram
    participant Lambda
    participant Cache as Execution Context Cache
    participant Secrets as Secrets Manager
    
    Lambda->>Cache: Check cache for secret
    Cache-->>Lambda: Cache miss
    
    Lambda->>Secrets: getSecretValue({SecretId})
    Secrets-->>Lambda: Secret String
    
    Lambda->>Lambda: Parse JSON
    Lambda->>Lambda: Validate structure
    Lambda->>Cache: Store in cache
    Lambda-->>Lambda: Return OAuth token
```

#### Error Handling

**AWS Error Mapping**
- `ResourceNotFoundException` → `RESOURCE_NOT_FOUND`
- `AccessDeniedException` → `AUTHENTICATION_ERROR`
- `DecryptionFailureException` → `AUTHENTICATION_ERROR`
- Generic errors → `INTERNAL_ERROR`

**Secret Format**
```json
{
  "refresh_token": "1//...",
  "client_id": "123456789.apps.googleusercontent.com",
  "client_secret": "GOCSPX-..."
}
```

**Secret Naming Convention**
- Pattern: `meridian/google/oauth/{customer_id}`
- Example: `meridian/google/oauth/1234567890`

### 4. Dispatcher Client (`dispatcherClient.js`)

#### HTTP Client Configuration

```javascript
const dispatcherClient = axios.create({
  timeout: 25000, // 25 seconds
  headers: {
    'Content-Type': 'application/json'
  }
});
```

#### Circuit Breaker Implementation

**State Management**
```javascript
let circuitBreakerState = {
  failures: 0,
  lastFailureTime: null,
  isOpen: false
};
```

**Circuit Breaker Flow**

```mermaid
stateDiagram-v2
    [*] --> Closed: Initial State
    Closed --> Open: 5 Failures
    Open --> Closed: 60s Passed
    Closed --> Closed: Success
    Open --> Open: Request Blocked
```

**Thresholds**
- Open circuit after: 5 failures
- Reset after: 60 seconds
- State persists within execution context

#### Request Execution

**Request Payload**
```javascript
{
  customer_id: "1234567890",
  query: "SELECT campaign.id...",
  page_size: 100,
  page_token: null
}
```

**HTTP Request**
```javascript
POST {DISPATCHER_URL}/dispatcher/google/reports/search
Headers: {
  'Authorization': 'Bearer {refresh_token}',
  'Content-Type': 'application/json'
}
```

#### Error Mapping

| HTTP Status | Error Type | Description |
|------------|------------|-------------|
| 400 | `QUERY_ERROR` | Invalid GAQL query |
| 401 | `AUTHENTICATION_ERROR` | OAuth authentication failed |
| 429 | `RATE_LIMIT_ERROR` | Google Ads API rate limit |
| 500+ | `INTERNAL_ERROR` | Dispatcher service error |
| Timeout | `TIMEOUT_ERROR` | Request timeout |
| Network | `NETWORK_ERROR` | Network connectivity issue |

### 5. Response Normalizer (`responseNormalizer.js`)

#### Transformation Process

```mermaid
flowchart LR
    GoogleAds[Google Ads API Response] --> Extract[Extract Results]
    Extract --> Normalize[Normalize Rows]
    Normalize --> Structure[Structure Response]
    Structure --> Meridian[Meridian Format]
    
    subgraph "Normalization Steps"
        Normalize --> SnakeCase[Convert to snake_case]
        SnakeCase --> MapFields[Map Field Paths]
        MapFields --> ExtractValues[Extract Values]
    end
```

#### Field Mapping

**Column Name to Field Path**
- `campaign_id` → `campaign.id`
- `campaign_name` → `campaign.name`
- `impressions` → `metrics.impressions`
- `clicks` → `metrics.clicks`

**Value Extraction**
- Handles nested objects: `row.campaign.id`
- Handles dot notation: `row['campaign.id']`
- Handles direct access: `row.impressions`

#### Response Structure

**Input (Google Ads API)**
```json
{
  "results": [
    {
      "campaign": {
        "id": "12345",
        "name": "Summer Sale"
      },
      "metrics": {
        "impressions": 10000,
        "clicks": 500
      }
    }
  ],
  "nextPageToken": "CAESFQoK..."
}
```

**Output (Meridian Format)**
```json
{
  "columns": ["campaign_id", "campaign_name", "impressions", "clicks"],
  "rows": [
    {
      "campaign_id": "12345",
      "campaign_name": "Summer Sale",
      "impressions": 10000,
      "clicks": 500
    }
  ],
  "page_info": {
    "total_results": 1,
    "page_size": 1,
    "has_next_page": true,
    "next_page_token": "CAESFQoK..."
  }
}
```

### 6. Error Handler (`errorHandler.js`)

#### Error Type Definitions

```javascript
const ERROR_TYPES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  QUERY_ERROR: 'QUERY_ERROR',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR'
};
```

#### Error Response Structure

```json
{
  "success": false,
  "error": {
    "code": "ERROR_TYPE",
    "message": "Human-readable message",
    "hint": "Actionable guidance",
    "offending_fields": ["field1", "field2"]
  }
}
```

#### Error Handling Functions

**`createErrorResponse()`**
- Creates structured error response
- Includes code, message, hint, offending_fields
- Returns `{ success: false, error: {...} }`

**`logError()`**
- Structured JSON logging
- Supports Error objects and strings
- Includes context (requestId, customerId, etc.)
- Uses appropriate log level (ERROR, WARN, INFO)

**`handleAWSError()`**
- Maps AWS SDK errors to error types
- Preserves error codes
- Provides actionable hints

**`handleValidationError()`**
- Quick validation error creation
- Includes field name and reason
- Returns validation error response

**`handleNetworkError()`**
- Detects timeout vs network errors
- Maps to appropriate error type
- Provides connectivity guidance

**`handleUnexpectedError()`**
- Catch-all for unexpected errors
- Logs full error details
- Returns generic internal error

## Integration Points

### Dispatcher Service Integration

**Endpoint**
```
POST {DISPATCHER_URL}/dispatcher/google/reports/search
```

**Request Format**
```json
{
  "customer_id": "1234567890",
  "query": "SELECT campaign.id...",
  "page_size": 100,
  "page_token": null
}
```

**Response Format**
```json
{
  "results": [...],
  "nextPageToken": "...",
  "totalResultsCount": 100
}
```

### AWS Secrets Manager Integration

**Secret Retrieval**
```javascript
const result = await secretsManager.getSecretValue({
  SecretId: `meridian/google/oauth/${customerId}`
}).promise();
```

**Secret Structure**
- Stored as JSON string
- Contains: `refresh_token`, `client_id`, `client_secret`
- Encrypted at rest with KMS

### CloudWatch Logs Integration

**Log Format**
```json
{
  "level": "INFO|WARN|ERROR",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "requestId": "abc-123",
  "customerId": "1234567890",
  "templateId": "campaign_performance",
  "message": "Query executed successfully",
  "duration": 1234
}
```

**Log Levels**
- `INFO`: Normal operations, request start/end
- `WARN`: Non-critical issues, circuit breaker events
- `ERROR`: Errors, exceptions, failures

## Performance Optimizations

### 1. Secret Caching
- Caches OAuth tokens in execution context
- Reduces Secrets Manager API calls
- Persists within container lifetime

### 2. Connection Reuse
- AWS SDK clients initialized outside handler
- Axios client reused across requests
- Reduces connection overhead

### 3. Circuit Breaker
- Prevents cascading failures
- Reduces load on failing services
- Automatic recovery after timeout

### 4. Timeout Management
- 25s HTTP timeout (5s buffer for Lambda)
- Prevents Lambda timeout errors
- Allows graceful error handling

## Security Considerations

### 1. OAuth Token Security
- Tokens stored in AWS Secrets Manager
- Encrypted at rest with KMS
- Never logged or exposed

### 2. VPC Isolation
- Lambda runs in private subnets
- No direct internet access
- Dispatcher accessed via internal ALB

### 3. IAM Least Privilege
- Minimal permissions required
- Secrets Manager: GetSecretValue only
- No write permissions to shared resources

### 4. Input Validation
- All inputs validated before processing
- Prevents injection attacks
- Clear error messages for invalid input

### 5. Structured Logging
- No sensitive data in logs
- Request IDs for traceability
- Structured format for analysis

## Testing Considerations

### Unit Testing
- Mock AWS SDK calls
- Mock HTTP requests (axios)
- Test error handling paths
- Test response normalization

### Integration Testing
- Test with real Secrets Manager (dev)
- Test with mock Dispatcher service
- Test error scenarios
- Test circuit breaker behavior

### Local Testing
- Use Docker for Lambda simulation
- Mock external services
- Test with sample events
- Validate response formats

## Monitoring and Observability

### CloudWatch Metrics
- Lambda invocation count
- Lambda duration
- Lambda errors
- Lambda throttles

### Custom Metrics (Future)
- Template usage counts
- Query execution times
- Error rates by type
- Circuit breaker state changes

### X-Ray Tracing
- Request tracing enabled
- Service map generation
- Performance bottleneck identification

## Deployment

### SAM Template Structure
- Lambda function definition
- VPC configuration
- IAM permissions
- CloudWatch log group
- Environment variables

### Deployment Process
1. Build Lambda package
2. Deploy via SAM CLI
3. Verify CloudFormation exports
4. Test with sample events
5. Monitor CloudWatch logs

## Future Enhancements

### Phase 2 Features
- DynamoDB template catalog
- Dynamic query building
- Advanced filters and segments
- Custom date ranges
- Response caching

### Performance Improvements
- Response caching in Redis
- Query result pagination
- Parallel query execution
- Batch request support

### Monitoring Enhancements
- Custom CloudWatch metrics
- Dashboard creation
- Alert configuration
- Performance analytics

