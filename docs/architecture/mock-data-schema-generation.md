# Mock Data Schema & Generation

## Data Schema

**File:** `backend/src/data/headlines.json`

```json
{
  "headlines": [
    {
      "id": "hl_001",
      "text": "Buy Now and Save 20%",
      "impressions": 1250,
      "impression_opportunities": 3125,
      "efficiency_metric": 40.0,
      "category": "Offer"
    }
  ],
  "metadata": {
    "total_count": 1000,
    "generation_date": "2025-11-04",
    "version": "1.0"
  }
}
```

**TypeScript Type:**

```typescript
interface Headline {
  id: string;
  text: string;
  impressions: number;
  impression_opportunities: number;
  efficiency_metric: number;
  category: 'CTA' | 'Offer' | 'Urgency' | 'Social Proof' | 'Value';
}
```

## Generation Script

**File:** `backend/scripts/generateMockData.ts`

```typescript
import fs from 'fs';

const CATEGORIES = ['CTA', 'Offer', 'Urgency', 'Social Proof', 'Value'];

const TEMPLATES = {
  CTA: ['Buy Now', 'Shop Today', 'Get Started', 'Sign Up Free', 'Try It Now'],
  Offer: ['Save 20%', '50% Off', 'Free Shipping', 'Limited Deal', 'Exclusive Discount'],
  Urgency: ['Ends Soon', 'Last Chance', 'Today Only', 'Hurry', 'Final Hours'],
  'Social Proof': ['Join 10K+ Users', 'Trusted by Experts', '#1 Rated', '5-Star Reviews', 'Award-Winning'],
  Value: ['Best Price', 'Premium Quality', 'Lifetime Access', 'Money-Back Guarantee', 'Top Features']
};

function generateHeadline(id: number): Headline {
  const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
  const template = TEMPLATES[category][Math.floor(Math.random() * TEMPLATES[category].length)];

  // Add variation
  const text = `${template} - ${category} Ad ${id}`.slice(0, 30);

  const impressions = Math.floor(Math.random() * 4950) + 50; // 50-5000
  const multiplier = 1.2 + Math.random() * 1.3; // 1.2-2.5
  const impression_opportunities = Math.floor(impressions * multiplier);
  const efficiency_metric = parseFloat(((impressions / impression_opportunities) * 100).toFixed(2));

  return {
    id: `hl_${String(id).padStart(4, '0')}`,
    text,
    impressions,
    impression_opportunities,
    efficiency_metric,
    category
  };
}

function generateDataset(count: number): any {
  const headlines: Headline[] = [];

  // Ensure distribution: 20% low (<60%), 60% medium (60-80%), 20% high (>80%)
  for (let i = 0; i < count; i++) {
    let headline = generateHeadline(i + 1);

    // Force distribution
    if (i < count * 0.2) {
      // Low performers
      headline.efficiency_metric = 30 + Math.random() * 30; // 30-60%
    } else if (i < count * 0.8) {
      // Medium performers
      headline.efficiency_metric = 60 + Math.random() * 20; // 60-80%
    } else {
      // High performers
      headline.efficiency_metric = 80 + Math.random() * 20; // 80-100%
    }

    headline.efficiency_metric = parseFloat(headline.efficiency_metric.toFixed(2));
    headlines.push(headline);
  }

  // Shuffle to randomize
  headlines.sort(() => Math.random() - 0.5);

  return {
    headlines,
    metadata: {
      total_count: count,
      generation_date: new Date().toISOString().split('T')[0],
      version: '1.0'
    }
  };
}

const data = generateDataset(1000);
fs.writeFileSync('backend/src/data/headlines.json', JSON.stringify(data, null, 2));
console.log('✅ Generated 1000 mock headlines');
```

**Run:**
```bash
cd backend
npx tsx scripts/generateMockData.ts
```

---
