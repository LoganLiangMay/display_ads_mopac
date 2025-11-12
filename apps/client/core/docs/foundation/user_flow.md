# Marketing Co-Pilot UI - User Flow Document

**Version:** 1.0  
**Date:** November 9, 2025  
**Team:** Frontend (Matt - Dashboard/Agent, Kieran - Auth, Claudia - Components)  
**Scope:** Dashboard/Agent UI User Flows (Auth handled separately by Kiran)

---

## Overview

This document details all user flows for the Marketing Co-Pilot UI, including step-by-step interactions, UI states, error handling, and edge cases. These flows correspond to the 6 MVP user stories.

---

## User Story 1: Login via Cognito

**Owner:** Kiran (not in dashboard/agent scope)  
**Note:** This flow is documented for reference but implemented by Kiran separately.

### Flow Steps

```
1. User visits app (unauthenticated)
   ↓
2. Redirected to /login
   ↓
3. LoginPage renders (Kiran's work)
   ↓
4. User enters email/password
   ↓
5. Click "Sign In" button
   ↓
6. Cognito authenticates (Kiran's work)
   ↓
7. Token stored in localStorage (Kiran's work)
   ↓
8. useAuthStore.setUser() called (Kiran's work)
   ↓
9. Redirect to /dashboard
   ↓
10. DashboardPage renders (protected route)
```

### UI States

**Initial State:**
- Login form visible
- Email and password fields empty
- "Sign In" button enabled

**Loading State:**
- "Sign In" button disabled
- Loading spinner shown
- Form fields disabled

**Success State:**
- Redirect to dashboard
- Token stored
- User authenticated

**Error State:**
- Error message displayed below form
- Form fields remain filled
- "Sign In" button re-enabled
- User can retry

### Error Scenarios

**Invalid Credentials:**
- Error: "Invalid email or password"
- User can retry immediately

**Network Error:**
- Error: "Unable to connect. Please check your internet connection."
- User can retry

**Token Expired:**
- Auto-refresh handled by Kiran's auth layer
- User redirected to login if refresh fails

---

## User Story 2: View Campaigns Dashboard

**Owner:** Matt  
**Components:** DashboardPage, CampaignTable, MetricsOverview

### Flow Steps

```
1. User lands on /dashboard (authenticated)
   ↓
2. DashboardPage mounts
   ↓
3. CampaignStore.fetchCampaigns() called
   ↓
4. API Client: GET /api/campaigns
   ↓
5. Loading state shown (Spinner component)
   ↓
6. Response received
   ↓
7. CampaignStore.setCampaigns() updates state
   ↓
8. CampaignTable renders with campaigns
   ↓
9. MetricsOverview calculates aggregate metrics
   ↓
10. Sync status indicators shown for each campaign
```

### UI States

**Loading State:**
- Spinner centered on page
- "Loading campaigns..." text
- Table skeleton (optional)

**Success State:**
- Campaign table visible
- All campaigns displayed
- Metrics overview shown
- Sync indicators visible

**Empty State:**
- "No campaigns yet" message
- "Create Campaign" CTA button
- Helpful illustration (optional)

**Error State:**
- Error message displayed
- "Retry" button available
- Error details in console

### Campaign Table Display

**Columns Shown:**
1. Sync Status (icon)
2. Campaign Name
3. Budget (daily/total)
4. Status (active/paused/ended)
5. Spend
6. Impressions
7. Clicks
8. CTR
9. ROAS

**Sorting:**
- Default: Spend (descending)
- Click column header to sort
- Sort indicator (↑/↓) shown
- Sort persists in FilterStore

**Sync Status Indicators:**
- `optimistic` - Clock icon, gray
- `syncing` - Spinner icon, blue, animated
- `synced` - Check icon, green
- `sync_failed` - X icon, red, clickable retry
- `stale` - Warning icon, yellow

### Metrics Overview

**Metrics Calculated:**
- Total Spend (sum of all campaigns)
- Total Conversions (sum)
- Average ROAS (weighted average)
- Active Campaigns (count)

**Display:**
- Card layout
- Large numbers
- Trend indicators (future)

### Edge Cases

**No Campaigns:**
- Empty state shown
- "Create Campaign" CTA

**Stale Data (>5 minutes old):**
- Warning indicator shown
- "Refresh" button available
- Click refresh → refetch campaigns

**Sync Failed Campaigns:**
- Red sync indicator
- Click retry → API call made
- Status updates after retry

**Large Number of Campaigns:**
- Table scrolls
- Pagination (future)
- Virtual scrolling (post-MVP)

---

## User Story 3: Create Campaign Manually

**Owner:** Matt  
**Components:** CreateCampaignModal, CampaignTable

### Flow Steps

```
1. User clicks "Create Campaign" button
   ↓
2. CreateCampaignModal opens
   ↓
3. Form fields visible (name, budget, targeting)
   ↓
4. User fills form
   ↓
5. Form validation runs (on blur/change)
   ↓
6. User clicks "Create" button
   ↓
7. Form validation runs (on submit)
   ↓
8. If valid:
   ↓
9. CampaignStore.addCampaign() [optimistic]
   ↓
10. Campaign appears in table with "optimistic" status
   ↓
11. Modal closes
   ↓
12. API Client: POST /api/campaigns
   ↓
13. After 10s delay:
   ↓
14. CampaignStore.verifyCampaign() called
   ↓
15. API Client: GET /api/campaigns/:id
   ↓
16. Sync status updated to "synced"
```

### Form Fields

**Campaign Name:**
- Required
- Min length: 3 characters
- Max length: 100 characters
- Error: "Campaign name must be between 3 and 100 characters"

**Daily Budget:**
- Optional
- Min: $10
- Max: $10,000
- Error: "Daily budget must be between $10 and $10,000"

**Total Budget:**
- Optional
- Min: $100
- Max: $100,000
- Error: "Total budget must be between $100 and $100,000"

**Status:**
- Default: "active"
- Options: active, paused, ended

**Targeting (Future):**
- Not in MVP
- Placeholder field

### UI States

**Form State:**
- All fields empty
- Submit button disabled until required fields filled
- Field-level validation on blur

**Validation Errors:**
- Error message below field
- Field highlighted in red
- Submit button disabled

**Submitting State:**
- Submit button disabled
- Loading spinner on button
- Form fields disabled

**Success State:**
- Modal closes
- Campaign appears in table (optimistic)
- Success toast notification
- "Campaign created successfully"

**Error State:**
- Error message in modal
- Form remains open
- User can retry or cancel

### Optimistic Update Flow

```
User clicks "Create"
  ↓
Campaign added to store with _syncStatus: 'optimistic'
  ↓
UI updates immediately (campaign appears in table)
  ↓
API call made in background
  ↓
After 10s delay:
  ↓
Verification API call made
  ↓
If successful:
  ↓
Sync status updated to 'synced'
  ↓
Campaign data updated with server response
```

### Error Scenarios

**Validation Error:**
- Field-level error shown
- Submit prevented
- User corrects and retries

**Network Error:**
- Error toast: "Unable to create campaign. Please try again."
- Campaign remains in optimistic state
- Retry button available

**Duplicate Name:**
- Error: "A campaign with this name already exists"
- User changes name and retries

**Server Error (500):**
- Error toast: "Server error. Please try again later."
- Campaign remains in optimistic state
- Retry available

---

## User Story 4: Create Campaign via Agent

**Owner:** Matt  
**Components:** ChatSidebar, MessageList, InputBar, ToolCallDisplay, CampaignTable

### Flow Steps

```
1. User opens agent sidebar (right panel)
   ↓
2. ChatSidebar renders with empty chat
   ↓
3. User types: "Create summer sale campaign with $50/day budget"
   ↓
4. User clicks "Send" or presses Enter
   ↓
5. User message added to chat (AgentStore.addMessage())
   ↓
6. InputBar disabled (processing state)
   ↓
7. Typing indicator shown: "Agent is thinking..."
   ↓
8. API Client: POST /api/agent/execute
   ↓
9. AgentStore.setProcessing(true)
   ↓
10. Response received with tool_call
   ↓
11. Assistant message added to chat with tool_call displayed
   ↓
12. ToolCallDisplay shows expandable JSON
   ↓
13. Campaign created from tool_call result
   ↓
14. CampaignStore.addCampaign() [optimistic]
   ↓
15. Campaign appears in table with "optimistic" status
   ↓
16. Success message in chat: "Campaign created successfully"
   ↓
17. InputBar re-enabled
   ↓
18. After 10s: Campaign verified (same as manual flow)
```

### Chat UI States

**Initial State:**
- Empty chat history
- InputBar enabled
- Quick actions visible

**User Message State:**
- User message appears in chat
- Right-aligned, user styling
- Timestamp shown

**Processing State:**
- Typing indicator: "Agent is thinking..."
- InputBar disabled
- Send button disabled

**Assistant Response State:**
- Assistant message appears
- Left-aligned, assistant styling
- Tool call displayed (expandable)
- Timestamp shown

**Error State:**
- Error message in chat
- Red styling
- Retry button available

### Tool Call Display

**Format:**
- Collapsed by default
- Shows: Tool name, parameters summary
- Expandable to show full JSON
- Click to expand/collapse

**Example Display:**
```
Tool: create_campaign
Parameters: { name: "Summer Sale", budget: { daily: 50 } }
[Click to expand JSON]
```

**Expanded View:**
- Full JSON displayed
- Syntax highlighted (optional)
- Copy button (optional)

### Campaign Creation from Agent

**Flow:**
```
Agent response contains tool_call
  ↓
Tool call parsed: { tool: 'create_campaign', args: {...} }
  ↓
Campaign object created from args
  ↓
CampaignStore.addCampaign() called
  ↓
Campaign appears in table (optimistic)
  ↓
Verification after 10s (same as manual)
```

### Error Scenarios

**Agent Error:**
- Error message in chat
- "I encountered an error. Please try again."
- Retry button available
- User can modify prompt and retry

**Invalid Request:**
- Agent responds: "I couldn't understand that. Could you clarify?"
- User can rephrase

**Network Error:**
- Error: "Unable to reach agent. Please check your connection."
- Retry available

**Tool Execution Failed:**
- Error in tool_call result
- Error message in chat
- Campaign not created
- User can retry with different parameters

---

## User Story 5: Optimize Copy (Copy Refresh)

**Owner:** Matt  
**Components:** CopyRefreshPage, CopyVariants

### Flow Steps

```
1. User navigates to Copy Refresh tab
   ↓
2. CopyRefreshPage renders
   ↓
3. API Client: GET /api/copy-refresh/list
   ↓
4. Campaigns with copy performance displayed
   ↓
5. User selects campaign to optimize
   ↓
6. Current copy displayed
   ↓
7. User clicks "Optimize Copy" button
   ↓
8. Loading state shown
   ↓
9. API Client: POST /api/copy-refresh/optimize
   ↓
10. Response received with optimized variants
   ↓
11. CopyVariants component displays:
    - Current copy
    - Variant 1 (with performance score)
    - Variant 2 (with performance score)
    - Variant 3 (with performance score)
   ↓
12. User selects preferred variant
   ↓
13. User clicks "Apply Variant" button
   ↓
14. API Client: PATCH /api/campaigns/:id
   ↓
15. Campaign updated with new copy
   ↓
16. Success toast: "Copy updated successfully"
   ↓
17. CampaignStore.updateCampaign() called
   ↓
18. UI updates to show new copy
```

### UI States

**Initial State:**
- Campaign list displayed
- Copy performance metrics shown
- "Optimize" button for each campaign

**Loading State:**
- Spinner shown
- "Optimizing copy..." message
- Button disabled

**Variants Displayed:**
- Current copy shown (highlighted)
- 3 optimized variants shown
- Performance scores displayed (e.g., "85% match")
- "Apply" button for each variant

**Success State:**
- Success toast notification
- Campaign updated in store
- New copy displayed
- Variants cleared

**Error State:**
- Error message displayed
- Variants cleared
- User can retry

### Copy Variant Display

**Format:**
```
Current Copy:
[Campaign ad copy text]
Performance: 72% match

Optimized Variants:

Variant 1 (85% match)
[Optimized copy text]
[Apply] button

Variant 2 (82% match)
[Optimized copy text]
[Apply] button

Variant 3 (80% match)
[Optimized copy text]
[Apply] button
```

### Edge Cases

**No Variants Generated:**
- Message: "Unable to generate optimized variants. Please try again."
- Retry available

**Campaign Has No Copy:**
- Message: "This campaign has no copy to optimize."
- Skip this campaign

**Optimization Failed:**
- Error message shown
- User can retry
- Original copy preserved

---

## User Story 6: Generate & View Report

**Owner:** Matt  
**Components:** ReportsPage, ReportGenerator, ReportViewer

### Flow Steps

```
1. User navigates to Reports tab
   ↓
2. ReportsPage renders
   ↓
3. ReportGenerator form visible
   ↓
4. User selects date range (start date, end date)
   ↓
5. User clicks "Generate Report" button
   ↓
6. Form validation runs
   ↓
7. Loading state shown
   ↓
8. API Client: POST /api/reports/generate
   ↓
9. Request body: { startDate, endDate }
   ↓
10. Response received with report data
   ↓
11. ReportViewer displays:
    - Aggregate metrics
    - Top 5 performing campaigns
    - Bottom 5 performing campaigns
    - Charts/graphs (optional)
   ↓
12. User can download report (future)
```

### Form Fields

**Start Date:**
- Required
- Date picker
- Default: 30 days ago
- Validation: Must be before end date

**End Date:**
- Required
- Date picker
- Default: Today
- Validation: Must be after start date

### UI States

**Initial State:**
- Date range form visible
- "Generate Report" button enabled
- No report displayed

**Loading State:**
- Spinner shown
- "Generating report..." message
- Form disabled
- Button disabled

**Report Displayed:**
- ReportViewer component visible
- Metrics displayed
- Top/bottom campaigns listed
- Download button (future)

**Error State:**
- Error message displayed
- Form re-enabled
- User can retry

### Report Content

**Aggregate Metrics:**
- Total Spend
- Total Conversions
- Average ROAS
- Average CTR
- Average CPC

**Top 5 Campaigns:**
- Ranked by ROAS (descending)
- Shows: Name, Spend, Conversions, ROAS

**Bottom 5 Campaigns:**
- Ranked by ROAS (ascending)
- Shows: Name, Spend, Conversions, ROAS

**Visualizations (Future):**
- Spend over time chart
- ROAS trend chart
- Campaign performance comparison

### Edge Cases

**No Data in Date Range:**
- Message: "No data available for selected date range."
- User can select different range

**Invalid Date Range:**
- Error: "Start date must be before end date."
- User corrects dates

**Report Generation Failed:**
- Error message shown
- User can retry
- Previous report remains visible (if any)

---

## Cross-Cutting Flows

### Navigation Flow

```
User clicks nav item
  ↓
React Router navigates
  ↓
Route component renders
  ↓
ProtectedRoute checks auth (Kiran's work)
  ↓
If authenticated: Render component
If not authenticated: Redirect to /login
```

### Error Recovery Flow

```
Error occurs
  ↓
Error caught (try/catch or error boundary)
  ↓
Error state set in store
  ↓
Error UI displayed
  ↓
User sees error message
  ↓
User clicks "Retry" button
  ↓
Action retried
  ↓
If success: Error cleared, normal flow continues
If failure: Error remains, user can retry again
```

### Sync Status Update Flow

```
Campaign created/updated
  ↓
Sync status: 'optimistic'
  ↓
After 10s delay:
  ↓
Verification API call made
  ↓
If successful:
  ↓
Sync status: 'synced'
  ↓
Campaign data updated
  ↓
If failed:
  ↓
Sync status: 'sync_failed'
  ↓
Retry button shown
```

### Stale Data Refresh Flow

```
Data >5 minutes old detected
  ↓
Stale indicator shown
  ↓
"Refresh" button available
  ↓
User clicks refresh
  ↓
API call made
  ↓
Data refreshed
  ↓
Stale indicator cleared
```

---

## User Flow Diagrams

### Complete User Journey (First Time User)

```
1. Visit app → Login (Kiran's work)
2. Dashboard → View campaigns (empty state)
3. Create campaign (manual or agent)
4. Campaign appears in table
5. View campaign details
6. Optimize copy (optional)
7. Generate report (optional)
```

### Expert User Journey (Mike Persona)

```
1. Login (Kiran's work)
2. Dashboard → View all campaigns
3. Filter by status/date range
4. Agent: "Pause all campaigns with ROAS < 2"
5. Agent executes bulk pause
6. View updated campaigns
7. Generate report for date range
8. Review top/bottom performers
```

### Beginner User Journey (Pam Persona)

```
1. Login (Kiran's work)
2. Dashboard → Empty state
3. Agent: "Create a campaign for my summer sale"
4. Agent asks clarifying questions (future)
5. Agent creates campaign
6. Campaign appears in table
7. View campaign performance
8. Agent: "Optimize my ad copy"
9. Copy optimized
10. View improved performance
```

---

## Error Handling in User Flows

### Network Errors

**When:** API call fails (network issue)

**User Experience:**
- Error message displayed
- Retry button available
- User can dismiss error
- Previous state preserved

**Example Messages:**
- "Unable to connect. Please check your internet connection."
- "Request timed out. Please try again."

### Validation Errors

**When:** Form validation fails

**User Experience:**
- Field-level error messages
- Invalid fields highlighted
- Submit prevented
- User corrects and retries

**Example Messages:**
- "Campaign name must be between 3 and 100 characters"
- "Daily budget must be between $10 and $10,000"

### Server Errors

**When:** API returns 500 error

**User Experience:**
- Error message displayed
- Retry button available
- User can try again
- Error logged to console

**Example Messages:**
- "Server error. Please try again later."
- "Something went wrong. Our team has been notified."

### Authentication Errors

**When:** Token expired or invalid

**User Experience:**
- Auto-refresh attempted (Kiran's work)
- If refresh fails: Redirect to login
- User re-authenticates
- Return to previous page (future)

---

## Accessibility in User Flows

### Keyboard Navigation

**Tab Order:**
- Login form fields
- Navigation items
- Table rows
- Modal buttons
- Chat input

**Keyboard Shortcuts:**
- Enter: Submit form / Send message
- Escape: Close modal
- Tab: Navigate forward
- Shift+Tab: Navigate backward

### Screen Reader Support

**ARIA Labels:**
- All buttons have aria-label
- Form fields have aria-label
- Table has aria-label
- Loading states have aria-live

**Focus Management:**
- Focus moves to modal on open
- Focus returns on modal close
- Focus visible on all interactive elements

---

## Performance Considerations in User Flows

### Loading States

**When:** API calls in progress

**User Experience:**
- Spinner shown
- Loading message displayed
- Previous content remains visible (if applicable)
- User can cancel (if applicable)

### Optimistic Updates

**When:** User creates/updates campaign

**User Experience:**
- UI updates immediately
- Campaign appears in table
- Sync indicator shows "optimistic"
- Verification happens in background
- Status updates after verification

### Large Data Sets

**When:** Many campaigns (>100)

**User Experience:**
- Table scrolls
- Pagination (future)
- Virtual scrolling (post-MVP)
- Loading states for data fetching

---

## References

- **PRD:** `/docs/foundation/prd_dashboard_agent.md`
- **Architecture:** `/docs/foundation/architecture.md`
- **Project Overview:** `/docs/foundation/project_overview_dashboard_agent.md`

---

**Document Version:** 1.0  
**Last Updated:** November 9, 2025  
**Status:** Ready for Development

