# Marketing Co-Pilot UI - Product Requirements Document
**Version:** 1.0  
**Date:** November 9, 2025  
**Team:** Frontend (Matt - Dashboard/Agent, Kieran - Auth, Claudia - Components)  
**Note:** This PRD covers dashboard/agent UI (Matt's responsibility). Auth implementation (Cognito, LoginPage, ProtectedRoute, useAuthStore) is handled by Kieran separately.  
**Deadline:** Wednesday Nov 13 (MVP Demo) | Friday Nov 15 (Integration)

---

## Executive Summary

Build a dual-mode marketing platform UI that serves both beginner marketers (Pam) and expert agency users (Mike) with **manual controls** AND **AI automation**. The interface is "Canva for Google Ads" — a familiar dashboard experience augmented by an AI agent sidebar.

### Success Criteria
- ✅ All 6 user stories work manually by Friday
- ✅ Agent can execute at least 2 automated flows (campaign creation, report generation)
- ✅ Zero crashes, clean error states, professional loading UX
- ✅ Ready for 15 customer onboarding on Monday

---

## Environment Setup Guide

### Prerequisites
- **Node.js**: Version 20+ (check with `node --version`)
- **npm**: Version 10+ (check with `npm --version`)
- **Git**: Latest version
- **AWS CLI**: Configured (for Cognito credentials - optional for local dev)

### Initial Setup (First Time)

```bash
# 1. Clone repository
git clone <repository-url>
cd marin-client

# 2. Install dependencies
npm install

# 3. Copy environment template
cp .env.example .env

# 4. Get credentials from Jason (Slack: #mcp-credentials)
# Add to .env file:
# VITE_COGNITO_USER_POOL_ID=<from Jason>
# VITE_COGNITO_CLIENT_ID=<from Jason>
# VITE_API_BASE=<from Jason>

# 5. Start development server
npm run dev

# 6. Open browser
# http://localhost:5173
```

### Environment Variables (`.env`)

```bash
# API Configuration
VITE_API_BASE=http://localhost:3000/api
VITE_USE_MOCKS=true  # Set to false when integrating with real API

# AWS Cognito (Get from Jason by Monday 8 AM)
VITE_AWS_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=us-east-1_xxxxx
VITE_COGNITO_CLIENT_ID=xxxxx

# Feature Flags
VITE_ENABLE_AGENT=true
VITE_ENABLE_LOGS=true
```

### Dependency Versions (Locked)

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "zustand": "^4.4.7",
    "aws-amplify": "^6.0.0",
    "@tanstack/react-table": "^8.10.0",
    "msw": "^2.0.0",
    "lucide-react": "^0.294.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react-swc": "^3.5.0",
    "vite": "^5.0.0",
    "tailwindcss": "^3.3.6",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32"
  }
}
```

**Note:** Use exact versions above to ensure consistency across team.

### Common Issues

**Issue:** `npm install` fails
- **Solution:** Delete `node_modules` and `package-lock.json`, then `npm install` again

**Issue:** MSW not intercepting requests
- **Solution:** Check `VITE_USE_MOCKS=true` in `.env`, restart dev server

**Issue:** Cognito auth fails
- **Solution:** Verify credentials in `.env`, check AWS region matches

**Issue:** Port 5173 already in use
- **Solution:** Change port in `vite.config.js` or kill process: `lsof -ti:5173 | xargs kill`

### Quick Start Script

Add to `package.json`:

```json
{
  "scripts": {
    "setup": "npm install && cp .env.example .env && echo '✅ Setup complete! Edit .env with credentials, then run: npm run dev'",
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext .js,.jsx",
    "format": "prettier --write src"
  }
}
```

**Usage:**

```bash
git clone <repo>
cd marin-client
npm run setup  # One command setup
# Edit .env with credentials
npm run dev
```

**Impact:** Saves 5 minutes per developer on first setup.

---

## Troubleshooting Decision Tree

### Problem: Component Not Rendering

**Decision Tree:**
1. ✅ Check browser console for errors
2. ✅ Check React DevTools for component hierarchy
3. ✅ Check if data is in Zustand store (use Zustand DevTools)
4. ✅ Check if MSW is intercepting request (Network tab should show "mocked" badge)
5. ✅ Check if component is wrapped in correct layout/route
6. ❓ Ask in `#mcp-frontend` Slack channel

### Problem: API Call Failing

**Decision Tree:**
1. ✅ Check Network tab - is request being made?
2. ✅ Check MSW console logs - is handler matching?
3. ✅ Check `VITE_USE_MOCKS` env variable (should be `true` for local dev)
4. ✅ Check auth token in localStorage (should exist after login)
5. ✅ Check error scenario is not enabled (`localStorage.getItem('MSW_ERROR_SCENARIO')`)
6. ❓ Ask in `#mcp-frontend` Slack channel

### Problem: Merge Conflict

**Decision Tree:**
1. ✅ Check if conflict is in common file (indicates architecture issue)
2. ✅ If yes: Coordinate with teammate in Slack, decide on approach
3. ✅ If no: Resolve locally (keep your changes + theirs, test thoroughly)
4. ✅ Test after resolving (run `npm run dev`, check affected features)
5. ✅ Push immediately after resolving (don't leave conflicts hanging)

### Problem: Blocked by Backend

**Decision Tree:**
1. ✅ Check if you can continue with MSW mocks
2. ✅ If yes: Continue development, swap endpoint later (Friday)
3. ✅ If no: Document assumption in PRD, escalate to Ash
4. ✅ Don't wait >1 hour without escalating
5. ✅ Use error scenarios to test error handling

### Problem: MSW Not Intercepting Requests

**Decision Tree:**
1. ✅ Check `VITE_USE_MOCKS=true` in `.env`
2. ✅ Restart dev server (`npm run dev`)
3. ✅ Check browser console for MSW initialization message
4. ✅ Check Network tab - requests should show "mocked" badge
5. ✅ Verify `mocks/browser.js` is imported in `main.jsx`
6. ❓ Check MSW version matches `package.json`

### Problem: Auth Not Working

**Decision Tree:**
1. ✅ Check Cognito credentials in `.env` (correct User Pool ID + Client ID)
2. ✅ Check AWS region matches credentials
3. ✅ Check browser console for Cognito errors
4. ✅ Verify token is stored in localStorage after login
5. ✅ Check token expiration (should auto-refresh)
6. ❓ Ask Kieran or Jason in Slack

### Problem: State Not Persisting

**Decision Tree:**
1. ✅ Check if store uses `persist` middleware (should persist to localStorage)
2. ✅ Check localStorage for store data (DevTools → Application → Local Storage)
3. ✅ Check if store is resetting on page reload (should persist)
4. ✅ Verify Zustand persist config is correct
5. ❓ Check browser console for persist errors

---

## Architecture Overview

### System Layers
```
┌─────────────────────────────────────────────┐
│  React Frontend (Vite + SWC)                │
│  ├─ Auth Layer (Cognito + Amplify)          │
│  ├─ Manual UI (Center Panel)                │
│  ├─ Agent UI (Right Sidebar)                │
│  └─ State Management (Zustand)              │
└─────────────────────────────────────────────┘
              ↓ Bearer Token
┌─────────────────────────────────────────────┐
│  AWS API Gateway                             │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│  Main API (Orchestration)                    │
│  ├─ /api/campaigns                          │
│  ├─ /api/copy-refresh/optimize              │
│  ├─ /api/ad-fraud/analyze                   │
│  ├─ /api/reports/generate                   │
│  └─ /api/agent/execute                      │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│  Services → Dispatcher → Google Ads API      │
│  Redis Cache (5min TTL)                     │
│  DynamoDB (Persistent)                      │
└─────────────────────────────────────────────┘
```

### Key Architectural Decisions
| Decision | Value | Rationale |
|----------|-------|-----------|
| **Agent Response** | Full JSON (no streaming) | No WebSockets/SSE in MVP; simulate progress client-side |
| **API Structure** | Service-specific routes under Main API | UI never calls services directly |
| **Auth Flow** | Cognito Bearer tokens via Amplify | API Gateway validates JWT |
| **Data Models** | Frontend-defined provisional schemas | Backend conforms to UI contracts |
| **Service Integration** | All calls through Main API | Centralized orchestration |
| **Mocking Strategy** | MSW (Mock Service Worker) | In-browser mock API for autonomy |
| **UI Library** | shadcn/ui + Tailwind CSS | Speed + flexibility |
| **State Management** | Zustand (multiple slices) | Clean separation, easy persistence |

---

## Core User Flows

### The 6 User Stories (MVP Requirements)

#### 1. Login via Cognito
```
User enters email/password
  → Cognito authentication
  → Store Bearer token
  → Redirect to Dashboard
```

#### 2. View Campaigns Dashboard
```
User lands on Dashboard
  → Fetch /api/campaigns
  → Display table with: Name, Budget, Status, Spend, Impressions, Clicks
  → Show sync status indicators
```

#### 3. Create Campaign Manually
```
User clicks "Create Campaign"
  → Modal opens with form fields
  → User fills: name, budget, targeting
  → POST /api/campaigns
  → Optimistic update to table
  → Verify after 10s
```

#### 4. Create Campaign via Agent
```
User types: "Create summer sale campaign with $50/day budget"
  → POST /api/agent/execute
  → Agent returns tool_call response
  → Display tool execution in chat
  → Optimistic update to table
  → Verify after 10s
```

#### 5. Optimize Copy (Copy Refresh)
```
User navigates to Copy Refresh tab
  → Displays campaigns with copy performance
  → User selects campaign
  → POST /api/copy-refresh/optimize
  → Shows optimized variants
  → User approves → updates campaign
```

#### 6. Generate & View Report

#### 7. View Activity Logs (NEW)
**User:** Mike (Agency) & Pam (Small Business)  
**Goal:** Understand what the AI agent did and why, troubleshoot issues, and maintain control  
**Flow:**
1. User navigates to "Log" tab in dashboard
2. Sees chronological timeline of all actions (AI + manual)
3. For AI actions, sees reasoning ("Why did it pause my campaign?")
4. Can filter by actor (Agent/User), action type, date range
5. Can expand entries to see full context (before/after, metrics, expected impact)
6. Can undo AI actions with one click
7. Can export logs for client reporting

**Key Features:**
- **Transparency:** Every AI action shows human-readable reasoning
- **Trust Building:** Shows expected impact + actual outcome (24h later)
- **Control:** Undo button on every AI action
- **Troubleshooting:** Before/after state comparison, related events
- **Learning:** Users see AI logic and improve their own skills

#### 8. Campaign Builder - Multi-Step Wizard (NEW)
**User:** Mike (Agency) & Pam (Small Business)  
**Goal:** Create campaigns through a guided, step-by-step wizard with AI assistance  
**Flow:**
1. User clicks "Create Campaign" → Opens Campaign Builder wizard
2. Progress through 11 steps with progress bar showing completion
3. Each step validates before allowing "Next"
4. Can save draft at any time
5. Can go back to previous steps
6. Final step shows preview before launching
7. Launch creates campaign and redirects to dashboard

**11-Step Flow:**

**Step 1: Objective**
- Choose primary campaign objective
- Options: Drive Sales, Website Traffic, Phone Calls, Generate Leads, Brand Awareness, Get Sign-ups
- Each option shows icon and description
- Selection determines recommended campaign type

**Step 2: Type**
- Select campaign type (Search, Display, Video, Shopping, etc.)
- Based on objective, system recommends "Search Campaign"
- Shows benefits and features of selected type
- Continue button appears after selection

**Step 3: Expected Outcomes**
- Select outcome types to track
- Options: Web Traffic, Phone Calls
- Can select multiple
- Note: "These are expectations only and will help you measure campaign success. They don't affect how your campaign runs."

**Step 4: Name**
- Enter campaign name (required)
- Character limit: 100 characters
- Character counter: "0/100"
- Placeholder: "e.g., Spring Sale 2025 - Search Campaign"
- Helper text: "Use a name that helps you identify this campaign later"
- Naming best practices shown in blue info box:
  - Include the objective or product
  - Add time period if seasonal
  - Keep it clear and searchable
  - Avoid special characters

**Step 5: Bidding**
- Choose bidding strategy
- Options:
  - Maximize Conversions (Recommended) - Automatically set bids to help get the most conversions within your budget
  - Maximize Conversion Value - Get the most conversion value within your budget
  - Maximize Clicks - Get as many clicks as possible within your budget (Price-per-click)
  - Target Impression Share - Show your ad in a certain percentage of eligible auctions
- Selected option shows blue border and filled radio button
- Recommended option shows green "Recommended" tag

**Step 6: Customer Acquisition**
- Choose how to target new vs. existing customers
- Options:
  - Bid Equally for All Customers - Treat new and existing customers the same when bidding
  - Only Pay for New Customers (Recommended) - Optimize bids to prioritize acquiring customers who haven't purchased before
  - Prioritize New Customers - Bid more aggressively for new customers while still targeting existing ones
- Blue note box explains new customer acquisition benefits
- Requires conversion tracking for new customer identification

**Step 7: URL**
- Enter landing URL (Final URL)
- Placeholder: "https://www.example.com"
- Description: "This is the page customers will land on when they click your ad"
- "How it works" section explains AI keyword generation:
  1. Enter your website URL
  2. Generate or write a description of your product/service
  3. Click "Generate Keywords with AI" to create relevant keywords
  4. Review and edit keywords on the next page
- "Skip AI Generation" button available
- AI can analyze URL and generate keywords automatically

**Step 8: Keywords**
- Review and edit keywords
- Shows "Landing URL" section (from previous step)
- "Add Keywords Manually" section:
  - Input field with placeholder: "e.g., digital marketing services"
  - "Add" button to add keywords
- "Keyword Best Practices" blue info box:
  - Think like your customers - what would they search for?
  - Include both broad terms (e.g., "software") and specific ones (e.g., "project management software")
  - Add location-based keywords if relevant (e.g., "plumber in Chicago")
  - Aim for 10-20 keywords to start
- Can add keywords manually or use AI-generated keywords from URL

**Step 9: Ad**
- Create ad copy (headlines and descriptions)
- Subtitle: "Write compelling ad copy or let AI generate it for you"
- **AI Ad Generation Section (Purple Box):**
  - Label: "AI Ad Generation" with star icon
  - "RECOMMENDED" tag
  - Description: "Let AI create headlines and descriptions based on your product description and keywords. You'll get 15 headlines and 4 descriptions that you can edit."
  - "Generate with AI" button
- **Headlines Section:**
  - Title: "Headlines (3-15 required)"
  - "+ Add" button
  - Counter: "0/15 headlines • Aim for at least 10 for best performance"
  - Input fields for Headline 1, 2, 3... (up to 15)
  - Character counter per headline: "0/30"
- **Live Preview Section (Right Column):**
  - Shows how ad will look
  - Displays: "Ad • example.com", headline (blue, underlined), description
  - Note: "Your ad will automatically mix and match headlines and descriptions to create different variations"
- **Ad Strength Indicator:**
  - Shows "Ad Strength" with status (Poor/Fair/Good/Excellent)
  - Red pill for "Poor", improves as more headlines added

**Step 10: Budget**
- Select average daily budget
- Instruction: "Select the average you want to spend each day"
- Radio button options:
  - $1.20
  - $1.00 (Recommended) - Shows blue radio button selected
  - $0.80
  - Set custom budget
- Selected option expands to show details:
  - "Average daily budget" heading
  - Metrics: Weekly conv., Cost / Conv., Weekly cost
  - Recommendation explanation: "Recommended because of your campaign settings, such as bidding, targeting, keywords and ads, as well as the budgets of similar advertisers."
- Can expand/collapse each option to see details

**Step 11: Preview**
- Review all campaign details before launching
- Subtitle: "Review your campaign details before launching"
- "Ready to Launch" button in top right
- Shows all sections in collapsible format:
  - Campaign Type (Search) - Shows "Search" with edit icon
  - Campaign Objective & Type - Shows Objective (empty) and Campaign Type (Search) with edit icon
  - Headlines section - Shows "Add more headlines" warning if 0 headlines (1 of 4)
  - Warning: "You have 0 headlines. Adding more (up to 15) can improve ad performance by 10-15%"
  - "Add Headlines" button
- Can edit any section by clicking edit icon
- "Save Draft" button in header (available throughout wizard)
- Final launch creates campaign and redirects to dashboard

**Bulk Operations:**

**Bulk Create:**
- Select multiple campaigns from table
- Click "Bulk Create" or "Duplicate" action
- Opens wizard with pre-filled data from selected campaigns
- Can modify fields before creating
- Creates all campaigns in batch

**Bulk Edit:**
- Select multiple campaigns from table
- Click "Bulk Edit" action
- Opens modal with common fields (budget, status, targeting)
- Changes apply to all selected campaigns
- Shows preview of changes before applying

**Bulk Delete:**
- Select multiple campaigns from table
- Click "Delete" action
- Confirmation modal shows count: "Are you sure you want to delete X campaigns?"
- Lists campaign names
- Deletes all selected campaigns
- Shows success/error toast

**Key Features:**
- **Guided Experience:** Step-by-step wizard prevents errors
- **AI Assistance:** AI generates keywords and ad copy based on URL/product description
- **Draft Saving:** Can save progress at any step
- **Validation:** Each step validates before allowing next step
- **Recommendations:** System recommends optimal settings based on selections
- **Live Preview:** See how ad will look as you create it
- **Ad Strength:** Real-time feedback on ad quality
- **Bulk Operations:** Create, edit, or delete multiple campaigns at once

**Success Criteria:**
- Users can create campaigns through guided wizard without errors
- AI assistance reduces time to create campaign by 50%
- Draft saving allows users to resume later
- Bulk operations save time for agency users managing multiple campaigns

---

## Summary

I've successfully added the **Campaign Builder - Multi-Step Wizard** feature to both the PRD and dev checklist. Here's what was documented:

### PRD Updates:
1. **New User Story #8**: Campaign Builder - Multi-Step Wizard
   - Complete 11-step flow documentation
   - Detailed description of each step (Objective → Type → Expected Outcomes → Name → Bidding → Customer Acquisition → URL → Keywords → Ad → Budget → Preview)
   - Bulk operations (Create, Edit, Delete)
   - AI integration points (keyword generation, ad copy generation)
   - Success criteria

2. **Component Structure**: Added documentation for the wizard architecture

### Dev Checklist Updates:
1. **New Supermodule 19**: Campaign Builder - Multi-Step Wizard
   - **45 new tasks (Tasks 246-290)** organized into 9 modules:
     - Module 19.1: Core Wizard Infrastructure (Tasks 246-249)
     - Module 19.2: Step Components Steps 1-6 (Tasks 250-255)
     - Module 19.3: Step Components Steps 7-9 with AI Integration (Tasks 256-262)
     - Module 19.4: Step Components Steps 10-11 (Tasks 263-264)
     - Module 19.5: Wizard Navigation & Validation (Tasks 265-267)
     - Module 19.6: Campaign Launch & Integration (Tasks 268-270)
     - Module 19.7: Bulk Operations (Tasks 271-276)
     - Module 19.8: Testing & Polish (Tasks 277-285)
     - Module 19.9: Integration with Existing Features (Tasks 286-290)

2. **Updated totals**: Total tasks increased from 245 to 290

### Key Features Documented:
- ✅ 11-step wizard with progress tracking
- ✅ AI keyword generation from URL
- ✅ AI ad copy generation (15 headlines + 4 descriptions)
- ✅ Live preview of ad
- ✅ Ad strength indicator
- ✅ Draft saving functionality
- ✅ Step-by-step validation
- ✅ Bulk create, edit, and delete operations
- ✅ Integration with existing dashboard and agent chat

**Ready for your review and confirmation before implementation!**

---

## UI Component Hierarchy

### Directory Structure
```
/src
  /common                    # Shared components (Claudia's domain)
    - Button.jsx
    - Input.jsx
    - DataTable.jsx
    - LoadingSpinner.jsx
    - ErrorState.jsx
    - Modal.jsx
    - Toast.jsx
    - MetricCard.jsx
    - Nav.jsx
    - StateIndicator.jsx
  
  /auth                      # Kieran's focus (not in dashboard/agent scope)
    - AuthContext.jsx        # Created by Kiran
    - CognitoConfig.js       # Created by Kiran
    - ProtectedRoute.jsx     # Created by Kiran (imported by dashboard routing)
    - tokenManager.js        # Created by Kiran
    - LoginPage.jsx          # Created by Kiran
  
  /api                       # API client layer
    - client.js              # Base fetch wrapper
    - campaigns.js           # Campaign endpoints
    - agent.js               # Agent endpoints
    - reports.js             # Reports endpoints
    - endpoints.js           # URL constants
  
  /mocks                     # MSW mocks
    - handlers.js            # API route handlers
    - data.js                # Mock data fixtures
    - browser.js             # MSW setup
  
  /stores                    # Zustand stores
    - useAuthStore.js        # Created by Kiran (dashboard imports but doesn't create)
    - useCampaignStore.js
    - useAgentStore.js
    - useUIStore.js
    - useFilterStore.js
  
  /manual                    # Matt's primary focus
    /dashboard
      - DashboardPage.jsx
      - CampaignTable.jsx
      - CreateCampaignModal.jsx
      - EditCampaignModal.jsx
      - MetricsOverview.jsx
    /copy-refresh
      - CopyRefreshPage.jsx
      - CopyVariants.jsx
    /ad-fraud
      - AdFraudPage.jsx
      - FraudMetrics.jsx
    /reports
      - ReportsPage.jsx
      - ReportGenerator.jsx
      - ReportViewer.jsx
    /logs
      - LogsPage.jsx
      - LogTable.jsx
  
  /chat                      # Matt's secondary focus
    - ChatSidebar.jsx
    - MessageList.jsx
    - Message.jsx
    - InputBar.jsx
    - ToolCallDisplay.jsx
    - QuickActions.jsx
  
  /layouts
    - AppLayout.jsx          # Main layout with nav + content + agent
    - AuthLayout.jsx         # Login/signup layout
  
  App.jsx
  main.jsx
```

---

## State Management (Zustand)

### Store Architecture: Multiple Slices

#### 1. Auth Store - *Kiran's Work*

**Note:** This store is created by Kiran. The dashboard/agent UI imports and uses it but does not implement it.

```javascript
export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  
  setUser: (user, token) => set({ 
    user, 
    token, 
    isAuthenticated: true 
  }),
  
  logout: () => set({ 
    user: null, 
    token: null, 
    isAuthenticated: false 
  })
}))
```

#### 2. Campaign Store
```javascript
export const useCampaignStore = create((set, get) => ({
  campaigns: [],
  loading: false,
  error: null,
  lastSync: null,
  
  setCampaigns: (campaigns) => set({ 
    campaigns, 
    lastSync: new Date().toISOString() 
  }),
  
  addCampaign: (campaign) => set((state) => ({
    campaigns: [...state.campaigns, {
      ...campaign,
      _syncStatus: 'optimistic',
      _createdBy: campaign._createdBy || 'manual'
    }]
  })),
  
  updateCampaign: (id, updates) => set((state) => ({
    campaigns: state.campaigns.map(c => 
      c.id === id ? { ...c, ...updates } : c
    )
  })),
  
  removeCampaign: (id) => set((state) => ({
    campaigns: state.campaigns.filter(c => c.id !== id)
  })),
  
  // Sync status management
  setSyncStatus: (id, status) => set((state) => ({
    campaigns: state.campaigns.map(c =>
      c.id === id ? { ...c, _syncStatus: status } : c
    )
  }))
}))
```

#### 3. Agent Store
```javascript
export const useAgentStore = create((set) => ({
  chatHistory: [],
  isProcessing: false,
  recentActions: [], // Last 50 actions for logs display
  activeOperations: [], // Campaign IDs being modified
  
  addMessage: (message) => set((state) => ({
    chatHistory: [...state.chatHistory, {
      ...message,
      timestamp: new Date().toISOString()
    }]
  })),
  
  addAction: (action) => set((state) => ({
    recentActions: [action, ...state.recentActions].slice(0, 50)
  })),
  
  setProcessing: (isProcessing) => set({ isProcessing }),
  
  markOperationActive: (campaignId) => set((state) => ({
    activeOperations: [...state.activeOperations, campaignId]
  })),
  
  markOperationComplete: (campaignId) => set((state) => ({
    activeOperations: state.activeOperations.filter(id => id !== campaignId)
  }))
}))
```

#### 4. UI Store
```javascript
export const useUIStore = create(
  persist(
    (set) => ({
      activeTab: 'dashboard',
      sidebarCollapsed: false,
      
      setActiveTab: (tab) => set({ activeTab: tab }),
      toggleSidebar: () => set((state) => ({ 
        sidebarCollapsed: !state.sidebarCollapsed 
      }))
    }),
    { name: 'mcp-ui' }
  )
)
```

#### 5. Filter Store (Persisted)
```javascript
export const useFilterStore = create(
  persist(
    (set) => ({
      dateRange: '7d',
      status: 'all',
      budgetRange: [0, 10000],
      sortBy: 'spend',
      sortOrder: 'desc',
      searchTerm: '', // Not persisted
      
      setDateRange: (range) => set({ dateRange: range }),
      setStatus: (status) => set({ status }),
      setBudgetRange: (range) => set({ budgetRange: range }),
      setSortBy: (field) => set({ sortBy: field }),
      setSearchTerm: (term) => set({ searchTerm: term }),
      
      reset: () => set({
        dateRange: '7d',
        status: 'all',
        budgetRange: [0, 10000],
        sortBy: 'spend',
        sortOrder: 'desc',
        searchTerm: ''
      })
    }),
    { 
      name: 'mcp-filters',
      partialize: (state) => {
        // Don't persist searchTerm
        const { searchTerm, ...rest } = state
        return rest
      }
    }
  )
)
```

---

## Data Models

### Campaign
```typescript
interface Campaign {
  // Core fields
  id: string
  name: string
  budget: {
    daily?: number
    total?: number
  }
  status: 'active' | 'paused' | 'ended'
  
  // Metrics
  spend: number
  impressions: number
  clicks: number
  conversions: number
  ctr: number        // Click-through rate
  cpc: number        // Cost per click
  roas: number       // Return on ad spend
  
  // Sync metadata
  _version?: number
  _syncStatus?: 'optimistic' | 'syncing' | 'synced' | 'sync_failed' | 'stale'
  _lastSync?: string // ISO timestamp
  _createdBy?: 'manual' | 'agent'
  _createdAt: string
  _updatedAt: string
  
  // Google Ads specific
  googleAdsId?: string
  targetingCriteria?: {
    locations?: string[]
    ageRange?: string
    keywords?: string[]
  }
}
```

### Ad
```typescript
interface Ad {
  id: string
  campaignId: string
  headline: string
  description: string
  imageUrl?: string
  cta?: string
  status: 'active' | 'paused'
  
  metrics: {
    impressions: number
    clicks: number
    ctr: number
  }
  
  _createdAt: string
  _updatedAt: string
}
```

### Report
```typescript
interface Report {
  id: string
  title: string
  dateRange: {
    start: string // ISO date
    end: string
  }
  
  metrics: {
    totalSpend: number
    totalConversions: number
    avgRoas: number
    avgCtr: number
  }
  
  topCampaigns: Array<{
    id: string
    name: string
    roas: number
    conversions: number
  }>
  
  bottomCampaigns: Array<{
    id: string
    name: string
    roas: number
    spend: number
  }>
  
  createdAt: string
  createdBy: 'manual' | 'agent'
}
```

### Agent Tool Call
```typescript
interface ToolCall {
  tool_name: string
  input: Record<string, any>
  output: Record<string, any>
  metadata: {
    duration_ms: number
    timestamp: string
    status: 'success' | 'error'
  }
}
```

### Agent Response
```typescript
interface AgentResponse {
  message: string
  tool_calls: ToolCall[]
  campaign?: Campaign // If campaign was created/modified
  error?: {
    code: string
    message: string
  }
}
```

### Log Entry

```typescript
interface LogEntry {
  // Identity
  id: string
  timestamp: string
  actor: 'agent' | 'user' | 'system'
  actorName: string // "AI Agent" or "Matt" or "Google Ads API"
  
  // Action
  action: 'campaign_created' | 'campaign_paused' | 'budget_changed' | 
          'ad_created' | 'targeting_updated' | 'copy_optimized' | etc.
  subject: {
    type: 'campaign' | 'ad' | 'budget' | 'targeting'
    id: string
    name: string
  }
  
  // Changes
  changes: {
    field: string
    before: any
    after: any
  }[]
  
  // AI Reasoning (if agent action)
  reasoning?: {
    why: string // Human-readable explanation
    context: {
      metrics: Record<string, number> // Metrics that triggered decision
      thresholds: Record<string, number> // Thresholds crossed
      trends: string[] // ["ROAS declining", "Spend accelerating"]
    }
    expectedImpact: string // "Save $75/day, prevent further loss"
    confidence: number // 0-100
  }
  
  // Results (tracked over time)
  outcome?: {
    measuredAt: string
    metrics: Record<string, number>
    summary: string // "ROAS improved 18% as predicted"
    status: 'improved' | 'neutral' | 'worsened'
  }
  
  // Undo capability
  undoable: boolean
  undoData?: {
    snapshot: any // Full state to restore
    warning: string // "This will also revert 3 related changes"
  }
  undoneAt?: string
  undoneBy?: string
  
  // Metadata
  tags: string[] // ['budget', 'critical', 'automation']
  relatedLogIds: string[] // Other logs related to this action
}
```

### Error Format
```typescript
interface APIError {
  error: true
  code: string // 'INVALID_BUDGET', 'AUTH_FAILED', etc.
  message: string
  details?: Record<string, any>
}
```

---

## Form Validation Schemas

### Campaign Creation Form

```javascript
// utils/validation.js
export const campaignFormSchema = {
  name: {
    required: true,
    type: 'string',
    minLength: 3,
    maxLength: 100,
    pattern: /^[a-zA-Z0-9\s\-_]+$/, // Letters, numbers, spaces, hyphens, underscores only
    errorMessages: {
      required: 'Campaign name is required',
      minLength: 'Name must be at least 3 characters',
      maxLength: 'Name must be less than 100 characters',
      pattern: 'Name can only contain letters, numbers, spaces, hyphens, and underscores'
    }
  },
  
  budget: {
    daily: {
      required: false, // Optional if total budget provided
      type: 'number',
      min: 10,
      max: 10000,
      step: 0.01,
      precision: 2, // Dollars and cents
      format: 'currency', // Display as $XX.XX
      errorMessages: {
        min: 'Daily budget must be at least $10',
        max: 'Daily budget cannot exceed $10,000',
        type: 'Budget must be a valid number',
        required: 'Either daily or total budget is required'
      }
    },
    total: {
      required: false, // Optional if daily budget provided
      type: 'number',
      min: 50,
      step: 0.01,
      precision: 2,
      format: 'currency',
      validate: (value, formData) => {
        // If both daily and total provided, total should be >= 7 days of daily budget
        if (formData.budget?.daily && value) {
          const minTotal = formData.budget.daily * 7
          if (value < minTotal) {
            return `Total budget should be at least $${minTotal.toFixed(2)} (7 days of daily budget)`
          }
        }
        return true
      },
      errorMessages: {
        min: 'Total budget must be at least $50',
        type: 'Budget must be a valid number'
      }
    },
    // At least one budget type required
    _validate: (formData) => {
      if (!formData.budget?.daily && !formData.budget?.total) {
        return 'Either daily or total budget is required'
      }
      return true
    }
  },
  
  status: {
    required: false,
    type: 'enum',
    values: ['draft', 'active', 'paused'],
    default: 'draft',
    errorMessages: {
      enum: 'Status must be draft, active, or paused'
    }
  },
  
  targetingCriteria: {
    locations: {
      required: false,
      type: 'array',
      minItems: 1,
      maxItems: 10,
      errorMessages: {
        minItems: 'Select at least one location',
        maxItems: 'Maximum 10 locations allowed'
      }
    },
    ageRange: {
      required: false,
      type: 'string',
      pattern: /^\d+-\d+$/, // e.g., "25-45"
      errorMessages: {
        pattern: 'Age range must be in format "min-max" (e.g., "25-45")'
      }
    },
    keywords: {
      required: false,
      type: 'array',
      minItems: 1,
      maxItems: 50,
      errorMessages: {
        minItems: 'Add at least one keyword',
        maxItems: 'Maximum 50 keywords allowed'
      }
    }
  }
}

// Validation helper function
export const validateCampaignForm = (formData) => {
  const errors = {}
  
  // Name validation
  if (!formData.name) {
    errors.name = campaignFormSchema.name.errorMessages.required
  } else if (formData.name.length < 3) {
    errors.name = campaignFormSchema.name.errorMessages.minLength
  } else if (formData.name.length > 100) {
    errors.name = campaignFormSchema.name.errorMessages.maxLength
  } else if (!campaignFormSchema.name.pattern.test(formData.name)) {
    errors.name = campaignFormSchema.name.errorMessages.pattern
  }
  
  // Budget validation
  const budgetErrors = {}
  if (!formData.budget?.daily && !formData.budget?.total) {
    budgetErrors._general = 'Either daily or total budget is required'
  } else {
    if (formData.budget?.daily) {
      if (formData.budget.daily < 10) {
        budgetErrors.daily = campaignFormSchema.budget.daily.errorMessages.min
      } else if (formData.budget.daily > 10000) {
        budgetErrors.daily = campaignFormSchema.budget.daily.errorMessages.max
      }
    }
    
    if (formData.budget?.total) {
      if (formData.budget.total < 50) {
        budgetErrors.total = campaignFormSchema.budget.total.errorMessages.min
      }
      // Cross-validation with daily budget
      if (formData.budget.daily) {
        const minTotal = formData.budget.daily * 7
        if (formData.budget.total < minTotal) {
          budgetErrors.total = `Total budget should be at least $${minTotal.toFixed(2)} (7 days of daily budget)`
        }
      }
    }
  }
  
  if (Object.keys(budgetErrors).length > 0) {
    errors.budget = budgetErrors
  }
  
  // Targeting validation (if provided)
  if (formData.targetingCriteria) {
    const targetingErrors = {}
    
    if (formData.targetingCriteria.locations) {
      if (formData.targetingCriteria.locations.length < 1) {
        targetingErrors.locations = campaignFormSchema.targetingCriteria.locations.errorMessages.minItems
      } else if (formData.targetingCriteria.locations.length > 10) {
        targetingErrors.locations = campaignFormSchema.targetingCriteria.locations.errorMessages.maxItems
      }
    }
    
    if (formData.targetingCriteria.keywords) {
      if (formData.targetingCriteria.keywords.length > 50) {
        targetingErrors.keywords = campaignFormSchema.targetingCriteria.keywords.errorMessages.maxItems
      }
    }
    
    if (Object.keys(targetingErrors).length > 0) {
      errors.targetingCriteria = targetingErrors
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}
```

### Field-Level Validation Rules

| Field | Required | Type | Min | Max | Format | Notes |
|-------|----------|------|-----|-----|--------|-------|
| `name` | ✅ Yes | string | 3 chars | 100 chars | Alphanumeric + spaces/hyphens/underscores | Must be unique |
| `budget.daily` | ⚠️ Conditional | number | $10 | $10,000 | Currency (2 decimals) | Required if `budget.total` not provided |
| `budget.total` | ⚠️ Conditional | number | $50 | - | Currency (2 decimals) | Required if `budget.daily` not provided |
| `status` | ❌ No | enum | - | - | 'draft' \| 'active' \| 'paused' | Defaults to 'draft' |
| `targetingCriteria.locations` | ❌ No | array | 1 item | 10 items | String array | - |
| `targetingCriteria.ageRange` | ❌ No | string | - | - | "min-max" (e.g., "25-45") | - |
| `targetingCriteria.keywords` | ❌ No | array | 1 item | 50 items | String array | - |

**Note:** At least one budget type (`daily` or `total`) must be provided.

---

## API Client Layer

### Base Client (`api/client.js`)
```javascript
const API_BASE = import.meta.env.VITE_API_BASE || '/api'

export class APIError extends Error {
  constructor(code, message, details) {
    super(message)
    this.code = code
    this.details = details
  }
}

export const apiClient = async (endpoint, options = {}) => {
  const token = localStorage.getItem('auth_token')
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers
    }
  }
  
  const response = await fetch(`${API_BASE}${endpoint}`, config)
  
  if (!response.ok) {
    const error = await response.json()
    throw new APIError(
      error.code || 'UNKNOWN_ERROR',
      error.message || 'An error occurred',
      error.details
    )
  }
  
  return response.json()
}
```

### Campaign Endpoints (`api/campaigns.js`)
```javascript
import { apiClient } from './client'

export const campaignAPI = {
  getAll: () => apiClient('/campaigns'),
  
  getById: (id) => apiClient(`/campaigns/${id}`),
  
  create: (data) => apiClient('/campaigns', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  update: (id, data) => apiClient(`/campaigns/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  }),
  
  delete: (id) => apiClient(`/campaigns/${id}`, {
    method: 'DELETE'
  }),
  
  optimizeCopy: (id) => apiClient(`/campaigns/${id}/optimize-copy`, {
    method: 'POST'
  })
}
```

### Agent Endpoints (`api/agent.js`)
```javascript
import { apiClient } from './client'

export const agentAPI = {
  execute: (prompt) => apiClient('/agent/execute', {
    method: 'POST',
    body: JSON.stringify({ prompt })
  }),
  
  getLogs: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiClient(`/agent/logs?${query}`)
  }
}
```

---

## API Contract Specification

**Note:** This is a simple JavaScript object format (not OpenAPI) optimized for speed in a 5-day sprint. Backend team will validate these contracts by Tuesday EOD.

### Complete Endpoint Catalog

```javascript
// api/contracts.js
export const API_SPEC = {
  campaigns: {
    // GET /api/campaigns - List all campaigns
    list: {
      method: 'GET',
      path: '/api/campaigns',
      queryParams: {
        page: { type: 'number', default: 1, min: 1 },
        limit: { type: 'number', default: 50, min: 1, max: 100 },
        status: { type: 'enum', values: ['active', 'paused', 'ended', 'all'], default: 'all' },
        sortBy: { type: 'enum', values: ['name', 'spend', 'roas', 'ctr', 'createdAt'], default: 'spend' },
        sortOrder: { type: 'enum', values: ['asc', 'desc'], default: 'desc' },
        search: { type: 'string', optional: true } // Search in campaign name
      },
      response: {
        campaigns: 'Campaign[]',
        pagination: {
          page: 'number',
          limit: 'number',
          total: 'number',
          totalPages: 'number',
          hasNext: 'boolean',
          hasPrev: 'boolean'
        }
      },
      statusCodes: {
        200: 'Success',
        401: 'Unauthorized - Token expired or invalid',
        500: 'Server error'
      },
      exampleRequest: 'GET /api/campaigns?page=1&limit=50&status=active&sortBy=spend&sortOrder=desc',
      exampleResponse: {
        campaigns: [
          {
            id: 'campaign_1',
            name: 'Summer Sale 2025',
            budget: { daily: 100 },
            status: 'active',
            spend: 1234.56,
            impressions: 45678,
            clicks: 1234,
            conversions: 89,
            ctr: 2.7,
            cpc: 1.00,
            roas: 4.2,
            _syncStatus: 'synced',
            _lastSync: '2025-11-09T10:30:00Z',
            _createdBy: 'manual',
            _createdAt: '2025-11-01T00:00:00Z',
            _updatedAt: '2025-11-09T10:30:00Z'
          }
        ],
        pagination: {
          page: 1,
          limit: 50,
          total: 15,
          totalPages: 1,
          hasNext: false,
          hasPrev: false
        }
      }
    },
    
    // GET /api/campaigns/:id - Get single campaign
    getById: {
      method: 'GET',
      path: '/api/campaigns/:id',
      pathParams: {
        id: { type: 'string', required: true }
      },
      response: 'Campaign',
      statusCodes: {
        200: 'Success',
        404: 'Campaign not found',
        401: 'Unauthorized'
      }
    },
    
    // POST /api/campaigns - Create campaign
    create: {
      method: 'POST',
      path: '/api/campaigns',
      body: {
        name: { type: 'string', required: true, minLength: 3, maxLength: 100 },
        budget: {
          daily: { type: 'number', required: false, min: 10, max: 10000 },
          total: { type: 'number', required: false, min: 50 }
        },
        status: { type: 'enum', values: ['draft', 'active', 'paused'], default: 'draft' },
        targetingCriteria: {
          locations: { type: 'array', required: false, maxItems: 10 },
          ageRange: { type: 'string', required: false, pattern: /^\d+-\d+$/ },
          keywords: { type: 'array', required: false, maxItems: 50 }
        }
      },
      response: 'Campaign',
      statusCodes: {
        201: 'Created',
        400: 'Validation error - Invalid input',
        401: 'Unauthorized',
        409: 'Duplicate name - Campaign name already exists'
      },
      exampleRequest: {
        name: 'Black Friday Sale',
        budget: { daily: 200 },
        status: 'active',
        targetingCriteria: {
          locations: ['US', 'CA'],
          keywords: ['black friday', 'sale', 'discount']
        }
      }
    },
    
    // PATCH /api/campaigns/:id - Update campaign
    update: {
      method: 'PATCH',
      path: '/api/campaigns/:id',
      pathParams: {
        id: { type: 'string', required: true }
      },
      body: {
        name: { type: 'string', required: false, minLength: 3, maxLength: 100 },
        budget: {
          daily: { type: 'number', required: false, min: 10, max: 10000 },
          total: { type: 'number', required: false, min: 50 }
        },
        status: { type: 'enum', values: ['active', 'paused', 'ended'], required: false },
        targetingCriteria: { type: 'object', required: false }
      },
      response: 'Campaign',
      statusCodes: {
        200: 'Updated',
        400: 'Validation error',
        404: 'Campaign not found',
        401: 'Unauthorized',
        409: 'Version conflict - Campaign was modified elsewhere'
      }
    },
    
    // DELETE /api/campaigns/:id - Delete campaign
    delete: {
      method: 'DELETE',
      path: '/api/campaigns/:id',
      pathParams: {
        id: { type: 'string', required: true }
      },
      response: { success: true, message: 'Campaign deleted' },
      statusCodes: {
        200: 'Deleted',
        404: 'Campaign not found',
        401: 'Unauthorized'
      }
    }
  },
  
  agent: {
    // POST /api/agent/execute - Execute agent command
    execute: {
      method: 'POST',
      path: '/api/agent/execute',
      body: {
        prompt: { type: 'string', required: true, minLength: 1 }
      },
      response: 'AgentResponse',
      statusCodes: {
        200: 'Success',
        400: 'Invalid prompt or request',
        401: 'Unauthorized',
        429: 'Rate limit exceeded - Too many requests',
        500: 'Agent processing error'
      },
      exampleRequest: {
        prompt: 'Create a summer sale campaign with $50/day budget'
      },
      exampleResponse: {
        message: 'Created campaign "Summer Sale" with $50/day budget.',
        tool_calls: [
          {
            tool_name: 'create_campaign',
            input: { name: 'Summer Sale', budget: { daily: 50 } },
            output: { campaign_id: 'campaign_123', status: 'created' },
            metadata: {
              duration_ms: 2840,
              timestamp: '2025-11-09T10:30:00Z',
              status: 'success'
            }
          }
        ],
        campaign: {
          id: 'campaign_123',
          name: 'Summer Sale',
          budget: { daily: 50 },
          status: 'active',
          // ... full Campaign object
        }
      }
    },
    
    // GET /api/agent/logs - Get agent action logs
    getLogs: {
      method: 'GET',
      path: '/api/agent/logs',
      queryParams: {
        limit: { type: 'number', default: 50, max: 100 },
        offset: { type: 'number', default: 0 },
        campaignId: { type: 'string', optional: true },
        startDate: { type: 'string', optional: true, format: 'ISO8601' },
        endDate: { type: 'string', optional: true, format: 'ISO8601' }
      },
      response: {
        logs: 'AgentLog[]',
        total: 'number',
        limit: 'number',
        offset: 'number'
      },
      statusCodes: {
        200: 'Success',
        401: 'Unauthorized'
      }
    }
  },
  
  copyRefresh: {
    // GET /api/copy-refresh - List campaigns with copy performance
    list: {
      method: 'GET',
      path: '/api/copy-refresh',
      queryParams: {
        status: { type: 'enum', values: ['needs_optimization', 'all'], default: 'needs_optimization' }
      },
      response: {
        campaigns: 'Array<Campaign & { copyPerformance: CopyPerformance }>'
      },
      statusCodes: {
        200: 'Success',
        401: 'Unauthorized'
      }
    },
    
    // POST /api/copy-refresh/optimize - Optimize campaign copy
    optimize: {
      method: 'POST',
      path: '/api/copy-refresh/optimize',
      body: {
        campaignId: { type: 'string', required: true }
      },
      response: {
        campaignId: 'string',
        variants: 'Array<{ headline: string, description: string, score: number }>',
        currentCopy: {
          headline: 'string',
          description: 'string',
          score: 'number'
        }
      },
      statusCodes: {
        200: 'Success',
        404: 'Campaign not found',
        401: 'Unauthorized'
      }
    }
  },
  
  reports: {
    // POST /api/reports/generate - Generate performance report
    generate: {
      method: 'POST',
      path: '/api/reports/generate',
      body: {
        dateRange: {
          start: { type: 'string', required: true, format: 'ISO8601' },
          end: { type: 'string', required: true, format: 'ISO8601' }
        },
        includeCampaigns: { type: 'array', required: false } // Campaign IDs to include
      },
      response: 'Report',
      statusCodes: {
        200: 'Success',
        400: 'Invalid date range',
        401: 'Unauthorized'
      },
      exampleRequest: {
        dateRange: {
          start: '2025-11-01T00:00:00Z',
          end: '2025-11-09T23:59:59Z'
        }
      }
    }
  },
  
  adFraud: {
    // GET /api/ad-fraud - List fraud analysis results
    list: {
      method: 'GET',
      path: '/api/ad-fraud',
      queryParams: {
        campaignId: { type: 'string', optional: true },
        dateRange: {
          start: { type: 'string', optional: true, format: 'ISO8601' },
          end: { type: 'string', optional: true, format: 'ISO8601' }
        }
      },
      response: {
        campaigns: 'Array<Campaign & { fraudMetrics: FraudMetrics }>'
      },
      statusCodes: {
        200: 'Success',
        401: 'Unauthorized'
      }
    }
  }
}

// Error response format (consistent across all endpoints)
export const ERROR_RESPONSE_FORMAT = {
  error: true,
  code: 'ERROR_CODE', // e.g., 'INVALID_BUDGET', 'AUTH_FAILED', 'NOT_FOUND'
  message: 'Human-readable error message',
  details: {
    // Optional: Additional error context
    field: 'budget.daily', // For validation errors
    value: 5, // Invalid value
    constraint: 'min: 10' // What constraint was violated
  }
}

// Rate limiting headers (when applicable)
export const RATE_LIMIT_HEADERS = {
  'X-RateLimit-Limit': '100', // Requests per window
  'X-RateLimit-Remaining': '95', // Remaining requests
  'X-RateLimit-Reset': '1636454400' // Unix timestamp when limit resets
}
```

### Error Codes Catalog

```javascript
export const ERROR_CODES = {
  // Authentication (401)
  AUTH_FAILED: 'Authentication failed. Please log in again.',
  TOKEN_EXPIRED: 'Your session has expired. Refreshing...',
  TOKEN_INVALID: 'Invalid authentication token.',
  
  // Validation (400)
  INVALID_BUDGET: 'Budget must be between $10 and $10,000',
  INVALID_NAME: 'Campaign name must be 3-100 characters',
  INVALID_DATE_RANGE: 'Invalid date range. Start date must be before end date.',
  MISSING_REQUIRED_FIELD: 'Required field is missing',
  
  // Not Found (404)
  CAMPAIGN_NOT_FOUND: 'Campaign not found',
  REPORT_NOT_FOUND: 'Report not found',
  
  // Conflict (409)
  DUPLICATE_NAME: 'A campaign with this name already exists',
  VERSION_CONFLICT: 'Campaign was modified elsewhere. Please refresh.',
  
  // Rate Limiting (429)
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please wait a moment.',
  
  // Server Errors (500)
  INTERNAL_ERROR: 'An internal error occurred. Please try again.',
  SERVICE_UNAVAILABLE: 'Service temporarily unavailable. Please try again later.',
  
  // Network Errors (Client-side)
  NETWORK_ERROR: 'Unable to connect. Please check your internet connection.',
  TIMEOUT: 'Request took too long. Please try again.'
}
```

---

## Authentication Implementation

**Note:** Auth implementation (Cognito setup, AuthContext, LoginPage, ProtectedRoute, useAuthStore) is **Kiran's responsibility** and handled separately. The dashboard/agent UI assumes these components exist and can be imported.

### Cognito Setup (`auth/CognitoConfig.js`) - *Kiran's Work*
```javascript
import { Amplify } from 'aws-amplify'

Amplify.configure({
  Auth: {
    region: import.meta.env.VITE_AWS_REGION,
    userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
    userPoolWebClientId: import.meta.env.VITE_COGNITO_CLIENT_ID,
    mandatorySignIn: true
  }
})
```

### Auth Context (`auth/AuthContext.jsx`) - *Kiran's Work*
```javascript
import { createContext, useContext, useEffect } from 'react'
import { Auth } from 'aws-amplify'
import { useAuthStore } from '@/stores/useAuthStore'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const { setUser, logout } = useAuthStore()
  
  useEffect(() => {
    checkAuth()
  }, [])
  
  const checkAuth = async () => {
    try {
      const session = await Auth.currentSession()
      const user = await Auth.currentAuthenticatedUser()
      const token = session.getAccessToken().getJwtToken()
      
      setUser(user, token)
      localStorage.setItem('auth_token', token)
      
      // Set up token refresh (every 55 minutes)
      const refreshInterval = setInterval(async () => {
        try {
          const newSession = await Auth.currentSession()
          const newToken = newSession.getAccessToken().getJwtToken()
          localStorage.setItem('auth_token', newToken)
        } catch (err) {
          console.error('Token refresh failed:', err)
          logout()
        }
      }, 55 * 60 * 1000)
      
      return () => clearInterval(refreshInterval)
    } catch (err) {
      console.log('Not authenticated')
    }
  }
  
  const signIn = async (email, password) => {
    const user = await Auth.signIn(email, password)
    const session = await Auth.currentSession()
    const token = session.getAccessToken().getJwtToken()
    
    setUser(user, token)
    localStorage.setItem('auth_token', token)
  }
  
  const signOut = async () => {
    await Auth.signOut()
    logout()
    localStorage.removeItem('auth_token')
  }
  
  return (
    <AuthContext.Provider value={{ signIn, signOut, checkAuth }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
```

---

## Routing Configuration

### Route Definitions

```javascript
// routes/index.jsx
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '@/auth/ProtectedRoute'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'

// Public routes
import { LoginPage } from '@/auth/LoginPage'

// Protected routes
import { DashboardPage } from '@/manual/dashboard/DashboardPage'
import { CampaignsPage } from '@/manual/dashboard/CampaignsPage'
import { CampaignDetailPage } from '@/manual/dashboard/CampaignDetailPage'
import { CopyRefreshPage } from '@/manual/copy-refresh/CopyRefreshPage'
import { AdFraudPage } from '@/manual/ad-fraud/AdFraudPage'
import { ReportsPage } from '@/manual/reports/ReportsPage'
import { LogsPage } from '@/manual/logs/LogsPage'

export const ROUTES = {
  // Public
  LOGIN: '/login',
  SIGNUP: '/signup',
  
  // Protected (require auth)
  DASHBOARD: '/dashboard',
  CAMPAIGNS: '/campaigns',
  CAMPAIGN_DETAIL: '/campaigns/:id',
  COPY_REFRESH: '/copy-refresh',
  AD_FRAUD: '/ad-fraud',
  REPORTS: '/reports',
  LOGS: '/logs',
  
  // Default redirects
  HOME: '/', // redirects to /dashboard if authenticated
  NOT_FOUND: '/404'
}

export const router = createBrowserRouter([
  // Public routes
  {
    path: ROUTES.LOGIN,
    element: (
      <AuthLayout>
        <LoginPage />
      </AuthLayout>
    )
  },
  
  // Protected routes (require authentication)
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to={ROUTES.DASHBOARD} replace />
      },
      {
        path: 'dashboard',
        element: <DashboardPage />
      },
      {
        path: 'campaigns',
        children: [
          {
            index: true,
            element: <CampaignsPage />
          },
          {
            path: ':id',
            element: <CampaignDetailPage />
          }
        ]
      },
      {
        path: 'copy-refresh',
        element: <CopyRefreshPage />
      },
      {
        path: 'ad-fraud',
        element: <AdFraudPage />
      },
      {
        path: 'reports',
        element: <ReportsPage />
      },
      {
        path: 'logs',
        element: <LogsPage />
      }
    ]
  },
  
  // 404 catch-all
  {
    path: '*',
    element: <Navigate to={ROUTES.DASHBOARD} replace />
  }
])
```

### Navigation Structure

```javascript
// components/Nav.jsx
export const NAV_ITEMS = [
  {
    label: 'Dashboard',
    path: ROUTES.DASHBOARD,
    icon: '📊',
    exact: true
  },
  {
    label: 'Campaigns',
    path: ROUTES.CAMPAIGNS,
    icon: '📢',
    exact: false // Matches /campaigns and /campaigns/:id
  },
  {
    label: 'Copy Refresh',
    path: ROUTES.COPY_REFRESH,
    icon: '✍️',
    exact: true
  },
  {
    label: 'Ad Fraud',
    path: ROUTES.AD_FRAUD,
    icon: '🛡️',
    exact: true
  },
  {
    label: 'Reports',
    path: ROUTES.REPORTS,
    icon: '📈',
    exact: true
  },
  {
    label: 'Logs',
    path: ROUTES.LOGS,
    icon: '📋',
    exact: true
  }
]
```

### Route Guards & Redirects

```javascript
// auth/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/useAuthStore'

export const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  const location = useLocation()
  
  if (!isAuthenticated) {
    // Redirect to login, preserving intended destination
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  
  return children
}

// Usage in LoginPage to redirect after successful login
const LoginPage = () => {
  const location = useLocation()
  const from = location.state?.from?.pathname || ROUTES.DASHBOARD
  
  const handleLogin = async (email, password) => {
    await signIn(email, password)
    navigate(from, { replace: true })
  }
  
  // ... rest of component
}
```

### Query Parameter Handling

```javascript
// utils/useQueryParams.js
import { useSearchParams } from 'react-router-dom'

export const useQueryParams = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  
  const getParam = (key, defaultValue = null) => {
    return searchParams.get(key) || defaultValue
  }
  
  const setParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams)
    if (value === null || value === '') {
      newParams.delete(key)
    } else {
      newParams.set(key, value)
    }
    setSearchParams(newParams, { replace: true })
  }
  
  const removeParam = (key) => {
    const newParams = new URLSearchParams(searchParams)
    newParams.delete(key)
    setSearchParams(newParams, { replace: true })
  }
  
  return { getParam, setParam, removeParam, searchParams }
}

// Usage in CampaignsPage
const CampaignsPage = () => {
  const { getParam, setParam } = useQueryParams()
  const status = getParam('status', 'all')
  const page = parseInt(getParam('page', '1'))
  
  // Update URL when filter changes
  const handleStatusChange = (newStatus) => {
    setParam('status', newStatus)
    setParam('page', '1') // Reset to first page
  }
  
  // ... rest of component
}
```

### Protected Route (`auth/ProtectedRoute.jsx`) - *Kiran's Work*

**Note:** This component is created by Kiran. The dashboard/agent routing imports and uses it but does not implement it.

```javascript
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/useAuthStore'

export const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  return children
}
```

---

## Mock Data Strategy (MSW)

### Setup (`mocks/browser.js`)
```javascript
import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)
```

### Handlers (`mocks/handlers.js`)

**Standard success handlers:**

```javascript
import { http, HttpResponse } from 'msw'
import { MOCK_CAMPAIGNS, MOCK_REPORTS } from './data'

// Check for active error scenario (set via localStorage)
const getActiveErrorScenario = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('MSW_ERROR_SCENARIO')
  }
  return null
}

export const handlers = [
  // Campaigns - GET list
  http.get('/api/campaigns', () => {
    const errorScenario = getActiveErrorScenario()
    
    // Error scenario: Network error
    if (errorScenario === 'networkError') {
      return HttpResponse.error()
    }
    
    // Error scenario: Unauthorized
    if (errorScenario === 'unauthorized') {
      return HttpResponse.json(
        { error: true, code: 'AUTH_FAILED', message: 'Token expired' },
        { status: 401 }
      )
    }
    
    // Success response
    return HttpResponse.json(MOCK_CAMPAIGNS)
  }),
  
  // Campaigns - GET by ID
  http.get('/api/campaigns/:id', ({ params }) => {
    const { id } = params
    const campaign = MOCK_CAMPAIGNS.find(c => c.id === id)
    
    if (!campaign) {
      return HttpResponse.json(
        { error: true, code: 'CAMPAIGN_NOT_FOUND', message: 'Campaign not found' },
        { status: 404 }
      )
    }
    
    return HttpResponse.json(campaign)
  }),
  
  // Campaigns - POST create
  http.post('/api/campaigns', async ({ request }) => {
    const errorScenario = getActiveErrorScenario()
    const body = await request.json()
    
    // Error scenario: Validation error
    if (errorScenario === 'validationError') {
      if (body.budget?.daily && body.budget.daily < 10) {
        return HttpResponse.json(
          { 
            error: true, 
            code: 'INVALID_BUDGET', 
            message: 'Budget must be at least $10',
            details: { field: 'budget.daily', value: body.budget.daily, constraint: 'min: 10' }
          },
          { status: 400 }
        )
      }
      
      if (!body.name || body.name.length < 3) {
        return HttpResponse.json(
          {
            error: true,
            code: 'INVALID_NAME',
            message: 'Campaign name must be at least 3 characters',
            details: { field: 'name', value: body.name, constraint: 'minLength: 3' }
          },
          { status: 400 }
        )
      }
    }
    
    // Error scenario: Rate limit
    if (errorScenario === 'rateLimit') {
      return HttpResponse.json(
        { error: true, code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests' },
        { status: 429, headers: { 'Retry-After': '60' } }
      )
    }
    
    // Error scenario: Duplicate name
    if (errorScenario === 'duplicateName' || MOCK_CAMPAIGNS.some(c => c.name === body.name)) {
      return HttpResponse.json(
        { error: true, code: 'DUPLICATE_NAME', message: 'A campaign with this name already exists' },
        { status: 409 }
      )
    }
    
    // Success response
    const newCampaign = {
      id: `campaign_${Date.now()}`,
      ...body,
      spend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      ctr: 0,
      cpc: 0,
      roas: 0,
      _createdAt: new Date().toISOString(),
      _updatedAt: new Date().toISOString(),
      _syncStatus: 'optimistic' // New campaigns start as optimistic
    }
    return HttpResponse.json(newCampaign, { status: 201 })
  }),
  
  // Campaigns - PATCH update
  http.patch('/api/campaigns/:id', async ({ params, request }) => {
    const { id } = params
    const updates = await request.json()
    const campaign = MOCK_CAMPAIGNS.find(c => c.id === id)
    
    if (!campaign) {
      return HttpResponse.json(
        { error: true, code: 'CAMPAIGN_NOT_FOUND', message: 'Campaign not found' },
        { status: 404 }
      )
    }
    
    // Error scenario: Version conflict
    const errorScenario = getActiveErrorScenario()
    if (errorScenario === 'versionConflict') {
      return HttpResponse.json(
        { error: true, code: 'VERSION_CONFLICT', message: 'Campaign was modified elsewhere' },
        { status: 409 }
      )
    }
    
    return HttpResponse.json({
      ...campaign,
      ...updates,
      _updatedAt: new Date().toISOString()
    })
  }),
  
  // Campaigns - DELETE
  http.delete('/api/campaigns/:id', ({ params }) => {
    const { id } = params
    const campaign = MOCK_CAMPAIGNS.find(c => c.id === id)
    
    if (!campaign) {
      return HttpResponse.json(
        { error: true, code: 'CAMPAIGN_NOT_FOUND', message: 'Campaign not found' },
        { status: 404 }
      )
    }
    
    return HttpResponse.json({ success: true, message: 'Campaign deleted' })
  }),
  
  // Agent - POST execute
  http.post('/api/agent/execute', async ({ request }) => {
    const errorScenario = getActiveErrorScenario()
    const { prompt } = await request.json()
    
    // Error scenario: Agent processing error
    if (errorScenario === 'agentError') {
      return HttpResponse.json(
        { error: true, code: 'AGENT_ERROR', message: 'Agent processing failed' },
        { status: 500 }
      )
    }
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Simple pattern matching for demo
    if (prompt.toLowerCase().includes('create campaign')) {
      const campaignName = prompt.match(/['"]([^'"]+)['"]/)?.[1] || 'New Campaign'
      const budget = prompt.match(/\$(\d+)/)?.[1] || '50'
      
      return HttpResponse.json({
        message: `Created campaign "${campaignName}" with $${budget}/day budget.`,
        tool_calls: [{
          tool_name: 'create_campaign',
          input: { name: campaignName, budget: { daily: parseInt(budget) } },
          output: { campaign_id: `campaign_${Date.now()}`, status: 'created' },
          metadata: { 
            duration_ms: 2840, 
            timestamp: new Date().toISOString(),
            status: 'success'
          }
        }],
        campaign: {
          id: `campaign_${Date.now()}`,
          name: campaignName,
          budget: { daily: parseInt(budget) },
          status: 'active',
          spend: 0,
          impressions: 0,
          clicks: 0,
          conversions: 0,
          ctr: 0,
          cpc: 0,
          roas: 0,
          _createdBy: 'agent',
          _syncStatus: 'optimistic',
          _createdAt: new Date().toISOString(),
          _updatedAt: new Date().toISOString()
        }
      })
    }
    
    return HttpResponse.json({
      message: "I can help you with campaign creation, optimization, and reporting. What would you like to do?",
      tool_calls: []
    })
  }),
  
  // Agent - GET logs
  http.get('/api/agent/logs', ({ request }) => {
    const url = new URL(request.url)
    const limit = parseInt(url.searchParams.get('limit') || '50')
    const offset = parseInt(url.searchParams.get('offset') || '0')
    
    return HttpResponse.json({
      logs: [],
      total: 0,
      limit,
      offset
    })
  }),
  
  // Reports - POST generate
  http.post('/api/reports/generate', async ({ request }) => {
    const errorScenario = getActiveErrorScenario()
    
    // Error scenario: Slow response (timeout test)
    if (errorScenario === 'slowResponse') {
      await new Promise(resolve => setTimeout(resolve, 10000)) // 10s delay
    }
    
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    return HttpResponse.json({
      id: `report_${Date.now()}`,
      title: 'Performance Report',
      dateRange: {
        start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        end: new Date().toISOString()
      },
      metrics: {
        totalSpend: 12450,
        totalConversions: 234,
        avgRoas: 3.2,
        avgCtr: 2.4
      },
      topCampaigns: MOCK_CAMPAIGNS.slice(0, 3),
      bottomCampaigns: MOCK_CAMPAIGNS.slice(-3),
      createdAt: new Date().toISOString(),
      createdBy: 'manual'
    })
  }),
  
  // Copy Refresh - GET list
  http.get('/api/copy-refresh', () => {
    return HttpResponse.json({
      campaigns: MOCK_CAMPAIGNS.slice(0, 5).map(c => ({
        ...c,
        copyPerformance: {
          score: Math.random() * 100,
          needsOptimization: Math.random() > 0.5
        }
      }))
    })
  }),
  
  // Copy Refresh - POST optimize
  http.post('/api/copy-refresh/optimize', async ({ request }) => {
    const { campaignId } = await request.json()
    const campaign = MOCK_CAMPAIGNS.find(c => c.id === campaignId)
    
    if (!campaign) {
      return HttpResponse.json(
        { error: true, code: 'CAMPAIGN_NOT_FOUND', message: 'Campaign not found' },
        { status: 404 }
      )
    }
    
    return HttpResponse.json({
      campaignId,
      variants: [
        { headline: 'Optimized Headline 1', description: 'Optimized description', score: 85 },
        { headline: 'Optimized Headline 2', description: 'Another description', score: 82 },
        { headline: 'Optimized Headline 3', description: 'Third description', score: 78 }
      ],
      currentCopy: {
        headline: campaign.name,
        description: 'Current description',
        score: 65
      }
    })
  }),
  
  // Ad Fraud - GET list
  http.get('/api/ad-fraud', () => {
    return HttpResponse.json({
      campaigns: MOCK_CAMPAIGNS.map(c => ({
        ...c,
        fraudMetrics: {
          suspiciousClicks: Math.floor(c.clicks * 0.1),
          fraudScore: Math.random() * 100,
          estimatedFraudSpend: c.spend * 0.05
        }
      }))
    })
  })
]
```

### Error Scenario Handlers

**Enable error scenarios for testing via browser console:**

```javascript
// mocks/errorScenarios.js

/**
 * Error Scenario Testing
 * 
 * Usage in browser console:
 * 
 * // Enable error scenario
 * localStorage.setItem('MSW_ERROR_SCENARIO', 'unauthorized')
 * 
 * // Refresh page -> all API calls return 401
 * 
 * // Disable error scenario
 * localStorage.removeItem('MSW_ERROR_SCENARIO')
 * 
 * Available scenarios:
 * - 'networkError': Network failure (no response)
 * - 'unauthorized': 401 Unauthorized
 * - 'rateLimit': 429 Rate limit exceeded
 * - 'validationError': 400 Validation error
 * - 'duplicateName': 409 Duplicate campaign name
 * - 'versionConflict': 409 Version conflict
 * - 'agentError': 500 Agent processing error
 * - 'slowResponse': 10s delay (timeout test)
 */

export const ERROR_SCENARIOS = {
  networkError: 'Network failure simulation',
  unauthorized: '401 Unauthorized (token expired)',
  rateLimit: '429 Rate limit exceeded',
  validationError: '400 Validation error',
  duplicateName: '409 Duplicate campaign name',
  versionConflict: '409 Version conflict',
  agentError: '500 Agent processing error',
  slowResponse: 'Slow response (10s delay)'
}

// Helper function to set error scenario
export const setErrorScenario = (scenario) => {
  if (typeof window !== 'undefined') {
    if (scenario) {
      localStorage.setItem('MSW_ERROR_SCENARIO', scenario)
      console.log(`✅ Error scenario enabled: ${scenario}`)
      console.log(`   ${ERROR_SCENARIOS[scenario]}`)
      console.log(`   Refresh page to apply`)
    } else {
      localStorage.removeItem('MSW_ERROR_SCENARIO')
      console.log('✅ Error scenario disabled')
      console.log('   Refresh page to apply')
    }
  }
}

// Make available globally for browser console
if (typeof window !== 'undefined') {
  window.setErrorScenario = setErrorScenario
  window.ERROR_SCENARIOS = ERROR_SCENARIOS
}
```

**Testing Error Scenarios:**

1. Open browser console
2. Run: `setErrorScenario('unauthorized')`
3. Refresh page
4. All API calls will return 401
5. Test error handling UI
6. Disable: `setErrorScenario(null)`

### Mock Data (`mocks/data.js`)

**Comprehensive mock dataset with edge cases for thorough testing:**

```javascript
export const MOCK_CAMPAIGNS = [
  // Standard campaigns (baseline)
  {
    id: 'campaign_1',
    name: 'Summer Sale 2025',
    budget: { daily: 100 },
    status: 'active',
    spend: 1234.56,
    impressions: 45678,
    clicks: 1234,
    conversions: 89,
    ctr: 2.7,
    cpc: 1.00,
    roas: 4.2,
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString(),
    _createdBy: 'manual',
    _createdAt: '2025-11-01T00:00:00Z',
    _updatedAt: new Date().toISOString()
  },
  {
    id: 'campaign_2',
    name: 'Winter Collection',
    budget: { daily: 75 },
    status: 'paused',
    spend: 890.23,
    impressions: 32100,
    clicks: 856,
    conversions: 45,
    ctr: 2.7,
    cpc: 1.04,
    roas: 3.8,
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString(),
    _createdBy: 'agent',
    _createdAt: '2025-10-15T00:00:00Z',
    _updatedAt: new Date().toISOString()
  },
  {
    id: 'campaign_3',
    name: 'Holiday Special',
    budget: { daily: 150 },
    status: 'active',
    spend: 2345.67,
    impressions: 67890,
    clicks: 2001,
    conversions: 156,
    ctr: 2.9,
    cpc: 1.17,
    roas: 5.1,
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString(),
    _createdBy: 'manual',
    _createdAt: '2025-10-20T00:00:00Z',
    _updatedAt: new Date().toISOString()
  },
  
  // Edge Case 1: Optimistic state (just created, not yet synced)
  {
    id: 'campaign_4',
    name: 'Black Friday Sale',
    budget: { daily: 200 },
    status: 'active',
    spend: 0,
    impressions: 0,
    clicks: 0,
    conversions: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
    _syncStatus: 'optimistic', // Test optimistic UI state
    _lastSync: null,
    _createdBy: 'agent',
    _createdAt: new Date().toISOString(),
    _updatedAt: new Date().toISOString()
  },
  
  // Edge Case 2: Syncing state (currently syncing with Google Ads)
  {
    id: 'campaign_5',
    name: 'Cyber Monday',
    budget: { daily: 300 },
    status: 'active',
    spend: 567.89,
    impressions: 12345,
    clicks: 234,
    conversions: 12,
    ctr: 1.9,
    cpc: 2.43,
    roas: 3.5,
    _syncStatus: 'syncing', // Test syncing animation
    _lastSync: new Date(Date.now() - 2 * 60 * 1000).toISOString(), // 2 min ago
    _createdBy: 'manual',
    _createdAt: '2025-11-05T00:00:00Z',
    _updatedAt: new Date().toISOString()
  },
  
  // Edge Case 3: Sync failed state (needs retry)
  {
    id: 'campaign_6',
    name: 'Year End Sale',
    budget: { daily: 250 },
    status: 'active',
    spend: 1234.56,
    impressions: 45678,
    clicks: 1234,
    conversions: 89,
    ctr: 2.7,
    cpc: 1.00,
    roas: 4.2,
    _syncStatus: 'sync_failed', // Test retry button functionality
    _lastSync: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 min ago
    _createdBy: 'manual',
    _createdAt: '2025-11-01T00:00:00Z',
    _updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
  },
  
  // Edge Case 4: Stale data (>24h old)
  {
    id: 'campaign_7',
    name: 'Old Campaign',
    budget: { daily: 50 },
    status: 'active',
    spend: 234.56,
    impressions: 5678,
    clicks: 123,
    conversions: 8,
    ctr: 2.2,
    cpc: 1.91,
    roas: 2.8,
    _syncStatus: 'stale', // Test stale data indicator
    _lastSync: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(), // 25h ago
    _createdBy: 'manual',
    _createdAt: '2025-10-25T00:00:00Z',
    _updatedAt: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString()
  },
  
  // Edge Case 5: Zero spend (new campaign, no activity)
  {
    id: 'campaign_8',
    name: 'New Campaign',
    budget: { daily: 25 },
    status: 'active',
    spend: 0,
    impressions: 0,
    clicks: 0,
    conversions: 0,
    ctr: 0,
    cpc: 0,
    roas: 0,
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString(),
    _createdBy: 'agent',
    _createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1h ago
    _updatedAt: new Date().toISOString()
  },
  
  // Edge Case 6: High spend (large numbers - test formatting)
  {
    id: 'campaign_9',
    name: 'Enterprise Campaign',
    budget: { daily: 5000 },
    status: 'active',
    spend: 123456.78, // Test number formatting with large values
    impressions: 9876543,
    clicks: 234567,
    conversions: 12345,
    ctr: 2.4,
    cpc: 0.53,
    roas: 8.5,
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString(),
    _createdBy: 'manual',
    _createdAt: '2025-10-01T00:00:00Z',
    _updatedAt: new Date().toISOString()
  },
  
  // Edge Case 7: Long name (test truncation)
  {
    id: 'campaign_10',
    name: 'This is an extremely long campaign name that should probably be truncated in the UI to avoid layout issues and ensure the table remains readable',
    budget: { daily: 100 },
    status: 'active',
    spend: 567.89,
    impressions: 12345,
    clicks: 234,
    conversions: 12,
    ctr: 1.9,
    cpc: 2.43,
    roas: 3.5,
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString(),
    _createdBy: 'manual',
    _createdAt: '2025-11-03T00:00:00Z',
    _updatedAt: new Date().toISOString()
  },
  
  // Edge Case 8: Ended campaign
  {
    id: 'campaign_11',
    name: 'Completed Campaign',
    budget: { daily: 100 },
    status: 'ended',
    spend: 3456.78,
    impressions: 123456,
    clicks: 3456,
    conversions: 234,
    ctr: 2.8,
    cpc: 1.00,
    roas: 6.2,
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString(),
    _createdBy: 'manual',
    _createdAt: '2025-10-01T00:00:00Z',
    _updatedAt: '2025-11-05T00:00:00Z'
  },
  
  // Edge Case 9: Very low budget (minimum)
  {
    id: 'campaign_12',
    name: 'Small Budget Test',
    budget: { daily: 10 }, // Minimum budget
    status: 'active',
    spend: 8.50,
    impressions: 123,
    clicks: 3,
    conversions: 0,
    ctr: 2.4,
    cpc: 2.83,
    roas: 0,
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString(),
    _createdBy: 'manual',
    _createdAt: '2025-11-08T00:00:00Z',
    _updatedAt: new Date().toISOString()
  },
  
  // Edge Case 10: Very high budget (maximum)
  {
    id: 'campaign_13',
    name: 'Maximum Budget Campaign',
    budget: { daily: 10000 }, // Maximum budget
    status: 'active',
    spend: 9876.54,
    impressions: 1234567,
    clicks: 34567,
    conversions: 2345,
    ctr: 2.8,
    cpc: 0.29,
    roas: 9.5,
    _syncStatus: 'synced',
    _lastSync: new Date().toISOString(),
    _createdBy: 'agent',
    _createdAt: '2025-11-01T00:00:00Z',
    _updatedAt: new Date().toISOString()
  }
]

// Mock reports data
export const MOCK_REPORTS = [
  {
    id: 'report_1',
    title: 'Weekly Performance Report',
    dateRange: {
      start: '2025-11-01T00:00:00Z',
      end: '2025-11-08T23:59:59Z'
    },
    metrics: {
      totalSpend: 12450.67,
      totalConversions: 234,
      avgRoas: 3.2,
      avgCtr: 2.4
    },
    topCampaigns: MOCK_CAMPAIGNS.slice(0, 3),
    bottomCampaigns: MOCK_CAMPAIGNS.slice(-3),
    createdAt: '2025-11-08T10:00:00Z',
    createdBy: 'manual'
  }
]
```

---

## Core Components

### State Indicator (`common/StateIndicator.jsx`)
```javascript
import { Tooltip } from '@/components/ui/tooltip'

const SYNC_STATES = {
  optimistic: { 
    icon: '⏳', 
    color: 'text-yellow-600',
    tooltip: 'Creating...',
    className: 'animate-pulse'
  },
  syncing: { 
    icon: '↻', 
    color: 'text-blue-600',
    tooltip: 'Syncing with Google Ads',
    className: 'animate-spin'
  },
  synced: { 
    icon: '✓', 
    color: 'text-green-600',
    tooltip: 'Up to date',
    className: ''
  },
  sync_failed: { 
    icon: '⚠', 
    color: 'text-red-600',
    tooltip: 'Sync failed. Click to retry.',
    className: 'cursor-pointer hover:scale-110'
  },
  stale: { 
    icon: '⌛', 
    color: 'text-gray-400',
    tooltip: 'Data may be out of date',
    className: ''
  }
}

export const StateIndicator = ({ state, onRetry }) => {
  const config = SYNC_STATES[state] || SYNC_STATES.synced
  const { icon, color, tooltip, className } = config
  
  return (
    <Tooltip content={tooltip}>
      <span 
        className={`${color} ${className}`}
        onClick={state === 'sync_failed' ? onRetry : undefined}
      >
        {icon}
      </span>
    </Tooltip>
  )
}
```

### Data Table (`common/DataTable.jsx`)
```javascript
import { useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { StateIndicator } from './StateIndicator'

export const DataTable = ({ 
  data, 
  columns, 
  onRowClick,
  loading = false,
  error = null 
}) => {
  const [sorting, setSorting] = useState([])
  
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: { sorting }
  })
  
  if (error) {
    return (
      <div className="p-8 text-center text-red-600">
        <p className="text-lg font-semibold">Error loading data</p>
        <p className="text-sm mt-2">{error.message}</p>
      </div>
    )
  }
  
  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    )
  }
  
  return (
    <div className="rounded-md border">
      <table className="w-full">
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="border-b bg-gray-50">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={header.column.getToggleSortingHandler()}
                >
                  <div className="flex items-center gap-2">
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                    {{
                      asc: ' ↑',
                      desc: ' ↓',
                    }[header.column.getIsSorted()] ?? null}
                  </div>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className="hover:bg-gray-50 cursor-pointer"
              onClick={() => onRowClick?.(row.original)}
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-4 py-3 text-sm">
                  {flexRender(
                    cell.column.columnDef.cell,
                    cell.getContext()
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

### Campaign Table (`manual/dashboard/CampaignTable.jsx`)
```javascript
import { useMemo } from 'react'
import { DataTable } from '@/common/DataTable'
import { StateIndicator } from '@/common/StateIndicator'
import { formatCurrency, formatNumber } from '@/utils/format'
import { useCampaignStore } from '@/stores/useCampaignStore'

export const CampaignTable = ({ onCampaignClick }) => {
  const { campaigns, loading, error } = useCampaignStore()
  
  const columns = useMemo(() => [
    {
      accessorKey: '_syncStatus',
      header: '',
      cell: ({ row }) => (
        <StateIndicator 
          state={row.original._syncStatus}
          onRetry={() => handleRetry(row.original.id)}
        />
      )
    },
    {
      accessorKey: 'name',
      header: 'Campaign Name',
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.name}</div>
          <div className="text-xs text-gray-500">
            {row.original._createdBy === 'agent' && '🤖 Created by Agent'}
          </div>
        </div>
      )
    },
    {
      accessorKey: 'budget.daily',
      header: 'Daily Budget',
      cell: ({ row }) => formatCurrency(row.original.budget.daily)
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status
        const colors = {
          active: 'bg-green-100 text-green-800',
          paused: 'bg-yellow-100 text-yellow-800',
          ended: 'bg-gray-100 text-gray-800'
        }
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status]}`}>
            {status}
          </span>
        )
      }
    },
    {
      accessorKey: 'spend',
      header: 'Spend',
      cell: ({ row }) => formatCurrency(row.original.spend)
    },
    {
      accessorKey: 'impressions',
      header: 'Impressions',
      cell: ({ row }) => formatNumber(row.original.impressions)
    },
    {
      accessorKey: 'clicks',
      header: 'Clicks',
      cell: ({ row }) => formatNumber(row.original.clicks)
    },
    {
      accessorKey: 'ctr',
      header: 'CTR',
      cell: ({ row }) => `${row.original.ctr.toFixed(2)}%`
    },
    {
      accessorKey: 'roas',
      header: 'ROAS',
      cell: ({ row }) => `${row.original.roas.toFixed(1)}x`
    }
  ], [])
  
  const handleRetry = async (campaignId) => {
    // Trigger re-fetch for specific campaign
    const campaign = await campaignAPI.getById(campaignId)
    useCampaignStore.getState().updateCampaign(campaignId, campaign)
  }
  
  return (
    <DataTable
      data={campaigns}
      columns={columns}
      loading={loading}
      error={error}
      onRowClick={onCampaignClick}
    />
  )
}
```

### Chat Sidebar (`chat/ChatSidebar.jsx`)
```javascript
import { useState } from 'react'
import { MessageList } from './MessageList'
import { InputBar } from './InputBar'
import { QuickActions } from './QuickActions'
import { useAgentStore } from '@/stores/useAgentStore'
import { agentAPI } from '@/api/agent'
import { useCampaignStore } from '@/stores/useCampaignStore'

export const ChatSidebar = () => {
  const [input, setInput] = useState('')
  const { chatHistory, addMessage, setProcessing } = useAgentStore()
  const { addCampaign, setSyncStatus } = useCampaignStore()
  
  const handleSend = async () => {
    if (!input.trim()) return
    
    // Add user message
    addMessage({
      role: 'user',
      content: input
    })
    
    setInput('')
    setProcessing(true)
    
    try {
      const response = await agentAPI.execute(input)
      
      // Add agent response
      addMessage({
        role: 'assistant',
        content: response.message,
        tool_calls: response.tool_calls
      })
      
      // If campaign was created, add to store
      if (response.campaign) {
        addCampaign({
          ...response.campaign,
          _syncStatus: 'optimistic',
          _createdBy: 'agent'
        })
        
        // Schedule verification
        setTimeout(async () => {
          try {
            const verified = await campaignAPI.getById(response.campaign.id)
            useCampaignStore.getState().updateCampaign(
              response.campaign.id,
              { ...verified, _syncStatus: 'synced' }
            )
          } catch (err) {
            setSyncStatus(response.campaign.id, 'sync_failed')
          }
        }, 10000)
      }
    } catch (error) {
      addMessage({
        role: 'error',
        content: error.message || 'Failed to process request'
      })
    } finally {
      setProcessing(false)
    }
  }
  
  return (
    <div className="h-full flex flex-col bg-white border-l">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">💬 Marketing Co-Pilot</h2>
        <p className="text-sm text-gray-600">Ask me anything about your campaigns</p>
      </div>
      
      <QuickActions onAction={setInput} />
      
      <MessageList messages={chatHistory} />
      
      <InputBar
        value={input}
        onChange={setInput}
        onSend={handleSend}
        disabled={useAgentStore(s => s.isProcessing)}
      />
    </div>
  )
}
```

### Tool Call Display (`chat/ToolCallDisplay.jsx`)
```javascript
import { useState } from 'react'
import { ChevronDown, ChevronRight, Copy } from 'lucide-react'

export const ToolCallDisplay = ({ toolCall }) => {
  const [expanded, setExpanded] = useState(false)
  
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    // Show toast notification
  }
  
  return (
    <div className="mt-2 border rounded-lg overflow-hidden">
      <div 
        className="flex items-center justify-between p-3 bg-gray-50 cursor-pointer hover:bg-gray-100"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          <span className="font-mono text-sm">🔧 {toolCall.tool_name}</span>
          {toolCall.metadata.status === 'success' && (
            <span className="text-xs text-green-600">✓ {toolCall.metadata.duration_ms}ms</span>
          )}
          {toolCall.metadata.status === 'error' && (
            <span className="text-xs text-red-600">✗ Failed</span>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            copyToClipboard(JSON.stringify(toolCall, null, 2))
          }}
          className="p-1 hover:bg-gray-200 rounded"
        >
          <Copy size={14} />
        </button>
      </div>
      
      {expanded && (
        <div className="p-3 bg-white">
          <div className="mb-3">
            <div className="text-xs font-semibold text-gray-600 mb-1">Input:</div>
            <pre className="bg-gray-50 p-2 rounded text-xs overflow-x-auto">
              {JSON.stringify(toolCall.input, null, 2)}
            </pre>
          </div>
          
          <div>
            <div className="text-xs font-semibold text-gray-600 mb-1">Output:</div>
            <pre className="bg-gray-50 p-2 rounded text-xs overflow-x-auto">
              {JSON.stringify(toolCall.output, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
```

---

## Synchronization & State Updates

### Optimistic Update Pattern
```javascript
// Example: Create campaign via agent
const handleAgentCreateCampaign = async (prompt) => {
  // 1. Send request
  const response = await agentAPI.execute(prompt)
  
  // 2. Optimistic update
  if (response.campaign) {
    useCampaignStore.getState().addCampaign({
      ...response.campaign,
      _syncStatus: 'optimistic'
    })
    
    // 3. Schedule verification with exponential backoff
    const verify = async (delay, attempt = 1) => {
      try {
        await new Promise(resolve => setTimeout(resolve, delay))
        
        const verified = await campaignAPI.getById(response.campaign.id)
        useCampaignStore.getState().updateCampaign(
          response.campaign.id,
          { ...verified, _syncStatus: 'synced' }
        )
      } catch (err) {
        if (attempt < 3) {
          // Retry with exponential backoff: 10s → 30s → 2min
          const nextDelay = attempt === 1 ? 30000 : 120000
          verify(nextDelay, attempt + 1)
        } else {
          // Mark as sync_failed after 3 attempts
          useCampaignStore.getState().setSyncStatus(
            response.campaign.id,
            'sync_failed'
          )
        }
      }
    }
    
    verify(10000) // Start with 10s delay
  }
}
```

### Conflict Resolution
```javascript
// Last-writer-wins with version check
const updateCampaign = async (id, updates) => {
  const current = useCampaignStore.getState().campaigns.find(c => c.id === id)
  
  try {
    const result = await campaignAPI.update(id, {
      ...updates,
      _version: current._version
    })
    
    useCampaignStore.getState().updateCampaign(id, result)
  } catch (err) {
    if (err.code === 'VERSION_CONFLICT') {
      // Show banner: "This campaign was updated elsewhere"
      toast.warning('Campaign was modified. Please refresh to see latest changes.')
      
      // Offer to refresh
      const shouldRefresh = confirm('Refresh campaign data?')
      if (shouldRefresh) {
        const fresh = await campaignAPI.getById(id)
        useCampaignStore.getState().updateCampaign(id, fresh)
      }
    } else {
      throw err
    }
  }
}
```

### Staleness Detection
```javascript
// Hook to detect stale data
export const useDataFreshness = () => {
  const lastSync = useCampaignStore(s => s.lastSync)
  const [isStale, setIsStale] = useState(false)
  
  useEffect(() => {
    if (!lastSync) return
    
    const checkStaleness = () => {
      const age = Date.now() - new Date(lastSync).getTime()
      setIsStale(age > 5 * 60 * 1000) // 5 minutes
    }
    
    checkStaleness()
    const interval = setInterval(checkStaleness, 30000) // Check every 30s
    
    return () => clearInterval(interval)
  }, [lastSync])
  
  return { isStale, lastSync }
}

// Usage in Dashboard
const { isStale, lastSync } = useDataFreshness()

return (
  <div>
    {isStale && (
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-yellow-700">
              Data updated {formatDistanceToNow(new Date(lastSync))} ago
            </p>
          </div>
          <button
            onClick={() => refetchCampaigns()}
            className="text-sm text-yellow-700 hover:text-yellow-900 underline"
          >
            🔄 Refresh Data
          </button>
        </div>
      </div>
    )}
    
    <CampaignTable />
  </div>
)
```

---

## Error Handling & Recovery

### Error Boundary
```javascript
import { Component } from 'react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }
  
  componentDidCatch(error, errorInfo) {
    console.error('Error boundary caught:', error, errorInfo)
    // Log to error tracking service (Sentry, etc.)
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="max-w-md p-6 bg-white rounded-lg shadow-lg">
            <h2 className="text-xl font-bold text-red-600 mb-2">
              Something went wrong
            </h2>
            <p className="text-gray-600 mb-4">
              {this.state.error?.message || 'An unexpected error occurred'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Reload Page
            </button>
          </div>
        </div>
      )
    }
    
    return this.props.children
  }
}
```

### Agent Error Recovery
```javascript
// In chat sidebar, handle agent errors gracefully
const handleAgentError = (error) => {
  const errorMessages = {
    'INVALID_BUDGET': 'Budget must be at least $10/day',
    'TARGETING_ERROR': 'Invalid targeting criteria',
    'RATE_LIMIT': 'Too many requests. Please wait a moment.',
    'AUTH_FAILED': 'Session expired. Please log in again.'
  }
  
  const message = errorMessages[error.code] || error.message || 'Something went wrong'
  
  addMessage({
    role: 'error',
    content: message,
    canRetry: !['AUTH_FAILED'].includes(error.code)
  })
  
  // Show retry option for recoverable errors
  if (error.code === 'INVALID_BUDGET') {
    addMessage({
      role: 'assistant',
      content: 'Would you like to try again with a higher budget?',
      quickActions: [
        { label: 'Try with $10/day', value: 'create campaign with $10/day' },
        { label: 'Try with $25/day', value: 'create campaign with $25/day' }
      ]
    })
  }
}
```

---

## Performance Optimizations

### Code Splitting
```javascript
// Route-based code splitting
import { lazy, Suspense } from 'react'

const Dashboard = lazy(() => import('./manual/dashboard/DashboardPage'))
const CopyRefresh = lazy(() => import('./manual/copy-refresh/CopyRefreshPage'))
const Reports = lazy(() => import('./manual/reports/ReportsPage'))

// Usage
<Suspense fallback={<LoadingSpinner />}>
  <Dashboard />
</Suspense>
```

### Memoization
```javascript
// Expensive calculations should be memoized
const MemoizedCampaignTable = memo(CampaignTable, (prev, next) => {
  return (
    prev.campaigns.length === next.campaigns.length &&
    prev.loading === next.loading
  )
})
```

### Virtual Scrolling (Future)
```javascript
// For large datasets (>1000 campaigns)
import { useVirtualizer } from '@tanstack/react-virtual'

// Note: Implement post-MVP if needed
```

---

## Environment Configuration

### `.env.example`
```bash
# API Configuration
VITE_API_BASE=http://localhost:3000/api
VITE_USE_MOCKS=true

# AWS Cognito
VITE_AWS_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=us-east-1_xxxxx
VITE_COGNITO_CLIENT_ID=xxxxx

# Feature Flags
VITE_ENABLE_AGENT=true
VITE_ENABLE_LOGS=true
```

---

## Testing Strategy (Post-MVP)

### Unit Tests (Vitest)
```javascript
// Example: Campaign store tests
describe('useCampaignStore', () => {
  it('should add campaign optimistically', () => {
    const { result } = renderHook(() => useCampaignStore())
    
    act(() => {
      result.current.addCampaign({
        id: 'test',
        name: 'Test Campaign',
        _syncStatus: 'optimistic'
      })
    })
    
    expect(result.current.campaigns).toHaveLength(1)
    expect(result.current.campaigns[0]._syncStatus).toBe('optimistic')
  })
})
```

### Integration Tests (Playwright - Future)
```javascript
test('user can create campaign manually', async ({ page }) => {
  await page.goto('/dashboard')
  await page.click('text=Create Campaign')
  await page.fill('input[name="name"]', 'Test Campaign')
  await page.fill('input[name="budget"]', '50')
  await page.click('text=Create')
  
  await expect(page.locator('text=Test Campaign')).toBeVisible()
})
```

---

## Deployment

### Build Configuration
```javascript
// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
          'state': ['zustand'],
          'aws': ['aws-amplify']
        }
      }
    }
  }
})
```

### Docker (Optional)
```dockerfile
FROM node:20-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## Definition of Done (Wednesday Demo)

### Core Requirements
- [ ] User can log in via Cognito
- [ ] Dashboard loads and displays campaign table with mock data
- [ ] User can create campaign manually (form validation works)
- [ ] Manual campaign creation adds row to table (optimistic update)
- [ ] Agent chat accepts text input
- [ ] Agent can create campaign via natural language
- [ ] Agent-created campaigns appear in table
- [ ] Loading states visible for all async operations
- [ ] Error states display helpful messages
- [ ] Copy Refresh tab renders mock data
- [ ] Reports tab renders mock data
- [ ] Logs tab shows recent actions
- [ ] Sync status indicators show for all campaigns
- [ ] UI is responsive (desktop-first, mobile acceptable)
- [ ] No console errors or unhandled rejections
- [ ] All state managed via Zustand stores
- [ ] Components use shadcn/ui + Tailwind styling
- [ ] MSW mocks work seamlessly

### Nice-to-Have (If Time Permits)
- [ ] Agent undo functionality
- [ ] Report generation with loading animation
- [ ] Stale data indicator with refresh button
- [ ] Quick actions in agent panel
- [ ] Campaign edit functionality
- [ ] Filter/search in campaign table
- [ ] Toast notifications system

---

## Risk Mitigation

### Technical Risks
| Risk | Impact | Mitigation |
|------|--------|------------|
| Cognito setup delays | High | Kieran starts Monday AM; Jason provides credentials by EOD (affects dashboard routing if ProtectedRoute not ready) |
| Agent response format changes | Medium | Define contract early; mock exact structure |
| State sync bugs | Medium | Test optimistic updates thoroughly; add retry logic |
| Performance with large datasets | Low | Virtual scrolling post-MVP; limit initial fetch to 100 |
| MSW conflicts with real API | Low | Environment variable toggle; clear separation |

### Process Risks
| Risk | Impact | Mitigation |
|------|--------|------------|
| Merge conflicts (3 people, 1 repo) | High | File structure separation; common components first |
| Scope creep | High | Stick to 6 user stories; defer everything else |
| Backend delays | Medium | MSW lets us work independently; swap endpoints Friday |
| Design bottlenecks | Low | Use shadcn defaults; Claudia refines post-MVP |

---

## Success Metrics

### Demo Day (Wednesday)
- ✅ Zero crashes during 10-minute walkthrough
- ✅ All 6 user stories demonstrable
- ✅ Professional appearance (not wireframes)
- ✅ Ash approval to proceed to Friday integration

### Integration Day (Friday)
- ✅ Swap MSW mocks for real API endpoints
- ✅ At least 2 services integrated (Campaigns + Reports minimum)
- ✅ Agent creates real campaigns in Google Ads (via dispatcher)
- ✅ Copy Refresh shows live data from Nat's service
- ✅ Ready for customer onboarding Monday

### Week 2 Goals
- ✅ 15 customers onboarded
- ✅ 5+ campaigns created via agent
- ✅ 10+ reports generated
- ✅ Zero critical bugs reported
- ✅ Average session time >5 minutes

---

## Handoff Checklist & Decision Matrix

### Critical Handoffs (Must Complete Before Monday 9 AM)

| Item | Provider | Deadline | Format | Status | Notes |
|------|----------|----------|--------|--------|-------|
| **Cognito Credentials** | Jason | Monday 8 AM | `.env` values | ⏳ Pending | User Pool ID + Client ID (Kiran's dependency - dashboard assumes auth exists) |
| **API Staging URL** | Jason | Monday 9 AM | HTTPS URL | ⏳ Pending | Base URL for API Gateway |
| **Brand Colors** | Tom | Monday 8 AM | Hex codes | ⏳ Pending | Primary + secondary colors |
| **Logo Assets** | Tom | Monday 10 AM | SVG files | ⏳ Pending | Logo + favicon |
| **Domain Name** | Ash | Monday 8 AM | String | ⏳ Pending | Final product name decision |

**Action:** Share this checklist in `#mcp-frontend` Slack channel Sunday evening. Tag providers.

---

### Decision Matrix (Who Decides What)

| Decision | Decision Maker | Deadline | Impact if Delayed |
|----------|----------------|----------|------------------|
| **Domain name** | Ash | Monday 8 AM | Blocks deployment setup |
| **Mobile responsive (MVP)** | Ash + Claudia | Monday noon | Affects component priorities |
| **Error tracking tool** | Jason | Tuesday EOD | Can defer to Week 2 |
| **Component library approach** | Claudia | Monday 9 AM | Blocks component development |
| **API contract validation** | Andrew/Ramesh | Tuesday EOD | Blocks integration testing |
| **Dark mode (MVP)** | Ash | Monday 9 AM | Affects design system |

**Process:** 
- Decision maker posts decision in `#mcp-decisions` Slack channel
- If deadline missed, escalate to Ash immediately
- Document decision in this PRD

---

### Backend Handoffs (Tuesday EOD)

| Item | Provider | Deadline | Format | Status | Notes |
|------|----------|----------|--------|--------|-------|
| **API Contract Validation** | Andrew/Ramesh | Tuesday EOD | JSON examples | ⏳ Pending | Validate against `API_SPEC` in this PRD |
| **Error Format Confirmation** | Andrew/Ramesh | Tuesday EOD | Error code list | ⏳ Pending | Confirm error codes match catalog |
| **Rate Limit Details** | Andrew/Ramesh | Tuesday EOD | Headers + limits | ⏳ Pending | Rate limit headers format |
| **Real API Endpoints** | Jason | Tuesday EOD | HTTPS URLs | ⏳ Pending | Staging environment ready |

**Action:** Frontend team shares `API_SPEC` (from this PRD) with backend team Monday morning. Backend validates by Tuesday EOD.

---

### Design Handoffs

| Item | Provider | Deadline | Format | Status | Notes |
|------|----------|----------|--------|--------|-------|
| **Component Library Decision** | Claudia | Monday 9 AM | shadcn vs custom | ⏳ Pending | Start with shadcn defaults? |
| **Design System Colors** | Tom | Monday 8 AM | Tailwind config | ⏳ Pending | Primary/secondary/accent |
| **Mobile Breakpoints** | Claudia | Monday noon | Responsive strategy | ⏳ Pending | Desktop-first or mobile-first? |

---

### Open Questions (Resolve by Monday 9 AM)

#### Product Decisions
1. **Domain name**: "Marketing Co-Pilot" vs alternatives (Keystroke, etc.)
   - **Decision Maker:** Ash
   - **Deadline:** Monday 8 AM
   - **Impact:** Blocks deployment configuration

2. **Mobile responsive**: Must-have for MVP or defer to Week 2?
   - **Decision Maker:** Ash + Claudia
   - **Deadline:** Monday noon
   - **Impact:** Affects component development priorities

3. **Dark mode**: Out of scope for MVP?
   - **Decision Maker:** Ash
   - **Deadline:** Monday 9 AM
   - **Impact:** Affects design system scope

#### Technical Decisions
4. **Error tracking**: Sentry vs CloudWatch Logs vs custom solution?
   - **Decision Maker:** Jason
   - **Deadline:** Tuesday EOD (can defer to Week 2)
   - **Impact:** Low for MVP (can use console.log initially)

5. **Component library**: Start with shadcn defaults or custom from scratch?
   - **Decision Maker:** Claudia
   - **Deadline:** Monday 9 AM
   - **Recommendation:** Start with shadcn, customize post-MVP

6. **Analytics**: Mixpanel vs Amplitude vs PostHog?
   - **Decision Maker:** Ash
   - **Deadline:** Week 2 (not needed for MVP)
   - **Impact:** Low (can add post-MVP)

---

### Escalation Process

**If handoff is delayed:**
1. **< 1 hour delay:** Ping provider in Slack, continue with assumptions
2. **1-4 hour delay:** Escalate to Ash, document assumptions in PRD
3. **> 4 hour delay:** Block development, escalate immediately

**If decision is unclear:**
1. Document assumption in PRD
2. Tag decision maker in Slack
3. Proceed with assumption (can revert if wrong)

---

### Pre-Monday Checklist (Complete Sunday Evening)

- [ ] Share handoff checklist in `#mcp-frontend` Slack
- [ ] Tag all providers (Jason, Tom, Ash, Andrew, Ramesh, Claudia)
- [ ] Create `#mcp-decisions` Slack channel for decision tracking
- [ ] Set up `.env.example` file with placeholder values
- [ ] Verify all team members have repo access
- [ ] Confirm Monday 9 AM standup location/time

---

## Appendix: Slack Message Templates

### Sunday Night Handoff Reminder

```
@jason @tom @ash - Handoff reminder for Monday:

**Needed by 8 AM:**
- Cognito credentials (Jason) → `.env` values (Kiran's dependency - dashboard assumes auth exists)
- Brand colors (Tom) → Hex codes
- Domain name decision (Ash) → Final product name

**Needed by 9 AM:**
- API staging URL (Jason) → HTTPS URL

**Needed by 10 AM:**
- Logo assets (Tom) → SVG files

See handoff checklist: <link to PRD section>

Please confirm receipt. If you can't deliver by deadline, let me know ASAP so we can adjust.
```

### Monday Morning Standup Template

```
Daily Standup - Monday Nov 11, 9:00 AM

Format (2 min per person):
1. What did you complete? (none - first day)
2. What are you working on today?
3. Any blockers?

Today's goals:
- Kieran: Auth working by EOD (separate from dashboard/agent work)
- Claudia: Common components by EOD
- Matt: Stores + API client by EOD

Handoff status check:
- Cognito creds: [✅ received / ⏳ waiting] (Kiran's dependency)
- Brand colors: [✅ received / ⏳ waiting]
- Domain name: [✅ decided / ⏳ waiting]
- API staging URL: [✅ received / ⏳ waiting]

If waiting on handoff >1 hour, escalate to @ash
```

### Decision Announcement Template

```
📢 Decision: [Decision Name]

**Decision:** [What was decided]
**Decision Maker:** [Who made it]
**Impact:** [What this affects]
**Effective:** [When it takes effect]

**Details:**
[Additional context]

**Action Required:**
- [ ] [Action item 1]
- [ ] [Action item 2]

Tag: #mcp-decisions
```

### Blocker Escalation Template

```
🚨 Blocker Alert

**What's blocked:** [Brief description]
**Who's blocked:** [Your name]
**Blocked by:** [What/who is blocking]
**Since:** [How long]
**Impact:** [What can't be done]

**What I've tried:**
- [Attempt 1]
- [Attempt 2]

**What I need:**
- [Specific ask]

**Escalating to:** @ash
```

---

## Appendix: Component Behavior Specifications

**Note:** These specs provide complete behavior documentation. For MVP, code examples are sufficient, but these specs improve one-shotability and are useful for Week 2+ documentation.

### CampaignTable Component

```javascript
/**
 * CampaignTable Component - Complete Specification
 * 
 * @component
 * 
 * @props
 * - campaigns: Campaign[] (required) - Array of campaign objects
 * - loading: boolean (default: false) - Show loading spinner
 * - error: Error | null (default: null) - Show error state
 * - onRowClick: (campaign: Campaign) => void (optional) - Row click handler
 * - onSort: (field: string, order: 'asc'|'desc') => void (optional) - Sort handler
 * - emptyState: ReactNode (optional) - Custom empty state component
 * 
 * @behavior
 * - Initial render: Shows all campaigns in default sort order (spend desc)
 * - Loading: Replaces table with centered spinner + "Loading..." text
 * - Error: Replaces table with red error message + error.message text
 * - Empty: Shows "No campaigns yet" with "Create Campaign" CTA button
 * - Row hover: Background changes to bg-gray-50
 * - Row click: Calls onRowClick with campaign data, navigates to /campaigns/:id
 * - Header click: Toggles sort order (asc ↔ desc), calls onSort callback
 * - Sync status: Shows StateIndicator icon, animates for 'syncing' state
 * 
 * @states
 * - default: Normal table display
 * - loading: Spinner overlay
 * - error: Error message display
 * - empty: No campaigns message
 * - sorting: Column header shows ↑ or ↓ indicator
 * 
 * @responsive
 * - Desktop (>1024px): Full table with all 9 columns
 * - Tablet (768-1024px): Hide CTR and CPC columns (7 columns)
 * - Mobile (<768px): Card view instead of table (vertical stack)
 * 
 * @accessibility
 * - Table: aria-label="Campaigns table"
 * - Sortable headers: aria-sort="ascending|descending|none"
 * - Rows: role="row", aria-label="Campaign {name}"
 * - Row click: Enter key triggers onRowClick
 * - Loading: aria-busy="true", aria-live="polite"
 * - Error: role="alert", aria-live="assertive"
 * 
 * @example
 * <CampaignTable
 *   campaigns={campaigns}
 *   loading={isLoading}
 *   error={error}
 *   onRowClick={(campaign) => navigate(`/campaigns/${campaign.id}`)}
 *   onSort={(field, order) => setSortConfig({ field, order })}
 * />
 */
```

### CreateCampaignModal Component

```javascript
/**
 * CreateCampaignModal Component - Complete Specification
 * 
 * @component
 * 
 * @props
 * - open: boolean (required) - Controls modal visibility
 * - onClose: () => void (required) - Close handler
 * - onSubmit: (data: CampaignFormData) => Promise<void> (required) - Submit handler
 * - initialData?: Partial<CampaignFormData> (optional) - Pre-fill form data
 * 
 * @behavior
 * - Open: Modal appears with form, focus on first input (name)
 * - Close: Click outside, ESC key, or X button closes modal
 * - Validation: Real-time validation on blur, submit validation on form submit
 * - Submit: Shows loading state, disables form, calls onSubmit
 * - Success: Closes modal, shows success toast, refreshes campaign list
 * - Error: Shows error message below form, keeps modal open
 * 
 * @form-fields
 * - name: Text input, required, 3-100 chars, alphanumeric + spaces/hyphens/underscores
 * - budget.daily: Number input, optional, $10-$10,000, currency format
 * - budget.total: Number input, optional, $50+, currency format
 * - status: Select dropdown, optional, defaults to 'draft'
 * - targetingCriteria.locations: Multi-select, optional, max 10 items
 * - targetingCriteria.ageRange: Text input, optional, format "min-max"
 * - targetingCriteria.keywords: Multi-input, optional, max 50 items
 * 
 * @validation-rules
 * - At least one budget type (daily or total) required
 * - If both budgets provided, total >= 7 * daily
 * - Name must be unique (checked on submit)
 * 
 * @accessibility
 * - Modal: role="dialog", aria-modal="true", aria-labelledby="modal-title"
 * - Form: aria-label="Create campaign form"
 * - Required fields: aria-required="true"
 * - Error messages: aria-live="polite", aria-describedby="error-{field}"
 * - Submit button: aria-label="Create campaign"
 */
```

### ChatSidebar Component

```javascript
/**
 * ChatSidebar Component - Complete Specification
 * 
 * @component
 * 
 * @props
 * - collapsed?: boolean (default: false) - Collapse sidebar
 * - onToggle?: () => void (optional) - Toggle collapse handler
 * 
 * @behavior
 * - Initial: Shows chat history, input bar, quick actions
 * - Message send: Adds user message, shows typing indicator, calls API
 * - Agent response: Adds agent message with tool calls, updates campaign store if campaign created
 * - Error: Shows error message with retry option
 * - Tool calls: Expandable sections showing input/output JSON
 * - Quick actions: Pre-filled prompts for common actions
 * 
 * @states
 * - idle: Normal chat state
 * - processing: Agent is processing (shows typing indicator)
 * - error: Error occurred (shows error message)
 * 
 * @message-types
 * - user: User message (plain text)
 * - assistant: Agent response (markdown supported)
 * - error: Error message (red styling)
 * - tool_call: Tool execution (expandable JSON)
 * 
 * @accessibility
 * - Sidebar: aria-label="Agent chat sidebar"
 * - Input: aria-label="Type your message", aria-describedby="input-help"
 * - Messages: aria-live="polite" for new messages
 * - Tool calls: aria-expanded="true|false"
 */
```

---

## Appendix: Quick Reference

### Key Files to Build (Prioritized)
1. **Auth** (Kieran) - *Not in dashboard/agent scope*
   - `auth/CognitoConfig.js`
   - `auth/AuthContext.jsx`
   - `auth/LoginPage.jsx`
   - `auth/ProtectedRoute.jsx`
   - `stores/useAuthStore.js`

2. **Common Components** (Claudia → All)
   - `common/DataTable.jsx`
   - `common/Button.jsx`
   - `common/Input.jsx`
   - `common/Modal.jsx`
   - `common/StateIndicator.jsx`

3. **Stores** (Matt → All)
   - `stores/useCampaignStore.js`
   - `stores/useAgentStore.js`
   - `stores/useUIStore.js`

4. **API Layer** (Matt)
   - `api/client.js`
   - `api/campaigns.js`
   - `api/agent.js`
   - `mocks/handlers.js`

5. **Dashboard** (Matt)
   - `manual/dashboard/DashboardPage.jsx`
   - `manual/dashboard/CampaignTable.jsx`
   - `manual/dashboard/CreateCampaignModal.jsx`

6. **Agent Chat** (Matt)
   - `chat/ChatSidebar.jsx`
   - `chat/MessageList.jsx`
   - `chat/ToolCallDisplay.jsx`

### Critical Paths
```
Monday: Common Components + Stores + Routing (Auth handled separately by Kiran)
Tuesday: Dashboard + Campaign Table + MSW Mocks
Wednesday: Agent Chat + Demo Prep
Thursday: Copy Refresh + Reports + Polish
Friday: Integration + Bug Fixes
```

### Team Coordination
- **Daily standup**: 9 AM (15 min max)
- **Integration sync**: Wednesday 10:59 AM (MVP demo to Ash)
- **Code freeze**: Friday 4 PM
- **Deployment**: Friday 5 PM

---

## UI Customization Architecture

### Philosophy: "Opinionated Defaults + Infinite Flexibility"

**Key Insight:** Every performance marketer has their own workflow, and forcing them into a one-size-fits-all interface is why tools fail. The solution is to build a **platform**, not just an app.

**Approach:** Start with opinionated defaults (works out of the box), then add customization layers (5 min, 30 min, unlimited) that let users save and share their customizations.

### Customization Levels

**Level 1: Out-of-the-Box (No Customization)**
- Default dashboard works great for 80% of users
- Standard metrics, standard layout
- Beginner-friendly

**Level 2: Light Customization (5 minutes)**
- Rearrange widgets
- Show/hide columns
- Pin favorite views
- Set default filters

**Level 3: Power User (30 minutes)**
- Create custom dashboards
- Build custom metrics
- Set up automated workflows
- Create saved views

**Level 4: Platform (Unlimited)**
- Custom integrations via API
- Scripting/automation
- Embedded analytics
- White-label deployment

### Core Customization Features

#### 1. Customizable Dashboards (Widget System)

**Purpose:** Allow users to create multiple dashboards with different widget configurations for different workflows.

**Components:**
- `DashboardWidget` - Individual widget component
- `DashboardEditor` - Edit mode for rearranging widgets
- `WidgetLibrary` - Available widgets to add

**Widget Types:**
- Metrics Cards (choose which 4 metrics)
- Campaign Table (choose columns, filters)
- Charts (line, bar, pie - custom metrics)
- Recent Activity Feed
- AI Recommendations
- Budget Pacing Tracker
- Custom Metric Widget (define your own)
- iFrame Embed (external tool)

**User Flow:**
1. Click "Edit Mode" button
2. Drag widgets to rearrange
3. Click "+ Add Widget" to add new
4. Click gear icon on widget to configure
5. Click "Save" to persist layout

**Data Model:**
```typescript
interface DashboardWidget {
  id: string
  type: 'metrics' | 'table' | 'chart' | 'feed' | 'custom'
  position: { x: number, y: number, w: number, h: number }
  config: {
    metrics?: string[] // For metrics widget
    columns?: string[] // For table widget
    chartType?: 'line' | 'bar' | 'pie' // For chart widget
    filters?: Filter[] // For any widget
  }
}

interface UserDashboard {
  id: string
  name: string
  isDefault: boolean
  widgets: DashboardWidget[]
}
```

**Storage:** Store in `useUIStore` with persistence to localStorage, sync to backend API

---

#### 2. Custom Metrics Builder

**Purpose:** Allow users to define their own calculated metrics (e.g., "Blended ROAS" across Google Ads + Meta Ads).

**Components:**
- `CustomMetricBuilder` - Form for creating metrics
- `MetricFormulaEditor` - Code editor for formulas
- `MetricPreview` - Live preview of calculated value

**User Flow:**
1. Click "Create Custom Metric"
2. Enter metric name
3. Write formula using available fields
4. Preview calculation
5. Save metric

**Data Model:**
```typescript
interface CustomMetric {
  id: string
  name: string
  formula: string // JavaScript expression
  format: 'currency' | 'number' | 'percent' | 'multiplier'
  decimals: number
  color?: string // For conditional formatting
  description?: string
}
```

**Available Fields:**
- `google_revenue`, `google_spend`
- `meta_revenue`, `meta_spend`
- `conversions`, `clicks`, `impressions`
- Other campaign metrics

**Storage:** Store in `useUIStore` with persistence, sync to backend API

---

#### 3. Saved Views / Workspaces

**Purpose:** Allow users to save filter, column, and sort configurations for quick access to different campaign views.

**Components:**
- `SavedViewsDropdown` - View selector
- `SaveViewModal` - Modal for saving current view
- `ViewManager` - Manage all saved views

**User Flow:**
1. Apply filters, columns, sort
2. Click "Save View"
3. Enter name
4. View appears in dropdown
5. Click view name to load

**Data Model:**
```typescript
interface SavedView {
  id: string
  name: string
  filters: Filter[]
  sortBy: { field: string, order: 'asc' | 'desc' }
  columns: string[]
  isDefault?: boolean
  isPinned?: boolean
}
```

**Storage:** Store in `useUIStore` with persistence, sync to backend API

---

#### 4. Workflow Automations (Visual Builder)

**Purpose:** Allow users to create automated workflows (e.g., approval workflow for compliance).

**Components:**
- `WorkflowBuilder` - Visual workflow editor
- `WorkflowStep` - Individual step component
- `WorkflowTrigger` - Trigger configuration
- `WorkflowAction` - Action configuration

**User Flow:**
1. Click "Create Workflow"
2. Select trigger (e.g., "When campaign is created")
3. Add conditions (e.g., "Budget > $1,000")
4. Add actions (e.g., "Set status to Pending Review")
5. Test workflow
6. Save and activate

**Data Model:**
```typescript
interface Workflow {
  id: string
  name: string
  trigger: {
    event: 'campaign_created' | 'budget_exceeded' | 'roas_below_threshold' | etc.
    conditions: Condition[]
  }
  actions: Action[]
  isActive: boolean
}

interface Action {
  type: 'set_status' | 'send_email' | 'call_webhook' | 'pause_campaign' | etc.
  config: Record<string, any>
  delay?: number // Wait X seconds before executing
}
```

**Storage:** Store in backend API, sync to `useUIStore`

---

#### 5. Template System

**Purpose:** Allow users to create campaign templates for recurring workflows (e.g., seasonal sales).

**Components:**
- `TemplateLibrary` - List of templates
- `TemplateEditor` - Edit template configuration
- `CreateFromTemplate` - Wizard for using template

**User Flow:**
1. Create campaign manually
2. Click "Save as Template"
3. Enter template name
4. Later: Click "Use Template"
5. Apply transformations (replace text, multiply budgets)
6. Create campaign

**Data Model:**
```typescript
interface CampaignTemplate {
  id: string
  name: string
  description?: string
  campaignConfig: Partial<Campaign>
  transformRules?: TransformRule[]
  lastUsed?: Date
}
```

**Storage:** Store in backend API, sync to `useUIStore`

---

#### 6. Custom Table Columns

**Purpose:** Allow users to add calculated columns to tables (e.g., "Days Until Budget Runs Out").

**Components:**
- `ColumnChooserModal` - Manage visible columns
- `CustomColumnBuilder` - Create custom columns
- `ColumnFilterMenu` - Filter by column values

**User Flow:**
1. Click "Manage Columns"
2. Click "+ Add Custom Column"
3. Enter column name
4. Write formula
5. Save column
6. Column appears in table

**Data Model:**
```typescript
interface CustomColumn {
  id: string
  name: string
  formula: string
  format: 'currency' | 'number' | 'percent' | 'text'
  decimals?: number
}
```

**Storage:** Store in `useUIStore` with persistence, sync to backend API

---

#### 7. Command Palette (Power User Feature)

**Purpose:** Keyboard-driven workflow for power users.

**Components:**
- `CommandPalette` - Modal with search
- `CommandRegistry` - Available commands

**User Flow:**
1. Press `Cmd+K` (Mac) or `Ctrl+K` (Windows)
2. Type command or search
3. Select command
4. Execute

**Commands:**
- `create campaign [name]`
- `pause campaign [name]`
- `show campaigns where roas < 2.5`
- `generate report for last 7 days`
- `duplicate campaign [name] as [new name]`

**Storage:** Commands defined in code, user preferences in `useUIStore`

---

#### 8. AI Prompt Library (Agent Customization)

**Purpose:** Allow users to save and reuse AI prompts for their specific workflows.

**Components:**
- `PromptLibrary` - List of saved prompts
- `PromptEditor` - Edit prompt with variables
- `PromptExecutor` - Execute prompt with variable substitution

**User Flow:**
1. Create prompt in chat
2. Click "Save Prompt"
3. Add variables (e.g., `SALE_NAME`)
4. Later: Click prompt from library
5. Fill variables
6. Execute

**Data Model:**
```typescript
interface SavedPrompt {
  id: string
  name: string
  prompt: string
  variables: string[] // Variable names like ["SALE_NAME", "BUDGET"]
  description?: string
}
```

**Storage:** Store in `useUIStore` with persistence, sync to backend API

---

### Technical Architecture

#### Data Model

```typescript
interface UserPreferences {
  // Dashboard customization
  dashboards: UserDashboard[]
  defaultDashboardId: string
  
  // Saved views
  savedViews: SavedView[]
  
  // Custom metrics
  customMetrics: CustomMetric[]
  
  // Workflows
  workflows: Workflow[]
  
  // Templates
  templates: CampaignTemplate[]
  
  // UI preferences
  theme: 'light' | 'dark'
  density: 'compact' | 'comfortable' | 'spacious'
  defaultView: 'table' | 'cards' | 'kanban'
  
  // Column preferences per view
  columnPreferences: Record<string, {
    visible: string[]
    order: string[]
    widths: Record<string, number>
  }>
  
  // Saved prompts
  savedPrompts: SavedPrompt[]
}
```

#### Storage Strategy

**Frontend (localStorage):**
- Cache preferences for instant load
- Persist UI state (column widths, widget positions)
- Store draft customizations

**Backend (DynamoDB):**
- Primary source of truth
- Sync across devices
- Version control for templates/workflows

**Sync Pattern:**
1. Load from localStorage on mount (instant)
2. Fetch from backend in background
3. Merge and resolve conflicts (local wins for UI preferences)
4. Save changes to both localStorage and backend

---

### Implementation Priority

#### Phase 1: Foundation (Week 1)
1. ✅ Customizable table columns (show/hide)
2. ✅ Saved views (filters + sorts)
3. ✅ Dashboard widget rearrangement

#### Phase 2: Power Features (Week 2-3)
4. ⏳ Custom metrics builder
5. ⏳ Template system
6. ⏳ Workflow automations

#### Phase 3: Advanced (Month 2)
7. 🔮 Command palette
8. 🔮 AI prompt library
9. 🔮 Custom integrations

---

### Key Use Cases

#### Use Case 1: Agency Weekly Client Reporting
**User:** Mike (agency PM with 15 clients)

**Needs:**
- One-click report generation per client
- Customizable report template (each client cares about different metrics)
- Automated email sending (same time every week)
- White-label branding per client
- Comparison to client's goals (not just last period)

**Solution:** Custom dashboards + saved views + workflow automations

---

#### Use Case 2: E-commerce Seasonal Campaign Launch
**User:** Sarah (e-commerce marketer at D2C brand)

**Needs:**
- "Clone and Transform" workflow: duplicate campaign, apply bulk transformations
- Template system for seasonal campaigns
- Budget allocation formula based on historical ROAS
- Automated rules that carry over from previous year
- One-click audience refresh

**Solution:** Template system + custom metrics + workflow automations

---

#### Use Case 3: Multi-Brand Campaign Manager
**User:** David (manages 8 sub-brands for parent company)

**Needs:**
- Unified dashboard showing all brands
- Custom budget allocation view (not standard metrics)
- Cross-brand performance comparisons
- Automated alerts for brand-specific thresholds (different per brand)
- Single-pane-of-glass management

**Solution:** Custom dashboards + custom metrics + workflow automations

---

#### Use Case 4: Compliance-Heavy Industry Marketer
**User:** Jennifer (pharma/finance marketer with strict compliance)

**Needs:**
- Built-in approval workflow (submit → review → publish)
- Audit trail of all copy changes
- Compliance checklist per campaign
- Auto-flag potentially non-compliant language
- Integration with compliance tools (Veeva, etc.)

**Solution:** Workflow automations + template system + custom integrations

---

#### Use Case 5: Performance Analyzer / Data Nerd
**User:** Alex (data-driven marketer who lives in Excel)

**Needs:**
- Custom metric builder (define formulas, save as reusable metrics)
- Multi-source data integration (Google Ads + GA4 + Shopify)
- Real-time calculated fields
- Custom dashboards with SQL-like filtering
- Scheduled exports of custom reports

**Solution:** Custom metrics + custom dashboards + saved views + workflow automations

---

## Conclusion

This PRD provides a complete blueprint for building Marketing Co-Pilot's frontend in 5 days. The architecture is designed for speed (MSW mocks enable autonomous development), resilience (optimistic updates with verification), and extensibility (modular structure for easy additions).

**Key Success Factors:**
1. **Parallel Development**: File structure prevents conflicts
2. **Mock-First**: No waiting on backend
3. **Component Reusability**: Build once, use everywhere
4. **Clear Ownership**: Each person owns specific directories
5. **Incremental Integration**: Works standalone, then connects

**Next Steps:**
1. Generate dev checklist from this PRD
2. Set up repo with directory structure
3. Initialize Vite + React + Tailwind
4. Install dependencies (Zustand, shadcn, MSW, Amplify)
5. Start building (Monday 9 AM)

---

**Document Version:** 1.2  
**Last Updated:** December 2024  
**Status:** Ready for Implementation

---

## UI Polish & Error Handling

### Overview

To ensure a production-ready user experience, all services must have independent loading states, comprehensive error handling, contextual empty states, and data freshness indicators. This section defines the requirements for service-specific UI polish and error handling.

### Priority 1: Service-Specific Loading States

**Requirement:** Each service (Copy Refresh, Ad Fraud, Reports, Campaigns) should have independent loading states. If one service is slow or fails, other parts of the UI should remain responsive and functional.

**Technical Implementation:**
- Create `useServiceData` hook for service-specific data fetching
- Use React Query for caching and stale data support
- Show cached data with warning when service is slow
- Each page manages its own loading state independently

**User Experience:**
- Users can navigate between services even if one is loading
- Cached data shown with "outdated" warning when appropriate
- No global loading spinner blocking entire UI

### Priority 2: Service Error Boundaries

**Requirement:** When a service fails, show user-friendly error messages that identify which service failed, explain what went wrong in plain English, and provide actionable next steps.

**Technical Implementation:**
- Create `ServiceErrorMessage` component for user-friendly error display
- Create `ErrorBoundary` wrapper for React error catching
- Map technical errors to plain English messages
- Provide retry and error details copy functionality

**Error Types Handled:**
- Network errors (connection issues)
- Authentication errors (401, session expired)
- Rate limiting (429, too many requests)
- Server errors (500, service down)
- Generic errors (fallback)

### Priority 3: Empty States

**Requirement:** When a service returns no data, show contextual empty states that explain why there's no data and suggest what the user should do next.

**Technical Implementation:**
- Create `EmptyState` component with icon, title, description, optional action
- Add empty states to all service pages
- Use appropriate icons/emojis for each context
- Provide actionable CTAs where relevant

**Empty State Scenarios:**
- Copy Refresh: "No campaigns need optimization" (success message)
- Ad Fraud: "No suspicious activity detected" (success message)
- Reports: "No reports yet" (with generate CTA)
- Campaigns: "No campaigns yet" (with create CTA)
- Logs: "No activity yet"

### Priority 4: Data Freshness Indicators

**Requirement:** Show users when data was last fetched/updated so they know if they're looking at stale data. Include manual refresh button.

**Technical Implementation:**
- Create `DataFreshness` component showing "Last updated X ago"
- Show stale warning after 5 minutes
- Include refresh button with loading spinner
- Update timestamp after successful refresh

**User Experience:**
- Users know when data was last updated
- Stale data clearly marked
- Easy manual refresh available

### Priority 5: Loading States

**Requirement:** Every service should have a contextual loading state that shows what's being loaded.

**Technical Implementation:**
- Create `LoadingState` component with spinner and message
- Display service name in loading message
- Consistent loading UI across all pages
- Non-blocking loading states

**User Experience:**
- Clear indication of what's loading
- Consistent loading experience
- Loading doesn't block other UI elements

### Components Required

**New Components:**
1. `useServiceData` hook - Service-specific data fetching
2. `ServiceErrorMessage` - User-friendly error messages
3. `ErrorBoundary` - React error boundary wrapper
4. `EmptyState` - Contextual empty states
5. `DataFreshness` - Last updated timestamp + refresh
6. `LoadingState` - Loading spinner with message

**Pages to Update:**
- CopyRefreshPage - Add useServiceData, empty state, loading, error handling
- AdFraudPage - Add useServiceData, empty state, loading, error handling
- ReportsPage - Add useServiceData, empty state, loading, error handling
- DashboardPage - Add useServiceData, empty state, loading, error handling
- CampaignsPage - Add empty state for no campaigns
- LogsPage - Add empty state for no logs

### Acceptance Criteria

**Service-Specific Loading States:**
- ✅ When Copy Refresh is loading, other tabs still work
- ✅ When Ad Fraud fails, Copy Refresh still loads
- ✅ Cached data shows with "outdated" warning when service is slow
- ✅ Each page shows its own loading spinner (not global)

**Error Handling:**
- ✅ Network error shows user-friendly message
- ✅ 401 error suggests logging in again
- ✅ 429 error asks user to wait
- ✅ 500 error explains service is down
- ✅ "Copy Error Details" button works
- ✅ "Retry" button refetches data
- ✅ Error in one service doesn't crash entire app

**Empty States:**
- ✅ Empty campaigns list shows "Create Campaign" CTA
- ✅ Empty Copy Refresh shows "No optimization needed" message
- ✅ Empty Ad Fraud shows "No fraud detected" success message
- ✅ Empty Reports shows "Generate Report" CTA
- ✅ Empty Logs shows "No activity yet" message
- ✅ Icons/emoji display correctly

**Data Freshness:**
- ✅ "Last updated X ago" shows on all data pages
- ✅ Stale data warning appears after 5 minutes
- ✅ Refresh button triggers refetch
- ✅ Spinner shows while refreshing
- ✅ Timestamp updates after successful refresh

**Loading States:**
- ✅ Loading spinner shows while fetching data
- ✅ Service name displays in loading message
- ✅ Loading doesn't block other UI elements
- ✅ Loading state clears when data arrives