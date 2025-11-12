# Campaigns Integration Testing Guide

## Current Status

Campaigns app has been integrated into the unified client. The integration includes:

1. **CampaignsWrapper** - Wraps campaigns app within unified client
2. **CampaignsRouterAdapter** - Handles nested routing (maps `/campaigns/*` to campaigns components)
3. **Vite Configuration** - Added alias and proxy for campaigns
4. **Dependencies** - Installed all required campaigns dependencies

## Known Issues

### Navigation Issue
Campaigns components use `navigate('/create')` with absolute paths. When embedded at `/campaigns`, these should navigate to `/campaigns/create` but currently navigate to `/create` (outside campaigns).

**Workaround**: Navigation interceptor is set up but may need refinement. Components may need to be updated to use relative paths or a navigation wrapper.

## Testing Checklist

### Basic Integration
- [ ] Navigate to `/campaigns` - Should show campaigns dashboard
- [ ] Verify campaigns header renders correctly
- [ ] Verify campaigns UI loads without errors
- [ ] Check browser console for errors

### Routing
- [ ] Click "Create Campaign" - Should navigate to `/campaigns/create`
- [ ] Navigate to `/campaigns/csv-upload` - Should show CSV upload screen
- [ ] Navigate to `/campaigns/pattern-learning` - Should show pattern learning
- [ ] Navigate to `/campaigns/generate` - Should show campaign generation
- [ ] Navigate to `/campaigns/campaign/:id` - Should show campaign detail
- [ ] Navigate to `/campaigns/campaign/:id/performance` - Should show performance dashboard

### API Integration
- [ ] Verify API calls go through proxy (`/api/campaigns/*` → `http://localhost:3001`)
- [ ] Check Network tab - API calls should include auth headers
- [ ] Verify campaigns backend is running on port 3001

### UI/UX
- [ ] Verify campaigns header doesn't conflict with unified client header
- [ ] Check if campaigns sidebar/navigation works
- [ ] Verify toast notifications work
- [ ] Check responsive design

### State Management
- [ ] Verify campaigns' local state is isolated
- [ ] Verify auth/account context is shared (if applicable)

## Manual Testing Steps

1. **Start servers:**
   ```bash
   npm run dev:unified
   ```

2. **Open browser:**
   - Navigate to `http://localhost:5173`
   - Login (if required)

3. **Test campaigns:**
   - Click "Campaigns" in left sidebar
   - Should see campaigns dashboard
   - Try clicking various buttons/links
   - Check browser console for errors

4. **Test navigation:**
   - Manually navigate to `/campaigns/create` in address bar
   - Should show campaign creation screen
   - Try other routes

## Expected Behavior

- **At `/campaigns`**: Shows CampaignDashboard
- **At `/campaigns/create`**: Shows CampaignCreation
- **At `/campaigns/campaign/:id`**: Shows CampaignDetail
- **Navigation clicks**: Should navigate within `/campaigns/*` paths

## Troubleshooting

### Routes not matching
- Check browser console for routing errors
- Verify CampaignsRouterAdapter is rendering
- Check if routes are using correct relative paths

### Navigation going to wrong path
- Check if navigate calls are using absolute paths
- May need to update campaigns components to use relative paths
- Or implement navigation interceptor more robustly

### Components not loading
- Check Vite alias resolution (`@campaigns`)
- Verify all dependencies are installed
- Check browser console for import errors

### API calls failing
- Verify campaigns backend is running
- Check proxy configuration in vite.config.js
- Verify API endpoints exist in campaigns backend

## Next Steps

1. Test basic routing and navigation
2. Fix navigation issues if they occur
3. Test API integration
4. Verify all campaigns features work correctly
5. Update campaigns components to use relative paths (if needed)

