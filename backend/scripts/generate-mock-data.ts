/**
 * Mock Data Generation Script
 *
 * Generates 2,000 mock headline assets with realistic performance metrics.
 * Output: backend/src/data/assets.json
 *
 * Usage: npm run generate-mock-data
 */

import { Asset } from '../../types/models';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Generate a UUID v4
 */
function generateUUID(): string {
  return randomUUID();
}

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

// ============================================================================
// DATA POOLS (Campaigns, Ad Groups, Ad IDs)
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

// Generate 750 unique Ad IDs (middle of 500-1000 range)
const AD_IDS: string[] = Array.from({ length: 750 }, () => `ad-${generateUUID()}`);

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
function getRandomAdId(): string {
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
 * Type A (20%): High CTR + Low ROAS (optimize for clicks)
 * Type B (20%): High ROAS + Low CTR (optimize for revenue)
 * Type C (30%): Balanced performers
 * Type D (30%): Underperformers (enable replacement testing)
 */
function generatePerformanceMetrics(performanceType: PerformanceType): PerformanceMetrics {
  let impressions: number;
  let ctr: number;
  let cvr: number;
  let cpc: number;
  let roas: number;

  // Generate base metrics based on performance type
  switch (performanceType) {
    case 'A': // High CTR + Low ROAS
      impressions = randomInt(5000, 50000);
      ctr = randomFloat(8, 15, 2);
      cvr = randomFloat(0.5, 1.5, 2);
      cpc = randomFloat(0.5, 2.0, 2);
      roas = randomFloat(0.8, 1.5, 2);
      break;

    case 'B': // High ROAS + Low CTR
      impressions = randomInt(5000, 50000);
      ctr = randomFloat(1, 3, 2);
      cvr = randomFloat(5, 10, 2);
      cpc = randomFloat(1.0, 5.0, 2);
      roas = randomFloat(4.0, 8.0, 2);
      break;

    case 'C': // Balanced Performers
      impressions = randomInt(10000, 100000);
      ctr = randomFloat(4, 7, 2);
      cvr = randomFloat(2, 4, 2);
      cpc = randomFloat(0.75, 3.0, 2);
      roas = randomFloat(2.0, 3.5, 2);
      break;

    case 'D': // Underperformers
      impressions = randomInt(1000, 10000);
      ctr = randomFloat(0.5, 2, 2);
      cvr = randomFloat(0.2, 1, 2);
      cpc = randomFloat(2.0, 10.0, 2);
      roas = randomFloat(0.3, 1.2, 2);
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
// AD AGGREGATION STRUCTURE
// ============================================================================

const MAX_HEADLINES_PER_AD = 45; // Google Ads RSA constraint: max 45 headlines per ad
const adIdUsageCount = new Map<string, number>(); // Track usage of each Ad ID

/**
 * Get random Ad ID that hasn't exceeded usage cap
 */
function getAvailableAdId(): string | null {
  // Shuffle Ad IDs to randomize selection
  const shuffledAdIds = [...AD_IDS].sort(() => Math.random() - 0.5);

  for (const adId of shuffledAdIds) {
    const currentUsage = adIdUsageCount.get(adId) || 0;
    if (currentUsage < MAX_HEADLINES_PER_AD) {
      return adId;
    }
  }

  return null; // All Ad IDs are at capacity
}

/**
 * Assign Ad IDs to assets based on usage distribution
 * - 40% low usage (1-2 ads)
 * - 40% moderate usage (3-7 ads)
 * - 15% popular (8-12 ads)
 * - 5% star performers (13-15 ads)
 *
 * Enforces max 45 headlines per Ad ID
 */
function assignAdsToAssets(assets: Asset[]): void {
  for (let i = 0; i < assets.length; i++) {
    const rand = Math.random() * 100;
    let targetNumAds: number;

    if (rand < 40) {
      // 40% low usage (1-2 ads)
      targetNumAds = randomInt(1, 2);
    } else if (rand < 80) {
      // 40% moderate usage (3-7 ads)
      targetNumAds = randomInt(3, 7);
    } else if (rand < 95) {
      // 15% popular (8-12 ads)
      targetNumAds = randomInt(8, 12);
    } else {
      // 5% star performers (13-15 ads)
      targetNumAds = randomInt(13, 15);
    }

    // Select Ad IDs respecting the 45-headline cap
    const selectedAdIds: string[] = [];
    for (let j = 0; j < targetNumAds; j++) {
      const adId = getAvailableAdId();
      if (adId) {
        selectedAdIds.push(adId);
        // Increment usage count for this Ad ID
        adIdUsageCount.set(adId, (adIdUsageCount.get(adId) || 0) + 1);
      } else {
        console.warn(`⚠️  Asset ${i}: Could not assign ${targetNumAds} ads (reached capacity at ${selectedAdIds.length} ads)`);
        break;
      }
    }

    // Remove duplicates (in case same Ad ID was selected multiple times)
    const uniqueAdIds = Array.from(new Set(selectedAdIds));

    // Assign to asset (ensure at least 1 Ad ID)
    if (uniqueAdIds.length === 0) {
      // Fallback: force assign an Ad ID even if over capacity
      const fallbackAdId = AD_IDS[randomInt(0, AD_IDS.length - 1)];
      uniqueAdIds.push(fallbackAdId);
      console.warn(`⚠️  Asset ${i}: Forced fallback Ad ID assignment`);
    }

    assets[i].adIds = uniqueAdIds;
    assets[i].adId = uniqueAdIds[0]; // Primary Ad ID is first in array
  }

  // Log usage statistics
  console.log(`\n📊 Ad ID Usage Stats:`);
  console.log(`   Total Ad IDs: ${AD_IDS.length}`);
  console.log(`   Used Ad IDs: ${adIdUsageCount.size}`);
  console.log(`   Max usage per Ad: ${Math.max(...Array.from(adIdUsageCount.values()))}`);
  console.log(`   Avg usage per Ad: ${(Array.from(adIdUsageCount.values()).reduce((a, b) => a + b, 0) / adIdUsageCount.size).toFixed(1)}\n`);
}

// ============================================================================
// MAIN GENERATION FUNCTION
// ============================================================================

/**
 * Generate 2,000 mock asset with realistic performance distribution:
 * - 20% Type A (High CTR + Low ROAS) = 400 assets
 * - 20% Type B (High ROAS + Low CTR) = 400 assets
 * - 30% Type C (Balanced) = 600 assets
 * - 30% Type D (Underperformers) = 600 assets
 */
function generateMockAssets(): Asset[] {
  const assets: Asset[] = [];
  const TOTAL_ASSETS = 2000;

  // Performance type distribution
  const distribution = [
    { type: 'A' as PerformanceType, count: 400 },  // 20%
    { type: 'B' as PerformanceType, count: 400 },  // 20%
    { type: 'C' as PerformanceType, count: 600 },  // 30%
    { type: 'D' as PerformanceType, count: 600 },  // 30%
  ];

  console.log('📝 Generating assets by performance type:');

  for (const { type, count } of distribution) {
    console.log(`   Type ${type}: Generating ${count} assets...`);

    for (let i = 0; i < count; i++) {
      const metrics = generatePerformanceMetrics(type);
      const headline = generateHeadlineText();
      const pinPosition = assignPinPosition();

      const asset: Asset = {
        // Identity
        id: generateUUID(),
        assetText: headline,
        assetType: 'Headline',

        // Performance Metrics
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
        adId: '', // Will be set by assignAdsToAssets
        adIds: [], // Will be populated by assignAdsToAssets
      };

      assets.push(asset);
    }
  }

  console.log(`✅ Generated ${assets.length} assets\n`);

  // Assign Ad IDs to all assets
  console.log('🔗 Assigning Ad IDs to assets...');
  assignAdsToAssets(assets);

  return assets;
}

async function main() {
  console.log('🚀 Starting mock data generation...\n');

  // Generate 2,000 mock assets
  const assets = generateMockAssets();

  // Validate all assets have required fields
  console.log('✔️  Validating asset data...');
  let valid = true;
  for (let i = 0; i < assets.length; i++) {
    const asset = assets[i];
    if (!asset.id || !asset.assetText || !asset.adId || asset.adIds.length === 0) {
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

  console.log(`✅ Generated ${assets.length} mock assets → backend/src/data/assets.json\n`);
}

// Execute script
main().catch((error) => {
  console.error('❌ Error generating mock data:', error);
  process.exit(1);
});
