# Screen Specifications

## Step 0: Configure Thresholds

**Purpose:** Allow users to configure performance thresholds before generating the asset performance report

**Layout:** Full-width desktop view (800px frame)

**Key Elements:**

1. **Page Header**
   - Title: "Configure Performance Thresholds" (28px, bold, #1a1a1a)
   - Subtitle: "Set criteria to identify low and high performing assets" (14px, #666666)

2. **Configuration Sections**

   **Low Performers Section:**
   - Section Header: "Low Performers" (20px, bold, #1a1a1a)
   - **Input Fields:**
     - **Min Impression Opportunities (Low)**
       - Label: "Min Impression Opportunities" (14px, #5f6368)
       - Input: Number field, default value: 1000
       - Width: 300px, 40px height, 4px border radius
     - **Max Efficiency % (Low)**
       - Label: "Max Efficiency %" (14px, #5f6368)
       - Input: Number field, default value: 60
       - Width: 300px, 40px height, 4px border radius

   **High Performers Section:**
   - Section Header: "High Performers" (20px, bold, #1a1a1a)
   - **Input Fields:**
     - **Min Impression Opportunities (High)**
       - Label: "Min Impression Opportunities" (14px, #5f6368)
       - Input: Number field, default value: 1000
       - Width: 300px, 40px height, 4px border radius
     - **Min Efficiency % (High)**
       - Label: "Min Efficiency %" (14px, #5f6368)
       - Input: Number field, default value: 80
       - Width: 300px, 40px height, 4px border radius

3. **Info Box**
   - **Container:** Light blue background (#e8f0fe), 8px border radius, 1px border (#1a73e8)
   - **Icon:** Info icon (16px, Google blue #1a73e8, left-aligned)
   - **Text:** "Efficiency is calculated as: (Impressions / Impression Opportunities) × 100%" (14px, #202124)
   - **Width:** Full width (760px), padding: 16px

4. **Generate Report Button**
   - **Styling:** Google blue (#1a73e8), 180x40px, 4px border radius
   - **Label:** "Generate Report" (14px, white, bold)
   - **Position:** Right-aligned, 20px from bottom

**Interaction Notes:**
- All input fields accept positive integers only
- Form validation ensures Max Efficiency (Low) < Min Efficiency (High)
- "Generate Report" button triggers POST /api/reports with threshold values
- On success, navigates to Step 1: Asset Performance Report

**Frame0 Reference:** Page 1 - "Step 0: Configure Thresholds"

---

## Step 1: Asset Performance Report

**Purpose:** Display asset performance data in a tabbed interface with separate views for low and high performers, with category and asset-level views

**Layout:** Full-width desktop view (800px frame)

**Key Elements:**

1. **Page Header**
   - Title: "Asset Performance Report" (28px, bold, #1a1a1a)
   - Subtitle: "Review performance by category or individual asset" (14px, #666666)

2. **Primary Tabs (TabGroup Component)**
   - **Tab Bar:** White background, 1px bottom border (#e0e0e0)
   - **Tabs:**
     - "Low Performers (65)" - Active state: Google blue (#1a73e8) underline, bold text
     - "High Performers (23)" - Inactive state: Gray text (#5f6368)
   - **Typography:** 16px, medium weight
   - **Tab Height:** 48px
   - **Active Indicator:** 3px bottom border, Google blue (#1a73e8)
   - **Hover State:** Light gray background (#f9fafb)

3. **Secondary Tabs (SubtabGroup Component)**
   - **Tab Bar:** Light gray background (#f5f5f5), 1px bottom border (#e0e0e0)
   - **Tabs:**
     - "Category View"
     - "Asset View"
   - **Typography:** 14px, medium weight
   - **Tab Height:** 40px
   - **Active Indicator:** Google blue (#1a73e8) background with white text
   - **Inactive State:** Transparent background, gray text (#5f6368)
   - **Border Radius:** 4px for active tab

4. **Category View Subtab (Read-Only)**
   - **Data Table** (no checkboxes)
     - **Container:** White background (#ffffff), 8px border radius, 1px border (#e0e0e0)
     - **Header Row:** Light gray background (#f5f5f5), 50px height
     - **Columns:**
       - Category (400px width, left-aligned)
       - Impressions (abbreviated as "Impr.", 120px width, right-aligned)
       - Opportunities (abbreviated as "Opp.", 120px width, right-aligned)
       - Efficiency (120px width, badge display, right-aligned)
     - **Row Height:** 60px with 1px divider (#f0f0f0)
     - **Hover State:** Subtle gray background (#f9fafb), cursor pointer
     - **Typography:**
       - Headers: 12px, medium weight, #5f6368
       - Data: 14px, regular weight, #202124
   - **Interaction:** Click category row to filter Asset View subtab to that category

5. **Asset View Subtab (Multi-Select)**
   - **Data Table** (with checkboxes)
     - **Container:** White background (#ffffff), 8px border radius, 1px border (#e0e0e0)
     - **Header Row:** Light gray background (#f5f5f5), 50px height
     - **Columns:**
       - Checkbox (60px left, 20x20px, 3px border radius, Google blue when checked #1a73e8)
       - Category (150px width, left-aligned)
       - Asset Text (300px width, left-aligned)
       - Impressions (abbreviated as "Impr.", 100px width, right-aligned)
       - Opportunities (abbreviated as "Opp.", 100px width, right-aligned)
       - Efficiency (80px width, badge display)
     - **Row Height:** 60px with 1px divider (#f0f0f0)
     - **Hover State:** Subtle gray background (#f9fafb)
     - **Efficiency Badge:**
       - Low Performers: Background #fce8e6 (light red), text #c5221f (red)
       - High Performers: Background #e6f4ea (light green), text #34a853 (green)
       - Border radius: 12px, padding: 4px 12px, 13px font, medium weight
   - **Typography:**
     - Headers: 12px, medium weight, #5f6368
     - Data: 14px, regular weight, #202124

6. **Sample Data**
   - **Low Performers - Category View:**
     - Row 1: "Promotional Offers" | 12,345 | 45,678 | 27%
     - Row 2: "Shipping & Delivery" | 8,920 | 21,340 | 42%
   - **Low Performers - Asset View:**
     - Row 1: "Promotional Offers" | "Save Up To 50% Today" | 1,234 | 4,567 | 27%
     - Row 2: "Shipping & Delivery" | "Free Shipping on Orders" | 892 | 2,134 | 42%
     - Row 3: "Promotional Offers" | "Limited Time Offer Available" | 567 | 1,890 | 30%

7. **Footer Actions** (Asset View only)
   - **Selection Count:** "2 headlines selected" (14px, #5f6368, left-aligned)
   - **Next Button:** Google blue (#1a73e8), 100x40px, 4px border radius, "Next" label (14px, white)
   - **Disabled State:** Button grayed out (#e0e0e0) when no selections
   - **Position:** Fixed to bottom of viewport or table container

**Interaction Notes:**
- Report loads on mount with data from Step 0 threshold configuration
- Primary tabs switch between Low Performers and High Performers datasets
- Secondary tabs switch between Category View and Asset View
- Category View: Read-only, clicking category filters Asset View to show only that category's assets
- Asset View: Multi-select checkboxes update selection count in real-time
- "Next" button navigates to Step 2 (Replacement Panel) with selected asset IDs
- Tab badge counts update dynamically based on threshold criteria

**Frame0 Reference:** Page 2 - "Step 1: Asset Performance Report"

---

## Step 2: Replacement Panel (Split Layout)

**Purpose:** Show AI suggestions for selected headlines with action buttons; include resizable chat panel on right

**Note:** Previously labeled as "Step 3" - now "Step 2" after adding Step 0

**Layout:** Split layout (800px frame)
- **Content Area (Left):** 550px width, white background
- **Chat Panel (Right):** 250px width, resizable, light gray background (#f9fafb)
- **Resize Handle:** 1px vertical divider (#dadce0) between panels

**Content Area - Left Panel:**

1. **Page Header**
   - Title: "Replacement Suggestions" (24px, bold, #1a1a1a, 30px left padding)

2. **Suggestion Card** (repeated for each selected headline)
   - **Container:** White background, 8px border radius, 1px border (#e0e0e0), 490x140px
   - **Top Section (Original):**
     - Label: "ORIGINAL" (10px, caps, #5f6368)
     - Text: Original headline (14px, #5f6368)
     - Efficiency Badge: Same styling as Step 2 (right-aligned)
   - **Divider:** 1px horizontal line (#f0f0f0)
   - **Bottom Section (Suggestion):**
     - Label: "AI SUGGESTION" (10px, caps, Google blue #1a73e8)
     - Text: Suggested headline (15px, bold, #202124)

3. **Action Buttons** (below card)
   - **Apply:** Primary button (Google blue #1a73e8, 110x36px, "Apply" label, white text)
   - **Create Test:** Secondary button (white background, Google blue border #dadce0, blue text #1a73e8)
   - **Variants:** Secondary button (same styling as Create Test, "Variants" label)
   - **Brainstorm:** Secondary button with sparkle icon (16px, left of text, #5f6368)
   - **Spacing:** 10px horizontal gap between buttons

**Chat Panel - Right Panel:**

1. **Header**
   - Title: "AI Assistant" (16px, bold, #202124)
   - Collapse Icon: Chevron double-arrow (16px, right-aligned, #5f6368) to hide/show panel

2. **Chat Messages**
   - **AI Messages:**
     - Background: Light blue (#e8f0fe), 8px border radius
     - Text: 13px, #202124
     - Width: 210px, padding: 10px
     - Alignment: Left-aligned
   - **User Messages:**
     - Background: Light gray (#f1f3f4), 8px border radius
     - Text: 13px, #202124
     - Width: 210px, padding: 10px
     - Alignment: Right-aligned
   - **Spacing:** 15px vertical gap between messages

3. **Chat Input** (bottom of panel)
   - **Container:** White background, 40px height, 20px border radius, 1px border (#dadce0)
   - **Placeholder:** "Ask me anything..." (13px, #9aa0a6)
   - **Send Icon:** 16px, Google blue (#1a73e8), right-aligned

**Interaction Notes:**
- Auto-fetches suggestions on mount (POST /api/suggestions for each selected headline)
- Loading spinner displays while generating suggestions
- Chat panel can be collapsed/expanded via collapse icon
- Chat panel width can be dragged to resize (minimum 200px, maximum 400px)

**Frame0 Reference:** Page 3 - "Step 2: Replacement Panel"

---

## Path D: Brainstorm Chat Modal

**Purpose:** Conversational interface for custom headline generation

**Layout:** Centered modal overlay (600x480px) over dimmed background

**Key Elements:**

1. **Modal Overlay**
   - Background: Semi-transparent black (rgba(0,0,0,0.5))
   - Covers entire viewport (800x632px)

2. **Modal Container**
   - **Size:** 600x480px, centered
   - **Background:** White (#ffffff), 12px border radius
   - **Shadow:** 0 4px 12px rgba(0,0,0,0.15)

3. **Modal Header**
   - Title: "Brainstorm Custom Headlines" (20px, bold, #202124)
   - Close Button: X icon (24px, #5f6368, top-right corner)

4. **Chat Area** (560x320px)
   - **Background:** Light gray (#f9fafb), 8px border radius
   - **Scrollable:** Auto-scroll to latest message
   - **Message Bubbles:**
     - AI: Light blue (#e8f0fe), 12px border radius (rounded corners except bottom-left)
     - User: Light gray (#f1f3f4), 12px border radius (rounded corners except bottom-right)
   - **Sample Conversation:**
     ```
     AI: "I'd be happy to help you brainstorm headlines! What kind of
          message are you trying to convey? For example: urgency,
          value, trust, or something else?"

     User: "I want to emphasize urgency and scarcity"

     AI: "Great choice! Here are 5 urgency-focused headlines:
          1. Only 24 Hours Left - Save 50%
          2. Flash Sale Ends Tonight
          3. Limited Stock - Order Now
          4. Last Chance: 50% Off Today
          5. Hurry! Offer Expires Soon"
     ```

5. **Chat Input** (bottom of modal, 540x50px)
   - **Container:** White background, 25px border radius (pill shape), 1px border (#dadce0)
   - **Input Field:** "Describe what you want in your headline..." placeholder (14px, #9aa0a6)
   - **Send Icon:** 24px, Google blue (#1a73e8), right-aligned within input

6. **Suggestions List** (appears below chat when generated)
   - Each suggestion clickable with "Apply" and "Create Test" buttons
   - Same button styling as Step 2

**Interaction Notes:**
- Modal opens when "Brainstorm" button clicked in Step 2
- Streaming responses display text incrementally (not all at once)
- Conversation history maintained during session
- Closing modal discards conversation (no persistence for MVP)
- Selecting a suggestion from list closes modal and returns to Step 2 with selected headline

**Frame0 Reference:** Page 4 - "Path D: Brainstorm Chat Modal"

---

## Step 3: Confirmation Modal

**Purpose:** Confirm successful headline application or test creation

**Layout:** Centered modal (300x230px) over dimmed background

**Key Elements:**

1. **Modal Overlay**
   - Background: Semi-transparent black (rgba(0,0,0,0.5))
   - Covers entire viewport

2. **Success Modal**
   - **Size:** 300x230px, centered
   - **Background:** White (#ffffff), 12px border radius
   - **Shadow:** 0 4px 12px rgba(0,0,0,0.15)

3. **Success Icon**
   - Large green checkmark circle (48px, #34a853)
   - Centered horizontally, 30px from top

4. **Success Message**
   - Title: "Success!" (24px, bold, #202124, centered)
   - Message: "Your headline has been applied successfully" (14px, #5f6368, centered, 260px width)

5. **Continue Button**
   - **Styling:** Google blue (#1a73e8), 210x40px, 4px border radius
   - **Label:** "Continue" (14px, white, bold)
   - **Position:** Centered, 20px from bottom

**Interaction Notes:**
- Modal displays immediately after "Apply" or "Create Test" action
- Message text changes based on action:
  - Apply: "Your headline has been applied successfully"
  - Create Test: "Test created for [headline]"
- "Continue" button closes modal and returns to Step 2 (ready for next headline)
- Modal can also be dismissed by clicking overlay (same behavior as Continue button)

**Frame0 Reference:** Page 5 - "Step 3: Confirmation Modal"

---
