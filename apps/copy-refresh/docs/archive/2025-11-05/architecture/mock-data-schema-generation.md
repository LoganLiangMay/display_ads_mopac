# Mock Data Schema & Generation

## Data Schema

**File:** `backend/src/data/headlines.json`

```json
{
  "headlines": [
    {
      "id": "hl_001",
      "text": "Book Oceanfront Suite - Save 30%",
      "impressions": 1250,
      "impression_opportunities": 3125,
      "efficiency_metric": 40.0,
      "category": "Discount",
      "hasRichMetrics": true,
      "clicks": 30,
      "conversions": 5,
      "ctr": 2.4,
      "cvr": 16.67,
      "cpc": 15.50,
      "cpa": 93.00,
      "revenue": 1250.00,
      "spend": 465.00,
      "roas": 2.69
    },
    {
      "id": "hl_002",
      "text": "Downtown Hotel - Free Parking",
      "impressions": 890,
      "impression_opportunities": 1780,
      "efficiency_metric": 50.0,
      "category": "Amenities",
      "hasRichMetrics": false,
      "clicks": null,
      "conversions": null,
      "ctr": null,
      "cvr": null,
      "cpc": null,
      "cpa": null,
      "revenue": null,
      "spend": null,
      "roas": null
    }
  ],
  "metadata": {
    "total_count": 2000,
    "generation_date": "2025-11-05",
    "version": "2.0",
    "rich_metrics_count": 1000,
    "efficiency_only_count": 1000
  }
}
```

**TypeScript Type:**

```typescript
interface Headline {
  // Base fields (always present)
  id: string;
  text: string;
  impressions: number;
  impression_opportunities: number;
  efficiency_metric: number;
  category: 'CTA' | 'Discount' | 'Availability' | 'Amenities' | 'Room Type' |
            'Property Type' | 'Hotel Name' | 'Hotel Address' | 'Social Proof';
  hasRichMetrics: boolean;

  // Rich metrics fields (populated when hasRichMetrics: true, null otherwise)
  clicks: number | null;
  conversions: number | null;
  ctr: number | null;        // Click-through rate (%)
  cvr: number | null;        // Conversion rate (%)
  cpc: number | null;        // Cost per click ($)
  cpa: number | null;        // Cost per acquisition ($)
  revenue: number | null;    // Total revenue ($)
  spend: number | null;      // Total spend ($)
  roas: number | null;       // Return on ad spend (ratio)
}
```

## Generation Script

**File:** `backend/scripts/generateMockData.ts`

```typescript
import fs from 'fs';

const CATEGORIES = [
  'CTA',
  'Discount',
  'Availability',
  'Amenities',
  'Room Type',
  'Property Type',
  'Hotel Name',
  'Hotel Address',
  'Social Proof'
] as const;

type Category = typeof CATEGORIES[number];

// Hotel-specific ad copy templates
const TEMPLATES: Record<Category, string[]> = {
  'CTA': [
    'Book Now', 'Reserve Today', 'Check Availability', 'Book Direct & Save',
    'Reserve Your Stay', 'Book Online', 'Check Rates'
  ],
  'Discount': [
    'Save 30%', '25% Off Stays', 'Special Rate', 'Exclusive Deal',
    'Member Discount', 'Early Bird Special', 'Last Minute Deal'
  ],
  'Availability': [
    'Last 2 Rooms', 'Limited Availability', 'Book Tonight', 'Rooms Available',
    'Selling Fast', 'Last Chance', 'Only 3 Left'
  ],
  'Amenities': [
    'Free Breakfast', 'Pool & Spa', 'Free Parking', 'Gym Access',
    'Complimentary WiFi', 'Airport Shuttle', 'Pet Friendly'
  ],
  'Room Type': [
    'Oceanfront Suite', 'King Bed', 'Luxury Suite', 'Family Rooms',
    'Executive Floor', 'Premium King', 'Deluxe Double'
  ],
  'Property Type': [
    'Boutique Hotel', 'Resort & Spa', 'All-Inclusive', 'Beach Resort',
    'Downtown Hotel', 'Airport Hotel', 'Extended Stay'
  ],
  'Hotel Name': [
    'LuxeStay Hotels', 'Grand Plaza Hotel', 'Coastal Inn', 'City Center Hotel',
    'Sunset Resort', 'Harbor View Hotel', 'Skyline Suites'
  ],
  'Hotel Address': [
    'Downtown Location', 'Beachfront', 'Near Airport', 'City Center',
    'Waterfront District', 'Historic District', 'Business District'
  ],
  'Social Proof': [
    '5-Star Rated', 'Guest Favorite', 'Award Winning', 'Top Rated',
    '#1 on TripAdvisor', 'Highly Reviewed', 'Certified Excellence'
  ]
};

function generateHeadline(id: number, hasRichMetrics: boolean): Headline {
  const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
  const template = TEMPLATES[category][Math.floor(Math.random() * TEMPLATES[category].length)];

  // Generate realistic hotel ad copy (max 30 chars for Google Ads)
  const text = template.length <= 30 ? template : template.slice(0, 30);

  // Base metrics
  const impressions = Math.floor(Math.random() * 4950) + 50; // 50-5000
  const multiplier = 1.2 + Math.random() * 1.3; // 1.2-2.5
  const impression_opportunities = Math.floor(impressions * multiplier);
  const efficiency_metric = parseFloat(((impressions / impression_opportunities) * 100).toFixed(2));

  // Initialize headline with base fields
  const headline: Headline = {
    id: `hl_${String(id).padStart(4, '0')}`,
    text,
    impressions,
    impression_opportunities,
    efficiency_metric,
    category,
    hasRichMetrics,
    clicks: null,
    conversions: null,
    ctr: null,
    cvr: null,
    cpc: null,
    cpa: null,
    revenue: null,
    spend: null,
    roas: null
  };

  // Generate rich metrics if applicable
  if (hasRichMetrics) {
    // CTR typically 1-5% for hotel ads
    const ctr = 1 + Math.random() * 4;
    const clicks = Math.floor((impressions * ctr) / 100);

    // CVR typically 5-20% for hotel bookings
    const cvr = 5 + Math.random() * 15;
    const conversions = Math.max(1, Math.floor((clicks * cvr) / 100));

    // Spend proportional to impressions ($50-2000)
    const spend = 50 + (impressions / 5000) * 1950 + Math.random() * 200;

    // CPC typically $10-50 for hotel ads
    const cpc = spend / clicks;

    // CPA derived from spend and conversions
    const cpa = spend / conversions;

    // Revenue: avg hotel booking $200-500
    const avgBookingValue = 200 + Math.random() * 300;
    const revenue = conversions * avgBookingValue;

    // ROAS = revenue / spend
    const roas = revenue / spend;

    headline.clicks = clicks;
    headline.conversions = conversions;
    headline.ctr = parseFloat(ctr.toFixed(2));
    headline.cvr = parseFloat(cvr.toFixed(2));
    headline.cpc = parseFloat(cpc.toFixed(2));
    headline.cpa = parseFloat(cpa.toFixed(2));
    headline.revenue = parseFloat(revenue.toFixed(2));
    headline.spend = parseFloat(spend.toFixed(2));
    headline.roas = parseFloat(roas.toFixed(2));
  }

  return headline;
}

function generateDataset(count: number): any {
  const headlines: Headline[] = [];
  const richMetricsCount = Math.floor(count / 2); // 50% have rich metrics

  // Generate headlines with efficiency distribution
  for (let i = 0; i < count; i++) {
    const hasRichMetrics = i < richMetricsCount;
    let headline = generateHeadline(i + 1, hasRichMetrics);

    // Force efficiency distribution: 20% low (<60%), 50% medium (60-80%), 30% high (>80%)
    if (i < count * 0.2) {
      headline.efficiency_metric = 30 + Math.random() * 30; // 30-60%
    } else if (i < count * 0.7) {
      headline.efficiency_metric = 60 + Math.random() * 20; // 60-80%
    } else {
      headline.efficiency_metric = 80 + Math.random() * 20; // 80-100%
    }

    headline.efficiency_metric = parseFloat(headline.efficiency_metric.toFixed(2));
    headlines.push(headline);
  }

  // Shuffle to randomize (mixes rich/non-rich and efficiency tiers)
  headlines.sort(() => Math.random() - 0.5);

  return {
    headlines,
    metadata: {
      total_count: count,
      generation_date: new Date().toISOString().split('T')[0],
      version: '2.0',
      rich_metrics_count: richMetricsCount,
      efficiency_only_count: count - richMetricsCount
    }
  };
}

// Generate 2000 headlines
const data = generateDataset(2000);
fs.writeFileSync('backend/src/data/headlines.json', JSON.stringify(data, null, 2));
console.log(`✅ Generated ${data.metadata.total_count} mock hotel ad headlines`);
console.log(`   - ${data.metadata.rich_metrics_count} with rich metrics`);
console.log(`   - ${data.metadata.efficiency_only_count} efficiency-only`);
```

**Run:**
```bash
cd backend
npx tsx scripts/generateMockData.ts
```

**Expected Output:**
```
✅ Generated 2000 mock hotel ad headlines
   - 1000 with rich metrics
   - 1000 efficiency-only
```

---
