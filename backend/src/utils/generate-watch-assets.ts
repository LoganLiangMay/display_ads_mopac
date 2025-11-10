/**
 * Generate Watch-Themed Asset Data with OpenAI-generated headlines
 *
 * - Headlines: Generated via OpenAI API (max 30 chars, watch-themed)
 * - Metrics: Programmatically generated with realistic performance tiers
 */

import fs from 'fs';
import path from 'path';
import { openai } from '../services/openai.service.js';
import { config } from '../config.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../..', '.env') });

/**
 * Round up to the nearest even number
 */
function roundUpToEven(value: number): number {
  const rounded = Math.ceil(value);
  return rounded % 2 === 0 ? rounded : rounded + 1;
}

/**
 * Helper to generate random float
 */
function randomFloat(min: number, max: number, decimals: number = 2): number {
  const value = Math.random() * (max - min) + min;
  return Number(value.toFixed(decimals));
}

// Watch categories for targeting OpenAI generation
const watchCategories = [
  'Luxury Swiss Watches',
  'Affordable Everyday Watches',
  'Smart Fitness Watches',
  'Sport & Dive Watches',
  'Vintage Classic Watches',
  'Designer Fashion Watches',
];

// Campaign names
const campaigns = [
  'Q4 Holiday Watch Sale',
  'Spring Watch Collection',
  'Summer Sport Watch Campaign',
  'Fall Luxury Watch Event',
  'Watch Clearance Sale',
  'New Watch Arrivals',
  'End of Season Watch Sale',
  'Watch Brand Launch',
];

// Ad groups
const adGroups = [
  'Search - Brand',
  'Search - Generic',
  'Display - Prospecting',
  'Display - Retargeting',
  'Shopping - High Intent',
  'Video - Awareness',
];

/**
 * Generate watch headlines using OpenAI
 */
async function generateWatchHeadlines(count: number = 100): Promise<string[]> {
  console.log(`🤖 Generating ${count} watch headlines with OpenAI...`);

  // Make multiple smaller requests for better quality
  const batchSize = 50;
  const batches = Math.ceil(count / batchSize);
  const allHeadlines: string[] = [];

  for (let i = 0; i < batches; i++) {
    const batchCount = Math.min(batchSize, count - (i * batchSize));
    console.log(`   Batch ${i + 1}/${batches}: Generating ${batchCount} headlines...`);

    const headlines = await generateHeadlineBatch(batchCount);
    allHeadlines.push(...headlines);
  }

  // Remove duplicates
  const uniqueHeadlines = [...new Set(allHeadlines)];
  console.log(`   Total: ${uniqueHeadlines.length} unique valid headlines`);

  return uniqueHeadlines;
}

/**
 * Generate a single batch of headlines
 */
async function generateHeadlineBatch(count: number): Promise<string[]> {
  const prompt = `Generate exactly ${count} unique, compelling Google Ads headlines for watch products.

CRITICAL REQUIREMENTS:
- Maximum 30 characters per headline (STRICT - count every character)
- NO numbering, NO bullets, NO prefixes
- Just plain text headlines, one per line
- Focus on: luxury Swiss, affordable, smart fitness, sport/dive, vintage, designer watches
- Varied angles: urgency, value, quality, style, features, benefits
- Specific and actionable
- NO emojis, NO quotes, NO special characters

EXAMPLES OF GOOD FORMAT:
Premium Swiss Timepieces
Dive Watches Built to Last
Smart Fitness Tracking
Affordable Luxury Watches

Now generate ${count} headlines in this exact format:`;

  const response = await openai.chat.completions.create({
    model: config.openai.model,
    messages: [
      {
        role: 'system',
        content: 'You are an expert Google Ads copywriter specializing in watch advertisements. You always follow character limits precisely.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.9, // Higher creativity for varied headlines
    max_tokens: 2000,
  });

  const content = response.choices[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('No content received from OpenAI');
  }

  // Parse and clean headlines from response
  const headlines = content
    .split('\n')
    .map(line => line.trim())
    .map(line => line.replace(/^\d+[\.\)]\s*/, '')) // Remove numbering like "1. " or "1) "
    .map(line => line.replace(/^[-•]\s*/, '')) // Remove bullets
    .map(line => line.replace(/^["']|["']$/g, '')) // Remove quotes
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .filter(line => line.length <= 30); // Validate 30-char limit

  console.log(`   Generated ${headlines.length} valid headlines`);

  if (headlines.length < count * 0.8) {
    console.warn(`   ⚠️  Warning: Only ${headlines.length}/${count} headlines are valid`);
  }

  return headlines;
}

/**
 * Generate realistic performance metrics based on performance tiers
 */
function generateMetrics() {
  // Determine performance type with distribution:
  // Type A (Top Performers): 15%
  // Type B (Solid Performers): 25%
  // Type C (Breakeven/Marginal): 30%
  // Type D (Losers): 30%
  const rand = Math.random() * 100;
  let performanceType: 'A' | 'B' | 'C' | 'D';

  if (rand < 15) {
    performanceType = 'A';
  } else if (rand < 40) {
    performanceType = 'B';
  } else if (rand < 70) {
    performanceType = 'C';
  } else {
    performanceType = 'D';
  }

  // Generate metrics based on performance type
  let impressions: number;
  let ctr: number;
  let cvr: number;
  let cpc: number;
  let roas: number;

  switch (performanceType) {
    case 'A': // Top Performers (ROAS 250%-318%)
      impressions = roundUpToEven(Math.random() * 80000 + 20000);
      ctr = randomFloat(5.0, 12.0, 2);
      cvr = randomFloat(3.0, 8.0, 2);
      cpc = randomFloat(0.5, 3.0, 2);
      roas = randomFloat(2.5, 3.18, 2);
      break;

    case 'B': // Solid Performers (ROAS 150%-250%)
      impressions = roundUpToEven(Math.random() * 50000 + 10000);
      ctr = randomFloat(3.0, 6.0, 2);
      cvr = randomFloat(1.5, 4.0, 2);
      cpc = randomFloat(0.5, 4.0, 2);
      roas = randomFloat(1.5, 2.5, 2);
      break;

    case 'C': // Breakeven/Marginal (ROAS 80%-150%)
      impressions = roundUpToEven(Math.random() * 35000 + 5000);
      ctr = randomFloat(1.5, 4.0, 2);
      cvr = randomFloat(0.8, 2.5, 2);
      cpc = randomFloat(1.0, 6.0, 2);
      roas = randomFloat(0.8, 1.5, 2);
      break;

    case 'D': // Losers (ROAS 10%-80%)
      impressions = roundUpToEven(Math.random() * 19000 + 1000);
      ctr = randomFloat(0.3, 2.5, 2);
      cvr = randomFloat(0.1, 1.2, 2);
      cpc = randomFloat(2.0, 12.0, 2);
      roas = randomFloat(0.1, 0.8, 2);
      break;
  }

  // Calculate derived metrics with even numbers
  const clicks = roundUpToEven(impressions * (ctr / 100));
  const conversions = roundUpToEven(clicks * (cvr / 100));
  const cost = Number((clicks * cpc).toFixed(2));
  const revenue = Number((cost * roas).toFixed(2));
  const costPerConversion = conversions > 0 ? Number((cost / conversions).toFixed(2)) : 0;
  const revenuePerConversion = conversions > 0 ? Number((revenue / conversions).toFixed(2)) : 0;
  const cpa = costPerConversion;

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

/**
 * Generate watch assets with OpenAI headlines and programmatic metrics
 */
async function generateWatchAssets(totalAssets: number = 2000, totalAds: number = 699) {
  // Generate headlines using OpenAI (we'll reuse them across ads)
  const headlineCount = 200; // Generate 200 unique headlines, reuse across 2000 assets
  const headlines = await generateWatchHeadlines(headlineCount);

  if (headlines.length === 0) {
    throw new Error('Failed to generate any valid headlines');
  }

  console.log(`\n🏗️  Generating ${totalAssets} assets across ${totalAds} ads...`);

  const assets = [];
  let assetId = 1000000000;
  let assetTextId = 1000000;
  let adId = 100000;

  const assetsPerAd = Math.ceil(totalAssets / totalAds);

  for (let i = 0; i < totalAds; i++) {
    const campaign = campaigns[Math.floor(Math.random() * campaigns.length)];
    const adGroup = adGroups[Math.floor(Math.random() * adGroups.length)];

    // Number of assets for this ad (2-8)
    const numAssets = Math.floor(Math.random() * 7) + 2;

    for (let j = 0; j < numAssets; j++) {
      // Randomly select a headline
      const assetText = headlines[Math.floor(Math.random() * headlines.length)];
      const assetType = 'Headline';

      const metrics = generateMetrics();

      assets.push({
        id: assetId++,
        assetText,
        assetTextId: assetTextId++,
        assetType,
        ...metrics,
        pinPosition: Math.random() > 0.7 ? Math.floor(Math.random() * 5) + 1 : null,
        campaign,
        adGroup,
        adId,
      });
    }

    adId++;

    // Stop if we've reached target asset count
    if (assets.length >= totalAssets) {
      break;
    }
  }

  return assets.slice(0, totalAssets);
}

// Main execution
(async () => {
  try {
    console.log('🚀 Starting OpenAI-powered watch asset generation...\n');

    const assets = await generateWatchAssets(2000, 699);

    console.log(`\n✅ Generated ${assets.length} assets across ${new Set(assets.map(a => a.adId)).size} ads`);
    console.log('\nSample assets:');
    assets.slice(0, 5).forEach(a =>
      console.log(`  - "${a.assetText}" (${a.assetText.length} chars) - ROAS: ${(a.roas * 100).toFixed(0)}%`)
    );

    // Validate all headlines <= 30 chars
    const tooLong = assets.filter(a => a.assetText.length > 30);
    if (tooLong.length > 0) {
      console.error(`\n❌ ERROR: ${tooLong.length} headlines exceed 30 characters!`);
      tooLong.slice(0, 5).forEach(a => console.error(`   "${a.assetText}" (${a.assetText.length} chars)`));
      process.exit(1);
    }

    console.log('\n✅ All headlines are <= 30 characters');

    // Save to file
    const outputPath = path.join(__dirname, '../data/assets.json');
    fs.writeFileSync(outputPath, JSON.stringify(assets, null, 2), 'utf-8');

    console.log(`\n✓ Saved to: ${outputPath}`);
    console.log(`✓ File size: ${(JSON.stringify(assets).length / 1024).toFixed(1)} KB`);
  } catch (error) {
    console.error('\n❌ Error generating assets:', error);
    process.exit(1);
  }
})();
