# Ad Fraud Integration Diagnosis

## Current State Analysis

### Application Type
**FraudGuard is a Streamlit (Python) application**, not a React/JavaScript application. This is fundamentally different from the previous integrations (campaigns and copy-refresh which were React apps).

### Application Structure

1. **Main Application**: `apps/fraudguard/dashboard/app.py`
   - Streamlit-based web dashboard
   - Runs on port 8501 (default Streamlit port)
   - Python 3.11+ application
   - Uses Streamlit, Pandas, Plotly, Boto3

2. **Backend Services**: Lambda functions (Python)
   - Ingestion handler
   - Orchestrator
   - AI Analyzer
   - Various other Lambda functions

3. **Current Integration**: `apps/client/src/manual/ad-fraud/AdFraudPage.jsx`
   - Simple React component
   - Calls `/api/ad-fraud/list` endpoint
   - Displays basic fraud data in cards
   - **Does NOT embed the Streamlit dashboard**

## Integration Challenges

### 1. **Technology Mismatch**
- **Unified Client**: React/JavaScript (Vite)
- **FraudGuard Dashboard**: Streamlit/Python
- **Problem**: Cannot directly import/embed Python Streamlit app into React app

### 2. **Runtime Environment**
- Streamlit requires Python runtime
- Streamlit runs as a separate web server (port 8501)
- Cannot be bundled with Vite/React build

### 3. **Architecture Differences**
- **Campaigns/Copy-Refresh**: React components that can be imported
- **FraudGuard**: Standalone Streamlit application that needs its own server

## Integration Options

### Option 1: Embed Streamlit Dashboard via iframe (Recommended)
**Approach**: Run Streamlit dashboard as separate service, embed via iframe

**Pros**:
- ✅ Minimal changes to FraudGuard dashboard
- ✅ Keeps Streamlit app independent
- ✅ Can run on different port/server
- ✅ Easy to implement

**Cons**:
- ⚠️ iframe limitations (styling, communication)
- ⚠️ Requires separate server/process
- ⚠️ May have CORS issues
- ⚠️ Less seamless UX

**Implementation**:
1. Run Streamlit dashboard on `localhost:8501` (or separate server)
2. Create `AdFraudWrapper.jsx` that renders iframe
3. Configure proxy or direct iframe to Streamlit server
4. Handle authentication/context sharing

### Option 2: Convert Streamlit to React Components
**Approach**: Rewrite Streamlit dashboard as React components

**Pros**:
- ✅ Native React integration
- ✅ Better UX (no iframe)
- ✅ Shared styling/theming
- ✅ Better performance

**Cons**:
- ❌ Significant development effort
- ❌ Requires rewriting entire dashboard
- ❌ May lose some Streamlit features
- ❌ High risk of bugs

### Option 3: API-Based Integration
**Approach**: Create REST API wrapper around Streamlit backend, build React UI

**Pros**:
- ✅ Clean separation
- ✅ Reusable API
- ✅ Better architecture

**Cons**:
- ❌ Requires building new API layer
- ❌ Need to rebuild UI in React
- ❌ Significant development effort

## Recommended Approach: Option 1 (iframe)

### Implementation Plan

#### 1. **Create AdFraudWrapper Component**
```jsx
// apps/client/src/manual/ad-fraud/AdFraudWrapper.jsx
- Wrapper component that renders iframe
- Handles loading states
- Manages iframe communication (if needed)
- Shares auth context via URL params or postMessage
```

#### 2. **Update Routes**
```jsx
// apps/client/src/routes/index.jsx
- Replace AdFraudPage with AdFraudWrapper
- Keep route at '/ad-fraud'
```

#### 3. **Vite Proxy Configuration**
```js
// apps/client/vite.config.js
- Add proxy for Streamlit dashboard
- Proxy /api/fraudguard/* to http://localhost:8501
- Or configure iframe to point directly to Streamlit
```

#### 4. **Streamlit Dashboard Modifications** (if needed)
```python
# apps/fraudguard/dashboard/app.py
- May need to handle CORS
- May need to accept auth token via query params
- May need to adjust styling for iframe embedding
```

#### 5. **Development Workflow**
```bash
# Terminal 1: Unified client
npm run dev:client

# Terminal 2: FraudGuard dashboard
cd apps/fraudguard/dashboard
streamlit run app.py --server.port=8501

# Terminal 3: Backend services (if needed)
# Run Lambda functions locally or use deployed versions
```

## Technical Requirements

### Dependencies Needed
- **None** - iframe approach doesn't require new dependencies
- Streamlit dashboard already has its own dependencies

### Configuration Needed

1. **Vite Config**:
   - Proxy configuration for Streamlit (optional, if using proxy)
   - Or direct iframe URL configuration

2. **Streamlit Config** (if needed):
   - CORS settings
   - XSRF protection (may need to disable for iframe)
   - Server address binding

3. **Environment Variables**:
   - Streamlit dashboard needs AWS credentials
   - DynamoDB table name
   - S3 bucket name
   - Region configuration

### Authentication/Context Sharing

**Challenge**: How to share auth/account context with Streamlit app?

**Options**:
1. **URL Parameters**: Pass auth token and account ID via iframe URL
   ```jsx
   <iframe src={`http://localhost:8501?token=${token}&accountId=${accountId}`} />
   ```

2. **PostMessage API**: Send auth context via postMessage
   ```jsx
   iframe.contentWindow.postMessage({ token, accountId }, '*');
   ```

3. **Shared Storage**: Streamlit reads from localStorage (if same origin)
   - Not possible with iframe (different origin)

4. **Backend Proxy**: Unified backend proxies requests with auth headers
   - More complex but cleaner

## File Changes Required

### New Files
1. `apps/client/src/manual/ad-fraud/AdFraudWrapper.jsx` - iframe wrapper component

### Modified Files
1. `apps/client/src/routes/index.jsx` - Update route to use wrapper
2. `apps/client/vite.config.js` - Add proxy config (optional)
3. `apps/fraudguard/dashboard/app.py` - May need CORS/auth changes

### No Changes Needed
- `apps/fraudguard/dashboard/requirements.txt` - Already has dependencies
- `apps/fraudguard/dashboard/Dockerfile` - Already configured
- Backend Lambda functions - No changes needed

## Testing Requirements

1. **Local Development**:
   - Start unified client (port 5173)
   - Start Streamlit dashboard (port 8501)
   - Verify iframe loads correctly
   - Test authentication flow

2. **Integration Testing**:
   - Verify data loads in dashboard
   - Test navigation from unified client
   - Verify auth context is passed correctly
   - Test error handling

3. **Production Considerations**:
   - Streamlit dashboard deployment (App Runner/ECS)
   - CORS configuration
   - Authentication/authorization
   - SSL/HTTPS requirements

## Risks & Considerations

### Security
- ⚠️ iframe security restrictions
- ⚠️ CORS policies
- ⚠️ Authentication token exposure in URL (if using URL params)

### Performance
- ⚠️ iframe adds overhead
- ⚠️ Separate server/process required
- ⚠️ Network latency between services

### User Experience
- ⚠️ iframe may feel less integrated
- ⚠️ Styling differences between apps
- ⚠️ Navigation may be confusing

### Maintenance
- ⚠️ Two separate applications to maintain
- ⚠️ Different tech stacks (React vs Streamlit)
- ⚠️ Deployment complexity

## Alternative: Hybrid Approach

Consider keeping current `AdFraudPage.jsx` for basic view, and add link/button to open full Streamlit dashboard in new tab/window:

```jsx
<Button onClick={() => window.open('http://localhost:8501', '_blank')}>
  Open Full Dashboard
</Button>
```

This provides:
- ✅ Quick integration
- ✅ No iframe complexity
- ✅ Full Streamlit features
- ⚠️ Less seamless (opens new tab)

## Recommendation

**Proceed with Option 1 (iframe)** for initial integration:
1. Fastest to implement
2. Preserves all Streamlit functionality
3. Can be improved later (convert to React if needed)
4. Minimal risk

**Future Enhancement**: Consider Option 2 (React rewrite) if:
- Dashboard needs deep integration
- Performance becomes an issue
- Team wants unified tech stack

## Next Steps

1. ✅ Diagnosis complete
2. ⏭️ Create AdFraudWrapper component with iframe
3. ⏭️ Update routes configuration
4. ⏭️ Configure Streamlit for iframe embedding
5. ⏭️ Test integration
6. ⏭️ Handle authentication/context sharing

