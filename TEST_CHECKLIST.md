# Browser Testing Checklist

## Prerequisites
- ✅ Development server running on http://localhost:5173
- ✅ MSW mocks enabled (VITE_USE_MOCKS=true)
- ✅ Browser console open to check for errors

## Core Functionality Tests

### 1. Application Loads
- [ ] **Test**: Open http://localhost:5173
- [ ] **Expected**: Application loads without errors
- [ ] **Check**: No red errors in browser console
- [ ] **Check**: MSW worker started message in console
- [ ] **Check**: Dashboard page displays

### 2. Dashboard Page
- [ ] **Test**: Navigate to Dashboard (/dashboard)
- [ ] **Expected**: 
  - Page title "Dashboard" visible
  - Metrics overview cards display (Total Spend, Impressions, Clicks, etc.)
  - Campaign table displays with 13 mock campaigns
  - "Create Campaign" button visible
  - "Refresh" button visible
- [ ] **Check**: All campaigns have sync status indicators
- [ ] **Check**: Table columns: Status, Name, Budget, Status, Spend, Impressions, Clicks, CTR, ROAS, Actions

### 3. Campaign Table Functionality
- [ ] **Test**: Click on a campaign row
- [ ] **Expected**: Navigates to campaign detail page
- [ ] **Test**: Click column headers to sort
- [ ] **Expected**: Table sorts by that column
- [ ] **Test**: Click "Edit" button on a campaign
- [ ] **Expected**: Edit modal opens with pre-filled data
- [ ] **Test**: Click "Delete" button on a campaign
- [ ] **Expected**: Confirmation dialog appears, then campaign removed from table

### 4. Create Campaign Modal
- [ ] **Test**: Click "Create Campaign" button
- [ ] **Expected**: Modal opens with form fields
- [ ] **Test**: Fill form with valid data:
  - Name: "Test Campaign"
  - Daily Budget: 50
  - Total Budget: 1000
  - Status: Active
- [ ] **Expected**: Form validates correctly
- [ ] **Test**: Submit form
- [ ] **Expected**: 
  - Modal closes
  - Campaign appears in table immediately (optimistic update)
  - Toast notification shows success
  - Campaign has "optimistic" sync status
  - After ~5 seconds, sync status changes to "synced"

### 5. Edit Campaign Modal
- [ ] **Test**: Click "Edit" on any campaign
- [ ] **Expected**: Modal opens with campaign data pre-filled
- [ ] **Test**: Change campaign name and budget
- [ ] **Expected**: Form updates correctly
- [ ] **Test**: Submit changes
- [ ] **Expected**: 
  - Modal closes
  - Campaign updates in table
  - Toast notification shows success

### 6. Campaign Detail Page
- [ ] **Test**: Click on a campaign row
- [ ] **Expected**: Navigate to `/campaigns/:id`
- [ ] **Expected**: 
  - Campaign name displayed
  - Sync status indicator visible
  - Budget information card
  - Performance metrics card
  - "Edit Campaign" button visible
  - "Back to Dashboard" button works
- [ ] **Test**: Click "Edit Campaign"
- [ ] **Expected**: Edit modal opens

### 7. Agent Chat Sidebar
- [ ] **Test**: Check right sidebar
- [ ] **Expected**: 
  - "Agent Chat" header visible
  - Quick Actions visible (if no messages)
  - Input bar at bottom
- [ ] **Test**: Click a Quick Action button
- [ ] **Expected**: Message sent to agent
- [ ] **Test**: Type a message and send
- [ ] **Expected**: 
  - Message appears in chat
  - "Agent is thinking..." indicator shows
  - Agent response appears
  - Tool calls displayed (if any)

### 8. Agent Campaign Creation
- [ ] **Test**: Send message: "Create a summer sale campaign with $50/day budget"
- [ ] **Expected**: 
  - Agent processes request
  - Tool call displayed for campaign creation
  - Campaign appears in dashboard table
  - Campaign marked as created by agent

### 9. Reports Page
- [ ] **Test**: Navigate to Reports (/reports)
- [ ] **Expected**: 
  - Page title "Reports" visible
  - Date range inputs (defaults to last 30 days)
  - "Generate Report" button
- [ ] **Test**: Click "Generate Report"
- [ ] **Expected**: 
  - Loading spinner shows
  - Report displays with:
    - Aggregate metrics (Total Spend, Conversions, Avg ROAS, etc.)
    - Top 5 performing campaigns
    - Bottom 5 performing campaigns

### 10. Copy Refresh Page
- [ ] **Test**: Navigate to Copy Refresh (/copy-refresh)
- [ ] **Expected**: 
  - Page title "Copy Refresh" visible
  - Active campaigns list on left
  - "Optimized Variants" section on right
- [ ] **Test**: Click "Optimize" on a campaign
- [ ] **Expected**: 
  - Loading state shows
  - Variants appear with scores
  - "Apply" buttons for each variant
- [ ] **Test**: Click "Apply" on a variant
- [ ] **Expected**: 
  - Toast notification shows success
  - Campaign copy updated

### 11. Ad Fraud Page
- [ ] **Test**: Navigate to Ad Fraud (/ad-fraud)
- [ ] **Expected**: Page loads (placeholder content)

### 12. Navigation
- [ ] **Test**: Click navigation items in sidebar
- [ ] **Expected**: 
  - Dashboard → /dashboard
  - Campaigns → /campaigns
  - Copy Refresh → /copy-refresh
  - Ad Fraud → /ad-fraud
  - Reports → /reports
- [ ] **Test**: Active route highlighted in navigation

### 13. Error Handling
- [ ] **Test**: Open browser console, run: `localStorage.setItem('MSW_ERROR_SCENARIO', 'network_error')`
- [ ] **Test**: Refresh page or trigger API call
- [ ] **Expected**: Network error handled gracefully
- [ ] **Test**: Set error scenario to 'unauthorized'
- [ ] **Expected**: 401 error handled gracefully
- [ ] **Test**: Set error scenario to 'none' to reset

### 14. Loading States
- [ ] **Test**: Trigger various API calls
- [ ] **Expected**: Loading spinners show during requests
- [ ] **Test**: Check dashboard refresh
- [ ] **Expected**: Loading state shows while fetching

### 15. Toast Notifications
- [ ] **Test**: Create, edit, delete campaigns
- [ ] **Expected**: Success/error toasts appear
- [ ] **Test**: Toasts auto-dismiss after 5 seconds
- [ ] **Expected**: Toasts disappear automatically

### 16. Responsive Design
- [ ] **Test**: Resize browser window
- [ ] **Expected**: Layout adapts (desktop-first, but should work on tablet)

## Known Issues to Check
- [ ] Check browser console for any warnings
- [ ] Verify all images/icons load correctly
- [ ] Check that modals close on backdrop click
- [ ] Verify ESC key closes modals
- [ ] Check that form validation works correctly

## Browser Compatibility
- [ ] Test in Chrome/Edge
- [ ] Test in Firefox
- [ ] Test in Safari (if available)

## Performance Checks
- [ ] Initial page load < 3 seconds
- [ ] API responses feel responsive
- [ ] No lag when scrolling campaign table
- [ ] Smooth transitions/animations

