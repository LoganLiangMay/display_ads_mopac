# Marketing Copilot Reporting Service - Code Flow Diagrams

## Complete Request Processing Flow

```mermaid
flowchart TD
    Start([Lambda Invoked]) --> Init[Initialize Request Context]
    Init --> LogStart[Log Request Start]
    LogStart --> Extract[Extract Event Data]
    
    Extract --> CheckAction{Action Type?}
    
    CheckAction -->|get_report| ValidateCustomer{Has customer_id?}
    CheckAction -->|list_templates| ReturnTemplates[Return Template List]
    CheckAction -->|validate_report| ReturnValidation[Return Validation]
    CheckAction -->|Unknown| ReturnUnknown[Return Unknown Action Error]
    
    ValidateCustomer -->|No| ReturnCustomerError[Return Validation Error]
    ValidateCustomer -->|Yes| ValidateTemplate{Has template_id?}
    
    ValidateTemplate -->|No| ReturnTemplateError[Return Validation Error]
    ValidateTemplate -->|Yes| CheckExists{Template Exists?}
    
    CheckExists -->|No| ReturnNotFound[Return Template Not Found]
    CheckExists -->|Yes| GetQuery[Get GAQL Query from Template]
    
    GetQuery --> GetColumns[Get Expected Columns]
    GetColumns --> GetOAuth[Get OAuth Token from Secrets Manager]
    
    GetOAuth -->|Cache Hit| UseCached[Use Cached Token]
    GetOAuth -->|Cache Miss| FetchSecret[Fetch from Secrets Manager]
    FetchSecret -->|Error| HandleSecretError[Handle AWS Error]
    FetchSecret -->|Success| CacheToken[Cache Token]
    CacheToken --> UseCached
    UseCached --> CheckDispatcher{Dispatcher URL Set?}
    
    CheckDispatcher -->|No| ReturnConfigError[Return Config Error]
    CheckDispatcher -->|Yes| CheckCircuit{Circuit Breaker Open?}
    
    CheckCircuit -->|Yes| ReturnCircuitError[Return Circuit Breaker Error]
    CheckCircuit -->|No| CallDispatcher[Call Dispatcher Service]
    
    CallDispatcher -->|HTTP Error| MapHTTPError[Map HTTP Status to Error]
    CallDispatcher -->|Network Error| HandleNetwork[Handle Network Error]
    CallDispatcher -->|Timeout| HandleTimeout[Handle Timeout]
    CallDispatcher -->|Success| RecordSuccess[Record Success]
    
    RecordSuccess --> Normalize[Normalize Response]
    Normalize --> ConvertFields[Convert Field Names]
    ConvertFields --> StructureResponse[Structure Response]
    StructureResponse --> LogSuccess[Log Success]
    LogSuccess --> ReturnSuccess[Return Success Response]
    
    HandleSecretError --> ReturnError[Return Error Response]
    ReturnConfigError --> ReturnError
    ReturnCircuitError --> ReturnError
    MapHTTPError --> ReturnError
    HandleNetwork --> ReturnError
    HandleTimeout --> ReturnError
    
    ReturnTemplates --> LogEnd[Log Request End]
    ReturnValidation --> LogEnd
    ReturnUnknown --> LogEnd
    ReturnCustomerError --> LogEnd
    ReturnTemplateError --> LogEnd
    ReturnNotFound --> LogEnd
    ReturnSuccess --> LogEnd
    ReturnError --> LogEnd
    
    LogEnd --> End([End])
```

## Module Interaction Flow

```mermaid
sequenceDiagram
    participant Handler as index.js
    participant Templates as templates.js
    participant Secrets as secretsManager.js
    participant Dispatcher as dispatcherClient.js
    participant Normalizer as responseNormalizer.js
    participant Errors as errorHandler.js
    participant AWS as AWS SDK
    participant HTTP as Axios
    
    Handler->>Templates: templateExists(templateId)
    Templates-->>Handler: true/false
    
    Handler->>Templates: getQueryForTemplate(templateId)
    Templates-->>Handler: GAQL Query String
    
    Handler->>Templates: getColumnsForTemplate(templateId)
    Templates-->>Handler: Column Array
    
    Handler->>Secrets: getOAuthToken(customerId)
    Secrets->>Secrets: Check Cache
    alt Cache Hit
        Secrets-->>Handler: Cached Token
    else Cache Miss
        Secrets->>AWS: getSecretValue()
        AWS-->>Secrets: Secret String
        Secrets->>Secrets: Parse & Validate
        Secrets->>Secrets: Cache Token
        Secrets-->>Handler: OAuth Token
    end
    
    Handler->>Dispatcher: executeQuery(url, customerId, query, token)
    Dispatcher->>Dispatcher: Check Circuit Breaker
    Dispatcher->>HTTP: POST /dispatcher/google/reports/search
    HTTP->>Dispatcher: Response/Error
    Dispatcher-->>Handler: Google Ads Response
    
    Handler->>Normalizer: normalizeResponse(response, columns)
    Normalizer->>Normalizer: Convert to snake_case
    Normalizer->>Normalizer: Map Field Paths
    Normalizer->>Normalizer: Extract Values
    Normalizer->>Normalizer: Structure Response
    Normalizer-->>Handler: Normalized Response
    
    Handler->>Errors: logError() [if error]
    Errors->>Errors: Format Log Entry
    Errors->>Errors: console.error/warn()
```

## Error Handling Flow

```mermaid
flowchart TD
    Error[Error Occurs] --> ErrorType{Error Type?}
    
    ErrorType -->|AWS SDK Error| CheckAWSCode{AWS Error Code?}
    ErrorType -->|HTTP Error| CheckHTTPStatus{HTTP Status?}
    ErrorType -->|Network Error| CheckTimeout{Timeout?}
    ErrorType -->|Validation Error| CreateValidation[Create Validation Error]
    ErrorType -->|Unexpected| CreateUnexpected[Create Unexpected Error]
    
    CheckAWSCode -->|ResourceNotFound| MapNotFound[Map to RESOURCE_NOT_FOUND]
    CheckAWSCode -->|AccessDenied| MapAuth[Map to AUTHENTICATION_ERROR]
    CheckAWSCode -->|DecryptionFailure| MapAuth
    CheckAWSCode -->|Other| MapInternal[Map to INTERNAL_ERROR]
    
    CheckHTTPStatus -->|400| MapQuery[Map to QUERY_ERROR]
    CheckHTTPStatus -->|401| MapAuth
    CheckHTTPStatus -->|429| MapRateLimit[Map to RATE_LIMIT_ERROR]
    CheckHTTPStatus -->|500+| MapInternal
    CheckHTTPStatus -->|Other| MapNetwork[Map to NETWORK_ERROR]
    
    CheckTimeout -->|Yes| MapTimeout[Map to TIMEOUT_ERROR]
    CheckTimeout -->|No| MapNetwork
    
    MapNotFound --> LogError[Log Error with Context]
    MapAuth --> LogError
    MapQuery --> LogError
    MapRateLimit --> LogError
    MapTimeout --> LogError
    MapNetwork --> LogError
    MapInternal --> LogError
    CreateValidation --> LogError
    CreateUnexpected --> LogError
    
    LogError --> CreateResponse[Create Error Response]
    CreateResponse --> AddHint[Add Actionable Hint]
    AddHint --> AddFields[Add Offending Fields if applicable]
    AddFields --> ReturnError[Return Error Response]
```

## Response Normalization Flow

```mermaid
flowchart LR
    Input[Google Ads API Response] --> Extract[Extract Results Array]
    Extract --> Iterate[Iterate Over Rows]
    
    Iterate --> ForEachRow[For Each Row]
    ForEachRow --> ForEachColumn[For Each Column]
    
    ForEachColumn --> MapField[Map Column to Field Path]
    MapField --> ExtractValue[Extract Value from Row]
    
    ExtractValue --> CheckType{Value Type?}
    CheckType -->|Object| NormalizeObject[Recursively Normalize Object]
    CheckType -->|Array| NormalizeArray[Map Array Elements]
    CheckType -->|Primitive| UseValue[Use Value As-Is]
    
    NormalizeObject --> ConvertKeys[Convert Keys to snake_case]
    NormalizeArray --> ConvertKeys
    UseValue --> ConvertKeys
    
    ConvertKeys --> AddToRow[Add to Normalized Row]
    AddToRow --> NextColumn{More Columns?}
    
    NextColumn -->|Yes| ForEachColumn
    NextColumn -->|No| AddToRows[Add to Rows Array]
    
    AddToRows --> NextRow{More Rows?}
    NextRow -->|Yes| ForEachRow
    NextRow -->|No| BuildPageInfo[Build Page Info]
    
    BuildPageInfo --> Structure[Structure Final Response]
    Structure --> Output[Meridian Format Response]
```

## Circuit Breaker State Machine

```mermaid
stateDiagram-v2
    [*] --> Closed: Initial State
    
    Closed --> Closed: Success Request
    Closed --> Counting: Failure Occurs
    
    Counting --> Closed: Success After Failure
    Counting --> Counting: Another Failure (count++)
    Counting --> Open: 5 Failures Reached
    
    Open --> Open: Request Blocked
    Open --> HalfOpen: 60s Timeout Passed
    
    HalfOpen --> Closed: Success Request
    HalfOpen --> Open: Failure Occurs
    
    note right of Closed
        Normal Operation
        All requests allowed
    end note
    
    note right of Counting
        Tracking Failures
        Counting consecutive failures
    end note
    
    note right of Open
        Circuit Open
        Requests blocked immediately
        Prevents cascading failures
    end note
    
    note right of HalfOpen
        Testing Recovery
        Single request allowed
        Determines if service recovered
    end note
```

## Secret Caching Flow

```mermaid
flowchart TD
    Request[getOAuthToken Request] --> CheckCache{Secret in Cache?}
    
    CheckCache -->|Yes| LogCache[Log Cache Hit]
    LogCache --> ReturnCached[Return Cached Token]
    
    CheckCache -->|No| BuildName[Build Secret Name]
    BuildName --> CallAWS[Call Secrets Manager API]
    
    CallAWS --> CheckResult{Result?}
    CheckResult -->|Error| HandleError[Handle AWS Error]
    CheckResult -->|Success| ParseJSON[Parse JSON Secret]
    
    ParseJSON --> Validate[Validate Structure]
    Validate -->|Invalid| ThrowError[Throw Validation Error]
    Validate -->|Valid| StoreCache[Store in Cache]
    
    StoreCache --> LogSuccess[Log Success]
    LogSuccess --> ReturnToken[Return OAuth Token]
    
    HandleError --> MapError[Map AWS Error Code]
    MapError --> ThrowError
    ThrowError --> End[End with Error]
    
    ReturnCached --> End
    ReturnToken --> End
    
    style CheckCache fill:#e1f5ff
    style StoreCache fill:#d4edda
    style HandleError fill:#f8d7da
```

## Template Resolution Flow

```mermaid
flowchart TD
    Request[Template Request] --> CheckType{Template ID?}
    
    CheckType -->|campaign_performance| ReturnCampaign[Return Campaign Query]
    CheckType -->|campaign_basic| ReturnCampaign
    CheckType -->|Other| ReturnNull[Return null]
    
    ReturnCampaign --> GetQuery[Get GAQL Query String]
    GetQuery --> GetColumns[Get Column Mapping]
    
    GetColumns --> MapFields[Map GAQL Fields to Columns]
    MapFields --> ReturnResult[Return Query + Columns]
    
    ReturnNull --> ReturnNotFound[Template Not Found]
    
    ReturnResult --> End[End]
    ReturnNotFound --> End
    
    style ReturnCampaign fill:#d4edda
    style ReturnNull fill:#f8d7da
```

## Data Transformation Example

### Input: Google Ads API Response
```json
{
  "results": [
    {
      "campaign": {
        "id": "12345",
        "name": "Summer Sale Campaign"
      },
      "metrics": {
        "impressions": 10000,
        "clicks": 500,
        "ctr": 0.05,
        "costMicros": 5000000,
        "conversions": 25
      }
    }
  ],
  "nextPageToken": "CAESFQoK..."
}
```

### Transformation Steps

```mermaid
flowchart LR
    Step1[1. Extract Results] --> Step2[2. Iterate Rows]
    Step2 --> Step3[3. Map Fields]
    Step3 --> Step4[4. Convert Keys]
    Step4 --> Step5[5. Structure Response]
    
    subgraph "Field Mapping"
        Step3 --> Map1[campaign.id → campaign_id]
        Step3 --> Map2[campaign.name → campaign_name]
        Step3 --> Map3[metrics.impressions → impressions]
        Step3 --> Map4[metrics.clicks → clicks]
        Step3 --> Map5[metrics.ctr → ctr]
        Step3 --> Map6[metrics.costMicros → cost_micros]
        Step3 --> Map7[metrics.conversions → conversions]
    end
    
    subgraph "Key Conversion"
        Step4 --> Convert1[costMicros → cost_micros]
        Step4 --> Convert2[nextPageToken → next_page_token]
    end
```

### Output: Meridian Format Response
```json
{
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
      "campaign_name": "Summer Sale Campaign",
      "impressions": 10000,
      "clicks": 500,
      "ctr": 0.05,
      "cost_micros": 5000000,
      "conversions": 25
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

## Request/Response Examples

### Successful Request Flow

```mermaid
sequenceDiagram
    participant Client
    participant Lambda
    participant Templates
    participant Secrets
    participant Dispatcher
    participant GoogleAds
    
    Client->>Lambda: {action: "get_report", data: {customer_id: "123", template_id: "campaign_performance"}}
    Lambda->>Templates: templateExists("campaign_performance")
    Templates-->>Lambda: true
    Lambda->>Templates: getQueryForTemplate("campaign_performance")
    Templates-->>Lambda: "SELECT campaign.id..."
    Lambda->>Secrets: getOAuthToken("123")
    Secrets-->>Lambda: {refresh_token: "..."}
    Lambda->>Dispatcher: POST /dispatcher/google/reports/search
    Dispatcher->>GoogleAds: Execute GAQL Query
    GoogleAds-->>Dispatcher: Report Data
    Dispatcher-->>Lambda: {results: [...]}
    Lambda->>Lambda: normalizeResponse()
    Lambda-->>Client: {success: true, result: {columns, rows, page_info}}
```

### Error Request Flow

```mermaid
sequenceDiagram
    participant Client
    participant Lambda
    participant Templates
    participant Secrets
    
    Client->>Lambda: {action: "get_report", data: {customer_id: "123", template_id: "invalid"}}
    Lambda->>Templates: templateExists("invalid")
    Templates-->>Lambda: false
    Lambda->>Lambda: createErrorResponse(RESOURCE_NOT_FOUND)
    Lambda-->>Client: {success: false, error: {code: "RESOURCE_NOT_FOUND", message: "Template 'invalid' not found"}}
```

