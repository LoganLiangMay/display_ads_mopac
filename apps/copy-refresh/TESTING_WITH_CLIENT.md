# Testing Copy Refresh Backend with Client App

This guide explains how to test the copy-refresh backend (`apps/copy-refresh/backend`) with the unified client app (`apps/client`).

## Quick Start

### 1. Start the Copy Refresh Backend

```bash
cd apps/copy-refresh/backend
npm install
npm start
```

The backend will start on **http://localhost:3001** (default port).

**Requirements:**
- Node.js 18+
- `.env` file with `OPENAI_API_KEY=your_key_here` (if using AI features)

### 2. Configure Client to Use Backend

Create or update `apps/client/.env`:

```bash
# Disable MSW mocks
VITE_USE_MOCKS=false

# Point to copy-refresh backend
VITE_API_BASE=http://localhost:3001/api
```

### 3. Start the Client App

```bash
cd apps/client
npm install
npm run dev
```

The client will now make API calls to `http://localhost:3001/api` instead of MSW mocks.

## API Endpoint Mapping

**Current Mismatch:**

The client expects:
- `GET /api/copy-refresh/list` - List campaigns with copy performance
- `POST /api/copy-refresh/optimize` - Optimize campaign copy

The backend provides:
- `GET /api/assets` - List assets with filtering/sorting/pagination
- `POST /api/suggestions` - Generate replacement suggestions
- `POST /api/variants` - Generate variant headlines
- `POST /api/generate-variants` - Generate variants for multiple assets

## Solution Options

### Option 1: Add Adapter Endpoints to Backend (Recommended)

Add these endpoints to `apps/copy-refresh/backend/src/routes/api.ts`:

```typescript
/**
 * GET /api/copy-refresh/list
 * Adapter endpoint for unified client app
 * Returns campaigns with copy performance data
 */
router.get("/copy-refresh/list", async (req: Request, res: Response) => {
  try {
    // Get assets and aggregate into campaigns
    const assets = await getAssets();
    
    // Group assets by campaign
    const campaignsMap = new Map();
    assets.forEach(asset => {
      if (!campaignsMap.has(asset.campaign)) {
        campaignsMap.set(asset.campaign, {
          id: asset.campaign,
          name: asset.campaign,
          status: 'active',
          spend: asset.cost || 0,
          roas: asset.roas || 0,
          assets: []
        });
      }
      campaignsMap.get(asset.campaign).assets.push(asset);
    });
    
    // Calculate copy performance for each campaign
    const campaigns = Array.from(campaignsMap.values()).map(campaign => {
      const avgCTR = campaign.assets.reduce((sum, a) => sum + (a.ctr || 0), 0) / campaign.assets.length;
      return {
        ...campaign,
        copyPerformance: {
          currentCTR: avgCTR,
          averageCTR: 3.0, // Industry average
          needsOptimization: avgCTR < 2.8
        }
      };
    });
    
    res.json({ campaigns });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load campaigns' });
  }
});

/**
 * POST /api/copy-refresh/optimize
 * Adapter endpoint for unified client app
 * Generates optimized copy variants for a campaign
 */
router.post("/copy-refresh/optimize", async (req: Request, res: Response) => {
  try {
    const { campaignId } = req.body;
    
    if (!campaignId) {
      res.status(400).json({ error: 'campaignId is required' });
      return;
    }
    
    // Get assets for this campaign
    const assets = await getAssets();
    const campaignAssets = assets.filter(a => a.campaign === campaignId);
    
    if (campaignAssets.length === 0) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }
    
    // Get headlines from campaign assets
    const headlines = campaignAssets
      .filter(a => a.assetType === 'Headline')
      .map(a => a.assetText);
    
    if (headlines.length === 0) {
      res.status(400).json({ error: 'No headlines found in campaign' });
      return;
    }
    
    // Generate variants for the first headline (or all)
    const assetIds = campaignAssets
      .filter(a => a.assetType === 'Headline')
      .slice(0, 3) // Limit to 3 for performance
      .map(a => a.id.toString());
    
    const variantsMap = await generateAssetVariants(assetIds, 3);
    
    // Convert to client-expected format
    const variants = [];
    variantsMap.forEach((variantList, assetId) => {
      variantList.forEach((variant, index) => {
        variants.push({
          id: `${assetId}-${index}`,
          copy: variant.variantText,
          score: Math.floor(Math.random() * 20) + 80 // Mock score 80-100
        });
      });
    });
    
    res.json({
      campaignId,
      currentCopy: headlines[0] || 'No copy available',
      variants: variants.slice(0, 5) // Return top 5 variants
    });
  } catch (error) {
    console.error('Optimize error:', error);
    res.status(500).json({ error: 'Failed to optimize copy' });
  }
});
```

### Option 2: Use Proxy in Vite Config

Add a proxy to `apps/client/vite.config.js`:

```javascript
export default defineConfig({
  // ... existing config
  server: {
    proxy: {
      '/api/copy-refresh': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      }
    }
  }
});
```

Then create adapter endpoints in the backend (Option 1).

## Testing Steps

1. **Start Backend:**
   ```bash
   cd apps/copy-refresh/backend
   npm start
   ```
   Verify: `http://localhost:3001/health` returns `{ status: 'ok' }`

2. **Configure Client:**
   - Set `VITE_USE_MOCKS=false` in `apps/client/.env`
   - Set `VITE_API_BASE=http://localhost:3001/api` in `apps/client/.env`

3. **Start Client:**
   ```bash
   cd apps/client
   npm run dev
   ```

4. **Test Copy Refresh Page:**
   - Navigate to Copy Refresh in the left sidebar
   - Should see campaigns listed (if adapter endpoints are added)
   - Click "Optimize" on a campaign
   - Should see variants generated

## Backend Endpoints Available

The copy-refresh backend provides these endpoints:

- `GET /api/assets` - List assets with filtering, sorting, pagination
- `GET /api/headlines` - List all headlines
- `POST /api/suggestions` - Generate replacement suggestions (bulk or single)
- `POST /api/variants` - Generate 5 variant headlines
- `POST /api/generate-variants` - Generate 3 variants per asset (marginal tweaks)
- `GET /api/ads/:adId` - Get ad context
- `DELETE /api/assets` - Delete assets (mock)
- `GET /health` - Health check

## Troubleshooting

**Backend won't start:**
- Check `.env` file exists with `OPENAI_API_KEY`
- Check port 3001 is not in use
- Check Node.js version (18+)

**Client can't connect:**
- Verify backend is running on port 3001
- Check `VITE_API_BASE` in client `.env`
- Check CORS settings (backend has CORS enabled by default)
- Check browser console for CORS errors

**404 errors:**
- The adapter endpoints need to be added to the backend (Option 1)
- Or use the existing endpoints and update client code

**CORS errors:**
- Backend already has CORS enabled
- If issues persist, check `apps/copy-refresh/backend/src/server.ts` CORS config

## Next Steps

1. **Add adapter endpoints** to backend (Option 1) to match client expectations
2. **Test end-to-end** flow: List → Optimize → Apply
3. **Update client** if needed to match backend API structure
4. **Document** any API differences between teams

