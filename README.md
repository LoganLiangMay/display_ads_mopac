# Marin Client

React client for the Marin platform with AWS Cognito authentication.

## Architecture Overview

The Marin client features a modern three-panel layout with Zustand state management:

### Three-Panel Layout

1. **Left Panel - Management**
   - Browse and select service modules
   - Quick navigation
   - Settings access

2. **Center Panel - Main Work Area**
   - Tabbed interface (Modules, Analytics, History, Settings)
   - Grid or detail view of modules
   - Primary workspace

3. **Right Panel - AI Agent**
   - Natural language chat interface
   - Agent suggestions flow to modules
   - Always accessible

### Unified Workflow

The platform provides a **unified approach** where agent and manual workflows work together:
- AI agent can suggest modules with pre-filled data
- Users always have full control to modify any field
- No artificial separation between "agent mode" and "manual mode"
- Both workflows use the same module components

### Available Services
1. **Ad Fraud** - Fraud detection and prevention
2. **Campaign Management** - Campaign operations
3. **Bulk Create** - Bulk resource creation
4. **Google Display** - Google Display network operations
5. **Copy Refresh** - Copy and content refresh

## Setup

### Prerequisites
- Node.js 18+ installed
- AWS account with Cognito User Pool created
- Backend API (when ready)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure AWS Cognito

First, create a Cognito User Pool in AWS Console:
1. Go to AWS Console → Cognito → User Pools → Create user pool
2. Choose "Email" as sign-in option
3. Configure security requirements (password policy, MFA optional)
4. Enable self-registration
5. For app integration:
   - Name: `marin-client`
   - **Important**: Don't generate a client secret
6. Save these values:
   - User Pool ID (e.g., `us-east-1_xxxxx`)
   - App Client ID
   - AWS Region

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Update `.env` with your Cognito credentials:
```env
VITE_AWS_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=your-user-pool-id
VITE_COGNITO_USER_POOL_CLIENT_ID=your-client-id
VITE_API_ENDPOINT=http://localhost:3000
```

### 4. Run Development Server
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Authentication Flow

1. User visits the app
2. Amplify Authenticator component displays sign-in/sign-up UI
3. After successful authentication, user sees the dashboard
4. JWT token is automatically included in all API requests

## API Integration

The client is configured to send authenticated requests to the backend:

**Direct Hit Endpoint:**
```javascript
POST /api/direct/{serviceId}
Headers: Authorization: Bearer {jwt-token}
Body: { data: "request data" }
```

**Agent Path Endpoint:**
```javascript
POST /api/agent
Headers: Authorization: Bearer {jwt-token}
Body: { request: "natural language request" }

// Returns: { jobId: "..." }

// Poll for results:
GET /api/agent/status/{jobId}
Headers: Authorization: Bearer {jwt-token}
```

## Project Structure

```
src/
├── stores/                 # Zustand state management
│   ├── appStore.js         # Global UI state
│   ├── agentStore.js       # Agent chat state
│   └── moduleStore.js      # Module execution state
├── components/
│   ├── layout/             # Layout components
│   │   ├── LeftPanel.jsx   # Management panel
│   │   ├── CenterPanel.jsx # Main work area with tabs
│   │   └── RightPanel.jsx  # Agent chat panel
│   ├── primitives/         # Design system primitives
│   │   ├── Button, Input, TextArea, Card, etc.
│   │   └── Stack, Grid, Container (layouts)
│   ├── modules/            # Service modules
│   │   ├── shared/         # Shared module components
│   │   ├── ServiceModule.jsx
│   │   └── [5 service modules]
│   └── Dashboard.jsx       # Main layout orchestrator
├── utils/
│   ├── api.js              # API utilities
│   └── moduleRegistry.js   # Module registry
├── design/
│   └── tokens.js           # Design tokens
├── aws-config.js           # AWS Amplify configuration
├── App.jsx                 # Main app with authentication
└── main.jsx                # App entry point
```

## Build for Production

```bash
npm run build
```

Built files will be in the `dist/` directory.

## Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool with HMR
- **SWC** - Fast JavaScript/JSX compilation
- **Zustand** - Lightweight state management
- **AWS Amplify** - Cognito authentication
- **@aws-amplify/ui-react** - Pre-built auth UI components
- **Custom Design System** - Reusable primitives with design tokens

## Key Features

- **Three-Panel Layout**: Left (management), Center (work area), Right (agent chat)
- **Zustand State Management**: Clean, performant state handling
- **Design System**: Reusable primitives with consistent styling
- **Unified Workflows**: Agent and manual modes work together seamlessly
- **Responsive Design**: Adapts to different screen sizes
- **Collapsible Panels**: Maximize workspace when needed
- **Tabbed Interface**: Multiple aspects in center panel

## Documentation

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Detailed architecture documentation
- **[DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)** - Design system guide
- **[ZUSTAND_GUIDE.md](./ZUSTAND_GUIDE.md)** - State management patterns

## Next Steps

- [ ] Backend team deploys API Gateway and Main API
- [ ] Update `VITE_API_ENDPOINT` to point to deployed backend
- [ ] Test authentication flow end-to-end
- [ ] Implement Analytics tab with real metrics
- [ ] Implement History tab with execution logs
- [ ] Add keyboard shortcuts for navigation
- [ ] Set up CI/CD pipeline
