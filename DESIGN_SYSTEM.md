# Marin Client Design System

## Overview

This document describes the design system and component architecture for the Marin client application. The system is built on reusable primitives with a unified approach to both agent-driven and manual workflows.

## Design Tokens

All design values are centralized in `src/design/tokens.js`:

- **Colors**: Primary, neutral, and semantic color palettes
- **Spacing**: Consistent spacing scale (0-24)
- **Typography**: Font families, sizes, weights, and line heights
- **Border Radius**: Consistent corner radius values
- **Shadows**: Elevation system
- **Transitions**: Animation timing values

These tokens are exposed as CSS custom properties in `src/index.css` for use throughout the application.

## Primitive Components

Located in `src/components/primitives/`, these are the building blocks of the UI:

### Interactive Elements
- **Button**: Multiple variants (primary, secondary, outline, ghost), sizes (sm, md, lg), with loading states
- **Input**: Text input with label, error states, and helper text
- **TextArea**: Multi-line input with similar features to Input

### Display Elements
- **Card**: Container with variants (default, elevated, outlined)
- **Badge**: Small status indicators with color variants
- **Alert**: Message boxes for error, success, warning, info states
- **Spinner**: Loading indicator with multiple sizes

### Layout Elements
- **Stack**: Vertical/horizontal layout with consistent spacing
- **Grid**: Responsive grid layout
- **Container**: Max-width content container with responsive padding

## Service Module Architecture

### Base Components

Located in `src/components/modules/shared/`:

- **ModuleHeader**: Consistent header with title, description, status badge
- **ModuleForm**: Form wrapper with submit handling
- **ModuleResponse**: Consistent response display
- **ModuleStatus**: Status messages using Alert primitive

### ServiceModule Base

`src/components/modules/ServiceModule.jsx` provides common functionality:

- Request submission (works with both agent pre-filled data and manual user input)
- Loading states
- Error/success messaging
- Response display
- Support for `initialData` prop (for agent pre-population)

### Individual Service Modules

All modules are located in `src/components/modules/`:

1. **AdFraudModule** (`ad-fraud`) - Fraud detection and prevention
2. **CampaignManagementModule** (`campaign-mgmt`) - Campaign operations
3. **BulkCreateModule** (`bulk-create`) - Bulk resource creation
4. **GoogleDisplayModule** (`google-display`) - Google Display network operations
5. **CopyRefreshModule** (`copy-refresh`) - Copy and content refresh

Each module:
- Uses design system primitives exclusively
- Accepts optional `initialData` prop for agent suggestions
- Shows full controls always (user can modify anything)
- Handles its own API calls using shared request utility

## Unified Agent/Manual Workflow

The architecture eliminates the bifurcated "Direct Hit" vs "Agent Path" flow:

### How It Works

1. **Agent Chat** (`src/components/AgentChat.jsx`):
   - Natural language input interface
   - Submits requests to agent API
   - Polls for results
   - Can suggest modules with pre-filled data

2. **Service Modules**:
   - Always visible and usable
   - Accept `initialData` from agent (shown with "Agent Suggested" badge)
   - User can always modify any field
   - No distinction between agent-initiated and user-initiated actions

3. **Dashboard** (`src/components/Dashboard.jsx`):
   - Shows agent chat interface on the left
   - Displays all service modules in a grid on the right
   - Agent suggestions flow into modules as `initialData`
   - User maintains full control

### Benefits

- **No Artificial Separation**: Users don't choose between modes
- **Flexible**: Agent can pre-fill any module, user always has control
- **Consistent UX**: Same interface regardless of how the action was initiated
- **Scalable**: Easy to add new modules following the same pattern

## API Utilities

Located in `src/utils/api.js`:

- **apiRequest**: Make authenticated API requests
- **callService**: POST to a service module
- **submitToAgent**: Submit natural language request
- **getAgentStatus**: Poll for agent job status
- **pollAgentResult**: Automatic polling with retry logic

## Module Registry

`src/utils/moduleRegistry.js` provides:

- Central registry of all available modules
- Module metadata (id, name, description, icon, component)
- Helper functions to get modules by ID or get all modules

## Styling Approach

1. **Global Styles**: `src/index.css` defines CSS custom properties from design tokens
2. **Primitive Styles**: Each primitive has its own CSS file using the tokens
3. **Component Styles**: Minimal component-specific CSS, mostly composition of primitives
4. **No Duplication**: All styling controlled through design tokens

## Adding New Modules

To add a new service module:

1. Create component in `src/components/modules/YourModule.jsx`
2. Use `ServiceModule` base or build custom using primitives
3. Add to `src/utils/moduleRegistry.js`
4. Module automatically appears in dashboard

Example:

```javascript
import ServiceModule from './ServiceModule.jsx'
import Input from '../primitives/Input.jsx'
import ModuleForm from './shared/ModuleForm.jsx'

const YourModule = ({ initialData, onSuccess, onError }) => {
  const [field, setField] = useState(initialData?.field || '')

  return (
    <ServiceModule
      serviceId="your-service"
      title="Your Service"
      description="What your service does"
      icon="🎨"
      initialData={initialData}
      onSuccess={onSuccess}
      onError={onError}
    >
      {({ loading }) => (
        <ModuleForm onSubmit={() => ({ field })} loading={loading}>
          <Input
            label="Field"
            value={field}
            onChange={(e) => setField(e.target.value)}
            required
          />
        </ModuleForm>
      )}
    </ServiceModule>
  )
}
```

## File Structure

```
src/
├── design/
│   └── tokens.js                    # Design tokens
├── components/
│   ├── primitives/                  # Reusable UI primitives
│   │   ├── Button.jsx/css
│   │   ├── Input.jsx/css
│   │   ├── TextArea.jsx/css
│   │   ├── Card.jsx/css
│   │   ├── Badge.jsx/css
│   │   ├── Alert.jsx/css
│   │   ├── Spinner.jsx/css
│   │   ├── Stack.jsx/css
│   │   ├── Grid.jsx/css
│   │   └── Container.jsx/css
│   ├── modules/                     # Service modules
│   │   ├── shared/                  # Shared module components
│   │   │   ├── ModuleHeader.jsx
│   │   │   ├── ModuleForm.jsx
│   │   │   ├── ModuleResponse.jsx/css
│   │   │   └── ModuleStatus.jsx
│   │   ├── ServiceModule.jsx        # Base module component
│   │   ├── AdFraudModule.jsx
│   │   ├── CampaignManagementModule.jsx
│   │   ├── BulkCreateModule.jsx
│   │   ├── GoogleDisplayModule.jsx
│   │   └── CopyRefreshModule.jsx
│   ├── AgentChat.jsx/css            # Agent interface
│   └── Dashboard.jsx/css            # Main dashboard
├── utils/
│   ├── api.js                       # API utilities
│   └── moduleRegistry.js            # Module registry
├── App.jsx/css                      # Main app component
└── index.css                        # Global styles with CSS variables
```

## Key Principles

1. **Single Source of Truth**: Design tokens control all styling
2. **Composition Over Inheritance**: Build complex UIs from simple primitives
3. **Unified Workflows**: No artificial separation between agent and manual modes
4. **Always User Control**: Agent suggestions are just pre-filled values
5. **Scalability**: Easy to add new modules and primitives
6. **Consistency**: All components use the same design language

