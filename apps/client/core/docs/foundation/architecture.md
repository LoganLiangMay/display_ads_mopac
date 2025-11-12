# Marketing Co-Pilot UI - Architecture Document

**Version:** 1.0  
**Date:** November 9, 2025  
**Team:** Frontend (Matt - Dashboard/Agent, Kieran - Auth, Claudia - Components)  
**Scope:** Dashboard/Agent UI Architecture (Auth handled separately by Kiran)

---

## Overview

This document describes the system architecture for the Marketing Co-Pilot UI frontend. The architecture is designed for **one-shot parallel development** with clear separation of concerns, enabling team members to work independently on different modules.

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Frontend (Vite + SWC)               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Auth Layer (Kiran)                                  │   │
│  │  ├─ CognitoConfig.js                                 │   │
│  │  ├─ AuthContext.jsx                                  │   │
│  │  ├─ LoginPage.jsx                                    │   │
│  │  └─ ProtectedRoute.jsx                               │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Manual UI (Center Panel - Matt)                     │   │
│  │  ├─ DashboardPage.jsx                                │   │
│  │  ├─ CampaignTable.jsx                                │   │
│  │  ├─ CreateCampaignModal.jsx                          │   │
│  │  ├─ CopyRefreshPage.jsx                              │   │
│  │  └─ ReportsPage.jsx                                  │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Agent UI (Right Sidebar - Matt)                     │   │
│  │  ├─ ChatSidebar.jsx                                  │   │
│  │  ├─ MessageList.jsx                                  │   │
│  │  ├─ ToolCallDisplay.jsx                              │   │
│  │  └─ InputBar.jsx                                     │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  State Management (Zustand)                          │   │
│  │  ├─ useCampaignStore.js                              │   │
│  │  ├─ useAgentStore.js                                 │   │
│  │  ├─ useUIStore.js                                    │   │
│  │  └─ useFilterStore.js                                │   │
│  │  └─ useAuthStore.js (Kiran's work)                   │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  API Client Layer                                     │   │
│  │  ├─ client.js (base fetch wrapper)                   │   │
│  │  ├─ campaigns.js                                     │   │
│  │  ├─ agent.js                                         │   │
│  │  ├─ reports.js                                       │   │
│  │  └─ copyRefresh.js                                   │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Mocking Layer (MSW)                                  │   │
│  │  ├─ browser.js (worker setup)                        │   │
│  │  ├─ handlers.js (API route handlers)                 │   │
│  │  ├─ data.js (mock fixtures)                          │   │
│  │  └─ errorScenarios.js (error testing)                │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                        ↓ Bearer Token (JWT)
┌─────────────────────────────────────────────────────────────┐
│                    AWS API Gateway                           │
│  └─ JWT Validation                                           │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│                    Main API (Orchestration)                  │
│  ├─ /api/campaigns (CRUD operations)                        │
│  ├─ /api/agent/execute (AI agent execution)                 │
│  ├─ /api/copy-refresh/optimize (copy optimization)          │
│  ├─ /api/reports/generate (report generation)               │
│  └─ /api/ad-fraud/list (fraud detection)                   │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│                    Backend Services                          │
│  ├─ Dispatcher Service → Google Ads API                     │
│  ├─ Copy Refresh Service                                    │
│  ├─ Ad Fraud Detection Service                              │
│  ├─ Redis Cache (5min TTL for campaign data)                │
│  └─ DynamoDB (Persistent storage)                           │
└─────────────────────────────────────────────────────────────┘
```

---

## Frontend Architecture Layers

### 1. Presentation Layer

**Components:**
- **Layout Components**: `AppLayout.jsx`, `AuthLayout.jsx` (routing)
- **Common Components**: `Button.jsx`, `Input.jsx`, `DataTable.jsx`, `Modal.jsx`, `Spinner.jsx`, `Alert.jsx`, `Badge.jsx`, `Card.jsx`, `StateIndicator.jsx`, `Toast.jsx` (Claudia's work)
- **Feature Components**: Dashboard, Campaign Management, Agent Chat, Copy Refresh, Reports (Matt's work)

**Responsibilities:**
- Render UI based on state
- Handle user interactions
- Display loading/error/empty states
- Show sync status indicators

### 2. State Management Layer

**Zustand Stores:**
- `useCampaignStore.js` - Campaign data, loading, error, sync status
- `useAgentStore.js` - Chat history, processing state, recent actions
- `useUIStore.js` - Active tab, sidebar state (persisted)
- `useFilterStore.js` - Filters, date range, sort (persisted, except search)
- `useAuthStore.js` - User, token, authentication state (Kiran's work)

**Responsibilities:**
- Centralized state management
- Optimistic updates
- State persistence (localStorage)
- State synchronization with API

### 3. API Client Layer

**Structure:**
- `api/client.js` - Base fetch wrapper with auth headers, error parsing
- `api/campaigns.js` - Campaign CRUD endpoints
- `api/agent.js` - Agent execution endpoints
- `api/reports.js` - Report generation endpoints
- `api/copyRefresh.js` - Copy optimization endpoints
- `api/adFraud.js` - Fraud detection endpoints
- `api/endpoints.js` - URL constants

**Responsibilities:**
- HTTP request handling
- Authentication token management (from useAuthStore)
- Error parsing and transformation
- Request/response transformation

### 4. Mocking Layer (MSW)

**Structure:**
- `mocks/browser.js` - MSW worker initialization
- `mocks/handlers.js` - API route handlers
- `mocks/data.js` - Mock data fixtures (13+ campaigns with edge cases)
- `mocks/errorScenarios.js` - Error scenario toggling

**Responsibilities:**
- In-browser API mocking for development autonomy
- Error scenario simulation
- Realistic response delays
- Edge case testing

### 5. Routing Layer

**Structure:**
- `routes/index.jsx` - Route definitions
- `layouts/AppLayout.jsx` - Main app layout
- `layouts/AuthLayout.jsx` - Auth pages layout
- `utils/useQueryParams.js` - Query parameter hook

**Responsibilities:**
- Route configuration
- Protected route guards (using ProtectedRoute from Kiran)
- Navigation management
- Query parameter handling

---

## Data Flow

### Campaign Creation Flow (Manual)

```
User Action: Click "Create Campaign"
  ↓
CreateCampaignModal.jsx
  ↓ (form validation)
CampaignStore.addCampaign() [optimistic]
  ↓
API Client: POST /api/campaigns
  ↓
MSW Handler (or Real API)
  ↓
CampaignStore.updateCampaign() [verify after 10s]
  ↓
UI Updates: Table shows new campaign with sync status
```

### Campaign Creation Flow (Agent)

```
User Action: Type "Create summer sale campaign"
  ↓
AgentStore.addMessage() [user message]
  ↓
API Client: POST /api/agent/execute
  ↓
AgentStore.setProcessing(true)
  ↓
MSW Handler (or Real API) returns tool_call
  ↓
AgentStore.addMessage() [assistant message with tool_call]
  ↓
CampaignStore.addCampaign() [from tool_call result]
  ↓
UI Updates: Chat shows tool execution, table shows new campaign
```

### Campaign Sync Flow

```
Initial Load:
  DashboardPage mounts
    ↓
  CampaignStore.fetchCampaigns()
    ↓
  API Client: GET /api/campaigns
    ↓
  CampaignStore.setCampaigns() [with sync status]
    ↓
  UI Renders: Table with sync indicators

Background Sync:
  Every 5 minutes OR on user refresh
    ↓
  CampaignStore.refreshCampaigns()
    ↓
  API Client: GET /api/campaigns
    ↓
  CampaignStore.updateSyncStatus() [synced/stale/failed]
    ↓
  UI Updates: Sync indicators change
```

---

## Component Hierarchy

### App Structure

```
App (root)
├─ AuthProvider (Kiran's work)
│  └─ Router
│     ├─ AuthLayout (for /login)
│     │  └─ LoginPage (Kiran's work)
│     └─ AppLayout (for protected routes)
│        ├─ Nav (sidebar navigation)
│        ├─ Main Content Area
│        │  ├─ DashboardPage
│        │  │  ├─ MetricsOverview
│        │  │  └─ CampaignTable
│        │  ├─ CopyRefreshPage
│        │  ├─ ReportsPage
│        │  └─ AdFraudPage (if in scope)
│        └─ ChatSidebar (right sidebar)
│           ├─ MessageList
│           ├─ InputBar
│           └─ QuickActions
```

### Component Dependencies

```
Common Components (Claudia)
  ├─ Button → Used by: All feature components
  ├─ Input → Used by: Forms, CreateCampaignModal
  ├─ DataTable → Used by: CampaignTable
  ├─ Modal → Used by: CreateCampaignModal, EditCampaignModal
  ├─ Spinner → Used by: All loading states
  ├─ Alert → Used by: Error states
  ├─ StateIndicator → Used by: CampaignTable (sync status)
  └─ Toast → Used by: Success/error notifications

Feature Components (Matt)
  ├─ DashboardPage → Uses: CampaignStore, CampaignTable, MetricsOverview
  ├─ CampaignTable → Uses: DataTable, StateIndicator, CampaignStore
  ├─ CreateCampaignModal → Uses: Modal, Input, CampaignStore, API Client
  ├─ ChatSidebar → Uses: AgentStore, MessageList, InputBar
  └─ CopyRefreshPage → Uses: CampaignStore, API Client
```

---

## State Management Architecture

### Store Responsibilities

**useCampaignStore:**
- Manages campaign array state
- Handles optimistic updates
- Tracks sync status per campaign
- Provides CRUD operations

**useAgentStore:**
- Manages chat message history
- Tracks agent processing state
- Stores recent agent actions
- Persists chat history (localStorage)

**useUIStore:**
- Manages active tab/section
- Controls sidebar open/closed state
- Persists UI preferences (localStorage)

**useFilterStore:**
- Manages filter state (date range, status, sort)
- Persists filters (except search term)
- Provides filter reset functionality

**useAuthStore (Kiran's work):**
- Manages user authentication state
- Stores JWT token
- Provides login/logout functions

### State Synchronization Strategy

**Optimistic Updates:**
1. User action triggers immediate UI update
2. API call made in background
3. After 10s delay, verify with server
4. Update sync status based on verification

**Sync Status States:**
- `optimistic` - Just created, not yet verified
- `syncing` - Currently syncing with server
- `synced` - Verified and in sync
- `sync_failed` - Sync failed, needs retry
- `stale` - Data >5 minutes old

---

## API Integration Architecture

### Request Flow

```
Component
  ↓ calls
Store Action
  ↓ calls
API Client Function
  ↓ adds auth header (from useAuthStore)
Base Client (fetch wrapper)
  ↓ makes request
MSW Handler (if VITE_USE_MOCKS=true)
  OR
Real API (if VITE_USE_MOCKS=false)
  ↓ returns response
Base Client (parses response/errors)
  ↓ returns data/throws error
Store Action (updates state)
  ↓ triggers
Component Re-render
```

### Error Handling Flow

```
API Error Response
  ↓
Base Client parses error
  ↓
Throws APIError with code/message/details
  ↓
Store Action catches error
  ↓
Store sets error state
  ↓
Component displays error UI
  ↓
User can retry or dismiss
```

### Authentication Flow

```
User Login (Kiran's work)
  ↓
Cognito authenticates
  ↓
useAuthStore.setUser() [stores token]
  ↓
Token stored in localStorage
  ↓
API Client reads token from localStorage
  ↓
Adds Authorization header to all requests
  ↓
Token auto-refreshes every 55 minutes (Kiran's work)
```

---

## Mocking Architecture

### MSW Setup

**Browser Worker:**
- Initializes on app start
- Intercepts fetch requests
- Routes to appropriate handler

**Handlers:**
- Match requests by method + path
- Return mock responses
- Support error scenarios via localStorage flag

**Mock Data:**
- 13+ campaigns with edge cases
- Realistic response structures
- Configurable delays

**Error Scenarios:**
- Network errors
- 401 Unauthorized
- 429 Rate Limit
- 400 Validation Errors
- 500 Server Errors

### Mock vs Real API Toggle

```javascript
// .env
VITE_USE_MOCKS=true  // Development
VITE_USE_MOCKS=false // Production/Integration

// api/client.js
const useMocks = import.meta.env.VITE_USE_MOCKS === 'true'
// MSW intercepts if useMocks=true
```

---

## Performance Architecture

### Code Splitting

**Route-Based Splitting:**
- Each route lazy-loaded
- Reduces initial bundle size
- Faster initial page load

**Component Splitting:**
- Heavy components (DataTable, Chart) lazy-loaded
- Modal components loaded on demand

### Memoization Strategy

**Component Memoization:**
- CampaignTable memoized (expensive re-renders)
- MessageList memoized (frequent updates)
- MetricsOverview memoized (calculations)

**Store Selectors:**
- Zustand selectors prevent unnecessary re-renders
- Components subscribe to specific store slices

### Caching Strategy

**Client-Side:**
- Zustand store caches campaign data
- localStorage persists UI preferences
- No external caching library (keep it simple)

**Server-Side (Backend):**
- Redis cache (5min TTL) for campaign data
- Reduces Google Ads API calls

---

## Security Architecture

### Authentication

**Flow:**
- Cognito handles user authentication (Kiran's work)
- JWT tokens stored in localStorage
- Tokens included in all API requests
- API Gateway validates tokens

**Token Management:**
- Auto-refresh every 55 minutes (Kiran's work)
- Token expiration handled gracefully
- Logout clears token

### Data Protection

**No Sensitive Data in Frontend:**
- Campaign data is read-only display
- No PII stored in frontend
- All mutations go through authenticated API

**Error Handling:**
- No sensitive error details exposed
- User-friendly error messages
- Error logging (console only for MVP)

---

## Scalability Considerations

### Current Architecture Supports

- **100 concurrent users** (MVP target)
- **10,000+ campaigns per customer**
- **Real-time sync** (5-10 minute polling)
- **Optimistic updates** for instant feel

### Future Scalability (Post-MVP)

**Virtual Scrolling:**
- For large campaign lists (>1000 items)
- Implement react-window or similar

**WebSocket Integration:**
- Real-time updates instead of polling
- Reduces server load

**Service Workers:**
- Offline support
- Background sync

---

## Integration Points

### Backend Integration

**Main API Endpoints:**
- `/api/campaigns` - Campaign CRUD
- `/api/agent/execute` - Agent execution
- `/api/copy-refresh/optimize` - Copy optimization
- `/api/reports/generate` - Report generation
- `/api/ad-fraud/list` - Fraud detection

**Authentication:**
- Bearer token in Authorization header
- Token provided by useAuthStore (Kiran's work)

### Google Ads API Integration

**Flow:**
- Frontend → Main API → Dispatcher → Google Ads API
- Frontend never calls Google Ads API directly
- All operations go through Main API orchestration

**Sync Strategy:**
- Polling-based (5-10 minute intervals)
- On-demand refresh button
- Optimistic updates for instant UI

---

## Development Architecture

### File Organization

```
/src
  /api              # API client layer
  /auth             # Auth components (Kiran's work)
  /chat             # Agent chat UI
  /common           # Shared components (Claudia's work)
  /design           # Design tokens
  /layouts          # Layout components
  /manual           # Manual mode UI (dashboard, campaigns, etc.)
  /mocks            # MSW mocks
  /routes           # Route definitions
  /stores           # Zustand stores
  /utils            # Utility functions
```

### Build Architecture

**Development:**
- Vite dev server (HMR)
- MSW intercepts API calls
- Fast refresh on file changes

**Production:**
- Vite build (optimized bundle)
- Code splitting enabled
- Minified and tree-shaken
- Static assets optimized

---

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| **No TypeScript** | Faster development, JavaScript-only team, MVP timeline |
| **Zustand over Redux** | Simpler API, less boilerplate, built-in persistence |
| **MSW for Mocking** | In-browser mocking, no separate mock server, autonomy |
| **Polling over WebSockets** | Simpler MVP, no WebSocket infrastructure needed |
| **Optimistic Updates** | Instant UI feel despite 5-10 min backend sync |
| **shadcn/ui + Tailwind** | Speed + flexibility, no heavy component library |
| **Vite over Create React App** | Faster builds, better DX, modern tooling |
| **JavaScript over TypeScript** | Faster development, team preference, MVP timeline |
| **Multiple Zustand Stores** | Clear separation, easy to find state logic |
| **Frontend-defined Schemas** | Backend conforms to UI contracts, faster iteration |

---

## Dependencies Between Modules

### Critical Dependencies

**Dashboard → Stores → API Client:**
- DashboardPage depends on CampaignStore
- CampaignStore depends on API Client
- API Client depends on useAuthStore (for token)

**Routing → Auth:**
- ProtectedRoute component (Kiran's work)
- Route guards depend on ProtectedRoute
- AuthLayout depends on LoginPage (Kiran's work)

**Components → Design System:**
- All feature components depend on common components
- Common components depend on design tokens
- Design tokens depend on brand colors (external dependency)

### Parallel Development Opportunities

**Can Develop in Parallel:**
- Common components (Claudia) + Stores (Matt) + Routing (Matt)
- Dashboard (Matt) + Agent Chat (Matt) - different features
- Copy Refresh (Matt) + Reports (Matt) - different features

**Must Wait For:**
- Feature components → Common components
- API Client → useAuthStore (for token)
- Routing → ProtectedRoute (Kiran's work)

---

## Error Handling Architecture

### Error Boundaries

**Global Error Boundary:**
- Catches React errors
- Shows user-friendly error UI
- Logs errors to console

**Component-Level Errors:**
- API errors handled in stores
- Displayed via Alert component
- Retry functionality available

### Error Types

**Network Errors:**
- Connection failures
- Timeout errors
- Handled with retry logic

**API Errors:**
- 400 Validation errors
- 401 Unauthorized
- 429 Rate limit
- 500 Server errors
- Parsed and displayed to user

**Sync Errors:**
- Campaign sync failures
- Retry button available
- Status indicator shows failed state

---

## Testing Architecture

### MVP Testing Strategy

**Manual Testing:**
- E2E testing of all 6 user stories
- Manual verification of optimistic updates
- Error scenario testing via MSW

**MSW as Testing Tool:**
- Mock handlers serve as integration tests
- Error scenarios testable via localStorage flags
- No unit tests in MVP (post-MVP)

### Post-MVP Testing

**Unit Tests:**
- Store functions
- Utility functions
- Validation functions

**Integration Tests:**
- API client with MSW
- Store updates with API calls
- Component integration

**E2E Tests:**
- Playwright or Cypress
- Full user flow testing
- Real API integration testing

---

## Deployment Architecture

### Build Process

```
Source Code
  ↓
Vite Build
  ↓
Code Splitting
  ↓
Minification
  ↓
Tree Shaking
  ↓
Static Assets Optimization
  ↓
Production Bundle (dist/)
```

### Deployment Target

**Static Hosting:**
- S3 + CloudFront (AWS)
- Or Vercel/Netlify
- Environment variables configured
- API base URL points to production

### Environment Configuration

**Development:**
- `VITE_USE_MOCKS=true`
- `VITE_API_BASE=http://localhost:3000/api`

**Production:**
- `VITE_USE_MOCKS=false`
- `VITE_API_BASE=https://api.marketingcopilot.com/api`

---

## Future Architecture Considerations

### Post-MVP Enhancements

**Real-Time Updates:**
- WebSocket integration
- Server-sent events (SSE)
- Live campaign updates

**Offline Support:**
- Service workers
- IndexedDB for offline storage
- Background sync

**Performance:**
- Virtual scrolling for large lists
- Image optimization
- Bundle size optimization

**Monitoring:**
- Error tracking (Sentry)
- Performance monitoring
- User analytics

---

## References

- **PRD:** `/docs/foundation/prd_dashboard_agent.md`
- **Project Overview:** `/docs/foundation/project_overview_dashboard_agent.md`
- **Tech Stack:** `/docs/foundation/tech_stack.md`
- **User Flows:** `/docs/foundation/user_flow.md`

---

**Document Version:** 1.0  
**Last Updated:** November 9, 2025  
**Status:** Ready for Development

