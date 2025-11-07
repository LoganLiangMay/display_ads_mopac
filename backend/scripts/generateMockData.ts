import { OpenAI } from "openai";
import * as dotenv from "dotenv";
import * as fs from "fs";
import * as path from "path";

// Load environment variables from backend/.env
dotenv.config({ path: path.join(__dirname, "../.env") });

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Headline interface matching architecture schema
interface Headline {
  // Base fields (always present)
  id: number; // 10-digit integer ID
  text: string; // Max 30 characters (Google Ads limit)
  impressions: number; // Range: 50-5000
  expected_impressions: number; // Proportional baseline this asset should get
  efficiency_metric: number; // (impressions / expected_impressions) × 100
  category: string; // One of 10 fashion/apparel categories
  hasRichMetrics: boolean; // true for 50%, false for 50%

  // Rich metrics fields (populated when hasRichMetrics: true, null otherwise)
  clicks: number | null;
  conversions: number | null;
  ctr: number | null; // Click-through rate (%)
  cvr: number | null; // Conversion rate (%)
  cpc: number | null; // Cost per click ($)
  cpa: number | null; // Cost per acquisition ($)
  revenue_per_conversion: number | null; // Revenue per conversion ($/conv)
  revenue: number | null; // Total revenue ($)
  spend: number | null; // Total spend ($)
  roas: number | null; // Return on ad spend (ratio)
}

// 10 fashion/apparel categories
const CATEGORIES = [
  "CTA",
  "Discount/Promotion",
  "Availability/Urgency",
  "Product Features",
  "Product Type/Style",
  "Collection/Season",
  "Brand Name",
  "Fit/Size Messaging",
  "Social Proof",
  "Sustainability/Values",
] as const;

// Output file path
const OUTPUT_FILE = path.join(__dirname, "../src/data/headlines.json");

// Metadata structure
interface Metadata {
  total_count: number;
  generation_date: string;
  version: string;
  rich_metrics_count: number;
  efficiency_only_count: number;
}

interface OutputData {
  headlines: Headline[];
  metadata: Metadata;
}

// Real-world fashion ad examples by category (from web research)
const CATEGORY_EXAMPLES: Record<string, string[]> = {
  CTA: [
    "Shop Now",
    "Discover Your Style",
    "Get Yours Now",
    "Shop The Look",
    "Steal The Deal",
  ],
  "Discount/Promotion": [
    "First Order 20% Off",
    "Buy 1 Get 2 Free",
    "Up to 50% Off",
    "Flash Sale - 30% Off",
    "Limited Time: Save 15%",
  ],
  "Availability/Urgency": [
    "Limited Stock - Act Fast",
    "24 Hours Only!",
    "Back in Stock Now",
    "Almost Gone",
    "Last Chance Sale",
  ],
  "Product Features": [
    "Organic Cotton Tees",
    "Water-Resistant Parkas",
    "Stretch Comfort Denim",
    "Premium Quality Fabrics",
    "Breathable Activewear",
  ],
  "Product Type/Style": [
    "Effortless Style Dresses",
    "Winter Coats Collection",
    "Timeless Elegance",
    "Contemporary Classics",
    "Luxury Dresses",
  ],
  "Collection/Season": [
    "Spring 2025 Collection",
    "New Arrivals This Week",
    "Limited Edition Drop",
    "Capsule Wardrobe",
    "Seasonal Bestsellers",
  ],
  "Brand Name": [
    "UrbanThread Style",
    "NovaWear Premium",
    "Designed by UrbanThread",
    "NovaWear Originals",
    "The UrbanThread Way",
  ],
  "Fit/Size Messaging": [
    "Plus Size Friendly",
    "True to Size Guarantee",
    "All Sizes Available",
    "Perfect Fit Promise",
  ],
  "Social Proof": [
    "5-Star Rated Jeans",
    "Bestselling Collection",
    "Worn by Thousands",
    "Customer Favorite",
    "Rated 4.9/5 by 10k+",
  ],
  "Sustainability/Values": [
    "Eco-Friendly Fashion",
    "100% Recycled Materials",
    "Sustainable & Stylish",
    "Ethical Fashion Choice",
    "Planet-Friendly Style",
  ],
};

// Generate headlines for a specific category using OpenAI
async function generateHeadlinesForCategory(
  category: string,
  count: number,
  retries: number = 3
): Promise<string[]> {
  const examples = CATEGORY_EXAMPLES[category] || [];
  const examplesText = examples.map((ex) => `- "${ex}"`).join("\n");

  const prompt = `You are an expert Google Ads copywriter for fashion/apparel brands.

Generate ${count} diverse Google Ads headlines for the category: ${category}

Brand Context: UrbanThread is a contemporary lifestyle apparel brand targeting fashion-conscious millennials and Gen Z.

Real-world examples from fashion brands:
${examplesText}

Requirements:
- All headlines MUST be max 30 characters (Google Ads limit)
- Diverse styles and messaging approaches
- Compelling and click-worthy
- No duplicates
- Reflect current fashion/apparel trends
- Return ONLY a JSON array of strings, no other text

Output format: ["headline1", "headline2", ...]`;

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 1000,
      });

      const content = response.choices[0]?.message?.content?.trim();
      if (!content) {
        throw new Error("Empty response from OpenAI");
      }

      // Strip markdown code blocks if present
      let jsonContent = content;
      if (content.startsWith("```")) {
        jsonContent = content
          .replace(/^```json\s*/, "")
          .replace(/^```\s*/, "")
          .replace(/```\s*$/, "")
          .trim();
      }

      // Parse JSON response
      const headlines = JSON.parse(jsonContent) as string[];

      // Filter to max 30 chars and remove duplicates
      const uniqueHeadlines = Array.from(
        new Set(headlines.filter((h) => h.length <= 30))
      );

      return uniqueHeadlines.slice(0, count);
    } catch (error) {
      console.error(`Attempt ${attempt + 1} failed for ${category}:`, error);
      if (attempt === retries - 1) {
        throw error;
      }
      // Exponential backoff
      await new Promise((resolve) => setTimeout(resolve, 2 ** attempt * 1000));
    }
  }

  return [];
}

// Helper: Random number in range
function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// Helper: Random integer in range
function randomInt(min: number, max: number): number {
  return Math.floor(randomInRange(min, max + 1));
}

// Create headline record with base metrics
function createHeadlineRecord(
  id: number,
  text: string,
  category: string,
  hasRichMetrics: boolean
): Headline {
  // Generate base metrics
  const impressions = randomInt(50, 5000);
  // Note: expected_impressions will be recalculated in Phase 3 to apply distribution
  // For now, initialize with a placeholder that gives ~100% efficiency
  const expectedImpressions = impressions;
  const efficiencyMetric = (impressions / expectedImpressions) * 100;

  // Generate 10-digit integer ID (range: 1000000000 to 9999999999)
  const generatedId = 1000000000 + id;

  const headline: Headline = {
    id: generatedId,
    text,
    impressions,
    expected_impressions: expectedImpressions,
    efficiency_metric: parseFloat(efficiencyMetric.toFixed(2)),
    category,
    hasRichMetrics,
    // Initialize rich metrics as null
    clicks: null,
    conversions: null,
    ctr: null,
    cvr: null,
    cpc: null,
    cpa: null,
    revenue_per_conversion: null,
    revenue: null,
    spend: null,
    roas: null,
  };

  // Populate rich metrics if applicable
  if (hasRichMetrics) {
    populateRichMetrics(headline);
  }

  return headline;
}

// Populate rich metrics for a headline
// Strategy: Generate base metrics, then calculate derived metrics mathematically
function populateRichMetrics(headline: Headline): void {
  // BASE METRICS (generated):

  // 1. CTR: 1-5% realistic for fashion ads
  const ctr = randomInRange(1, 5);
  const clicks = Math.max(1, Math.min(
    Math.floor((headline.impressions * ctr) / 100),
    headline.impressions
  ));

  // 2. CPC: $0.50-$3.00 realistic for fashion (BASE, not calculated!)
  const cpc = randomInRange(0.50, 3.00);

  // 3. CVR: 1-3% realistic for apparel e-commerce
  const cvr = randomInRange(1, 3);
  const conversions = Math.max(
    1, // Minimum 1 conversion if hasRichMetrics
    Math.min(Math.floor((clicks * cvr) / 100), clicks)
  );

  // 4. Rev/Conv: $75-150 typical for apparel
  const revenuePerConversion = randomInRange(75, 150);

  // DERIVED METRICS (calculated from base):

  // 5. Spend = clicks × CPC
  const spend = clicks * cpc;

  // 6. Revenue = conversions × Rev/Conv
  const revenue = conversions * revenuePerConversion;

  // 7. CPA = spend / conversions
  const cpa = conversions > 0 ? spend / conversions : 0;

  // 8. ROAS = revenue / spend (realistic: 1.5-5x)
  const roas = spend > 0 ? revenue / spend : 0;

  // Update headline with rich metrics (rounded to 2 decimals)
  headline.clicks = clicks;
  headline.conversions = conversions;
  headline.ctr = parseFloat(ctr.toFixed(2));
  headline.cvr = parseFloat(cvr.toFixed(2));
  headline.cpc = parseFloat(cpc.toFixed(2));
  headline.cpa = parseFloat(cpa.toFixed(2));
  headline.revenue_per_conversion = parseFloat(revenuePerConversion.toFixed(2));
  headline.revenue = parseFloat(revenue.toFixed(2));
  headline.spend = parseFloat(spend.toFixed(2));
  headline.roas = parseFloat(roas.toFixed(2));
}

// Generate all headlines across categories
async function generateAllHeadlines(): Promise<string[]> {
  const allHeadlines: string[] = [];
  const headlineTexts = new Set<string>(); // Global duplicate detection
  const targetPerCategory = 200;
  const batchSize = 50; // Generate in smaller batches to avoid truncation
  const batchesPerCategory = Math.ceil(targetPerCategory / batchSize);

  for (const category of CATEGORIES) {
    console.log(
      `Generating ${targetPerCategory} headlines for category: ${category}`
    );

    const categoryHeadlines: string[] = [];

    for (let batch = 0; batch < batchesPerCategory; batch++) {
      try {
        const headlines = await generateHeadlinesForCategory(
          category,
          batchSize
        );

        // Validate and dedupe
        for (const headline of headlines) {
          if (headline.length <= 30 && !headlineTexts.has(headline)) {
            categoryHeadlines.push(headline);
            allHeadlines.push(headline);
            headlineTexts.add(headline);
          }
        }

        // Small delay to avoid rate limits
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (error) {
        console.error(`✗ Failed batch ${batch + 1} for ${category}:`, error);
        // Continue to next batch instead of throwing
      }
    }

    console.log(
      `✓ Generated ${categoryHeadlines.length} unique headlines for ${category}`
    );
  }

  console.log(`\nTotal unique headlines generated: ${allHeadlines.length}`);
  return allHeadlines;
}

// Generate complete dataset with proper distributions
async function generateDataset(targetCount: number): Promise<Headline[]> {
  console.log("\n=== Phase 1: Generating Headlines ===");
  const headlineTexts = await generateAllHeadlines();

  // Use whatever we generated - ~1700-1800 is plenty for demo
  const selectedHeadlines = headlineTexts;
  console.log(`Using ${selectedHeadlines.length} generated headlines`);

  console.log("\n=== Phase 2: Creating Headline Records ===");
  const headlines: Headline[] = [];

  // Assign categories evenly
  const headlinesPerCategory = Math.floor(targetCount / CATEGORIES.length);
  let categoryIndex = 0;

  for (let i = 0; i < selectedHeadlines.length; i++) {
    const category = CATEGORIES[categoryIndex];
    const hasRichMetrics = i < targetCount / 2; // First 50% get rich metrics

    const headline = createHeadlineRecord(
      i + 1,
      selectedHeadlines[i],
      category,
      hasRichMetrics
    );

    headlines.push(headline);

    // Move to next category every headlinesPerCategory records
    if ((i + 1) % headlinesPerCategory === 0) {
      categoryIndex = (categoryIndex + 1) % CATEGORIES.length;
    }
  }

  console.log("\n=== Phase 3: Applying Efficiency Distribution ===");
  // Sort by efficiency for distribution application
  headlines.sort((a, b) => a.efficiency_metric - b.efficiency_metric);

  // Force efficiency distribution (0-200% range, bell curve around 100%):
  // 0-20% (Super Low): ~10% - Severely underperforming
  // 20-60% (Low): ~15% - Underperforming
  // 60-90% (Below Avg): ~25% - Slightly below expectations
  // 90-110% (Average): ~30% - Meeting expectations
  // 110-150% (High): ~15% - Over-performing
  // 150-200% (Exceptional): ~5% - Star performers

  const actualCount = headlines.length;
  const superLowCount = Math.floor(actualCount * 0.10);
  const lowCount = Math.floor(actualCount * 0.15);
  const belowAvgCount = Math.floor(actualCount * 0.25);
  const avgCount = Math.floor(actualCount * 0.30);
  const highCount = Math.floor(actualCount * 0.15);
  const exceptionalCount = actualCount - superLowCount - lowCount - belowAvgCount - avgCount - highCount;

  let idx = 0;

  // Super low performers (0-20%)
  for (let i = 0; i < superLowCount; i++, idx++) {
    const targetEfficiency = randomInRange(0.1, 20); // Avoid exact 0
    headlines[idx].efficiency_metric = parseFloat(targetEfficiency.toFixed(2));
    headlines[idx].expected_impressions = Math.round(
      (headlines[idx].impressions / targetEfficiency) * 100
    );
  }

  // Low performers (20-60%)
  for (let i = 0; i < lowCount; i++, idx++) {
    const targetEfficiency = randomInRange(20, 60);
    headlines[idx].efficiency_metric = parseFloat(targetEfficiency.toFixed(2));
    headlines[idx].expected_impressions = Math.round(
      (headlines[idx].impressions / targetEfficiency) * 100
    );
  }

  // Below average (60-90%)
  for (let i = 0; i < belowAvgCount; i++, idx++) {
    const targetEfficiency = randomInRange(60, 90);
    headlines[idx].efficiency_metric = parseFloat(targetEfficiency.toFixed(2));
    headlines[idx].expected_impressions = Math.round(
      (headlines[idx].impressions / targetEfficiency) * 100
    );
  }

  // Average performers (90-110%)
  for (let i = 0; i < avgCount; i++, idx++) {
    const targetEfficiency = randomInRange(90, 110);
    headlines[idx].efficiency_metric = parseFloat(targetEfficiency.toFixed(2));
    headlines[idx].expected_impressions = Math.round(
      (headlines[idx].impressions / targetEfficiency) * 100
    );
  }

  // High performers (110-150%)
  for (let i = 0; i < highCount; i++, idx++) {
    const targetEfficiency = randomInRange(110, 150);
    headlines[idx].efficiency_metric = parseFloat(targetEfficiency.toFixed(2));
    headlines[idx].expected_impressions = Math.round(
      (headlines[idx].impressions / targetEfficiency) * 100
    );
  }

  // Exceptional performers (150-200%)
  for (let i = 0; i < exceptionalCount; i++, idx++) {
    const targetEfficiency = randomInRange(150, 200);
    headlines[idx].efficiency_metric = parseFloat(targetEfficiency.toFixed(2));
    headlines[idx].expected_impressions = Math.round(
      (headlines[idx].impressions / targetEfficiency) * 100
    );
  }

  console.log(`  ✓ Super low (0-20%): ${superLowCount} (${(superLowCount/actualCount*100).toFixed(1)}%)`);
  console.log(`  ✓ Low (20-60%): ${lowCount} (${(lowCount/actualCount*100).toFixed(1)}%)`);
  console.log(`  ✓ Below avg (60-90%): ${belowAvgCount} (${(belowAvgCount/actualCount*100).toFixed(1)}%)`);
  console.log(`  ✓ Average (90-110%): ${avgCount} (${(avgCount/actualCount*100).toFixed(1)}%)`);
  console.log(`  ✓ High (110-150%): ${highCount} (${(highCount/actualCount*100).toFixed(1)}%)`);
  console.log(`  ✓ Exceptional (150-200%): ${exceptionalCount} (${(exceptionalCount/actualCount*100).toFixed(1)}%)`);

  console.log("\n=== Phase 4: Randomizing Distribution ===");
  // Shuffle to randomize rich metrics and categories across efficiency levels
  for (let i = headlines.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [headlines[i], headlines[j]] = [headlines[j], headlines[i]];
  }

  console.log("  ✓ Dataset shuffled for random distribution");

  return headlines;
}

// Main execution
async function main() {
  console.log(
    "🚀 Starting Mock Data Generation for Fashion/Apparel Ad Headlines\n"
  );

  try {
    const targetCount = 2000;
    const headlines = await generateDataset(targetCount);

    console.log("\n=== Phase 5: Writing Output ===");

    // Count rich metrics
    const richMetricsCount = headlines.filter((h) => h.hasRichMetrics).length;
    const efficiencyOnlyCount = headlines.length - richMetricsCount;

    const outputData: OutputData = {
      headlines,
      metadata: {
        total_count: headlines.length,
        generation_date: new Date().toISOString().split("T")[0], // YYYY-MM-DD
        version: "2.0",
        rich_metrics_count: richMetricsCount,
        efficiency_only_count: efficiencyOnlyCount,
      },
    };

    // Ensure output directory exists
    const outputDir = path.dirname(OUTPUT_FILE);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Write JSON with pretty formatting
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(outputData, null, 2));

    console.log(`  ✓ Written to: ${OUTPUT_FILE}`);
    console.log(
      `\n✅ Generated ${headlines.length} mock fashion/apparel ad headlines`
    );
    console.log(`   - ${richMetricsCount} with rich metrics`);
    console.log(`   - ${efficiencyOnlyCount} efficiency-only`);
    console.log("\n🎉 Data generation complete!");
  } catch (error) {
    console.error("\n❌ Error during data generation:", error);
    process.exit(1);
  }
}

// Run the script
main().catch(console.error);
