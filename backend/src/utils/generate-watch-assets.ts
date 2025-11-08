/**
 * Generate Watch-Themed Asset Data
 *
 * Creates cohesive mock data where all assets within each ad are semantically related
 * to the same watch category (luxury, sport, smart, etc.)
 */

import fs from 'fs';
import path from 'path';

/**
 * Round up to the nearest even number
 */
function roundUpToEven(value: number): number {
  const rounded = Math.ceil(value);
  return rounded % 2 === 0 ? rounded : rounded + 1;
}

// Watch categories with cohesive copy for each
const watchCategories = [
  {
    name: 'Luxury Swiss',
    headlines: [
      'Luxury Swiss Watches',
      'Handcrafted Swiss Timepieces',
      'Premium Swiss Craftsmanship',
      'Elegant Swiss Watches',
      'Swiss Luxury Collection',
      'Fine Swiss Watchmaking',
      'Authentic Swiss Movement',
      'Swiss Watch Excellence',
      'Heritage Swiss Timepieces',
      'Swiss Precision Watches',
    ],
    descriptions: [
      'Experience timeless elegance with our Swiss collection',
      'Handcrafted by master watchmakers in Switzerland',
      'Free luxury gift box and lifetime warranty',
      'Free shipping on all luxury timepieces',
      'Investment-grade Swiss movements',
    ]
  },
  {
    name: 'Affordable Everyday',
    headlines: [
      'Affordable Everyday Watches',
      'Budget-Friendly Timepieces',
      'Quality Watches Under $200',
      'Everyday Essentials',
      'Affordable Watch Collection',
      'Great Value Watches',
      'Stylish & Affordable',
      'Watches for Every Budget',
      'Affordable Quality',
      'Best Value Timepieces',
    ],
    descriptions: [
      'Quality timepieces that won\'t break the bank',
      'Free shipping on all orders over $50',
      'Style and value in every watch',
      'Great watches at great prices',
      '30-day money back guarantee',
    ]
  },
  {
    name: 'Smart Watches',
    headlines: [
      'Smart Fitness Watches',
      'GPS Fitness Trackers',
      'Health Monitoring Watches',
      'Connected Smart Watches',
      'Fitness Tracking Watches',
      'Heart Rate Monitor Watches',
      'Advanced Fitness Trackers',
      'Smart Health Watches',
      'Activity Tracking Watches',
      'Wearable Fitness Tech',
    ],
    descriptions: [
      'Track your fitness goals with precision',
      'Heart rate, GPS, and sleep tracking included',
      'Sync with your favorite fitness apps',
      'Water resistant up to 50m',
      'Week-long battery life',
    ]
  },
  {
    name: 'Sport/Dive',
    headlines: [
      'Professional Dive Watches',
      'Water Resistant Sport Watches',
      'Rugged Outdoor Watches',
      'Adventure Sport Timepieces',
      'Diving & Water Sports Watches',
      'Extreme Sport Watches',
      'Tactical Outdoor Watches',
      'Professional Diving Watches',
      'Durable Sport Watches',
      'Adventure-Ready Timepieces',
    ],
    descriptions: [
      'Built for extreme conditions and adventures',
      'Water resistant to 300m depth',
      'Scratch-resistant sapphire crystal',
      'Free shipping on all sport watches',
      'Tested by professional divers',
    ]
  },
  {
    name: 'Vintage Classic',
    headlines: [
      'Vintage Classic Watches',
      'Retro Timepiece Collection',
      'Classic Watch Designs',
      'Timeless Vintage Styles',
      'Heritage Watch Collection',
      'Retro-Inspired Watches',
      'Classic Mechanical Watches',
      'Vintage Style Timepieces',
      'Traditional Watch Craftsmanship',
      'Classic Design Watches',
    ],
    descriptions: [
      'Timeless designs inspired by horological heritage',
      'Classic styling meets modern reliability',
      'Authentic vintage aesthetics',
      'Free vintage-style watch box included',
      'Hand-assembled mechanical movements',
    ]
  },
  {
    name: 'Fashion Designer',
    headlines: [
      'Designer Fashion Watches',
      'Luxury Fashion Timepieces',
      'Trendy Designer Watches',
      'Fashion-Forward Watches',
      'Luxury Designer Collection',
      'High-Fashion Timepieces',
      'Designer Watch Styles',
      'Fashion Statement Watches',
      'Luxury Fashion Accessories',
      'Designer Watch Collection',
    ],
    descriptions: [
      'Elevate your style with designer timepieces',
      'Fashion-forward designs from top designers',
      'Free designer gift packaging',
      'Seen on runways and red carpets',
      'Limited edition designer collaborations',
    ]
  },
];

// Campaign names related to watches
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
 * Helper to generate random float
 */
function randomFloat(min: number, max: number, decimals: number = 2): number {
  const value = Math.random() * (max - min) + min;
  return Number(value.toFixed(decimals));
}

// Helper to generate realistic performance metrics based on performance tiers
function generateMetrics(category: string, assetQuality: 'high' | 'medium' | 'low') {
  // Determine performance type with distribution:
  // Type A (Top Performers): 15%
  // Type B (Solid Performers): 25%
  // Type C (Breakeven/Marginal): 30%
  // Type D (Losers): 30%
  const rand = Math.random() * 100;
  let performanceType: 'A' | 'B' | 'C' | 'D';

  if (rand < 15) {
    performanceType = 'A';
  } else if (rand < 40) { // 15 + 25
    performanceType = 'B';
  } else if (rand < 70) { // 40 + 30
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
      impressions = roundUpToEven(Math.random() * 80000 + 20000); // 20K-100K
      ctr = randomFloat(5.0, 12.0, 2); // 5-12%
      cvr = randomFloat(3.0, 8.0, 2);  // 3-8%
      cpc = randomFloat(0.5, 3.0, 2);
      roas = randomFloat(2.5, 3.18, 2); // 250%-318%
      break;

    case 'B': // Solid Performers (ROAS 150%-250%)
      impressions = roundUpToEven(Math.random() * 50000 + 10000); // 10K-60K
      ctr = randomFloat(3.0, 6.0, 2);  // 3-6%
      cvr = randomFloat(1.5, 4.0, 2);  // 1.5-4%
      cpc = randomFloat(0.5, 4.0, 2);
      roas = randomFloat(1.5, 2.5, 2); // 150%-250%
      break;

    case 'C': // Breakeven/Marginal (ROAS 80%-150%)
      impressions = roundUpToEven(Math.random() * 35000 + 5000); // 5K-40K
      ctr = randomFloat(1.5, 4.0, 2);  // 1.5-4%
      cvr = randomFloat(0.8, 2.5, 2);  // 0.8-2.5%
      cpc = randomFloat(1.0, 6.0, 2);
      roas = randomFloat(0.8, 1.5, 2); // 80%-150%
      break;

    case 'D': // Losers (ROAS 10%-80%)
      impressions = roundUpToEven(Math.random() * 19000 + 1000); // 1K-20K
      ctr = randomFloat(0.3, 2.5, 2);  // 0.3-2.5%
      cvr = randomFloat(0.1, 1.2, 2);  // 0.1-1.2%
      cpc = randomFloat(2.0, 12.0, 2);
      roas = randomFloat(0.1, 0.8, 2); // 10%-80%
      break;
  }

  // Calculate derived metrics with even numbers for impressions, clicks, conversions
  const clicks = roundUpToEven(impressions * (ctr / 100));
  const conversions = roundUpToEven(clicks * (cvr / 100));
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

// Generate assets
function generateWatchAssets(totalAssets: number = 2000, totalAds: number = 699) {
  const assets = [];
  let assetId = 1000000000;
  let assetTextId = 1000000;
  let adId = 100000;

  const assetsPerAd = Math.ceil(totalAssets / totalAds);

  for (let i = 0; i < totalAds; i++) {
    // Pick a random watch category for this ad (all assets will be cohesive)
    const category = watchCategories[Math.floor(Math.random() * watchCategories.length)];
    const campaign = campaigns[Math.floor(Math.random() * campaigns.length)];
    const adGroup = adGroups[Math.floor(Math.random() * adGroups.length)];

    // Determine asset quality for this ad
    const qualityRoll = Math.random();
    const assetQuality: 'high' | 'medium' | 'low' =
      qualityRoll > 0.7 ? 'high' : qualityRoll > 0.3 ? 'medium' : 'low';

    // Number of assets for this ad (2-8)
    const numAssets = Math.floor(Math.random() * 7) + 2;

    // Mix of headlines and descriptions (70% headlines, 30% descriptions)
    for (let j = 0; j < numAssets; j++) {
      const isHeadline = Math.random() > 0.3;

      const assetTexts = isHeadline ? category.headlines : category.descriptions;
      const assetText = assetTexts[Math.floor(Math.random() * assetTexts.length)];
      const assetType = isHeadline ? 'Headline' : 'Description';

      const metrics = generateMetrics(category.name, assetQuality);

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

// Generate and save
console.log('Generating cohesive watch-themed asset data...');
const assets = generateWatchAssets(2000, 699);

console.log(`Generated ${assets.length} assets across ${new Set(assets.map(a => a.adId)).size} ads`);
console.log('\nSample ad (first 5 assets):');
const firstAdId = assets[0].adId;
const firstAdAssets = assets.filter(a => a.adId === firstAdId);
console.log(`Ad ${firstAdId}:`);
firstAdAssets.forEach(a => console.log(`  - [${a.assetType}] "${a.assetText}"`));

// Save to file
const outputPath = path.join(__dirname, '../data/assets.json');
fs.writeFileSync(outputPath, JSON.stringify(assets, null, 2), 'utf-8');

console.log(`\n✓ Saved to: ${outputPath}`);
console.log(`✓ File size: ${(JSON.stringify(assets).length / 1024).toFixed(1)} KB`);
