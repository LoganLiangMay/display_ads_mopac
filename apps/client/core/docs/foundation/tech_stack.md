# Marketing Co-Pilot UI - Tech Stack

**Version:** 1.0  
**Date:** November 9, 2025  
**Team:** Frontend (Matt - Dashboard/Agent, Kieran - Auth, Claudia - Components)  
**Scope:** Dashboard/Agent UI Tech Stack (Auth handled separately by Kiran)

---

## Overview

This document details all technology choices, versions, and rationale for the Marketing Co-Pilot UI frontend. All versions are **locked** to ensure consistency across the team.

---

## Core Framework & Build Tools

### React
- **Version:** `^18.2.0`
- **Rationale:** Industry standard, excellent ecosystem, team familiarity
- **Usage:** UI framework for all components

### Vite
- **Version:** `^5.0.0`
- **Rationale:** Fast dev server, HMR, modern build tooling, faster than CRA
- **Usage:** Build tool and dev server
- **Config:** `vite.config.js` with React SWC plugin

### SWC (Speedy Web Compiler)
- **Version:** `^3.5.0` (via `@vitejs/plugin-react-swc`)
- **Rationale:** Faster compilation than Babel, better performance
- **Usage:** JavaScript/JSX compilation

### JavaScript (No TypeScript)
- **Rationale:** Faster development, team preference, MVP timeline
- **Note:** TypeScript can be added post-MVP if needed

---

## Routing

### React Router
- **Version:** `^6.20.0`
- **Rationale:** Industry standard, excellent documentation, supports all routing needs
- **Usage:** Client-side routing, protected routes, navigation
- **Key Features Used:**
  - `createBrowserRouter` - Route configuration
  - `Navigate` - Redirects
  - `useNavigate` - Programmatic navigation
  - `useParams` - Route parameters
  - `useSearchParams` - Query parameters

---

## State Management

### Zustand
- **Version:** `^4.4.7`
- **Rationale:** 
  - Simpler than Redux (less boilerplate)
  - Built-in persistence middleware
  - Excellent TypeScript support (if we add TS later)
  - Small bundle size
  - Easy to learn and use
- **Usage:** Multiple store slices (campaign, agent, UI, filter)
- **Persistence:** localStorage via `persist` middleware

---

## UI Framework & Styling

### Tailwind CSS
- **Version:** `^3.3.6`
- **Rationale:** 
  - Utility-first CSS framework
  - Fast development
  - Small bundle size (with purging)
  - Excellent documentation
- **Usage:** All component styling
- **Config:** `tailwind.config.js` with design tokens

### shadcn/ui
- **Version:** Latest (components copied, not installed as package)
- **Rationale:** 
  - Copy-paste components (no dependency)
  - Tailwind-based
  - Highly customizable
  - Modern, accessible components
- **Usage:** Base components (Button, Input, Modal, etc.)
- **Note:** Components are copied into `/src/common`, not installed as package

### PostCSS & Autoprefixer
- **Versions:** `^8.4.32`, `^10.4.16`
- **Rationale:** Required for Tailwind CSS processing
- **Usage:** CSS processing pipeline

---

## Icons

### Lucide React
- **Version:** `^0.294.0`
- **Rationale:** 
  - Modern icon library
  - Tree-shakeable
  - Consistent design
  - React-friendly
- **Usage:** All icons throughout the UI

---

## Data Tables

### TanStack React Table (formerly React Table)
- **Version:** `^8.10.0`
- **Rationale:** 
  - Powerful table library
  - Headless (full control over UI)
  - Excellent sorting/filtering support
  - Small bundle size
- **Usage:** CampaignTable component
- **Key Features Used:**
  - Column definitions
  - Sorting
  - Row selection (future)

---

## API & Data Fetching

### Fetch API (Native)
- **Rationale:** 
  - Built into browsers
  - No additional dependency
  - Sufficient for MVP needs
- **Usage:** Base API client (`api/client.js`)
- **Note:** No axios or other HTTP libraries needed

### MSW (Mock Service Worker)
- **Version:** `^2.0.0`
- **Rationale:** 
  - In-browser API mocking
  - No separate mock server needed
  - Enables parallel development
  - Can test error scenarios easily
- **Usage:** Development mocking (`mocks/handlers.js`)
- **Toggle:** `VITE_USE_MOCKS` environment variable

---

## Authentication (Kiran's Work)

### AWS Amplify
- **Version:** `^6.0.0`
- **Rationale:** 
  - Official AWS SDK for Cognito
  - Handles token management
  - Auto token refresh
- **Usage:** Cognito authentication (Kiran's responsibility)
- **Note:** Dashboard/agent UI imports but doesn't configure

---

## Development Tools

### ESLint
- **Version:** Latest (via `@eslint/js`)
- **Rationale:** Code quality, catch errors early
- **Usage:** Linting JavaScript/JSX files
- **Config:** `.eslintrc.js`

### Prettier (Optional)
- **Rationale:** Code formatting consistency
- **Usage:** Format code before commit
- **Config:** `.prettierrc`

### React DevTools
- **Rationale:** Debug React components
- **Usage:** Browser extension for debugging

### Zustand DevTools
- **Rationale:** Debug Zustand store state
- **Usage:** Browser extension for state debugging

---

## Environment & Runtime

### Node.js
- **Version:** 20+
- **Rationale:** LTS version, modern features
- **Usage:** Development runtime

### npm
- **Version:** 10+
- **Rationale:** Package manager, comes with Node.js
- **Usage:** Dependency management

### Browser Support
- **Target:** Modern browsers (Chrome, Firefox, Safari, Edge)
- **Rationale:** MVP focus, no legacy browser support needed
- **Note:** Post-MVP can add polyfills if needed

---

## Complete Dependency List

### Production Dependencies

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
  }
}
```

### Development Dependencies

```json
{
  "devDependencies": {
    "@vitejs/plugin-react-swc": "^3.5.0",
    "vite": "^5.0.0",
    "tailwindcss": "^3.3.6",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "@eslint/js": "^9.36.0",
    "eslint-plugin-react-hooks": "^5.2.0",
    "eslint-plugin-react-refresh": "^0.4.22"
  }
}
```

---

## Technology Decisions & Rationale

### Why Not TypeScript?

**Decision:** JavaScript only for MVP

**Rationale:**
- Faster development (no type definitions needed)
- Team preference
- MVP timeline (5 days)
- Can add TypeScript post-MVP if needed
- JavaScript is sufficient for MVP scope

**Trade-offs:**
- No compile-time type checking
- More runtime errors possible
- Less IDE autocomplete support
- **Mitigation:** Clear API contracts, JSDoc comments, thorough testing

---

### Why Zustand Over Redux?

**Decision:** Zustand for state management

**Rationale:**
- **Simpler API:** Less boilerplate than Redux
- **Built-in Persistence:** No need for redux-persist
- **Smaller Bundle:** ~1KB vs Redux ~10KB
- **Easier to Learn:** Team can start immediately
- **Multiple Stores:** Natural separation of concerns

**Redux Alternative Considered:**
- More complex setup
- More boilerplate
- Larger learning curve
- Overkill for MVP scope

---

### Why MSW Over Separate Mock Server?

**Decision:** MSW for API mocking

**Rationale:**
- **In-Browser:** No separate server process
- **Real Fetch:** Uses actual fetch API, realistic
- **Easy Toggle:** Environment variable to switch to real API
- **Error Scenarios:** Easy to test different error states
- **Autonomy:** Developers can work without backend

**Mock Server Alternative Considered:**
- Requires separate process
- More complex setup
- Harder to toggle on/off
- More maintenance overhead

---

### Why Vite Over Create React App?

**Decision:** Vite as build tool

**Rationale:**
- **Faster Dev Server:** Near-instant HMR
- **Faster Builds:** Uses esbuild/Rollup
- **Modern:** Built for modern JavaScript
- **Better DX:** Better error messages, faster feedback
- **Smaller Config:** Less configuration needed

**CRA Alternative Considered:**
- Slower dev server
- Slower builds
- Being deprecated
- More configuration needed

---

### Why shadcn/ui Over Material UI / Ant Design?

**Decision:** shadcn/ui (copy-paste components)

**Rationale:**
- **No Dependency:** Components copied, not installed
- **Tailwind-Based:** Matches our styling approach
- **Highly Customizable:** Full control over components
- **Small Bundle:** Only copy what we need
- **Modern Design:** Beautiful, accessible components

**Material UI / Ant Design Considered:**
- Large bundle size
- Harder to customize
- More dependencies
- Overkill for MVP

---

### Why Polling Over WebSockets?

**Decision:** Polling-based sync (5-10 minute intervals)

**Rationale:**
- **Simpler MVP:** No WebSocket infrastructure needed
- **Easier to Implement:** Standard HTTP requests
- **Sufficient for MVP:** 5-10 min delay acceptable
- **Optimistic Updates:** UI feels instant despite polling

**WebSocket Alternative Considered:**
- More complex infrastructure
- Connection management needed
- Overkill for MVP
- Can add post-MVP

---

### Why Multiple Zustand Stores?

**Decision:** Separate stores for different concerns

**Rationale:**
- **Clear Separation:** Each store has single responsibility
- **Easy to Find:** State logic is organized
- **Independent Updates:** Changes don't affect other stores
- **Selective Persistence:** Only persist what needs persistence

**Single Store Alternative Considered:**
- Harder to find state logic
- More coupling between features
- Larger store file
- Harder to maintain

---

## Build Configuration

### Vite Config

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
  server: {
    port: 5173,
    open: true
  }
})
```

### Tailwind Config

```javascript
// tailwind.config.js
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Design tokens from design/tokens.js
      }
    }
  },
  plugins: []
}
```

---

## Environment Variables

### Required Variables

```bash
# API Configuration
VITE_API_BASE=http://localhost:3000/api
VITE_USE_MOCKS=true  # Set to false for real API

# AWS Cognito (Kiran's dependency)
VITE_AWS_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=us-east-1_xxxxx
VITE_COGNITO_CLIENT_ID=xxxxx

# Feature Flags
VITE_ENABLE_AGENT=true
VITE_ENABLE_LOGS=true
```

---

## Performance Considerations

### Bundle Size Targets

- **Initial Bundle:** < 200KB (gzipped)
- **Route Chunks:** < 50KB each (gzipped)
- **Total Bundle:** < 500KB (gzipped)

### Optimization Strategies

- **Code Splitting:** Route-based lazy loading
- **Tree Shaking:** Remove unused code
- **Minification:** Production builds minified
- **Asset Optimization:** Images optimized
- **Memoization:** Expensive components memoized

---

## Browser Support

### Target Browsers

- **Chrome:** Latest 2 versions
- **Firefox:** Latest 2 versions
- **Safari:** Latest 2 versions
- **Edge:** Latest 2 versions

### Not Supported (MVP)

- Internet Explorer
- Older mobile browsers
- Can add polyfills post-MVP if needed

---

## Development Workflow

### Setup

```bash
npm install          # Install dependencies
cp .env.example .env # Copy environment template
npm run dev          # Start dev server
```

### Development

```bash
npm run dev          # Start dev server with HMR
npm run lint         # Lint code
npm run format       # Format code (if Prettier configured)
```

### Build

```bash
npm run build        # Production build
npm run preview      # Preview production build
```

---

## Future Technology Considerations

### Post-MVP Additions

**TypeScript:**
- Can migrate gradually
- Add type definitions incrementally
- Better IDE support

**Testing:**
- Vitest (Vite-native test runner)
- React Testing Library
- Playwright for E2E

**Monitoring:**
- Sentry for error tracking
- Analytics for user behavior
- Performance monitoring

**Real-Time:**
- WebSocket integration
- Server-sent events (SSE)
- Live updates

---

## References

- **PRD:** `/docs/foundation/prd_dashboard_agent.md`
- **Architecture:** `/docs/foundation/architecture.md`
- **Project Overview:** `/docs/foundation/project_overview_dashboard_agent.md`

---

**Document Version:** 1.0  
**Last Updated:** November 9, 2025  
**Status:** Ready for Development

