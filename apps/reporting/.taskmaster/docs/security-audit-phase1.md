# Security Audit - Reporting Service Phase 1 MVP

## Executive Summary

This security audit identifies critical security controls that must be implemented during Phase 1 MVP to protect sensitive Google Ads data, prevent unauthorized access, and ensure compliance with security best practices.

**Risk Level**: HIGH - Handling sensitive marketing data and OAuth tokens requires robust security controls from day one.

---

## 1. Authentication & Authorization

### 🔴 CRITICAL: Customer ID Authorization

**Issue**: Phase 1 plan validates `customer_id` format but does not verify user ownership/access.

**Risk**: 
- Users could request reports for any Google Ads account they know the ID of
- Unauthorized data access
- Potential data breach

**Phase 1 Requirements**:
- ✅ **Implement authorization check**: Verify the authenticated user has access to the requested `customer_id`
- ✅ **User-Customer mapping**: Store user-to-customer relationships (can be in Cognito custom attributes, DynamoDB, or passed via JWT claims)
- ✅ **Fail fast**: Reject requests with unauthorized `customer_id` before calling Dispatcher

**Implementation**:
```javascript
// In Lambda handler
async function authorizeCustomerAccess(userId, customerId) {
  // Option 1: Check JWT claims (if customer list is in token)
  const userCustomers = event.user['custom:google_ads_customers']?.split(',') || [];
  if (!userCustomers.includes(customerId)) {
    throw new UnauthorizedError('User does not have access to this customer account');
  }
  
  // Option 2: Query DynamoDB/PostgreSQL for user-customer mapping
  // Option 3: Call authorization service
}
```

**Priority**: P0 - Must implement before MVP launch

---

### 🟡 MEDIUM: JWT Token Validation

**Issue**: PRD mentions Bearer token but doesn't specify validation details.

**Phase 1 Requirements**:
- ✅ **API Gateway Cognito Authorizer**: Configure proper JWT validation
- ✅ **Token expiration check**: Reject expired tokens
- ✅ **Token signature verification**: Ensure tokens are signed by trusted issuer
- ✅ **Required claims**: Verify `sub`, `email` claims exist

**Implementation**: Configure API Gateway with Cognito User Pool authorizer (already in infrastructure)

**Priority**: P0 - Required for authentication

---

## 2. Input Validation & Sanitization

### 🔴 CRITICAL: Customer ID Validation

**Issue**: `customer_id` is user-controlled input that gets passed to Dispatcher/Google Ads API.

**Risk**:
- Injection attacks if customer_id is used unsafely
- Path traversal if used in file paths
- SSRF if used in URLs without validation

**Phase 1 Requirements**:
- ✅ **Format validation**: Google Ads customer IDs are 10-digit numbers (no dashes)
  ```javascript
  const CUSTOMER_ID_REGEX = /^\d{10}$/;
  if (!CUSTOMER_ID_REGEX.test(customerId)) {
    throw new ValidationError('Invalid customer_id format');
  }
  ```
- ✅ **Length limits**: Enforce max length (10 digits)
- ✅ **Type checking**: Ensure it's a string, not an object
- ✅ **Reject special characters**: No SQL, path, or URL characters

**Priority**: P0 - Must implement

---

### 🟡 MEDIUM: Template ID Validation

**Issue**: `template_id` selects which hardcoded query to execute.

**Risk**: 
- If template_id is used unsafely, could lead to code injection
- Enumeration attacks to discover available templates

**Phase 1 Requirements**:
- ✅ **Whitelist validation**: Only allow template_ids from hardcoded list
  ```javascript
  const VALID_TEMPLATES = ['campaign_basic', 'account_basic', ...];
  if (!VALID_TEMPLATES.includes(templateId)) {
    throw new ValidationError('Invalid template_id');
  }
  ```
- ✅ **Case sensitivity**: Enforce exact match (lowercase)
- ✅ **No path traversal**: Reject any template_id with `/`, `..`, `\`

**Priority**: P1 - Should implement

---

### 🟢 LOW: Request Size Limits

**Issue**: No explicit request size limits mentioned.

**Phase 1 Requirements**:
- ✅ **API Gateway limit**: Configure max payload size (default 10MB, reduce to 1MB)
- ✅ **Lambda validation**: Reject oversized requests early
- ✅ **JSON parsing limits**: Use safe JSON parser with size limits

**Priority**: P2 - Nice to have

---

## 3. Secrets Management

### 🔴 CRITICAL: OAuth Token Storage

**Issue**: OAuth refresh tokens stored in Secrets Manager - need proper access control.

**Risk**:
- Unauthorized access to OAuth tokens
- Token leakage if secret naming is predictable
- No rotation strategy

**Phase 1 Requirements**:
- ✅ **Secret naming convention**: Use unpredictable names
  - ✅ Format: `meridian/google-oauth/{customer_id}-{random-suffix}` or `meridian/google-oauth/{hash}`
  - ❌ Avoid: `meridian/google-oauth/{customer_id}` (predictable)
- ✅ **IAM least privilege**: Lambda role should only access secrets for customers user has access to
  - Current: `arn:aws:secretsmanager:*:*:secret:meridian/*` (too broad)
  - Better: Per-customer secret ARNs or use resource-based policy
- ✅ **Secret encryption**: Ensure KMS encryption is enabled (default)
- ✅ **Access logging**: Enable CloudTrail for Secrets Manager API calls
- ✅ **Secret rotation**: Plan for OAuth token rotation (can be Phase 2)

**Implementation**:
```yaml
# In template-service.yaml - tighten IAM permissions
- Effect: Allow
  Action:
    - secretsmanager:GetSecretValue
  Resource: 
    # Option 1: Specific secret ARNs (if known)
    - !Sub 'arn:aws:secretsmanager:${AWS::Region}:${AWS::AccountId}:secret:meridian/google-oauth/*'
    # Option 2: Use resource-based policy on secrets
  Condition:
    # Add condition to check user has access to customer_id
    StringEquals:
      secretsmanager:ResourceTag/CustomerId: ${customer_id}
```

**Priority**: P0 - Critical for secrets protection

---

### 🟡 MEDIUM: Environment Variable Security

**Issue**: `DISPATCHER_URL` in environment variables could be exposed.

**Risk**: 
- URL leakage in logs
- If URL contains credentials (shouldn't), exposure risk

**Phase 1 Requirements**:
- ✅ **No credentials in URLs**: Ensure DISPATCHER_URL has no embedded credentials
- ✅ **Log sanitization**: Don't log full URLs in error messages
- ✅ **Use AWS Systems Manager Parameter Store**: For sensitive config (optional Phase 1)

**Priority**: P1 - Should implement

---

## 4. Data Privacy & PII Protection

### 🔴 CRITICAL: Sensitive Data in Logs

**Issue**: Google Ads data contains sensitive business information (campaign names, budgets, performance metrics).

**Risk**:
- Data leakage in CloudWatch logs
- Compliance violations (GDPR, CCPA)
- Competitive intelligence exposure

**Phase 1 Requirements**:
- ✅ **Log sanitization**: Never log full report responses
  ```javascript
  // ❌ BAD
  console.log('Report response:', JSON.stringify(response));
  
  // ✅ GOOD
  console.log('Report generated', {
    template_id: request.template_id,
    row_count: response.rows.length,
    customer_id_hash: hashCustomerId(customerId) // One-way hash
  });
  ```
- ✅ **Structured logging**: Use structured logs with PII fields marked
- ✅ **Log retention**: 7 days (already configured) - consider shorter for sensitive data
- ✅ **No PII in error messages**: Sanitize error responses
  ```javascript
  // ❌ BAD
  throw new Error(`Failed to fetch data for customer ${customerId}`);
  
  // ✅ GOOD
  throw new Error('Failed to fetch report data'); // Generic message
  ```

**Priority**: P0 - Critical for data privacy

---

### 🟡 MEDIUM: Response Data Filtering

**Issue**: All report data is returned - no filtering based on user permissions.

**Risk**: 
- Users might see more data than they should
- No field-level access control

**Phase 1 Requirements**:
- ✅ **Field-level filtering**: If needed, filter sensitive fields (can be Phase 2)
- ✅ **Response size limits**: Prevent data exfiltration via large responses
  - Max rows per response: 1000 (hard limit)
  - Max response size: 5MB

**Priority**: P1 - Should consider

---

## 5. API Security

### 🟡 MEDIUM: Rate Limiting

**Issue**: No rate limiting mentioned in Phase 1 plan.

**Risk**:
- API abuse
- DoS attacks
- Cost escalation (Google Ads API quota exhaustion)

**Phase 1 Requirements**:
- ✅ **API Gateway throttling**: Configure usage plan with rate limits
  - Recommended: 100 requests/minute per user
  - Burst: 200 requests/minute
- ✅ **Per-customer limits**: Limit requests per customer_id (prevents enumeration)
- ✅ **Cost monitoring**: Alert on unusual API usage patterns

**Implementation**:
```yaml
# API Gateway Usage Plan
ThrottleSettings:
  RateLimit: 100  # requests per second
  BurstLimit: 200
```

**Priority**: P1 - Should implement

---

### 🟡 MEDIUM: CORS Configuration

**Issue**: CORS not mentioned - needed if frontend calls API directly.

**Phase 1 Requirements**:
- ✅ **Restrictive CORS**: Only allow specific origins
  ```yaml
  Cors:
    AllowOrigins:
      - https://yourdomain.com
      - https://app.yourdomain.com
    AllowMethods:
      - GET
      - POST
    AllowHeaders:
      - Authorization
      - Content-Type
    MaxAge: 3600
  ```
- ✅ **No wildcard origins**: Never use `*` in production
- ✅ **Credentials handling**: If using cookies, configure properly

**Priority**: P1 - Required if frontend integration

---

### 🟢 LOW: Error Message Information Disclosure

**Issue**: Error messages might leak system information.

**Phase 1 Requirements**:
- ✅ **Generic error messages**: Don't expose internal errors to users
  ```javascript
  // ❌ BAD
  catch (error) {
    return { error: error.message }; // "ECONNREFUSED", stack traces, etc.
  }
  
  // ✅ GOOD
  catch (error) {
    console.error('Internal error:', error); // Log full error
    return { 
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An error occurred processing your request'
      }
    };
  }
  ```
- ✅ **Error classification**: Distinguish user errors (400) from system errors (500)
- ✅ **No stack traces**: Never return stack traces in production

**Priority**: P1 - Should implement

---

## 6. Network Security

### 🟡 MEDIUM: VPC Security Group Configuration

**Issue**: Lambda in VPC needs proper security group rules.

**Phase 1 Requirements**:
- ✅ **Least privilege egress**: Only allow outbound to Dispatcher ALB
  ```yaml
  # Security group egress rules
  - IpProtocol: tcp
    FromPort: 443
    ToPort: 443
    DestinationSecurityGroupId: !Ref DispatcherSecurityGroup
  ```
- ✅ **No public internet**: Ensure Lambda is in private subnet
- ✅ **NAT Gateway**: Required for Secrets Manager access (if not using VPC endpoints)

**Priority**: P1 - Should verify in infrastructure

---

### 🟡 MEDIUM: Dispatcher Communication Security

**Issue**: Communication with Dispatcher should be encrypted.

**Phase 1 Requirements**:
- ✅ **HTTPS only**: Ensure DISPATCHER_URL uses HTTPS
- ✅ **Certificate validation**: Verify SSL certificates (default in axios)
- ✅ **Timeout configuration**: Set reasonable timeouts (10s)
  ```javascript
  axios.post(dispatcherUrl, data, {
    timeout: 10000,
    httpsAgent: new https.Agent({
      rejectUnauthorized: true // Verify SSL certs
    })
  });
  ```

**Priority**: P1 - Should implement

---

## 7. Monitoring & Incident Response

### 🟡 MEDIUM: Security Event Monitoring

**Issue**: No security monitoring plan mentioned.

**Phase 1 Requirements**:
- ✅ **Failed authentication alerts**: Alert on repeated auth failures
- ✅ **Unauthorized access attempts**: Alert when user tries to access unauthorized customer_id
- ✅ **Unusual API usage**: Alert on spikes or unusual patterns
- ✅ **Error rate monitoring**: Alert on high error rates (potential attacks)

**Implementation**:
```yaml
# CloudWatch Alarms
- AlarmName: UnauthorizedAccessAttempts
  MetricName: UnauthorizedAccessCount
  Threshold: 10
  Period: 300
  EvaluationPeriods: 1
```

**Priority**: P1 - Should implement

---

### 🟢 LOW: Audit Logging

**Issue**: Need audit trail for compliance and security investigations.

**Phase 1 Requirements**:
- ✅ **Access logging**: Log all API requests with:
  - User ID
  - Customer ID (hashed)
  - Template ID
  - Timestamp
  - IP address (from API Gateway)
- ✅ **CloudTrail**: Enable for Lambda and Secrets Manager API calls
- ✅ **Log integrity**: Ensure logs are tamper-proof (CloudWatch Logs)

**Priority**: P2 - Nice to have

---

## 8. Error Handling Security

### 🟡 MEDIUM: Error Response Sanitization

**Issue**: Error responses might leak sensitive information.

**Phase 1 Requirements**:
- ✅ **Structured error format**: Use consistent error response format
  ```javascript
  {
    success: false,
    error: {
      code: 'VALIDATION_ERROR', // Generic code
      message: 'Invalid request parameters', // Generic message
      // No internal details, stack traces, or sensitive data
    }
  }
  ```
- ✅ **Error classification**: Map internal errors to user-friendly codes
- ✅ **No information leakage**: Don't reveal which customer_id failed, template existence, etc.

**Priority**: P1 - Should implement

---

## 9. Dependencies & Supply Chain

### 🟡 MEDIUM: Dependency Security

**Issue**: Third-party dependencies need security review.

**Phase 1 Requirements**:
- ✅ **Dependency scanning**: Use `npm audit` or Snyk
- ✅ **Pin versions**: Use exact versions, not ranges
- ✅ **Regular updates**: Plan for dependency updates
- ✅ **Minimal dependencies**: Only include what's needed

**Priority**: P1 - Should implement

---

## 10. Compliance Considerations

### 🟡 MEDIUM: Data Retention

**Issue**: No explicit data retention policy.

**Phase 1 Requirements**:
- ✅ **No data persistence**: Phase 1 doesn't store data (good)
- ✅ **Log retention**: 7 days (already configured)
- ✅ **Document retention policy**: Document what data is kept and for how long

**Priority**: P1 - Should document

---

## Phase 1 Security Checklist

### Must Implement (P0 - Critical)
- [ ] **Customer ID authorization check** - Verify user has access to requested customer_id
- [ ] **JWT token validation** - Proper Cognito authorizer configuration
- [ ] **Customer ID format validation** - Regex validation, length limits
- [ ] **Secrets Manager access control** - Least privilege IAM, proper secret naming
- [ ] **Log sanitization** - No sensitive data in CloudWatch logs
- [ ] **Error message sanitization** - No information disclosure

### Should Implement (P1 - Important)
- [ ] **Template ID whitelist validation** - Only allow valid template IDs
- [ ] **Rate limiting** - API Gateway throttling (100 req/min per user)
- [ ] **CORS configuration** - Restrictive CORS if frontend integration
- [ ] **Request size limits** - Max 1MB payload
- [ ] **Response size limits** - Max 1000 rows, 5MB response
- [ ] **Security monitoring** - Alerts for unauthorized access, unusual patterns
- [ ] **HTTPS for Dispatcher** - Encrypted communication
- [ ] **Dependency security** - npm audit, pinned versions
- [ ] **VPC security groups** - Least privilege egress rules

### Nice to Have (P2 - Future)
- [ ] **Audit logging** - Comprehensive access logs
- [ ] **Field-level filtering** - Filter sensitive fields in responses
- [ ] **Secret rotation** - Automated OAuth token rotation

---

## Security Testing Recommendations

### Phase 1 Testing
1. **Authorization testing**: Try accessing different customer_ids
2. **Input validation**: Test with malformed customer_ids, template_ids
3. **Rate limiting**: Verify throttling works
4. **Error handling**: Verify no information leakage
5. **Log review**: Check CloudWatch logs for PII/sensitive data
6. **Secrets access**: Verify IAM permissions are least privilege

---

## Risk Summary

| Risk Category | Risk Level | Mitigation Priority |
|--------------|------------|---------------------|
| Unauthorized data access | 🔴 HIGH | P0 - Authorization checks |
| Secrets exposure | 🔴 HIGH | P0 - IAM least privilege |
| Data leakage in logs | 🔴 HIGH | P0 - Log sanitization |
| Input validation | 🟡 MEDIUM | P0 - Format validation |
| Rate limiting | 🟡 MEDIUM | P1 - API throttling |
| Error disclosure | 🟡 MEDIUM | P1 - Error sanitization |
| Network security | 🟡 MEDIUM | P1 - VPC/SG config |

---

## Recommendations

1. **Implement authorization before MVP launch** - This is non-negotiable for production
2. **Security review before deployment** - Have security team review before going live
3. **Penetration testing** - Consider basic pen testing for Phase 1
4. **Security documentation** - Document security decisions and controls
5. **Incident response plan** - Have a plan for security incidents

---

**Next Steps**: 
1. Review this audit with the team
2. Prioritize P0 items for immediate implementation
3. Add security tasks to Phase 1 roadmap
4. Schedule security review before MVP launch

