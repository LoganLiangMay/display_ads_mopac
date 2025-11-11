# Epic 9: Raw Data CSV Export

**Status**: Planning
**Priority**: P0 (High Priority)
**Estimated Effort**: 3-6 hours
**Owner**: TBD
**Target Release**: v5.1

---

## Epic Summary

Enable users to export the current table view of headline analysis data to CSV format for offline analysis, reporting, and data sharing. This provides immediate value regardless of API write functionality status and serves as a critical backup capability.

---

## Business Value

### Problem Statement
Users need the ability to:
- Analyze headline performance data in Excel/Google Sheets
- Share data with team members who don't have system access
- Create custom reports and visualizations
- Perform VLOOKUP operations against other data sources
- Maintain offline backup of headline analysis

### User Impact
- **Primary Users**: Marketing managers, performance analysts, campaign managers
- **Use Cases**:
  - Monthly reporting to stakeholders
  - Performance analysis in Excel pivot tables
  - Data correlation with external metrics
  - Archival and compliance requirements
  - Team collaboration via shared spreadsheets

### Success Metrics
- ✅ Export completes in <2 seconds for datasets up to 1,000 rows
- ✅ CSV format compatible with Excel, Google Sheets, and data analysis tools
- ✅ All visible table columns included in export
- ✅ Export respects current filters and search criteria
- ✅ >80% of users successfully export data on first attempt

---

## Technical Overview

### Architecture
```
Frontend Table View
  ↓
Export Button Click
  ↓
Generate CSV (Client-Side or Backend Endpoint)
  ↓
Browser Download (filename: headline-analysis-YYYY-MM-DD-HHMMSS.csv)
```

### Data Flow
1. User applies filters/search to table view
2. User clicks "Export to CSV" button
3. System serializes visible table data to CSV format
4. CSV file automatically downloads to user's browser
5. User opens CSV in Excel/Sheets/Analysis tool

### CSV Column Structure
```csv
Campaign Name,Ad Group Name,Ad ID,Headline 1,Headline 2,...,Headline 15,Description 1,...,Description 4,Status,Labels,Final URL,Impressions,Clicks,CTR,Conversions,Cost
```

**Column Definitions**:
- All headline positions (1-15) - may be empty
- All description positions (1-4) - may be empty
- Status: "Enabled", "Paused", "Removed"
- Labels: Semicolon-delimited (e.g., "label1;label2;label3")
- Performance metrics: From current date range in table view

---

## User Stories

### Story 9.1: Basic CSV Export
**Priority**: P0 - CRITICAL
**Effort**: 2 hours

**As a** marketing manager
**I want to** export the current table view to CSV
**So that** I can analyze headline performance in Excel/Google Sheets

**Acceptance Criteria**:
- [ ] "Export CSV" button added to action button bar (grouped with Remove/Replace/Create Variants buttons)
- [ ] Button disabled when no assets selected (`selectedAssetIds.size === 0`)
- [ ] Export includes ONLY selected rows (not entire table)
- [ ] Export includes all user-relevant Asset columns (excludes internal IDs like `assetTextId`)
- [ ] Metadata header rows included (export date, filter details, selection count)
- [ ] Filename format: `headline-analysis-YYYY-MM-DD-HHMMSS.csv`
- [ ] CSV properly formatted (quoted strings, escaped commas/quotes)
- [ ] Download initiates automatically (no save dialog confusion)
- [ ] Works with datasets up to 10,000 selected rows
- [ ] Button uses reduced padding (`px-6 py-3`) to fit with other 3 buttons

**Technical Notes**:
- Client-side CSV generation (lightweight, no backend load)
- Use lightweight CSV library or native implementation
- Handle special characters: commas in text, quotes, line breaks
- CSV encoding: UTF-8 with BOM for Excel compatibility
- Metadata format: Comment rows prefixed with `#` at top of CSV
- Button placement: Top-right action bar in `BalanceSheetTable.tsx:344-369`
- Reduce all 4 button paddings from `px-8 py-3` to `px-6 py-3` for consistent spacing

**Metadata to Include (as `#` comment rows)**:
```csv
# Export Generated: 2025-11-11 14:23:45
# Selected Assets: 15 rows
# Total Filtered Assets: 234 rows
# Active Filters: [filter descriptions]
# Columns: 20
```

**CSV Column Order** (20 columns total):
1. `assetText` - Headline/description text
2. `campaign` - Campaign name
3. `adGroup` - Ad group name
4. `adId` - Ad ID
5. `id` - Asset instance ID
6. `assetType` - "Headline" or "Description"
7. `pinPosition` - Pin position (or empty)
8. `impressions` - Performance metric
9. `clicks` - Performance metric
10. `ctr` - Click-through rate
11. `conversions` - Conversions count
12. `cvr` - Conversion rate
13. `cost` - Total cost
14. `revenue` - Total revenue
15. `roas` - Return on ad spend
16. `cpc` - Cost per click
17. `cpa` - Cost per acquisition
18. `costPerConversion` - Cost per conversion
19. `revenuePerConversion` - Revenue per conversion

**Note**: `assetTextId` (internal grouping ID) is excluded as it's not user-relevant. Users can identify duplicate headlines by sorting/filtering the `assetText` column directly.

**Related Files**:
- Frontend: `frontend/src/components/balance-sheet/BalanceSheetTable.tsx` (lines 344-369 for button placement)
- Type definitions: `frontend/src/types/index.ts` (Asset interface, lines 44-70)

---

### Story 9.2: Export with Performance Metrics
**Priority**: P0 - CRITICAL
**Effort**: 1 hour

**As a** performance analyst
**I want to** include performance metrics in the CSV export
**So that** I can correlate headline changes with performance data

**Acceptance Criteria**:
- [ ] Export includes performance columns if available:
  - Impressions
  - Clicks
  - CTR (Click-Through Rate)
  - Conversions
  - Cost
  - CPA (Cost Per Acquisition)
  - ROAS (Return on Ad Spend)
- [ ] Metrics match what's visible in the table
- [ ] Date range of metrics indicated in CSV (header row comment or separate metadata row)
- [ ] Null/missing metrics exported as empty string (not "null" or "undefined")

**Technical Notes**:
- Performance data comes from Google Ads API response
- Respect user's selected date range from UI
- Format numbers appropriately (no scientific notation)

**Dependencies**: Story 9.1

---

### Story 9.3: Export Status Feedback
**Priority**: P1 - Important
**Effort**: 1 hour

**As a** user
**I want to** see clear feedback during export
**So that** I know the export is working and when it's complete

**Acceptance Criteria**:
- [ ] Loading indicator appears when export starts
- [ ] Progress indicator for large datasets (>1,000 rows)
- [ ] Success toast/notification when export completes
- [ ] Error toast if export fails with actionable message
- [ ] Button disabled during export to prevent double-clicks

**Technical Notes**:
- Use existing toast/notification system
- For large datasets, consider web worker for non-blocking export

**Dependencies**: Story 9.1

---

### Story 9.4: Export Column Selection (Optional)
**Priority**: P2 - Nice to Have
**Effort**: 3 hours

**As a** power user
**I want to** choose which columns to include in export
**So that** I can create focused datasets for specific analyses

**Acceptance Criteria**:
- [ ] Column selector UI (modal or dropdown with checkboxes)
- [ ] "Select All" / "Deselect All" options
- [ ] Default = all columns selected
- [ ] User selections persist in session storage
- [ ] Preview of selected columns before export
- [ ] Minimum of 3 required columns (Campaign, Ad Group, Ad ID)

**Technical Notes**:
- Store preferences in `sessionStorage` (per-session persistence)
- Consider `localStorage` for cross-session persistence

**Dependencies**: Story 9.1

---

## Technical Considerations

### CSV Format Details
- **Delimiter**: Comma (`,`)
- **Text Qualifier**: Double quote (`"`)
- **Escape Character**: Double quote (`""` for literal quote)
- **Line Ending**: `\r\n` (Windows-style for Excel compatibility)
- **Encoding**: UTF-8 with BOM (for Excel international character support)
- **Multi-value Fields**: Semicolon-delimited within quoted field

### Example CSV Row
```csv
"Campaign Name","Ad Group Name",12345678901,"Headline 1","Headline 2","Headline 3","","","","","","","","","","","Description 1","Description 2","","","Enabled","label1;label2","https://example.com",1000,50,5.0,10,100.00,10.00,2.5
```

### Performance Optimization
- **Small Datasets (<1,000 rows)**: Generate CSV in main thread
- **Medium Datasets (1,000-10,000 rows)**: Use web worker to avoid UI blocking
- **Large Datasets (>10,000 rows)**: Consider backend endpoint with streaming

### Error Handling
- **No Data**: Show message "No data to export" if table is empty
- **Browser Compatibility**: Graceful fallback for older browsers
- **Download Blocked**: Detect if download was blocked and show instructions
- **Invalid Data**: Sanitize data before export (remove null bytes, control characters)

---

## Dependencies

### Prerequisites
- Existing table view component with data
- Table filtering/search functionality
- Access to headline and performance data

### Technical Dependencies
- CSV generation library (e.g., `papaparse`, `csv-stringify`)
- File download utility (e.g., `file-saver` or native browser API)
- Toast/notification system for feedback

### No Blocking Dependencies
This epic can be implemented independently of other epics.

---

## Testing Strategy

### Unit Tests
- CSV generation logic
- Special character escaping
- Multi-value field formatting (semicolon-delimited labels)
- Null/undefined value handling

### Integration Tests
- Export button click triggers download
- Filtered data correctly exported
- Search query respected in export
- Performance metrics included when available

### Manual QA Checklist
- [ ] Export opens correctly in Excel
- [ ] Export opens correctly in Google Sheets
- [ ] Special characters display correctly (international characters, emojis)
- [ ] Large datasets (>5,000 rows) export without browser freeze
- [ ] Mobile browser export works (or shows appropriate message)

---

## Rollout Plan

### Phase 1: MVP (Stories 9.1, 9.2)
**Timeline**: 1 day
**Scope**: Basic CSV export with performance metrics

### Phase 2: Enhanced UX (Story 9.3)
**Timeline**: 0.5 days
**Scope**: Loading indicators and error handling

### Phase 3: Power Features (Story 9.4)
**Timeline**: 0.5-1 day
**Scope**: Column selection (if user demand exists)

---

## Success Criteria

### Launch Criteria
- ✅ Stories 9.1 and 9.2 complete
- ✅ Exports successfully open in Excel and Google Sheets
- ✅ Manual QA checklist passed
- ✅ No console errors during export

### Post-Launch Monitoring
- Track export usage (daily exports, avg rows per export)
- Monitor export failures/errors
- Collect user feedback on missing columns or features
- Measure time-to-complete for various dataset sizes

---

## Open Questions

1. **Backend vs. Client-Side**: Should export be client-side (faster) or backend endpoint (more control)?
   - **Recommendation**: Start with client-side for simplicity, move to backend if needed for large datasets

2. **Date Range in Export**: Should exported filename or CSV header include the performance data date range?
   - **Recommendation**: Include date range in filename: `headline-analysis-2025-11-01-to-2025-11-11.csv`

3. **Partial Export**: Should there be an option to export selected rows only?
   - **Recommendation**: Defer to Phase 3 (not MVP)

---

## Related Epics

- **Epic 10**: Google Ads Editor Upload Export (uses similar CSV generation logic)
- **Epic 8**: Cleanup and Modernization (already has basic CSV export in balance sheet - can reuse patterns)

---

## Notes

- This epic provides immediate value and serves as insurance policy if write endpoints remain blocked
- Consider reusing CSV generation logic across Epic 9 and Epic 10
- User feedback from this export feature will inform Epic 10 design decisions
