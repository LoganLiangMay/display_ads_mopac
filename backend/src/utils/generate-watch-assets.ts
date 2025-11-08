/**
 * Generate Watch-Themed Asset Data
 *
 * Creates cohesive mock data where all assets within each ad are semantically related
 * to the same watch category (luxury, sport, smart, etc.)
 */

import fs from 'fs';
import path from 'path';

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

// Helper to generate realistic performance metrics
function generateMetrics(category: string, assetQuality: 'high' | 'medium' | 'low') {
  // Base metrics vary by category
  const categoryMultipliers = {
    'Luxury Swiss': { ctr: 1.2, cvr: 0.9, roas: 3.5, cpc: 2.5 },
    'Affordable Everyday': { ctr: 1.5, cvr: 1.2, roas: 2.8, cpc: 0.8 },
    'Smart Watches': { ctr: 1.8, cvr: 1.3, roas: 3.2, cpc: 1.5 },
    'Sport/Dive': { ctr: 1.4, cvr: 1.1, roas: 3.0, cpc: 1.2 },
    'Vintage Classic': { ctr: 1.1, cvr: 0.8, roas: 2.5, cpc: 1.8 },
    'Fashion Designer': { ctr: 1.6, cvr: 1.0, roas: 3.3, cpc: 2.0 },
  };

  const mult = categoryMultipliers[category as keyof typeof categoryMultipliers] || { ctr: 1.0, cvr: 1.0, roas: 2.5, cpc: 1.0 };

  // Quality affects performance
  const qualityMultipliers = {
    'high': { ctr: 1.3, cvr: 1.4, roas: 1.3 },
    'medium': { ctr: 1.0, cvr: 1.0, roas: 1.0 },
    'low': { ctr: 0.7, cvr: 0.7, roas: 0.7 },
  };

  const qMult = qualityMultipliers[assetQuality];

  const impressions = Math.floor(Math.random() * 80000) + 20000;
  const baseCtr = (Math.random() * 3 + 2) * mult.ctr * qMult.ctr; // 2-5% base
  const clicks = Math.floor(impressions * (baseCtr / 100));
  const baseCvr = (Math.random() * 4 + 1) * mult.cvr * qMult.cvr; // 1-5% base
  const conversions = clicks * (baseCvr / 100);
  const cpc = (Math.random() * 1.5 + 0.5) * mult.cpc;
  const cost = clicks * cpc;
  const baseRoas = (Math.random() * 2 + 1.5) * mult.roas * qMult.roas; // 1.5-3.5x base
  const revenue = cost * baseRoas;
  const cpa = conversions > 0 ? cost / conversions : 0;

  return {
    impressions,
    clicks,
    ctr: parseFloat(baseCtr.toFixed(2)),
    conversions: parseFloat(conversions.toFixed(2)),
    cvr: parseFloat(baseCvr.toFixed(2)),
    cpc: parseFloat(cpc.toFixed(2)),
    cpa: parseFloat(cpa.toFixed(2)),
    costPerConversion: parseFloat(cpa.toFixed(2)),
    revenuePerConversion: conversions > 0 ? parseFloat((revenue / conversions).toFixed(2)) : 0,
    revenue: parseFloat(revenue.toFixed(2)),
    cost: parseFloat(cost.toFixed(2)),
    roas: parseFloat(baseRoas.toFixed(2)),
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
