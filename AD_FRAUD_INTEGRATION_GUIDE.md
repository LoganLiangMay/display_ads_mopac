# Ad Fraud Integration Guide

## Overview

The FraudGuard Streamlit dashboard has been integrated into the unified client via iframe embedding. When users click "Ad Fraud" in the left navigation menu, they'll see the full Streamlit dashboard embedded within the unified client interface.

## Architecture

```
┌─────────────────────────────────────┐
│   Unified Client (React/Vite)      │
│   Port: 5173                        │
│                                     │
│   ┌─────────────────────────────┐   │
│   │  AdFraudWrapper Component  │   │
│   │  ┌───────────────────────┐ │   │
│   │  │   iframe              │ │   │
│   │  │   src: localhost:8501  │ │   │
│   │  └───────────────────────┘ │   │
│   └─────────────────────────────┘   │
└─────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│   FraudGuard Dashboard (Streamlit)  │
│   Port: 8501                        │
│   apps/fraudguard/dashboard/app.py  │
└─────────────────────────────────────┘
```

## Files Created/Modified

### Created
1. **`apps/client/src/manual/ad-fraud/AdFraudWrapper.jsx`**
   - React component that embeds Streamlit dashboard via iframe
   - Handles loading states, errors, and authentication
   - Shares auth token and account ID via URL parameters

2. **`apps/fraudguard/dashboard/.streamlit/config.toml`**
   - Streamlit configuration for iframe embedding
   - Disables XSRF protection (required for iframe)
   - Enables CORS
   - Sets port to 8501

### Modified
1. **`apps/client/src/routes/index.jsx`**
   - Updated `/ad-fraud` route to use `AdFraudWrapper` instead of `AdFraudPage`

## Development Setup

### Prerequisites
- Python 3.11+
- Node.js (for unified client)
- AWS credentials configured (for DynamoDB access)

### Running Both Services

#### Option 1: Separate Terminals

**Terminal 1: Unified Client**
```bash
cd apps/client
npm run dev
# Runs on http://localhost:5173
```

**Terminal 2: FraudGuard Dashboard**
```bash
cd apps/fraudguard/dashboard
streamlit run app.py --server.port=8501
# Runs on http://localhost:8501
```

#### Option 2: Using Start Script

**Terminal 1: Unified Client**
```bash
cd apps/client
npm run dev
```

**Terminal 2: FraudGuard Dashboard**
```bash
cd apps/fraudguard/dashboard
./start.sh
# Or: bash start.sh
```

### Environment Variables

#### Unified Client
Create or update `apps/client/.env`:
```env
# FraudGuard Dashboard URL (optional, defaults to localhost:8501)
VITE_FRAUDGUARD_DASHBOARD_URL=http://localhost:8501
```

#### FraudGuard Dashboard
Set environment variables before running:
```bash
export DYNAMODB_TABLE_NAME=fraudguard-events-dev
export S3_BUCKET_NAME=your-bucket-name
export AWS_REGION=us-east-1
```

Or create `.env` file (if Streamlit supports it):
```env
DYNAMODB_TABLE_NAME=fraudguard-events-dev
S3_BUCKET_NAME=your-bucket-name
AWS_REGION=us-east-1
```

## Authentication & Context Sharing

The wrapper component shares authentication and account context with the Streamlit dashboard via:

1. **URL Parameters**: Auth token and account ID are passed as query parameters
   ```
   http://localhost:8501?token=xxx&account_id=123
   ```

2. **PostMessage API**: Attempts to send auth context via postMessage (if supported)
   ```javascript
   iframe.contentWindow.postMessage({
     type: 'AUTH_CONTEXT',
     token: authToken,
     accountId: currentAccountId
   }, streamlitUrl)
   ```

### Reading Auth Context in Streamlit

To use the auth context in `app.py`, add this at the top:

```python
import streamlit as st

# Get auth token and account ID from query params
query_params = st.query_params
auth_token = query_params.get('token', None)
account_id = query_params.get('account_id', None)

# Use in your dashboard logic
if auth_token:
    # Authenticate user
    pass

if account_id:
    # Filter data by account
    pass
```

## Testing

### 1. Start Both Services
- Unified client: `http://localhost:5173`
- Streamlit dashboard: `http://localhost:8501`

### 2. Navigate to Ad Fraud
- Click "Ad Fraud" in the left navigation menu
- Should see iframe loading the Streamlit dashboard

### 3. Verify Features
- ✅ Dashboard loads in iframe
- ✅ Data displays correctly
- ✅ Navigation works within dashboard
- ✅ Account context is passed correctly
- ✅ Error handling works if Streamlit is not running

### 4. Test Error States
- Stop Streamlit dashboard
- Navigate to Ad Fraud
- Should see error message with instructions

## Troubleshooting

### Issue: iframe shows blank/white screen
**Solution**: 
- Verify Streamlit is running on port 8501
- Check browser console for CORS errors
- Ensure `.streamlit/config.toml` has `enableCORS = true`

### Issue: CORS errors in console
**Solution**:
- Check Streamlit config: `enableCORS = true`
- Verify `enableXsrfProtection = false` in config
- Check that Streamlit is binding to `0.0.0.0` not `localhost`

### Issue: Auth token not passed
**Solution**:
- Check browser console for postMessage errors
- Verify URL parameters are being set correctly
- Check Streamlit query params handling

### Issue: Dashboard doesn't load
**Solution**:
- Verify Streamlit is running: `curl http://localhost:8501`
- Check port conflicts: `lsof -i :8501`
- Review Streamlit logs for errors

### Issue: Account context not working
**Solution**:
- Verify `currentAccountId` is set in account store
- Check URL parameters in iframe src
- Add logging in Streamlit to see received params

## Production Deployment

### Streamlit Dashboard Deployment

The dashboard can be deployed via:

1. **AWS App Runner** (recommended)
   - Use `apprunner.yaml` configuration
   - Deploy Docker container
   - Get service URL

2. **ECS Fargate**
   - Use `Dockerfile`
   - Deploy as container service
   - Configure load balancer

3. **EC2 Instance**
   - Install dependencies
   - Run Streamlit as service
   - Configure reverse proxy

### Update Unified Client Configuration

In production, update environment variable:

```env
VITE_FRAUDGUARD_DASHBOARD_URL=https://fraudguard-dashboard.yourdomain.com
```

### Security Considerations

1. **HTTPS**: Use HTTPS in production for both services
2. **CORS**: Configure CORS to only allow unified client domain
3. **Auth**: Implement proper authentication in Streamlit
4. **Token Security**: Consider using secure cookies instead of URL params

## Future Enhancements

1. **Better Auth Integration**: Use secure cookies or JWT tokens
2. **PostMessage Communication**: Implement bidirectional communication
3. **Error Recovery**: Auto-retry if Streamlit is temporarily unavailable
4. **Loading States**: More granular loading indicators
5. **Responsive Design**: Better mobile/tablet support

## Related Files

- `apps/client/src/manual/ad-fraud/AdFraudWrapper.jsx` - Wrapper component
- `apps/fraudguard/dashboard/app.py` - Streamlit dashboard
- `apps/fraudguard/dashboard/.streamlit/config.toml` - Streamlit config
- `apps/client/src/routes/index.jsx` - Route configuration

