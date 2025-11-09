# Marin Client

React client for the Marin platform with AWS Cognito authentication.

## Architecture Overview

The Marin platform provides two ways to interact with services:

### 1. Direct Hit (Manual)
- User explicitly selects one of the 5 available services
- Direct communication: Client → API Gateway → Main API → Service
- Faster and simpler for known use cases

### 2. Agent Path (AI-Powered)
- User describes their need in natural language
- AI agent routes to appropriate service(s)
- Flow: Client → API Gateway → Main API → SQS → Orchestrator → Agent (Bedrock Claude) → Dispatcher → Service(s)
- Can handle complex requests requiring multiple services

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
├── components/
│   ├── Dashboard.jsx       # Main dashboard with mode selector
│   ├── DirectHit.jsx       # Direct service selection UI
│   ├── AgentPath.jsx       # AI agent request UI
│   └── *.css               # Component styles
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
- **AWS Amplify** - Cognito authentication
- **@aws-amplify/ui-react** - Pre-built auth UI components

## Next Steps

- [ ] Backend team deploys API Gateway and Main API
- [ ] Update `VITE_API_ENDPOINT` to point to deployed backend
- [ ] Test authentication flow end-to-end
- [ ] Implement error handling and retry logic
- [ ] Add loading states and better UX
- [ ] Set up CI/CD pipeline
