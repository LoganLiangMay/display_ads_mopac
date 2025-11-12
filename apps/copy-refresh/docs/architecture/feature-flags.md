# Feature Flags

Feature flags enable zero-downtime rollbacks and gradual migrations across phases.

## Location

Feature flags are **environment variables** in the unified `.env` file at the root of the repository:

```bash
# .env (root of repo)
USE_REAL_GOOGLE_ADS_DATA=true|false  # Phase 1→2 transition
USE_OPTIMIZED_PROMPTS=true|false     # Phase 2→3 transition
USE_DISPATCHER=true|false            # Phase 3→4 transition
```

**Note:** This project uses a single `.env` file in the root directory that's shared by both frontend and backend.

## Phase-by-Phase Usage

### Phase 1 → Phase 2 (Mock Data → Google Ads API)
```bash
# backend/.env
USE_REAL_GOOGLE_ADS_DATA=false  # Use mock data
USE_REAL_GOOGLE_ADS_DATA=true   # Use Google Ads API
```

**Implementation:**
```typescript
// backend/src/services/assets.service.ts
export async function fetchAssets(filters: Filters): Promise<Asset[]> {
  if (process.env.USE_REAL_GOOGLE_ADS_DATA === 'true') {
    return googleAdsService.fetchAssets(filters);
  } else {
    return mockAssetsService.getAssets(filters);
  }
}
```

### Phase 2 → Phase 3 (Standard Prompts → Optimized Prompts)
```bash
# backend/.env
USE_OPTIMIZED_PROMPTS=false  # Use old verbose prompts
USE_OPTIMIZED_PROMPTS=true   # Use new optimized prompts
```

**Implementation:**
```typescript
// backend/src/services/prompts.service.ts
export function getVariantPrompt(original: string): string {
  const useOptimized = process.env.USE_OPTIMIZED_PROMPTS === 'true';
  return useOptimized 
    ? OPTIMIZED_VARIANT_PROMPT(original)
    : LEGACY_VARIANT_PROMPT(original);
}
```

### Phase 3 → Phase 4 (Direct API → Dispatcher)
```bash
# backend/.env
USE_DISPATCHER=false  # Use direct Google Ads API
USE_DISPATCHER=true   # Use Dispatcher
```

**Implementation:**
```typescript
// backend/src/services/assets.service.ts
export async function fetchAssets(filters: Filters): Promise<Asset[]> {
  const useDispatcher = process.env.USE_DISPATCHER === 'true';
  
  if (useDispatcher) {
    return dispatcherService.fetchAssets(filters);
  } else {
    return googleAdsService.fetchAssets(filters);  // Fallback
  }
}
```

## Rollback Strategy

**Instant Rollback (No Code Changes):**
```bash
# Change .env file
USE_REAL_GOOGLE_ADS_DATA=false
USE_DISPATCHER=false

# Restart server
npm run start
```

**Multi-Environment Support:**

Since this project uses a single `.env` file, you can change flags as needed for different phases:

```bash
# .env
# Phase 1: Mock data for local development
USE_REAL_GOOGLE_ADS_DATA=false
USE_DISPATCHER=false

# Phase 2: Testing Google Ads API integration
USE_REAL_GOOGLE_ADS_DATA=true
USE_DISPATCHER=false

# Phase 4: Testing Dispatcher integration
USE_REAL_GOOGLE_ADS_DATA=true
USE_DISPATCHER=true
```

## Best Practices

1. **Never commit .env files** - Use `.env.example` as template
2. **Document all flags** in this file
3. **Default to safe values** (e.g., `USE_DISPATCHER || 'false'`)
4. **Log flag values** on server startup for debugging
5. **Test both flag states** before deploying

## Monitoring

Add logging to track which implementation is active:

```typescript
// backend/src/server.ts
console.log('[CONFIG] Feature Flags:');
console.log(`  USE_REAL_GOOGLE_ADS_DATA: ${process.env.USE_REAL_GOOGLE_ADS_DATA}`);
console.log(`  USE_OPTIMIZED_PROMPTS: ${process.env.USE_OPTIMIZED_PROMPTS}`);
console.log(`  USE_DISPATCHER: ${process.env.USE_DISPATCHER}`);
```
