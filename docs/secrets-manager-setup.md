# AWS Secrets Manager Setup Guide

## Secret Naming Convention

Secrets must follow this naming pattern:
```
meridian/google/oauth/{customer_id}
```

Example:
```
meridian/google/oauth/1234567890
```

## Secret Format

The secret must be stored as a JSON string with the following structure:

```json
{
  "refresh_token": "your-google-oauth-refresh-token",
  "client_id": "your-google-oauth-client-id",
  "client_secret": "your-google-oauth-client-secret"
}
```

## Creating a Secret via AWS CLI

```bash
# Create the secret
aws secretsmanager create-secret \
  --name meridian/google/oauth/1234567890 \
  --description "Google OAuth tokens for customer 1234567890" \
  --secret-string '{
    "refresh_token": "1//your-refresh-token",
    "client_id": "your-client-id.apps.googleusercontent.com",
    "client_secret": "your-client-secret"
  }' \
  --region us-east-1
```

## Creating a Secret via AWS Console

1. Go to AWS Secrets Manager console
2. Click "Store a new secret"
3. Select "Other type of secret"
4. Choose "Plaintext" tab
5. Paste your JSON:
   ```json
   {
     "refresh_token": "1//your-refresh-token",
     "client_id": "your-client-id.apps.googleusercontent.com",
     "client_secret": "your-client-secret"
   }
   ```
6. Click "Next"
7. Secret name: `meridian/google/oauth/{customer_id}`
8. Click "Next" → "Next" → "Store"

## Updating an Existing Secret

```bash
# Update the secret
aws secretsmanager update-secret \
  --secret-id meridian/google/oauth/1234567890 \
  --secret-string '{
    "refresh_token": "1//new-refresh-token",
    "client_id": "your-client-id.apps.googleusercontent.com",
    "client_secret": "your-client-secret"
  }' \
  --region us-east-1
```

## Verifying Secret Access

The Lambda function has IAM permissions to read secrets matching:
```
arn:aws:secretsmanager:${AWS::Region}:${AWS::AccountId}:secret:meridian/*
```

To test access:
```bash
# Get the secret value (from Lambda's perspective)
aws secretsmanager get-secret-value \
  --secret-id meridian/google/oauth/1234567890 \
  --region us-east-1
```

## Testing in Lambda

Once deployed, test with:
```json
{
  "action": "get_report",
  "data": {
    "customer_id": "1234567890",
    "template_id": "campaign_performance"
  },
  "user": {
    "sub": "test-user-123"
  },
  "mode": "direct"
}
```

Expected response (success):
```json
{
  "success": true,
  "result": {
    "message": "get_report action - OAuth token retrieved successfully",
    "customer_id": "1234567890",
    "template_id": "campaign_performance",
    "oauth_token_retrieved": true,
    "note": "OAuth token retrieved and ready for Dispatcher integration"
  }
}
```

Expected response (error - secret not found):
```json
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_ERROR",
    "message": "OAuth token not found for customer 1234567890. Secret name: meridian/google/oauth/1234567890",
    "hint": "Verify the OAuth token exists in Secrets Manager with the correct naming convention: meridian/google/oauth/{customer_id}"
  }
}
```

## Error Handling

The Lambda handles these Secrets Manager errors:

- **ResourceNotFoundException**: Secret doesn't exist
- **AccessDeniedException**: IAM permissions issue
- **DecryptionFailureException**: KMS decryption failure

All errors are logged and returned as structured error responses.

## Caching

Secrets are cached in the Lambda execution context to avoid repeated API calls. The cache:
- Persists within a single Lambda container
- Resets on cold starts
- Reduces Secrets Manager API calls and costs

