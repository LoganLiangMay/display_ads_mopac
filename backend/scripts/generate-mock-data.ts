/**
 * Mock Data Generation Script
 *
 * Generates 2,000 mock headline asset rows with realistic performance metrics.
 * Each row represents one headline text in one specific ad (flat structure with grouping).
 *
 * Strategy:
 * - Generate ~500-600 unique headline texts
 * - Each headline appears in 1-3 ads (some popular, some niche)
 * - Each headline + ad combination gets independent random metrics
 * - Result: ~2000 total rows (some headlines repeated across multiple ads)
 *
 * Output: backend/src/data/assets.json
 * Usage: npm run generate-mock-data
 */

import { Asset } from '../../types/models';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Generate random integer between min and max (inclusive)
 */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generate random float between min and max with specified decimal places
 */
function randomFloat(min: number, max: number, decimals: number = 2): number {
  const value = Math.random() * (max - min) + min;
  return Number(value.toFixed(decimals));
}

/**
 * Generate unique 10-digit integer ID
 */
let assetIdCounter = 1000000000;
function generateAssetId(): number {
  return assetIdCounter++;
}

/**
 * Generate unique 6-digit integer Ad ID
 */
let adIdCounter = 100000;
function generateAdId(): number {
  return adIdCounter++;
}

// ============================================================================
// DATA POOLS (Campaigns, Ad Groups)
// ============================================================================

const CAMPAIGNS = [
  'Spring Sale 2024',
  'Q4 Promo',
  'Brand Awareness',
  'Holiday Deals',
  'Summer Clearance',
  'Back to School',
  'Black Friday Blitz',
  'New Year Special',
  'Valentine Gift Guide',
  'Mother\'s Day Campaign',
  'Fall Collection Launch',
  'Cyber Monday Mega Sale',
  'End of Season Clearance',
  'Product Launch Q1',
  'Retargeting Campaign',
  'Competitor Conquest',
  'Flash Sale Weekly',
  'Loyalty Program Promo',
];

const AD_GROUPS = [
  'Keywords - Brand',
  'Keywords - Generic',
  'Display - Retargeting',
  'Search - Competitors',
  'Shopping - Top Products',
  'Keywords - Long Tail',
  'Display - Prospecting',
  'Search - Brand Defense',
  'Shopping - Clearance',
  'Keywords - High Intent',
  'Display - Lookalike',
  'Search - Category Terms',
  'Shopping - New Arrivals',
  'Keywords - Product Specific',
  'Display - Remarketing List',
  'Search - Misspellings',
  'Shopping - Best Sellers',
  'Keywords - Seasonal',
  'Display - In Market',
  'Search - Comparison',
  'Shopping - Sale Items',
  'Keywords - Local',
  'Display - Affinity',
  'Search - Informational',
  'Shopping - Premium',
  'Keywords - Mobile',
  'Display - Custom Intent',
  'Search - Question Based',
  'Shopping - Budget Friendly',
  'Keywords - Desktop',
  'Display - Placement Targeted',
  'Search - Branded Variants',
  'Shopping - Gift Guide',
  'Keywords - Voice Search',
  'Display - Video Remarketing',
];

// Generate 750 unique Ad IDs (6-digit integers: 100000-100749)
const AD_IDS: number[] = Array.from({ length: 750 }, () => generateAdId());

/**
 * Get random campaign name from pool
 */
function getRandomCampaign(): string {
  return CAMPAIGNS[randomInt(0, CAMPAIGNS.length - 1)];
}

/**
 * Get random ad group name from pool
 */
function getRandomAdGroup(): string {
  return AD_GROUPS[randomInt(0, AD_GROUPS.length - 1)];
}

/**
 * Get random Ad ID from pool
 */
function getRandomAdId(): number {
  return AD_IDS[randomInt(0, AD_IDS.length - 1)];
}

// ============================================================================
// HEADLINE TEXT GENERATION
// ============================================================================

const HEADLINE_TEMPLATES = [
  // Benefit-focused templates
  'Save {X}% on {Product}',
  'Get {Benefit} Today',
  '{Product} - {Benefit}',
  'Free {Benefit} on Orders',
  '{X}% Off {Product} Sale',
  'Buy {Product} & Save',
  '{Benefit} Guaranteed',
  'Shop {Product} & Save {X}%',
  '{Product} at {X}% Off',
  'Limited: {X}% Off',
  '{Benefit} Starts Today',
  'Huge {Product} Savings',
  '{Product} Sale - Save Big',
  'Get {Benefit} Free',
  '{Product} - {X}% Off Now',
  '{Benefit} on All Orders',
  'Save on {Product} Now',
  '{Product} Deals Inside',
  '{Benefit} + Free Ship',
  '{X}% Off - Shop Now',

  // Urgency templates
  'Limited Time: {Offer}',
  'Ends Soon: {Deal}',
  'Last Chance {Offer}',
  'Today Only: {Deal}',
  'Hurry: {Offer} Ends',
  '{Deal} - Limited Stock',
  'Flash Sale: {Offer}',
  '{Deal} Ends Tonight',
  'Act Now: {Offer}',
  'Final Hours: {Deal}',
  'Only {X} Left: {Product}',
  'Going Fast: {Offer}',
  '{Deal} - Don\'t Miss Out',
  'Sale Ends: {Offer}',
  '{X} Hours Left',

  // Question templates
  'Need {Solution}?',
  'Looking for {Product}?',
  'Want {Benefit}?',
  'Ready to {Action}?',
  'Shopping for {Product}?',
  'Searching for {Solution}?',
  'Need {Solution} Now?',
  'Want to Save {X}%?',
  'Looking for {Benefit}?',
  'Ready for {Product}?',
  'Need {Product} Fast?',
  'Want {Product} Cheap?',
  'Looking to {Action}?',
  'Need {Benefit} Today?',
  'Want Better {Product}?',

  // Social proof templates
  '{X}K Customers Trust Us',
  'Rated {Rating} Stars',
  '{X}K+ Happy Customers',
  'Top Rated {Product}',
  '{X} Star {Product}',
  'Join {X}K+ Customers',
  'Trusted by {X}K+',
  '#1 Rated {Product}',
  '{Rating} Star Reviews',
  'Award Winning {Product}',
  '{X}K+ 5 Star Reviews',
  'Best Selling {Product}',
  'Customer Favorite',
  'Top Choice: {Product}',
  'Verified {Rating} Stars',

  // Call-to-action templates
  'Shop {Product} Now',
  'Order {Product} Today',
  'Browse {Product} Deals',
  'Discover {Product}',
  'Explore {Product} Sale',
  'Buy {Product} Online',
  'Find Your {Product}',
  'Get {Product} Delivered',
  'Shop Best {Product}',
  'Try {Product} Today',

  // Value proposition templates
  '{Product} - Quality',
  'Premium {Product}',
  'Best {Product} Price',
  'Top Quality {Product}',
  'Affordable {Product}',
  '{Product} You\'ll Love',
  'Amazing {Product}',
  'Perfect {Product}',
  'Shop Smart: {Product}',
  'Your {Product} Source',

  // Feature-focused templates
  '{Product} w/ {Feature}',
  'New: {Feature}',
  '{Feature} Included',
  '{Product} + {Feature}',
  'Now with {Feature}',
  '{Feature} Available',
  'Get {Feature} Free',
  '{Product} - {Feature}',
  'Featuring {Feature}',
  'Plus {Feature}',

  // Brand/Category templates
  'Shop {Category}',
  '{Category} Sale',
  'Best {Category}',
  '{Category} Deals',
  'New {Category}',
  'Top {Category}',
  '{Category} Collection',
  '{Category} Savings',
  '{Category} Specials',
  '{Category} - Save Big',

  // Seasonal templates
  '{Season} Sale',
  '{Season} Savings',
  '{Season} Deals',
  'Shop {Season}',
  '{Season} Collection',
  '{Season} Specials',
  'New {Season} Arrivals',
  '{Season} Must-Haves',
  '{Season} Favorites',
  '{Season} Essentials',
];

// Placeholder value pools (Fashion/Clothing focused)
const PRODUCTS = ['Shoes', 'Dresses', 'Shirts', 'Pants', 'Jeans', 'Jackets', 'Coats', 'Sweaters', 'Bags', 'Boots', 'Sneakers', 'Jewelry', 'Watches', 'Belts', 'Scarves', 'Hats', 'Socks', 'Underwear', 'Swimwear', 'Activewear'];
const BENEFITS = ['Free Ship', 'Free Returns', 'Fast Ship', 'Easy Returns', '30-Day Returns', 'Quality Guarantee'];
const OFFERS = ['Big Sale', 'Clearance', 'Flash Sale', 'End of Season', 'New Arrivals'];
const DEALS = ['Save Now', 'Shop Sale', 'Big Savings', 'Low Prices', 'Best Deals'];
const SOLUTIONS = ['Style', 'Comfort', 'Quality', 'Fit', 'Durability', 'Value'];
const ACTIONS = ['Save', 'Shop', 'Upgrade', 'Refresh', 'Discover', 'Browse'];
const FEATURES = ['Free Returns', 'Free Ship', 'Gift Wrap', 'Express Ship', 'Size Guide'];
const CATEGORIES = ['Women', 'Men', 'Kids', 'Accessories', 'Footwear', 'Outerwear', 'Activewear', 'Denim'];
const SEASONS = ['Spring', 'Summer', 'Fall', 'Winter', 'Holiday'];

const generatedHeadlines = new Set<string>();

/**
 * Generate unique headline text (max 30 chars)
 */
function generateHeadlineText(): string {
  let attempts = 0;
  const maxAttempts = 100;

  while (attempts < maxAttempts) {
    const template = HEADLINE_TEMPLATES[randomInt(0, HEADLINE_TEMPLATES.length - 1)];
    let headline = template;

    // Replace placeholders
    headline = headline.replace('{X}', String(randomInt(10, 50)));
    headline = headline.replace('{Product}', PRODUCTS[randomInt(0, PRODUCTS.length - 1)]);
    headline = headline.replace('{Benefit}', BENEFITS[randomInt(0, BENEFITS.length - 1)]);
    headline = headline.replace('{Offer}', OFFERS[randomInt(0, OFFERS.length - 1)]);
    headline = headline.replace('{Deal}', DEALS[randomInt(0, DEALS.length - 1)]);
    headline = headline.replace('{Solution}', SOLUTIONS[randomInt(0, SOLUTIONS.length - 1)]);
    headline = headline.replace('{Action}', ACTIONS[randomInt(0, ACTIONS.length - 1)]);
    headline = headline.replace('{Rating}', String(randomFloat(4.5, 5.0, 1)));
    headline = headline.replace('{Feature}', FEATURES[randomInt(0, FEATURES.length - 1)]);
    headline = headline.replace('{Category}', CATEGORIES[randomInt(0, CATEGORIES.length - 1)]);
    headline = headline.replace('{Season}', SEASONS[randomInt(0, SEASONS.length - 1)]);

    // Ensure max 30 characters
    if (headline.length > 30) {
      headline = headline.substring(0, 30);
    }

    // Check uniqueness
    if (!generatedHeadlines.has(headline)) {
      generatedHeadlines.add(headline);
      return headline;
    }

    attempts++;
  }

  // Fallback: add random number to ensure uniqueness
  const fallback = `Headline ${randomInt(10000, 99999)}`;
  generatedHeadlines.add(fallback);
  return fallback;
}

// ============================================================================
// PERFORMANCE METRICS GENERATION
// ============================================================================

type PerformanceType = 'A' | 'B' | 'C' | 'D';

interface PerformanceMetrics {
  impressions: number;
  clicks: number;
  ctr: number;
  conversions: number;
  cvr: number;
  cpc: number;
  cpa: number;
  costPerConversion: number;
  revenuePerConversion: number;
  revenue: number;
  cost: number;
  roas: number;
}

/**
 * Generate performance metrics based on performance type
 *
 * Type A (15%): Top Performers - Strong ROAS, good CTR (winners to iterate on)
 * Type B (25%): Solid Performers - Profitable but room to improve
 * Type C (30%): Breakeven/Marginal - Need optimization or replacement
 * Type D (30%): Losers - Clear underperformers, losing money (ROAS < 1.0)
 */
function generatePerformanceMetrics(performanceType: PerformanceType): PerformanceMetrics {
  let impressions: number;
  let ctr: number;
  let cvr: number;
  let cpc: number;
  let roas: number;

  // Generate base metrics based on performance type
  switch (performanceType) {
    case 'A': // Top Performers - Winners (250%-318% ROAS)
      impressions = randomInt(20000, 100000);
      ctr = randomFloat(5, 12, 2);
      cvr = randomFloat(3, 8, 2);
      cpc = randomFloat(0.75, 2.5, 2);
      roas = randomFloat(2.5, 3.18, 2); // 250%-318% return
      break;

    case 'B': // Solid Performers - Profitable (150%-250% ROAS)
      impressions = randomInt(10000, 60000);
      ctr = randomFloat(3, 6, 2);
      cvr = randomFloat(1.5, 4, 2);
      cpc = randomFloat(1.0, 3.5, 2);
      roas = randomFloat(1.5, 2.5, 2); // 150%-250% return
      break;

    case 'C': // Breakeven/Marginal - Needs work (80%-150% ROAS)
      impressions = randomInt(5000, 40000);
      ctr = randomFloat(1.5, 4, 2);
      cvr = randomFloat(0.8, 2.5, 2);
      cpc = randomFloat(1.5, 5.0, 2);
      roas = randomFloat(0.8, 1.5, 2); // 80%-150% return
      break;

    case 'D': // Losers - Losing money (10%-80% ROAS)
      impressions = randomInt(1000, 20000);
      ctr = randomFloat(0.3, 2.5, 2);
      cvr = randomFloat(0.1, 1.2, 2);
      cpc = randomFloat(2.0, 12.0, 2);
      roas = randomFloat(0.1, 0.8, 2); // 10%-80% return (losing money)
      break;
  }

  // Calculate derived metrics
  const clicks = Math.round(impressions * (ctr / 100));
  const conversions = Number((clicks * (cvr / 100)).toFixed(2));
  const cost = Number((clicks * cpc).toFixed(2));
  const revenue = Number((cost * roas).toFixed(2));

  // Handle division by zero for per-conversion metrics
  const costPerConversion = conversions > 0 ? Number((cost / conversions).toFixed(2)) : 0;
  const revenuePerConversion = conversions > 0 ? Number((revenue / conversions).toFixed(2)) : 0;
  const cpa = conversions > 0 ? Number((cost / conversions).toFixed(2)) : 0;

  return {
    impressions,
    clicks,
    ctr,
    conversions,
    cvr,
    cpc,
    cpa,
    costPerConversion,
    revenuePerConversion,
    revenue,
    cost,
    roas,
  };
}

// ============================================================================
// PIN POSITION ASSIGNMENT
// ============================================================================

/**
 * Assign pin position to asset
 * 70% unpinned (null), 10% position 1, 10% position 2, 10% position 3
 */
function assignPinPosition(): number | null {
  const rand = Math.random() * 100;

  if (rand < 70) return null;       // 70% unpinned
  if (rand < 80) return 1;          // 10% position 1
  if (rand < 90) return 2;          // 10% position 2
  return 3;                          // 10% position 3
}

// ============================================================================
// HEADLINE DEFINITION WITH MULTI-AD SUPPORT
// ============================================================================

interface HeadlineDefinition {
  assetTextId: number;
  assetText: string;
  numAds: number; // How many ads this headline appears in (1-3)
}

/**
 * Generate unique headline definitions
 * Each definition includes the headline text and how many ads it should appear in
 */
function generateHeadlineDefinitions(targetTotalRows: number): HeadlineDefinition[] {
  const definitions: HeadlineDefinition[] = [];
  let assetTextIdCounter = 1000000;
  let totalRowsEstimate = 0;

  // Generate headlines until we reach target row count
  while (totalRowsEstimate < targetTotalRows) {
    const headlineText = generateHeadlineText();
    const numAds = randomInt(1, 3); // Each headline appears in 1-3 ads

    definitions.push({
      assetTextId: assetTextIdCounter++,
      assetText: headlineText,
      numAds,
    });

    totalRowsEstimate += numAds;
  }

  return definitions;
}

// ============================================================================
// MAIN GENERATION FUNCTION
// ============================================================================

/**
 * Generate 2,000 mock asset rows with realistic performance distribution:
 * - ~500-600 unique headline texts
 * - Each headline appears in 1-3 ads
 * - Each row represents one headline in one specific ad
 * - Performance distribution across all rows:
 *   - 15% Type A (Top Performers - ROAS 250%-318%) = 300 rows
 *   - 25% Type B (Solid Performers - ROAS 150%-250%) = 500 rows
 *   - 30% Type C (Breakeven/Marginal - ROAS 80%-150%) = 600 rows
 *   - 30% Type D (Losers - ROAS 10%-80%) = 600 rows
 */
function generateMockAssets(): Asset[] {
  const TOTAL_TARGET_ROWS = 2000;

  console.log('📝 Generating headline definitions...');
  const headlineDefinitions = generateHeadlineDefinitions(TOTAL_TARGET_ROWS);
  console.log(`   Generated ${headlineDefinitions.length} unique headlines`);
  console.log(`   Estimated total rows: ${headlineDefinitions.reduce((sum, def) => sum + def.numAds, 0)}\n`);

  const assets: Asset[] = [];

  // Performance type distribution (same proportions, applied to all generated rows)
  const performanceTypes: PerformanceType[] = [];

  // Pre-generate performance type assignments to match desired distribution
  const targetRows = headlineDefinitions.reduce((sum, def) => sum + def.numAds, 0);
  const typeACounts = Math.round(targetRows * 0.15);
  const typeBCounts = Math.round(targetRows * 0.25);
  const typeCCounts = Math.round(targetRows * 0.30);
  const typeDCounts = targetRows - typeACounts - typeBCounts - typeCCounts;

  for (let i = 0; i < typeACounts; i++) performanceTypes.push('A');
  for (let i = 0; i < typeBCounts; i++) performanceTypes.push('B');
  for (let i = 0; i < typeCCounts; i++) performanceTypes.push('C');
  for (let i = 0; i < typeDCounts; i++) performanceTypes.push('D');

  // Shuffle to randomize
  performanceTypes.sort(() => Math.random() - 0.5);

  console.log('📊 Performance type distribution:');
  console.log(`   Type A (Top Performers - ROAS 250%-318%): ${typeACounts} rows (${((typeACounts/targetRows)*100).toFixed(1)}%)`);
  console.log(`   Type B (Solid Performers - ROAS 150%-250%): ${typeBCounts} rows (${((typeBCounts/targetRows)*100).toFixed(1)}%)`);
  console.log(`   Type C (Breakeven/Marginal - ROAS 80%-150%): ${typeCCounts} rows (${((typeCCounts/targetRows)*100).toFixed(1)}%)`);
  console.log(`   Type D (Losers - ROAS 10%-80%): ${typeDCounts} rows (${((typeDCounts/targetRows)*100).toFixed(1)}%)\n`);

  console.log('🏗️  Generating asset rows...');

  let rowIndex = 0;

  // For each headline definition, create rows for each ad it appears in
  for (const definition of headlineDefinitions) {
    const { assetTextId, assetText, numAds } = definition;

    // Generate unique ad IDs for this headline (no duplicates)
    const selectedAdIds = new Set<number>();
    while (selectedAdIds.size < numAds) {
      selectedAdIds.add(getRandomAdId());
    }

    // Create one Asset row for each ad this headline appears in
    for (const adId of selectedAdIds) {
      // Get performance type for this row from pre-shuffled array
      const performanceType = performanceTypes[rowIndex % performanceTypes.length];
      const metrics = generatePerformanceMetrics(performanceType);
      const pinPosition = assignPinPosition();

      const asset: Asset = {
        // Identity
        id: generateAssetId(),
        assetText,
        assetTextId, // Same for all rows with this headline text
        assetType: 'Headline',

        // Performance Metrics (independent per row)
        impressions: metrics.impressions,
        clicks: metrics.clicks,
        ctr: metrics.ctr,
        conversions: metrics.conversions,
        cvr: metrics.cvr,
        cpc: metrics.cpc,
        cpa: metrics.cpa,
        costPerConversion: metrics.costPerConversion,
        revenuePerConversion: metrics.revenuePerConversion,
        revenue: metrics.revenue,
        cost: metrics.cost,
        roas: metrics.roas,

        // Metadata
        pinPosition,
        campaign: getRandomCampaign(),
        adGroup: getRandomAdGroup(),
        adId, // 6-digit integer Ad ID
      };

      assets.push(asset);
      rowIndex++;
    }
  }

  console.log(`✅ Generated ${assets.length} total asset rows\n`);

  // Calculate actual statistics
  const headlineUsageMap = new Map<number, number>();
  assets.forEach(asset => {
    const count = headlineUsageMap.get(asset.assetTextId) || 0;
    headlineUsageMap.set(asset.assetTextId, count + 1);
  });

  const usageCounts = Array.from(headlineUsageMap.values());
  const singleAdCount = usageCounts.filter(c => c === 1).length;
  const twoAdCount = usageCounts.filter(c => c === 2).length;
  const threeAdCount = usageCounts.filter(c => c === 3).length;

  console.log('📊 Headline Distribution Stats:');
  console.log(`   Unique headlines: ${headlineUsageMap.size}`);
  console.log(`   Headlines in 1 ad: ${singleAdCount} (${((singleAdCount/headlineUsageMap.size)*100).toFixed(1)}%)`);
  console.log(`   Headlines in 2 ads: ${twoAdCount} (${((twoAdCount/headlineUsageMap.size)*100).toFixed(1)}%)`);
  console.log(`   Headlines in 3 ads: ${threeAdCount} (${((threeAdCount/headlineUsageMap.size)*100).toFixed(1)}%)`);
  console.log(`   Avg ads per headline: ${(usageCounts.reduce((a, b) => a + b, 0) / usageCounts.length).toFixed(2)}\n`);

  return assets;
}

async function main() {
  console.log('🚀 Starting mock data generation...\n');

  // Generate 2,000 mock asset rows
  const assets = generateMockAssets();

  // Validate all assets have required fields
  console.log('✔️  Validating asset data...');
  let valid = true;
  for (let i = 0; i < assets.length; i++) {
    const asset = assets[i];
    if (!asset.id || !asset.assetText || !asset.assetTextId || !asset.adId) {
      console.error(`❌ Asset ${i} missing required fields:`, asset);
      valid = false;
    }
  }

  if (!valid) {
    console.error('❌ Validation failed. Aborting.');
    process.exit(1);
  }

  console.log('✅ All assets validated\n');

  // Create output directory if it doesn't exist
  const outputDir = join(__dirname, '../src/data');
  mkdirSync(outputDir, { recursive: true });

  // Write to file
  const outputPath = join(outputDir, 'assets.json');
  writeFileSync(outputPath, JSON.stringify(assets, null, 2));

  console.log(`✅ Generated ${assets.length} mock asset rows → backend/src/data/assets.json\n`);
}

// Execute script
main().catch((error) => {
  console.error('❌ Error generating mock data:', error);
  process.exit(1);
});
