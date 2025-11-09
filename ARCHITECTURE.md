# Marin Client Architecture

## Overview

The Marin client is a modern React application built with a three-panel layout and Zustand state management. It provides a unified interface for both manual and AI-agent-driven workflows.

## State Management with Zustand

### Store Architecture

The application uses three separate Zustand stores for clean separation of concerns:

#### 1. App Store (`src/stores/appStore.js`)
Manages global application state:
- **Active Tab**: Current tab in center panel
- **Panel States**: Collapsed/expanded state for left and right panels
- **Module Suggestions**: Agent-suggested data for modules
- **Selected Module**: Currently focused module for detail view

#### 2. Agent Store (`src/stores/agentStore.js`)
Manages AI agent chat state:
- **Messages**: Chat history with user, agent, and error messages
- **Current Request**: Text being typed by user
- **Loading/Status**: Agent processing state
- **Job ID**: Current agent job identifier

#### 3. Module Store (`src/stores/moduleStore.js`)
Manages service module execution state:
- **Module States**: Loading, error, and response states per module
- **State Management**: Set/clear module states individually or all at once

### Why Zustand?

- **Simple API**: Easy to use, minimal boilerplate
- **No Context Provider Needed**: Direct imports in components
- **Great DevTools**: Built-in Redux DevTools support
- **TypeScript Ready**: Excellent TypeScript support
- **Small Bundle Size**: ~1KB gzipped

## Three-Panel Layout

### Left Panel - Management (`src/components/layout/LeftPanel.jsx`)

**Purpose**: Module navigation and management

**Features**:
- List of all available service modules
- Click to select/focus a module
- Visual indication of selected module
- Settings access
- Collapsible for more workspace

**State**:
- Uses `useAppStore` for selected module and collapse state
- Reads module registry for available modules

### Center Panel - Main Work Area (`src/components/layout/CenterPanel.jsx`)

**Purpose**: Primary workspace with tabbed interface

**Features**:
- **Tabs**:
  - All Modules: Grid view or detail view of modules
  - Analytics: Performance metrics (placeholder)
  - History: Execution history (placeholder)
  - Settings: User preferences (placeholder)
- **Module Views**:
  - Grid view: All modules visible
  - Detail view: Single module when selected from left panel
- **Breadcrumb**: Navigation when in detail view

**State**:
- Uses `useAppStore` for active tab, selected module, and module suggestions
- Renders modules dynamically from registry

### Right Panel - Agent Chat (`src/components/layout/RightPanel.jsx`)

**Purpose**: AI agent interface

**Features**:
- Chat interface with message history
- Natural language input
- Status indicators during processing
- Service badges showing which services were used
- Agent suggestions flow to modules
- Collapsible for more workspace

**State**:
- Uses `useAgentStore` for chat state
- Uses `useAppStore` to update module suggestions
- Integrates with API utilities for agent communication

## Component Hierarchy

```
App
└── Dashboard
    ├── LeftPanel
    │   └── Module List
    ├── CenterPanel
    │   ├── Tabs
    │   └── Tab Content
    │       ├── All Modules (Grid or Detail)
    │       ├── Analytics (Placeholder)
    │       ├── History (Placeholder)
    │       └── Settings (Placeholder)
    └── RightPanel
        ├── Chat Messages
        └── Chat Input
```

## Data Flow

### Agent Workflow

1. User types request in RightPanel
2. Request submitted to agent API
3. Agent processes and returns suggestions
4. Suggestions stored in `appStore.moduleSuggestions`
5. Modules in CenterPanel receive `initialData` prop
6. User can modify and execute modules

### Manual Workflow

1. User selects module from LeftPanel
2. Module shown in detail view in CenterPanel
3. User fills in form manually
4. Module executes and shows results
5. State tracked in `moduleStore`

### Unified Workflow

- Agent suggestions appear as pre-filled values
- User always has full control to modify
- No distinction between agent-initiated and user-initiated
- Both workflows use the same module components

## Responsive Design

### Breakpoints

- **1400px**: Reduce panel widths
- **1200px**: Auto-collapse left panel
- **900px**: Auto-collapse right panel
- **768px**: Mobile adjustments

### Panel Behavior

- **Desktop (>1400px)**: All panels visible
- **Laptop (1200-1400px)**: Left panel collapsed by default
- **Tablet (900-1200px)**: Both side panels collapsed
- **Mobile (<900px)**: Minimal side panels, focus on center

## File Structure

```
src/
├── stores/                          # Zustand stores
│   ├── appStore.js                  # Global app state
│   ├── agentStore.js                # Agent chat state
│   └── moduleStore.js               # Module execution state
├── components/
│   ├── layout/                      # Layout components
│   │   ├── LeftPanel.jsx/css        # Management panel
│   │   ├── CenterPanel.jsx/css      # Main work area
│   │   └── RightPanel.jsx/css       # Agent chat panel
│   ├── primitives/                  # Design system primitives
│   ├── modules/                     # Service modules
│   └── Dashboard.jsx/css            # Main layout orchestrator
├── utils/
│   ├── api.js                       # API utilities
│   └── moduleRegistry.js            # Module registry
└── design/
    └── tokens.js                    # Design tokens
```

## Key Features

### 1. Collapsible Panels

Both left and right panels can be collapsed to maximize workspace:
- Toggle buttons positioned at panel edges
- Smooth transitions
- State persisted in Zustand store
- Responsive auto-collapse on smaller screens

### 2. Tabbed Interface

Center panel uses tabs for different aspects:
- Modules: Primary workspace
- Analytics: Performance insights (future)
- History: Execution logs (future)
- Settings: User preferences (future)

### 3. Module Selection

Two ways to interact with modules:
- **Grid View**: See all modules at once
- **Detail View**: Focus on single module (click from left panel)

### 4. Agent Integration

Agent chat is always accessible:
- Persistent in right panel
- Suggestions flow seamlessly to modules
- Chat history maintained
- Visual feedback for processing

### 5. State Persistence

Zustand stores maintain state across:
- Panel collapse states
- Active tab
- Selected module
- Chat history
- Module execution states

## Adding New Features

### New Tab in Center Panel

```javascript
// In CenterPanel.jsx
const tabs = [
  // ... existing tabs
  { id: 'new-tab', label: 'New Feature', icon: '🎨' },
]

// Add content rendering
{activeTab === 'new-tab' && (
  <YourNewComponent />
)}
```

### New Section in Left Panel

```javascript
// In LeftPanel.jsx
<div className="panel-section">
  <h4>New Section</h4>
  {/* Your content */}
</div>
```

### New Store

```javascript
// src/stores/yourStore.js
import { create } from 'zustand'

export const useYourStore = create((set) => ({
  // Your state
  value: null,
  setValue: (value) => set({ value }),
}))
```

## Performance Considerations

1. **Lazy Loading**: Modules loaded on demand
2. **Memoization**: Use React.memo for expensive components
3. **Zustand Selectors**: Only subscribe to needed state slices
4. **Virtual Scrolling**: Consider for long lists (future)

## Best Practices

1. **Store Organization**: Keep stores focused and separate
2. **Component Size**: Keep components small and focused
3. **State Location**: Use appropriate store for each state type
4. **Prop Drilling**: Avoid by using Zustand stores
5. **Side Effects**: Handle in components, not stores

## Future Enhancements

1. **Analytics Tab**: Real-time performance metrics
2. **History Tab**: Execution logs with filtering
3. **Settings Tab**: User preferences and integrations
4. **Keyboard Shortcuts**: Quick navigation and actions
5. **Drag & Drop**: Reorder modules or tabs
6. **Themes**: Light/dark mode support
7. **Persistence**: Save state to localStorage
8. **Notifications**: Toast notifications for events

