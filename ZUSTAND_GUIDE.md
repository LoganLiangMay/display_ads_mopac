# Zustand State Management Guide

## Quick Reference

### Using a Store in Components

```javascript
import { useAppStore } from '../stores/appStore.js'

function MyComponent() {
  // Get state and actions
  const { activeTab, setActiveTab } = useAppStore()
  
  // Use them
  return (
    <button onClick={() => setActiveTab('modules')}>
      Current: {activeTab}
    </button>
  )
}
```

### Selecting Specific State (Performance Optimization)

```javascript
// Only re-render when activeTab changes
const activeTab = useAppStore((state) => state.activeTab)

// Multiple selections
const { activeTab, selectedModule } = useAppStore((state) => ({
  activeTab: state.activeTab,
  selectedModule: state.selectedModule,
}))
```

### Accessing Store Outside Components

```javascript
import { useAppStore } from '../stores/appStore.js'

// Get current state
const currentTab = useAppStore.getState().activeTab

// Update state
useAppStore.getState().setActiveTab('analytics')

// Subscribe to changes
const unsubscribe = useAppStore.subscribe(
  (state) => console.log('State changed:', state)
)
```

## Store Patterns in This Project

### 1. App Store - Global UI State

```javascript
import { useAppStore } from '../stores/appStore.js'

// Panel management
const { leftPanelCollapsed, toggleLeftPanel } = useAppStore()

// Tab management
const { activeTab, setActiveTab } = useAppStore()

// Module selection
const { selectedModule, setSelectedModule } = useAppStore()

// Agent suggestions
const { moduleSuggestions, setModuleSuggestions } = useAppStore()
```

**Use Cases**:
- Managing which tab is active
- Tracking panel collapse states
- Storing agent suggestions for modules
- Tracking selected module for detail view

### 2. Agent Store - Chat State

```javascript
import { useAgentStore } from '../stores/agentStore.js'

// Chat messages
const { messages, addMessage, clearMessages } = useAgentStore()

// Current input
const { currentRequest, setCurrentRequest } = useAgentStore()

// Processing state
const { loading, setLoading, status, setStatus } = useAgentStore()
```

**Use Cases**:
- Managing chat message history
- Tracking current user input
- Showing agent processing status
- Handling errors

### 3. Module Store - Execution State

```javascript
import { useModuleStore } from '../stores/moduleStore.js'

// Module states
const { moduleStates } = useModuleStore()

// Update module state
const { setModuleLoading, setModuleError, setModuleResponse } = useModuleStore()

// Example usage
setModuleLoading('ad-fraud', true)
setModuleResponse('ad-fraud', { data: '...' })
setModuleError('ad-fraud', 'Something went wrong')
```

**Use Cases**:
- Tracking loading state per module
- Storing responses from module executions
- Managing errors per module

## Common Patterns

### Pattern 1: Toggle State

```javascript
// In store definition
toggleSomething: () => set((state) => ({ 
  something: !state.something 
}))

// In component
const { something, toggleSomething } = useStore()
<button onClick={toggleSomething}>Toggle</button>
```

### Pattern 2: Update Object Property

```javascript
// In store definition
updateItem: (id, data) => set((state) => ({
  items: {
    ...state.items,
    [id]: { ...state.items[id], ...data }
  }
}))
```

### Pattern 3: Add to Array

```javascript
// In store definition
addItem: (item) => set((state) => ({
  items: [...state.items, item]
}))
```

### Pattern 4: Remove from Array

```javascript
// In store definition
removeItem: (id) => set((state) => ({
  items: state.items.filter(item => item.id !== id)
}))
```

### Pattern 5: Reset State

```javascript
// In store definition
const initialState = {
  value: null,
  loading: false,
}

export const useStore = create((set) => ({
  ...initialState,
  reset: () => set(initialState),
}))
```

## Advanced Patterns

### Computed Values (Derived State)

```javascript
// In component
const completedModules = useModuleStore((state) => 
  Object.entries(state.moduleStates)
    .filter(([_, s]) => s.response)
    .length
)
```

### Middleware (DevTools)

```javascript
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export const useStore = create(
  devtools(
    (set) => ({
      // your state
    }),
    { name: 'MyStore' }
  )
)
```

### Persist to LocalStorage

```javascript
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useStore = create(
  persist(
    (set) => ({
      // your state
    }),
    { name: 'my-storage-key' }
  )
)
```

### Immer for Complex Updates

```javascript
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

export const useStore = create(
  immer((set) => ({
    nested: { deep: { value: 0 } },
    increment: () => set((state) => {
      state.nested.deep.value++
    }),
  }))
)
```

## Best Practices

### 1. Keep Stores Focused

✅ **Good**: Separate stores for different concerns
```javascript
useAppStore()    // UI state
useAgentStore()  // Agent chat
useModuleStore() // Module execution
```

❌ **Bad**: One giant store for everything
```javascript
useGlobalStore() // Everything mixed together
```

### 2. Use Selectors for Performance

✅ **Good**: Select only what you need
```javascript
const activeTab = useAppStore((state) => state.activeTab)
```

❌ **Bad**: Get entire store
```javascript
const store = useAppStore() // Re-renders on any change
```

### 3. Colocate Actions with State

✅ **Good**: Actions in the store
```javascript
export const useStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}))
```

❌ **Bad**: Actions in components
```javascript
// Component has to know store internals
const setCount = (value) => useStore.setState({ count: value })
```

### 4. Use Descriptive Action Names

✅ **Good**: Clear intent
```javascript
setActiveTab()
toggleLeftPanel()
addMessage()
```

❌ **Bad**: Generic names
```javascript
set()
update()
change()
```

### 5. Keep State Normalized

✅ **Good**: Flat structure with IDs
```javascript
{
  moduleStates: {
    'ad-fraud': { loading: false, response: null },
    'campaign-mgmt': { loading: true, response: null },
  }
}
```

❌ **Bad**: Nested arrays
```javascript
{
  modules: [
    { id: 'ad-fraud', state: { loading: false } },
    { id: 'campaign-mgmt', state: { loading: true } },
  ]
}
```

## Debugging

### View State in DevTools

```javascript
// In browser console
useAppStore.getState()
useAgentStore.getState()
useModuleStore.getState()
```

### Subscribe to Changes

```javascript
// Log all state changes
useAppStore.subscribe((state) => {
  console.log('App state changed:', state)
})
```

### Time Travel (with devtools middleware)

1. Install Redux DevTools extension
2. Add devtools middleware to stores
3. Use time travel in DevTools

## Testing

### Testing Components with Zustand

```javascript
import { renderHook, act } from '@testing-library/react'
import { useAppStore } from '../stores/appStore'

test('should toggle panel', () => {
  const { result } = renderHook(() => useAppStore())
  
  expect(result.current.leftPanelCollapsed).toBe(false)
  
  act(() => {
    result.current.toggleLeftPanel()
  })
  
  expect(result.current.leftPanelCollapsed).toBe(true)
})
```

### Resetting State Between Tests

```javascript
beforeEach(() => {
  useAppStore.setState({
    activeTab: 'modules',
    leftPanelCollapsed: false,
    // ... reset to initial state
  })
})
```

## Migration from useState

### Before (useState)

```javascript
function Component() {
  const [activeTab, setActiveTab] = useState('modules')
  const [collapsed, setCollapsed] = useState(false)
  
  return (
    <div>
      <button onClick={() => setActiveTab('analytics')}>
        Analytics
      </button>
      <button onClick={() => setCollapsed(!collapsed)}>
        Toggle
      </button>
    </div>
  )
}
```

### After (Zustand)

```javascript
// Store
export const useStore = create((set) => ({
  activeTab: 'modules',
  setActiveTab: (tab) => set({ activeTab: tab }),
  collapsed: false,
  toggleCollapsed: () => set((state) => ({ collapsed: !state.collapsed })),
}))

// Component
function Component() {
  const { activeTab, setActiveTab, collapsed, toggleCollapsed } = useStore()
  
  return (
    <div>
      <button onClick={() => setActiveTab('analytics')}>
        Analytics
      </button>
      <button onClick={toggleCollapsed}>
        Toggle
      </button>
    </div>
  )
}
```

**Benefits**:
- State accessible from any component
- No prop drilling
- Persistent across component unmounts
- Better performance with selectors

## Resources

- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Zustand Best Practices](https://github.com/pmndrs/zustand/wiki/Best-Practices)
- [Zustand Recipes](https://github.com/pmndrs/zustand/wiki/Recipes)

