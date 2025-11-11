# Epic 10: Google Ads Editor Upload Export

**Status**: Planning (Contingency)
**Priority**: P2 (Build Only If Write Endpoints Blocked)
**Estimated Effort**: 18 hours
**Owner**: TBD
**Target Release**: v5.2 (conditional)

---

## Epic Summary

Enable users to export headline replacements and removals in Google Ads Editor-compatible CSV format for manual upload when API write functionality is unavailable. This epic serves as an insurance policy and fallback workflow to ensure users can still apply changes even if write endpoints remain blocked.

---

## Business Value

### Problem Statement
If Google Ads API write endpoints remain unavailable or blocked:
- Users cannot apply headline replacements directly from the application
- Suggested improvements cannot be implemented without manual copy-paste
- A/B testing and label management features are unusable
- The application's core value proposition (automated headline optimization) is blocked

**This epic provides a complete workaround via Google Ads Editor bulk upload.**

### Trigger Conditions
Build this epic if ANY of these conditions are met:
1. Write endpoints remain blocked for >2 weeks
2. API access permanently restricted to read-only
3. Client requirement for offline/manual approval workflow
4. Compliance/policy requires human-in-the-loop for all changes

### User Impact
- **Primary Users**: Marketing managers with Google Ads Editor experience
- **Use Cases**:
  - Apply headline replacements via Google Ads Editor
  - Remove underperforming headlines in bulk
  - Maintain audit trail of changes (Google Ads Editor history)
  - Work offline or in restricted API environments

### Success Metrics
- ✅ Exported CSV successfully imports into Google Ads Editor without errors
- ✅ Headline changes apply correctly after upload
- ✅ Labels append correctly (do not overwrite existing labels)
- ✅ >90% of exported CSVs upload successfully on first attempt
- ✅ Users can complete full replacement workflow via export/upload

---

## Technical Overview

### Architecture
```
User Selects Replacements in UI
  ↓
Click "Export for Google Ads Editor"
  ↓
Fetch Current Ad State from API (Read-only)
  ↓
Apply User's Replacement/Removal Logic
  ↓
Generate CSV with #Original Columns + Labels
  ↓
Download: google-ads-editor-upload-YYYY-MM-DD.csv
  ↓
User Opens in Google Ads Editor
  ↓
User Reviews and Posts Changes
  ↓
Google Ads Editor Syncs to Google Ads
```

### Key Technical Details

#### Google Ads Editor CSV Format
**Requires `#Original` columns** to edit existing ads (preserve performance history):

```csv
Campaign,Ad Group,Ad ID,Headline 1#Original,Headline 1,Headline 2#Original,Headline 2,...,Headline 15#Original,Headline 15,Labels
"Campaign Name","Ad Group Name",12345678901,"Old Headline","New Headline","Keep This","Keep This",...,"","","+headline_replaced_2025-11-11"
```

#### Label Appending Syntax
- **`+LabelName`** → Appends label (preserves existing)
- **`-LabelName`** → Removes label (keeps others)
- **`LabelName`** → Replaces all labels (DANGEROUS - avoid)

Multiple labels: `"+label1;+label2;+label3"`

#### Headline Shift-Left Logic
When removing a headline, remaining headlines shift up to fill gaps (Google Ads best practice):

**Before**:
```
Headline 1: "Keep This"
Headline 2: "Remove This"  ← User marks for removal
Headline 3: "Keep This Too"
```

**After (in CSV)**:
```csv
Headline 1#Original,Headline 1,Headline 2#Original,Headline 2,Headline 3#Original,Headline 3
"Keep This","Keep This","Remove This","Keep This Too","Keep This Too",""
```

---

## User Stories

### Story 10.1: Replace Headlines - Export for Upload
**Priority**: P0 (if epic triggered)
**Effort**: 6 hours

**As a** marketing manager
**I want to** export selected headline replacements in Google Ads Editor format
**So that** I can upload changes when API writes are unavailable

**Acceptance Criteria**:
- [ ] Available after user selects headline replacements in UI
- [ ] Button: "Export for Google Ads Editor" (distinct from raw export)
- [ ] CSV includes `#Original` columns for all headline positions
- [ ] Modified headlines appear in non-`#Original` columns
- [ ] Unmodified headlines duplicated in both `#Original` and regular columns
- [ ] Labels formatted with `+` prefix (e.g., `+headline_replaced_2025-11-11`)
- [ ] Filename: `google-ads-editor-upload-YYYY-MM-DD-HHMMSS.csv`
- [ ] Validation warning if any ad would have <3 headlines after changes
- [ ] Export includes only ads with changes (not entire dataset)
- [ ] Description fields included with `#Original` columns
- [ ] Final URL included
- [ ] Status column included (typically "Enabled")

**CSV Structure Example**:
```csv
Campaign,Ad Group,Ad ID,Headline 1#Original,Headline 1,Headline 2#Original,Headline 2,Headline 3#Original,Headline 3,Headline 4#Original,Headline 4,Headline 5#Original,Headline 5,Headline 6#Original,Headline 6,Headline 7#Original,Headline 7,Headline 8#Original,Headline 8,Headline 9#Original,Headline 9,Headline 10#Original,Headline 10,Headline 11#Original,Headline 11,Headline 12#Original,Headline 12,Headline 13#Original,Headline 13,Headline 14#Original,Headline 14,Headline 15#Original,Headline 15,Description 1#Original,Description 1,Description 2#Original,Description 2,Description 3#Original,Description 3,Description 4#Original,Description 4,Final URL,Status,Labels
"Campaign A","Ad Group 1",12345678901,"Old Headline 1","New Headline 1","Keep Headline 2","Keep Headline 2","Keep Headline 3","Keep Headline 3","Keep Headline 4","Keep Headline 4","Keep Headline 5","Keep Headline 5","","","","","","","","","","","","","","","","","","","Desc 1","Desc 1","Desc 2","Desc 2","Desc 3","Desc 3","","","https://example.com","Enabled","+headline_replaced_2025-11-11"
```

**Technical Notes**:
- Read current ad state from Google Ads API
- Map API response fields to CSV columns (see Story 10.3)
- Apply user's replacement selections from UI state
- Generate paired `#Original`/new columns for all 15 headline positions
- Use shift-left logic when removing headlines
- Add timestamp to label for tracking

**Related Files**:
- API integration: Ad fetch endpoint
- Frontend: Replacement selection UI state
- CSV generation utility (can reuse from Epic 9)

**Dependencies**:
- Story 10.3 (API to CSV mapping)
- Existing replacement selection UI

---

### Story 10.2: Remove Headlines - Export for Upload
**Priority**: P1 (if epic triggered)
**Effort**: 4 hours

**As a** marketing manager
**I want to** export ads with problematic headlines removed
**So that** I can quickly remove poor-performing headlines via Google Ads Editor

**Acceptance Criteria**:
- [ ] Available after user marks headlines for removal
- [ ] Button: "Export Removal for Google Ads Editor"
- [ ] Removed headlines excluded from CSV
- [ ] Remaining headlines shift left to fill gaps
- [ ] Labels include `+headline_removed_YYYY-MM-DD`
- [ ] Validation prevents export if <3 headlines would remain
- [ ] Warning modal shows which ads would be affected
- [ ] User can review removals before exporting

**Removal Logic Example**:
```javascript
// User marks Headline 3 for removal
const headlines = ["H1", "H2", "H3 (REMOVE)", "H4", "H5"];

// After shift-left logic
const csvHeadlines = ["H1", "H2", "H4", "H5", ""];
//                                  ↑ H4 moved to position 3
//                                       ↑ H5 moved to position 4
```

**Technical Notes**:
- Reuse CSV generation logic from Story 10.1
- Implement shift-left algorithm for headline array
- Validate minimum 3 headlines per Google Ads policy
- Different label text: `removed` vs `replaced`

**Dependencies**: Story 10.1

---

### Story 10.3: API Response to CSV Column Mapping
**Priority**: P0 (prerequisite for 10.1 and 10.2)
**Effort**: 3 hours

**As a** developer
**I need to** map Google Ads API response fields to CSV columns
**So that** exports match Google Ads Editor import requirements

**Technical Task - Mapping Specification**:

**Google Ads API Response Structure**:
```typescript
interface GoogleAdsAdResponse {
  campaign: {
    name: string;
    id: string;
  };
  adGroup: {
    name: string;
    id: string;
  };
  ad: {
    id: string;
    responsiveSearchAd: {
      headlines: Array<{
        text: string;
        pinnedField?: string;
      }>;  // 3-15 headlines
      descriptions: Array<{
        text: string;
        pinnedField?: string;
      }>;  // 2-4 descriptions
    };
    finalUrls: string[];
    labels: string[];
    status: "ENABLED" | "PAUSED" | "REMOVED";
  };
}
```

**CSV Column Mapping**:
```typescript
interface GoogleAdsEditorCSVRow {
  Campaign: string;                    // campaign.name
  "Ad Group": string;                  // adGroup.name
  "Ad ID": string;                     // ad.id
  "Headline 1#Original": string;       // ad.responsiveSearchAd.headlines[0].text
  "Headline 1": string;                // (same or new value)
  "Headline 2#Original": string;       // ad.responsiveSearchAd.headlines[1].text
  "Headline 2": string;                // (same or new value)
  // ... repeat for Headline 3-15 ...
  "Description 1#Original": string;    // ad.responsiveSearchAd.descriptions[0].text
  "Description 1": string;             // (same or new value)
  // ... repeat for Description 2-4 ...
  "Final URL": string;                 // ad.finalUrls[0]
  "Status": string;                    // ad.status (convert to title case)
  "Labels": string;                    // ad.labels.join(";") with "+" prefix
}
```

**Acceptance Criteria**:
- [ ] Mapping function created: `mapApiResponseToCSVRow()`
- [ ] Handles variable-length headline arrays (3-15)
- [ ] Handles variable-length description arrays (2-4)
- [ ] Empty headline/description positions filled with empty string
- [ ] Multiple labels joined with semicolon delimiter
- [ ] Labels prefixed with `+` for append behavior
- [ ] Status enum converted to proper case ("Enabled" not "ENABLED")
- [ ] Pinned fields handling (if present in API response)
- [ ] Unit tests with various API response shapes

**Edge Cases to Handle**:
- Ads with only 3 headlines (minimum)
- Ads with 15 headlines (maximum)
- Ads with missing descriptions
- Ads with no labels
- Ads with 10+ existing labels
- Special characters in headlines (quotes, commas, newlines)

**Technical Notes**:
- Reuse CSV escaping logic from Epic 9
- Handle null/undefined gracefully
- Consider pinned field preservation (Google Ads Editor supports this)

---

### Story 10.4: Export Validation & Error Handling
**Priority**: P1 (if epic triggered)
**Effort**: 3 hours

**As a** marketing manager
**I want to** be warned of potential issues before export
**So that** I don't upload invalid data to Google Ads Editor

**Acceptance Criteria**:
- [ ] Pre-export validation runs before download
- [ ] Validation checks:
  - Minimum 3 headlines per ad after changes
  - No duplicate headlines within same ad
  - All required columns present
  - Final URL format valid (http/https)
  - Headline/description character limits (30 chars headlines, 90 chars descriptions)
  - No null/undefined values in required fields
- [ ] Warning modal shows validation issues grouped by ad
- [ ] User can choose to:
  - "Fix Issues" (return to UI)
  - "Export Anyway" (acknowledge risk)
  - "Cancel"
- [ ] Validation errors logged for debugging
- [ ] Export tagged with validation bypass flag if user overrides

**Validation UI Example**:
```
⚠️ Validation Warnings Found

Ad ID 12345678901:
  • Only 2 headlines after removal (minimum 3 required)
  • Headline 4 exceeds 30 characters

Ad ID 98765432109:
  • Duplicate headline detected: "Buy Now"

[Fix Issues]  [Export Anyway]  [Cancel]
```

**Technical Notes**:
- Run validation before CSV generation
- Consider async validation if checking against API
- Store validation results for analytics

**Dependencies**: Story 10.1

---

### Story 10.5: Export with Instructions Document
**Priority**: P1 (if epic triggered)
**Effort**: 2 hours

**As a** marketing manager
**I want to** receive upload instructions with my CSV export
**So that** I know exactly how to upload the file in Google Ads Editor

**Acceptance Criteria**:
- [ ] Export generates 2 files as ZIP download:
  - `google-ads-editor-upload.csv`
  - `INSTRUCTIONS.md` (or `.txt`)
- [ ] Instructions include:
  - Prerequisites (Google Ads Editor installed and logged in)
  - Step-by-step upload process with screenshots/descriptions
  - What to verify before posting
  - Expected label behavior (append vs replace)
  - Troubleshooting common import errors
  - Link to Google Ads Editor documentation
- [ ] Instructions tailored to export type (replacement vs removal)
- [ ] Instructions include expected outcome (e.g., "15 ads will be updated")

**Instructions Template**:
```markdown
# How to Upload to Google Ads Editor

## What's in this export
- **15 ads** with headline replacements
- **Label**: +headline_replaced_2025-11-11 (will append to existing labels)

## Step-by-step Instructions

### 1. Open Google Ads Editor
- Launch Google Ads Editor application
- Ensure you're logged in to the correct account
- Download latest changes from Google Ads

### 2. Import the CSV
- Go to: Account → Import → From file
- Select: `google-ads-editor-upload.csv`
- Choose import type: "Make multiple changes"
- Click "Process"

### 3. Review Changes
- Google Ads Editor will show a preview of changes
- Verify:
  ✅ Correct ads are being modified (check Ad IDs)
  ✅ Headlines show #Original → New Value
  ✅ Labels show as additions (not replacements)

### 4. Post Changes
- Click "Keep" to accept changes
- Click "Post" to upload to Google Ads
- Wait for sync to complete

### 5. Verify
- Check that ads now show new headlines
- Verify labels were added (not overwritten)

## Troubleshooting

**Import Failed - Duplicate Headlines**
- Google Ads doesn't allow duplicate headlines in same ad
- Return to Copy Refresh and choose different replacements

**Labels Overwritten (not appended)**
- Ensure labels in CSV have "+" prefix
- Example: "+headline_replaced_2025-11-11"

**Changes Not Showing**
- Wait 5-10 minutes for Google Ads to sync
- Refresh Google Ads Editor

## Support
For issues, contact [support email or link to docs]
```

**Technical Notes**:
- Use JSZip library to create ZIP download
- Generate instructions dynamically based on export metadata
- Consider adding screenshots (stored as base64 or separate files)

**Dependencies**: Story 10.1

---

## Technical Considerations

### Google Ads Editor Compatibility
- **Tested Versions**: Google Ads Editor 2.0+ (verify version compatibility)
- **CSV Encoding**: UTF-8 with BOM (for Excel compatibility)
- **Line Endings**: `\r\n` (Windows-style)
- **Max Rows**: Google Ads Editor supports up to 10,000 rows per import

### Performance
- **CSV Generation**: Likely frontend (unless datasets >1,000 ads)
- **Validation**: Frontend for instant feedback
- **API Fetch**: Backend read endpoint (already exists from Epic 2)

### Error Scenarios
| Error | Cause | Solution |
|-------|-------|----------|
| Import fails - duplicate headlines | Same headline appears twice in ad | Validation in Story 10.4 |
| Import fails - <3 headlines | Removal would violate minimum | Validation prevents export |
| Labels overwritten | Missing `+` prefix | Code review + testing |
| Wrong ads modified | Ad ID mismatch | Validate Ad IDs against API |
| Character limit exceeded | Headline >30 chars or Description >90 chars | Pre-validation + UI character counter |

---

## Dependencies

### Prerequisites
- **Epic 2 (Google Ads Integration)**: Must be complete for API read access
- **Existing Replacement UI**: User must be able to select replacements/removals

### Technical Dependencies
- CSV generation library (reuse from Epic 9)
- JSZip library (for bundling CSV + instructions)
- Google Ads API read endpoint (already implemented in Epic 2)

### Optional Dependencies
- **Epic 9 (Raw CSV Export)**: Can reuse CSV generation patterns

---

## Testing Strategy

### Unit Tests
- API response to CSV mapping logic
- Shift-left headline removal algorithm
- Label formatting with `+` prefix
- Character limit validation
- Duplicate headline detection

### Integration Tests
- Full export flow from UI to download
- Validation modal triggers on invalid data
- ZIP file generation includes both CSV and instructions

### Manual QA - Critical Path
1. **Happy Path**:
   - [ ] Select replacements → Export → Import to Google Ads Editor → Post → Verify
2. **Removal Path**:
   - [ ] Mark for removal → Export → Import → Post → Verify shift-left worked
3. **Validation Path**:
   - [ ] Trigger each validation error → Verify modal shows correct error
4. **Label Path**:
   - [ ] Export with labels → Import → Verify labels appended (not replaced)

### Google Ads Editor Testing
- [ ] CSV imports without errors
- [ ] Headlines update correctly
- [ ] Descriptions remain unchanged
- [ ] Labels append (do not overwrite)
- [ ] Ad performance history preserved (same Ad ID)
- [ ] Status remains correct

---

## Rollout Plan

### Phase 1: Core Export (Stories 10.3, 10.1)
**Timeline**: 2 days
**Scope**: Basic replacement export with #Original columns

### Phase 2: Validation & Safety (Story 10.4)
**Timeline**: 0.5 days
**Scope**: Pre-export validation

### Phase 3: Full Feature Set (Stories 10.2, 10.5)
**Timeline**: 1 day
**Scope**: Removal export + instructions document

### Rollout Criteria
- ✅ All stories complete
- ✅ Manual QA checklist passed
- ✅ At least one successful end-to-end test with real Google Ads Editor
- ✅ Instructions document reviewed by user/stakeholder

---

## Success Criteria

### Launch Criteria
- ✅ CSV successfully imports into Google Ads Editor without errors
- ✅ Changes apply correctly after posting
- ✅ Labels append (do not overwrite)
- ✅ All validation checks functioning
- ✅ Instructions document clear and accurate

### Post-Launch Monitoring
- Track export usage (daily exports, avg ads per export)
- Monitor validation errors (which errors most common)
- Collect user feedback on upload success rate
- Track support tickets related to import failures

---

## Open Questions

1. **Pinned Headlines**: Should export preserve headline pinning positions?
   - **Recommendation**: Yes, if API provides pinning data (add `Pin` column to CSV)

2. **Description Changes**: Should users be able to replace descriptions too?
   - **Recommendation**: Defer to Phase 2 (focus on headlines first)

3. **Multiple Accounts**: Should export support multiple accounts in one CSV?
   - **Recommendation**: No - one export per account for safety

4. **Bulk Removal**: Should there be batch removal across multiple ads?
   - **Recommendation**: Yes, but validate carefully (Story 10.4)

---

## Risk Assessment

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| CSV format incompatibility with Google Ads Editor | HIGH | LOW | Test with real Google Ads Editor early |
| Labels overwrite existing labels (missing `+`) | HIGH | MEDIUM | Code review + automated tests |
| User confusion about upload process | MEDIUM | HIGH | Comprehensive instructions (Story 10.5) |
| Validation misses edge case | MEDIUM | MEDIUM | Extensive testing + user feedback loop |
| Google Ads Editor version incompatibility | MEDIUM | LOW | Document tested versions |

---

## Related Epics

- **Epic 9**: Raw Data CSV Export (shares CSV generation logic)
- **Epic 2**: Google Ads Integration (provides read API access)
- **Epic 8**: Cleanup and Modernization (has existing CSV export in balance sheet)

---

## Deferred Features (Future Consideration)

- Multi-account export (export changes for multiple accounts in one CSV)
- Description replacement (currently only headlines)
- Headline pinning preservation
- Experiment/A-B test variant generation
- Automated validation against Google Ads API before export
- Export scheduling/automation

---

## Notes

- **Build Trigger**: Only implement if write endpoints remain blocked >2 weeks OR permanently read-only
- **Fallback Strategy**: This epic ensures users can still use the application's core value (headline optimization) even without API writes
- **User Education**: Success depends heavily on clear instructions (Story 10.5 is critical)
- **Testing**: Must test with actual Google Ads Editor - cannot rely on mocked/simulated imports
