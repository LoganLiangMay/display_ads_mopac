# Epic 8: Date Range Picker Enhancement

**Status:** Active - Ready to Build (Waiting Period Task)
**Priority:** P0
**Updated:** 2025-11-11

## Epic Goal

Rebuild the date range picker component with Google Ads-style dual-panel UI (presets + calendar) to provide flexible date selection, enforce data availability constraints (June 5, 2025 minimum), and improve user experience for date-based filtering.

## Epic Description

### Existing System Context

**Current relevant functionality (from Epic 5):**

- RAG pipeline using Pinecone vector database with per-account namespaces
- Incremental embedding strategy (only embed new/changed headlines)
- Background sync worker with Redis caching
- Asset balance sheet UI displaying filtered/sorted asset data
- Backend Express.js service with TypeScript
- OpenRouter integration for embeddings (text-embedding-3-small, 1536 dimensions)

**Technology stack:**

- Backend: Node.js 20+ with TypeScript, Express.js
- Vector DB: Pinecone (serverless, per-account namespaces)
- Frontend: React 19 with TypeScript, Tailwind CSS
- External Services: OpenRouter for embeddings, AWS services (Secrets Manager, ElastiCache Redis)

**Integration points:**

- `backend/src/services/pinecone.service.ts` - Vector DB operations
- `backend/src/services/secrets.service.ts` - AWS Secrets Manager integration
- Balance Sheet UI - Asset data display and filtering

### Enhancement Details

**What's being added/changed:**

1. **Enhanced Date Range Picker**
   - Rebuild with Google Ads-style dual-panel UI (presets + calendar)
   - Add comprehensive preset options (Today, Yesterday, Last 7/14/30 days, This/Last month, All available data)
   - Add custom date range selection with interactive calendar picker
   - Enforce Google Ads data availability constraint (no data before June 5, 2025)
   - Connect date range selection to backend API for actual data filtering
   - Add informational note about June 5, 2025 data availability

**How it integrates:**

- Date range picker replaces existing simple preset dropdown
- Integrates with existing backend API (`/api/assets?start=YYYY-MM-DD&end=YYYY-MM-DD`)
- Updates AppContext to store and propagate date range state
- Used in multiple views: Balance Sheet (AssetSelectionPage), Variant Generation Panel
- No breaking changes to existing API contracts

**Success criteria:**

- Date range picker rebuilt with Google Ads-style dual-panel UI
- All preset options functional (Today, Yesterday, Last X days, This/Last month, All available data)
- Custom calendar date selection working with visual range highlighting
- June 5, 2025 data constraint enforced and communicated to users
- Date range selection properly filters asset data via backend API
- Date calculations accurate for all edge cases
- No visual regression in existing views
- Improved UX for date range selection

## Stories

### ~~Story 8.1: Implement Abstract Vector Service Interface~~

**Status:** MOVED to Epic 4, Story 4.0
**Reason:** To avoid deploying Lambda twice (once with Pinecone, again with OpenSearch)

### ~~Story 8.2: Implement Amazon OpenSearch Serverless Vector Service~~

**Status:** MOVED to Epic 4, Story 4.0
**Reason:** To avoid deploying Lambda twice (once with Pinecone, again with OpenSearch)

### ~~Story 8.3: Add CSV Export to Balance Sheet~~

**Status:** MOVED to Epic 9
**Reason:** Epic 9 (Raw Data CSV Export) provides more robust and comprehensive CSV export specifications. All CSV export functionality consolidated into Epic 9.

### Story 8.1: Enhanced Date Range Picker with Google Ads-Style UI

**Priority:** P0 (Build during waiting period)
**Effort:** 6-8 hours

**Description:** Rebuild the existing DateRangePicker component to match Google Ads date picker UI pattern with dual-panel layout (presets + calendar), support custom date ranges, and enforce Google Ads data availability constraints (no data before June 5, 2025).

**Current System Context:**

- Existing component: `frontend/src/components/shared/DateRangePicker.tsx`
- Currently offers 4 simple presets: Last 7/30/90 Days, Last Year
- Used in: AssetSelectionPage (Balance Sheet), VariantGenerationPanel
- Currently **not connected** to actual data filtering (displays but doesn't filter)
- Frontend calls `/api/assets?limit=2000` without date parameters
- Backend supports date range via `start` and `end` query params (YYYY-MM-DD format)

**Data Availability Constraint:**

- Google Ads performance data only available from **June 5, 2025** onward
- As of November 11, 2025: **159 days** of available data
- Must prevent queries before June 5, 2025

**UI Design Reference:**
Google Ads date picker with two-panel layout:

- **Left Panel**: Preset options list
- **Right Panel**: Start/End date inputs + Calendar grid

**Key tasks:**

1. **Rebuild DateRangePicker with Dual-Panel Layout**

   - Left panel: Scrollable list of preset options
   - Right panel: Date inputs + calendar component
   - Popover opens on button click (maintain existing trigger)
   - Minimum width: ~600px to accommodate both panels

2. **Left Panel: Preset Options**

   - Custom (activates calendar for free selection)
   - Today
   - Yesterday
   - Last 7 days
   - Last 14 days
   - Last 30 days
   - This month
   - Last month
   - **All available data** (June 5, 2025 → Today) - replaces "Last Year"
   - Active preset highlighted visually

3. **Right Panel: Calendar & Inputs**

   - **Start date** text input (format: MM/DD/YYYY)
   - **End date** text input (format: MM/DD/YYYY)
   - Month/year dropdown selector (e.g., "DEC 2025")
   - Calendar grid with:
     - Date range visual highlighting (start → end dates shaded)
     - Hover effects on dates
     - Disabled state for dates before June 5, 2025
     - Navigation arrows (prev/next month)
   - Quick date selections: "Sun - Today", "Mon - Today" (optional, can defer)

4. **Date Validation & Constraints**

   - Minimum date: June 5, 2025 (dates before are disabled/grayed)
   - End date must be >= start date
   - Start date cannot be in the future
   - End date cannot be in the future
   - Show inline error messages for invalid selections
   - Display info note: "Full performance data available from June 5, 2025 onward"

5. **Connect to Backend API**

   - Pass `start` and `end` query params to `/api/assets` endpoint
   - Update AppContext to store selected date range
   - Refetch asset data when date range changes
   - Display selected range in button label:
     - Preset: Show preset name (e.g., "Last 30 days")
     - Custom: Show date range (e.g., "6/5/2025 - 11/11/2025")

6. **Date Calculation Utilities**
   - Install `date-fns` if not present
   - Implement preset calculations (Today, Yesterday, Last X days, This/Last month)
   - Handle timezone consistently (use UTC or local based on backend expectations)
   - Test edge cases: month boundaries, year boundaries, leap years

**UI/UX Details:**

```
┌─────────────────────────────────────────────────────────────┐
│  Date Range Picker                                          │
├─────────────────┬───────────────────────────────────────────┤
│                 │  Start date*          End date*           │
│  Custom         │  ┌──────────────┐    ┌──────────────┐    │
│  Today          │  │ 6/5/2025     │    │ 11/11/2025   │    │
│  Yesterday      │  └──────────────┘    └──────────────┘    │
│  Last 7 days    │                                           │
│  Last 14 days   │  ┌─────────────────────────────────────┐ │
│  Last 30 days   │  │  DEC 2025                     ◀  ▶  │ │
│  This month     │  ├─────────────────────────────────────┤ │
│  Last month     │  │ S   M   T   W   T   F   S          │ │
│  All available  │  │                         1   2   3  │ │
│                 │  │ 4   5  [6] [7] [8] [9] [10]       │ │
│                 │  │[11][12][13][14][15][16][17]       │ │
│                 │  │[18][19][20][21][22][23][24]       │ │
│                 │  │[25][26][27][28][29][30][31]       │ │
│                 │  └─────────────────────────────────────┘ │
│                 │                                           │
│                 │  ℹ️ Data available from June 5, 2025      │
└─────────────────┴───────────────────────────────────────────┘

Legend: [6] = highlighted date range
```

**Technical Implementation:**

**Libraries:**

- `date-fns` for date calculations
- `react-day-picker` or shadcn/ui Calendar component for calendar grid
- Existing: `@radix-ui/react-popover` (already installed)

**Component Structure:**

```typescript
<Popover>
  <PopoverTrigger>
    <Button>{displayLabel}</Button>
  </PopoverTrigger>
  <PopoverContent className="w-[600px]">
    <div className="flex">
      {/* Left Panel: Presets */}
      <div className="w-[200px] border-r">
        <PresetList selected={selectedPreset} onSelect={handlePresetSelect} />
      </div>

      {/* Right Panel: Calendar */}
      <div className="flex-1 p-4">
        <DateInputs
          startDate={startDate}
          endDate={endDate}
          onChange={handleDateChange}
        />
        <Calendar
          mode="range"
          selected={{ from: startDate, to: endDate }}
          onSelect={handleCalendarSelect}
          disabled={(date) => date < MIN_DATE || date > today()}
        />
        <InfoNote />
      </div>
    </div>
  </PopoverContent>
</Popover>
```

**State Management:**

```typescript
interface DateRangeState {
  preset: PresetType | "custom";
  startDate: Date;
  endDate: Date;
}

const MIN_DATE = new Date("2025-06-05");
```

**Backend Integration:**

```typescript
// In AppContext or data fetching hook
const fetchAssets = async (startDate: Date, endDate: Date) => {
  const params = new URLSearchParams({
    start: format(startDate, "yyyy-MM-dd"),
    end: format(endDate, "yyyy-MM-dd"),
    limit: "2000",
  });
  const response = await fetch(`/api/assets?${params}`);
  // ...
};
```

**Acceptance criteria:**

- ✅ Dual-panel layout matches Google Ads design pattern
- ✅ All preset options implemented and functional:
  - Today, Yesterday, Last 7/14/30 days, This/Last month, All available data
- ✅ Custom date range allows calendar-based selection
- ✅ Start/End date text inputs accept manual entry (MM/DD/YYYY format)
- ✅ Calendar grid visually highlights selected date range
- ✅ June 5, 2025 minimum date enforced (earlier dates disabled/grayed)
- ✅ Validation errors shown inline for invalid selections
- ✅ Info note about June 5, 2025 data availability displayed
- ✅ Selected date range filters asset data via backend API
- ✅ Button label shows preset name or custom date range
- ✅ Date range persists in AppContext/state
- ✅ Date calculations accurate for all presets
- ✅ No visual regression in Balance Sheet or Variant Generation views
- ✅ Mobile responsive (or graceful degradation message)

**Definition of Done:**

- [ ] Component rebuilt with dual-panel layout
- [ ] All preset options functional
- [ ] Calendar component integrated with date range selection
- [ ] June 5, 2025 constraint enforced and communicated
- [ ] Backend API integration complete (date filtering works)
- [ ] Date calculations tested for edge cases
- [ ] UI matches design mockup/screenshot
- [ ] Code reviewed and follows React/TypeScript best practices
- [ ] No performance issues with date calculations or rendering

**Risk Assessment:**

- **Primary Risk:** UI complexity - dual-panel layout may be challenging to style/layout correctly
  - **Mitigation:** Use flexbox layout, reference Google Ads screenshot, incremental development
- **Secondary Risk:** Calendar library compatibility (react-day-picker vs shadcn calendar)
  - **Mitigation:** Test both options early, choose most compatible with existing stack
- **Tertiary Risk:** Date calculation bugs (timezone, off-by-one, incorrect boundaries)
  - **Mitigation:** Use date-fns library, write unit tests, test edge cases
- **Rollback:** Revert DateRangePicker.tsx to previous version (component is self-contained)

**Out of Scope (Deferred):**

- "X days up to today/yesterday" custom input fields (from Google Ads screenshot)
- "Compare" toggle functionality (explicitly not needed per requirements)
- Multi-month calendar view (single month sufficient for MVP)
- Date range presets: "This week", "Last week" (can add later if requested)

## Compatibility Requirements

- [x] Backend API already supports date range parameters (`start` and `end`)
- [x] No breaking changes to existing DateRangePicker usage
- [x] Component remains self-contained (can be rolled back independently)
- [x] UI changes follow existing Tailwind CSS and shadcn/ui patterns
- [x] Works in all views where DateRangePicker is currently used (Balance Sheet, Variant Generation)
- [x] No database schema changes required

## Risk Mitigation

**Primary Risks:**

1. **Date Range Picker UI Complexity**
   - **Risk:** Dual-panel layout may be challenging to style/layout correctly
   - **Mitigation:**
     - Use flexbox layout
     - Reference Google Ads screenshot for design guidance
     - Incremental development (build left panel, then right panel, then integration)
     - Test in multiple browsers

2. **Calendar Library Compatibility**
   - **Risk:** react-day-picker or shadcn calendar may have compatibility issues
   - **Mitigation:**
     - Test both options early in development
     - Choose library most compatible with existing stack
     - Fallback to simpler date inputs if calendar library doesn't work

3. **Date Calculation Bugs**
   - **Risk:** Timezone issues, off-by-one errors, incorrect month/quarter boundaries
   - **Mitigation:**
     - Use well-tested date-fns library for all date calculations
     - Display clear info note about June 5, 2025 minimum date
     - Show validation errors when users select invalid dates
     - Write unit tests for date calculations
     - Test edge cases (month/quarter boundaries, DST transitions, leap years)
     - Backend already validates date format and range

4. **Backend API Integration**
   - **Risk:** Date range parameters may not work correctly with backend
   - **Mitigation:**
     - Backend already supports `start` and `end` params (validated in api.ts)
     - Test with real API calls during development
     - Verify caching behavior respects date ranges

**Rollback Plan:**

- Revert DateRangePicker.tsx to previous version (component is self-contained)
- No database changes or breaking API changes
- Simple file-level rollback via git revert

## Definition of Done

- [ ] Story 8.1 completed with acceptance criteria met
- [ ] Date range picker rebuilt with Google Ads-style dual-panel UI
- [ ] All preset options functional
- [ ] Custom calendar date selection working
- [ ] June 5, 2025 minimum date constraint enforced and documented
- [ ] Date range selection properly filters backend data
- [ ] Date calculations tested for edge cases
- [ ] No regression in existing features (asset search, filtering, selection)
- [ ] UI follows existing Tailwind CSS and shadcn/ui patterns
- [ ] Code reviewed and follows React/TypeScript best practices

## Dependencies

**Blocked by:** None

**Blocks:** None

**Related Epics:**

- Epic 9: Raw Data CSV Export (complements date range filtering - better filtering → better exports)
- Epic 4: Lambda Deployment (vector DB migration moved to Story 4.0)

## Technical Notes

**Date Range Picker Implementation:**

**Libraries Required:**
- `date-fns` - For date calculations and formatting (~20kb gzipped)
- `react-day-picker` or shadcn/ui Calendar - For calendar grid UI
- Existing: `@radix-ui/react-popover` (already installed)

**Installation Commands:**
```bash
npm install date-fns
npx shadcn@latest add calendar  # If using shadcn calendar
```

**Key Components:**
- `DateRangePicker.tsx` - Main component (existing, will be rebuilt)
- `PresetList` - Left panel with preset options
- `DateInputs` - Start/End date text inputs
- `Calendar` - Interactive calendar grid with range selection

**State Management:**
```typescript
interface DateRangeState {
  preset: PresetType | 'custom';
  startDate: Date;
  endDate: Date;
}

const MIN_DATE = new Date('2025-06-05');
```

**Backend Integration:**
- Endpoint: `/api/assets?start=YYYY-MM-DD&end=YYYY-MM-DD&limit=2000`
- Backend already validates date format and enforces constraints
- Date range stored in AppContext for persistence across views

---

**Created:** 2025-11-11
**Epic Owner:** Matt (Product Manager)
**Target Phase:** Waiting Period (Build while waiting for API write access)
