# Copy Refresh Integration Guide

## Overview

Copy Refresh frontend (`apps/copy-refresh/frontend`) is now integrated into the unified client (`apps/client`). When users click "Copy Refresh" in the left menu, they see the full copy-refresh application rendered within the unified client's layout.

## Architecture

### Integration Approach
- **Option 1: Embed as Route** ✅ (Implemented)
- Copy-refresh frontend components are imported directly into unified client
- Renders within unified client's `AppLayout` (sidebar, topbar preserved)
- Shares auth + global state via localStorage
- Isolates local UI state via copy-refresh's `AppContext`

### State Management
- **Shared (via localStorage):**
  - Auth token (`auth_token`) - Set by unified client's auth
  - Account ID (`account-store`) - Set by unified client's `useAccountStore`
  
- **Isolated (via copy-refresh's AppContext):**
  - Selected assets, filters, modals
  - Variant generation state
  - UI step navigation
  - Date range selection

### API Integration
- Copy-refresh API calls go through unified client's Vite proxy
- Proxy forwards requests to `apps/copy-refresh/backend` (port 3001)
- Auth headers automatically included from localStorage
- Account ID header automatically included from account store

## Files Changed

### Unified Client (`apps/client`)
1. **`vite.config.js`**
   - Added alias `@copy-refresh` pointing to copy-refresh frontend src
   - Added proxy rules for copy-refresh API endpoints

2. **`src/manual/copy-refresh/CopyRefreshWrapper.jsx`** (NEW)
   - Wrapper component that integrates copy-refresh frontend
   - Imports `AppProvider` and `AppRouter` from copy-refresh
   - Renders within unified client layout

3. **`src/routes/index.jsx`**
   - Updated `/copy-refresh` route to use `CopyRefreshWrapper`

### Copy-Refresh Frontend (`apps/copy-refresh/frontend`)
1. **`src/api/client.ts`**
   - Added `getAuthHeaders()` - Reads auth token + account ID from localStorage
   - Added `getApiBase()` - Returns API base URL (uses proxy when embedded)
   - Updated all API calls to use auth headers

2. **`src/contexts/AppContext.tsx`**
   - Updated API URL to use relative path (goes through proxy)

3. **`src/components/balance-sheet/AssetSelectionPage.tsx`**
   - Updated fetch call to use auth headers

### Copy-Refresh Backend (`apps/copy-refresh/backend`)
1. **`package.json`**
   - Added `dev` script (same as `start`)

2. **`src/routes/api.ts`**
   - Added adapter endpoints:
     - `GET /api/copy-refresh/list` - For unified client's old API
     - `POST /api/copy-refresh/optimize` - For unified client's old API

### Root (`/`)
1. **`package.json`**
   - Added `dev:unified` script to run client + copy-refresh backend together
   - Added `concurrently` dependency

## How to Run

### Option 1: Run Everything Together (Recommended)
```bash
# From root directory
npm install  # Install dependencies including concurrently
npm run dev:unified
```

This starts:
- Unified client on `http://localhost:5173`
- Copy-refresh backend on `http://localhost:3001`

### Option 2: Run Separately
```bash
# Terminal 1: Unified client
cd apps/client
npm run dev

# Terminal 2: Copy-refresh backend
cd apps/copy-refresh/backend
npm run dev
```

### Option 3: Run All Workspaces
```bash
# From root directory
npm run dev
```

This runs `dev` scripts in all workspaces (may start more services than needed).

## Testing the Integration

1. **Start both services:**
   ```bash
   npm run dev:unified
   ```

2. **Open unified client:**
   - Navigate to `http://localhost:5173`
   - Log in (if auth is set up)

3. **Test Copy Refresh:**
   - Click "Copy Refresh" in the left sidebar
   - Should see copy-refresh app rendered within unified client layout
   - Verify API calls work (check Network tab)
   - Verify auth headers are included in requests

4. **Verify State Sharing:**
   - Change account in unified client (top bar)
   - Navigate to Copy Refresh
   - Verify account ID is included in API calls (check `X-Account-Id` header)

## Troubleshooting

### Copy-refresh components not loading
- **Issue:** TypeScript/JSX compatibility
- **Solution:** Ensure Vite can handle TypeScript files. Check `vite.config.js` alias is correct.

### API calls failing
- **Issue:** Proxy not working or backend not running
- **Solution:** 
  - Verify copy-refresh backend is running on port 3001
  - Check Vite proxy config in `apps/client/vite.config.js`
  - Check browser console for CORS errors

### Auth headers missing
- **Issue:** localStorage not syncing
- **Solution:** 
  - Verify unified client sets `auth_token` in localStorage
  - Verify account store sets `account-store` in localStorage
  - Check copy-refresh's `getAuthHeaders()` function

### Import errors
- **Issue:** Cannot resolve `@copy-refresh` alias
- **Solution:** 
  - Verify `vite.config.js` alias path is correct
  - Restart Vite dev server after changing config

## Next Steps

1. **Test end-to-end flow:**
   - Select assets → Generate suggestions → Apply variants
   - Verify all API calls work correctly

2. **Handle TypeScript compatibility:**
   - May need to configure Vite to handle TypeScript files from copy-refresh
   - Or build copy-refresh frontend as a library first

3. **Optimize bundle size:**
   - Consider code splitting for copy-refresh components
   - Lazy load copy-refresh when route is accessed

4. **Add error boundaries:**
   - Wrap copy-refresh components in error boundary
   - Handle errors gracefully

## Notes

- Copy-refresh frontend can still run standalone (its own Vite dev server)
- When running standalone, set `VITE_API_BASE=http://localhost:3001/api` in `.env`
- When embedded, uses relative URLs that go through Vite proxy
- Auth is shared via localStorage (no direct store access needed)

