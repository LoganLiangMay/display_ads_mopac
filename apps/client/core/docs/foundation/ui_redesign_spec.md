# UI Redesign Implementation Specifications

**Version:** 1.0  
**Date:** December 2024  
**Purpose:** Detailed specifications for updating Marketing Co-Pilot UI to match Figma design  
**Scope:** UI/UX updates only - Agent functionality remains unchanged

---

## Overview

This document provides detailed implementation specifications for updating the Marketing Co-Pilot UI to match the Figma design. All changes are visual/styling only - no functional changes to agent features.

**Key Principle:** Update UI to match Figma while preserving all existing functionality.

---

## Component Architecture

### New Components to Create

```
/layouts
  - TopBar.jsx              # Header with logo, account selector, tabs, actions
  - Sidebar.jsx             # Redesigned left navigation (optional rename)

/common
  - Logo.jsx                # AdsPro logo component (placeholder icon)
  - AccountSelector.jsx     # Account dropdown selector
  - TabNavigation.jsx       # Horizontal tabs (Main, Campaigns, etc.)
  - DateRangeSelector.jsx   # Date range dropdown
  - NotificationsBell.jsx  # Notifications icon with badge
  - UserMenu.jsx            # User avatar dropdown menu
  - MetricCard.jsx         # Enhanced metric card with comparison
  - FilterPills.jsx         # Filter chip components
  - StatusDot.jsx           # Colored status indicator dots
  - ActionMenu.jsx          # Three-dot dropdown menu
  - Pagination.jsx          # Pagination controls

/manual/dashboard
  - MetricsOverview.jsx     # Updated to use enhanced MetricCard
  - CampaignFilters.jsx     # Filter pills integration (optional)
  - CampaignTable.jsx       # Enhanced with checkboxes, status dots, menus, pagination
```

---

## Color Palette

### Updated Tailwind Config

```javascript
// tailwind.config.js
export default {
  theme: {
    extend: {
      colors: {
        // Brand colors
        'brand-blue': {
          DEFAULT: '#4F46E5',  // Primary brand blue
          50: '#EEF2FF',
          100: '#E0E7FF',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
        },
        
        // Success (green)
        'success-green': {
          DEFAULT: '#10B981',
          50: '#ECFDF5',
          100: '#D1FAE5',
          500: '#10B981',
          600: '#059669',
        },
        
        // Error (red)
        'error-red': {
          DEFAULT: '#EF4444',
          50: '#FEF2F2',
          100: '#FEE2E2',
          500: '#EF4444',
          600: '#DC2626',
        },
        
        // Warning (yellow/amber)
        'warning-yellow': {
          DEFAULT: '#F59E0B',
          50: '#FFFBEB',
          100: '#FEF3C7',
          500: '#F59E0B',
          600: '#D97706',
        },
        
        // Neutral grays (enhanced)
        neutral: {
          50: '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
          800: '#1F2937',
          900: '#111827',
        },
      },
      
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'DEFAULT': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      },
      
      borderRadius: {
        'sm': '0.375rem',   // 6px
        'DEFAULT': '0.5rem', // 8px
        'md': '0.75rem',    // 12px
        'lg': '1rem',       // 16px
        'xl': '1.5rem',     // 24px
        'full': '9999px',
      },
    },
  },
}
```

---

## Component Specifications

### 1. TopBar Component

**File:** `src/layouts/TopBar.jsx`

**Props:**
```javascript
{
  currentAccount?: string;        // Currently selected account
  onAccountChange?: (account: string) => void;
  activeTab?: string;             // Currently active tab
  onTabChange?: (tab: string) => void;
  dateRange?: string;             // Current date range
  onDateRangeChange?: (range: string) => void;
  notificationCount?: number;     // Number of notifications
}
```

**Layout:**
```
[Logo] [AccountSelector] [TabNavigation] ... [DateRange] [Search] [Notifications] [UserMenu]
```

**Styling:**
- Height: 64px
- Background: white
- Border-bottom: 1px solid neutral-200
- Padding: 0 24px
- Flexbox layout with space-between

**Implementation Notes:**
- Use flexbox for layout
- Logo and account selector on left
- Tabs centered (or left-aligned if space allows)
- Actions (date, search, notifications, user) on right
- Responsive: collapse tabs on mobile, show hamburger menu

---

### 2. Logo Component

**File:** `src/common/Logo.jsx`

**Props:**
```javascript
{
  size?: 'sm' | 'md' | 'lg';  // Default: 'md'
  onClick?: () => void;
}
```

**Implementation:**
- Use Lucide React icon as placeholder (e.g., `Zap` or `Sparkles`)
- Text: "AdsPro" next to icon
- Clickable, navigates to dashboard
- Size variants: sm (24px), md (32px), lg (40px)

**Question:** Do we have AdsPro logo SVG? If not, use placeholder icon temporarily.

---

### 3. AccountSelector Component

**File:** `src/common/AccountSelector.jsx`

**Props:**
```javascript
{
  accounts: Array<{ id: string; name: string }>;
  currentAccount: string;
  onChange: (accountId: string) => void;
}
```

**Implementation:**
- Dropdown button showing current account name
- ChevronDown icon
- Dropdown menu with account list
- Click outside to close
- Mock data: `[{ id: '1', name: 'Acme Corp' }]`

**Question:** Should we implement account switching logic now or defer to Week 2?  
**Answer:** Use mock data for now, implement logic later.

---

### 4. TabNavigation Component

**File:** `src/common/TabNavigation.jsx`

**Props:**
```javascript
{
  tabs: Array<{ id: string; label: string; path: string }>;
  activeTab: string;
  onTabChange: (tabId: string) => void;
}
```

**Tabs:**
- Main → `/dashboard`
- Campaigns → `/campaigns`
- Ad Fraud → `/ad-fraud`
- Reports → `/reports`

**Styling:**
- Active tab: brand-blue background, white text
- Inactive tabs: transparent background, neutral-700 text
- Hover: neutral-100 background
- Border-bottom: 2px solid brand-blue for active tab

**Question:** Should tabs replace left sidebar or work alongside it?  
**Answer:** Work alongside sidebar (both visible).

---

### 5. DateRangeSelector Component

**File:** `src/common/DateRangeSelector.jsx`

**Props:**
```javascript
{
  value: string;  // e.g., "30d"
  onChange: (range: string) => void;
}
```

**Options:**
- Last 7 days
- Last 30 days (default)
- Last 90 days
- Custom range (opens date picker)

**Implementation:**
- Dropdown button with calendar icon
- Shows current selection (e.g., "Last 30 days")
- Dropdown menu with options
- Custom range opens date picker modal

---

### 6. MetricCard Component (Enhanced)

**File:** `src/common/MetricCard.jsx`

**Props:**
```javascript
{
  label: string;           // e.g., "Total Spend"
  value: string;           // e.g., "$64,280"
  change?: number;         // Percentage change (e.g., 12.5)
  trend?: 'up' | 'down';  // Trend direction
  period?: string;         // e.g., "vs last period"
  className?: string;
}
```

**Layout:**
```
┌─────────────────────┐
│ Label               │
│ Value               │
│ [+12.5%] [↑]       │
│ vs last period      │
└─────────────────────┘
```

**Styling:**
- Background: white
- Border-radius: 8px
- Shadow: md
- Padding: 20px
- Change color: success-green for positive, error-red for negative
- Trend arrow: Lucide React ArrowUp/ArrowDown icons

**Example Usage:**
```javascript
<MetricCard
  label="Total Spend"
  value="$64,280"
  change={12.5}
  trend="up"
  period="vs last period"
/>
```

---

### 7. FilterPills Component

**File:** `src/common/FilterPills.jsx`

**Props:**
```javascript
{
  options: Array<{ id: string; label: string }>;
  active: string;  // Active filter ID
  onChange: (filterId: string) => void;
}
```

**Filters:**
- All Campaigns (default)
- Active Only
- Paused
- High ROAS (>4x)

**Styling:**
- Active: brand-blue background, white text
- Inactive: neutral-100 background, neutral-700 text
- Border-radius: full (pill shape)
- Padding: 8px 16px
- Hover: neutral-200 background

**Example Usage:**
```javascript
<FilterPills
  options={[
    { id: 'all', label: 'All Campaigns' },
    { id: 'active', label: 'Active Only' },
    { id: 'paused', label: 'Paused' },
    { id: 'high-roas', label: 'High ROAS (>4x)' },
  ]}
  active="all"
  onChange={(id) => handleFilterChange(id)}
/>
```

---

### 8. StatusDot Component

**File:** `src/common/StatusDot.jsx`

**Props:**
```javascript
{
  status: 'active' | 'paused' | 'ended' | 'pending';
  size?: 'sm' | 'md' | 'lg';  // Default: 'md'
}
```

**Colors:**
- Active: success-green (#10B981)
- Paused: neutral-400 (#9CA3AF)
- Ended: error-red (#EF4444)
- Pending: warning-yellow (#F59E0B)

**Sizes:**
- sm: 6px
- md: 8px
- lg: 10px

**Example Usage:**
```javascript
<StatusDot status="active" />
```

---

### 9. ActionMenu Component

**File:** `src/common/ActionMenu.jsx`

**Props:**
```javascript
{
  actions: Array<{ id: string; label: string; icon?: ReactNode; onClick: () => void }>;
  trigger?: ReactNode;  // Custom trigger (default: three dots)
}
```

**Actions:**
- Edit
- Delete
- Duplicate
- View Details

**Implementation:**
- Three-dot icon (MoreVertical from Lucide)
- Dropdown menu on click
- Click outside to close
- Icons optional for each action

**Example Usage:**
```javascript
<ActionMenu
  actions={[
    { id: 'edit', label: 'Edit', icon: <Edit />, onClick: () => handleEdit() },
    { id: 'delete', label: 'Delete', icon: <Trash />, onClick: () => handleDelete() },
  ]}
/>
```

---

### 10. Pagination Component

**File:** `src/common/Pagination.jsx`

**Props:**
```javascript
{
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (items: number) => void;
}
```

**Layout:**
```
Showing 1-5 of 5 campaigns    [Previous] [1] [Next]
```

**Styling:**
- Text: neutral-600
- Buttons: brand-blue when active, neutral-200 when inactive
- Page numbers: clickable, active page highlighted

**Example Usage:**
```javascript
<Pagination
  currentPage={1}
  totalPages={1}
  totalItems={5}
  itemsPerPage={5}
  onPageChange={(page) => setCurrentPage(page)}
/>
```

---

## Integration Points

### AppLayout Updates

**File:** `src/layouts/AppLayout.jsx`

**Changes:**
1. Add TopBar above main content
2. Update sidebar styling (if needed)
3. Ensure proper layout with new header

**Structure:**
```javascript
<div className="flex flex-col h-screen">
  <TopBar />
  <div className="flex flex-1 overflow-hidden">
    <Sidebar />
    <main>
      <Outlet />
    </main>
    <ChatSidebar />
  </div>
</div>
```

---

### DashboardPage Updates

**File:** `src/manual/dashboard/DashboardPage.jsx`

**Changes:**
1. Use enhanced MetricCard components
2. Add FilterPills below metrics
3. Pass filters to CampaignTable
4. Update spacing/layout

---

### CampaignTable Updates

**File:** `src/manual/dashboard/CampaignTable.jsx`

**Changes:**
1. Add checkbox column (first column)
2. Replace Badge with StatusDot for status
3. Add ActionMenu to each row
4. Add sortable column indicators
5. Add Pagination component below table
6. Update styling to match Figma

---

## Dependencies & Priority

### Phase 1: Foundation (Priority 1)
- TopBar component (blocks navigation)
- Sidebar redesign (blocks navigation)
- Color palette update (blocks styling)

### Phase 2: Dashboard (Priority 2)
- Enhanced MetricCard (high visibility)
- FilterPills (high visibility)
- Campaign table enhancements (key functionality)

### Phase 3: Polish (Priority 3)
- General styling updates
- Responsive design
- Visual regression testing

---

## Questions & Decisions

### Resolved:
1. ✅ Tabs work alongside sidebar (both visible)
2. ✅ Account selector uses mock data for now
3. ✅ Logo uses placeholder icon temporarily

### Pending:
1. ❓ Do we have AdsPro logo SVG? (Use placeholder if not)
2. ❓ Should date range selector persist selection? (Yes, use localStorage)
3. ❓ Should filter pills persist selection? (Yes, use URL params or store)

---

## Testing Checklist

- [ ] All navigation works (tabs, sidebar, breadcrumbs)
- [ ] Responsive design works (mobile, tablet, desktop)
- [ ] Visual match with Figma verified
- [ ] All interactions work (dropdowns, modals, menus)
- [ ] No console errors
- [ ] Performance acceptable (no lag)
- [ ] Accessibility (keyboard navigation, screen readers)

---

**Document Version:** 1.0  
**Last Updated:** December 2024  
**Status:** Ready for Implementation

