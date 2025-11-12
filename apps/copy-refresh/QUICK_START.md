# Quick Start: Testing Copy Refresh Backend with Client

## Step 1: Start the Copy Refresh Backend

```bash
cd apps/copy-refresh/backend

# Install dependencies (if not already done)
npm install

# Create .env file if it doesn't exist
echo "OPENAI_API_KEY=your_key_here" > .env
# Note: You can use a dummy key for testing basic endpoints, but AI features need a real key

# Start the server
npm start
```

**Expected output:**
```
🚀 Server running on http://localhost:3001
```

**Verify it's working:**
```bash
curl http://localhost:3001/health
# Should return: {"status":"ok","message":"Server is running"}
```

## Step 2: Configure Client to Use Backend

Create or update `apps/client/.env`:

```bash
cd apps/client

# Create .env file
cat > .env << EOF
# Disable MSW mocks - use real backend
VITE_USE_MOCKS=false

# Point to copy-refresh backend
VITE_API_BASE=http://localhost:3001/api
EOF
```

## Step 3: Start the Client App

```bash
cd apps/client

# Install dependencies (if not already done)
npm install

# Start dev server
npm run dev
```

## Step 4: Test Copy Refresh

1. Open the client app in your browser (usually `http://localhost:5173`)
2. Click **"Copy Refresh"** in the left sidebar
3. You should see campaigns listed (from the backend's asset data)
4. Click **"Optimize"** on any campaign
5. You should see AI-generated variants appear

## What Was Added

I've added two adapter endpoints to the backend (`apps/copy-refresh/backend/src/routes/api.ts`):

1. **`GET /api/copy-refresh/list`** - Returns campaigns with copy performance metrics
2. **`POST /api/copy-refresh/optimize`** - Generates optimized copy variants for a campaign

These endpoints bridge the gap between:
- What the client expects (`/api/copy-refresh/*`)
- What the backend provides (`/api/assets`, `/api/generate-variants`, etc.)

## Troubleshooting

**Backend won't start:**
- Make sure port 3001 is available
- Check `.env` file exists (even with dummy `OPENAI_API_KEY` for basic testing)
- Check Node.js version: `node --version` (needs 18+)

**Client shows errors:**
- Verify backend is running: `curl http://localhost:3001/health`
- Check `.env` file in `apps/client/` has correct `VITE_API_BASE`
- Check browser console for CORS errors (backend has CORS enabled)
- Restart client dev server after changing `.env`

**No campaigns showing:**
- Backend needs asset data loaded - check backend console for "✅ Assets data loaded successfully"
- If no assets, check `apps/copy-refresh/backend/src/data/assets.json` exists

**Optimize button doesn't work:**
- Check backend console for errors
- If using AI features, ensure `OPENAI_API_KEY` is valid
- Check browser network tab to see API request/response

## Next Steps

- Test the full flow: List → Optimize → Apply variants
- Check backend logs for performance metrics
- Verify variants are being generated correctly
- Test with different campaigns

