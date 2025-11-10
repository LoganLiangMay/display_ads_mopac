/**
 * Migration Script: Migrate Unique Headlines to Pinecone Vector Index
 *
 * This script migrates unique headlines from the mock data file to Pinecone
 * by aggregating duplicate headlines, generating embeddings, and upserting
 * vectors with aggregated metadata. This prevents duplicate vectors and
 * improves semantic search performance.
 *
 * Key Changes (Story 1.9):
 * - Aggregates ~2000 assets → ~168 unique headlines
 * - One vector per unique headline (not per asset instance)
 * - Metadata includes aggregated metrics across all ads
 * - Reduces storage, improves query speed, eliminates deduplication bottleneck
 *
 * Usage:
 *
 * Full migration:
 *   npm run migrate-to-pinecone
 *
 * Dry run (no actual upserts):
 *   npm run migrate-dry-run
 *
 * Test with 10 unique headlines:
 *   npm run migrate-test
 *
 * Limit migration to 100 unique headlines:
 *   npm run migrate-to-pinecone -- --limit 100
 *
 * Resume from checkpoint (use assetTextId):
 *   npm run migrate-to-pinecone -- --resume-from 1000000123
 */

import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { generateBatchEmbeddings } from '../services/embedding.service.js';
import { batchUpsertAssets } from '../services/pinecone.service.js';
import { Asset, AggregatedAsset, AssetMetadata } from '../../../types/models.js';
import { aggregateAssets } from '../utils/aggregate-assets.js';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from project root
dotenv.config({ path: path.join(__dirname, '../../..', '.env') });

/**
 * Configuration
 */
const BATCH_SIZE = 100; // Matches OpenAI and Pinecone limits
const CHECKPOINT_FILE = '.migration-checkpoint.json';
const ERROR_LOG_FILE = '.migration-errors.json';

/**
 * Command-line argument parsing
 */
interface CommandLineArgs {
  dryRun: boolean;
  limit: number | null;
  resumeFromId: string | null;
}

function parseCommandLineArgs(): CommandLineArgs {
  const args = process.argv.slice(2);

  const dryRun = args.includes('--dry-run');

  const limitIndex = args.indexOf('--limit');
  const limit = limitIndex !== -1 && args[limitIndex + 1]
    ? parseInt(args[limitIndex + 1], 10)
    : null;

  const resumeIndex = args.indexOf('--resume-from');
  const resumeFromId = resumeIndex !== -1 && args[resumeIndex + 1]
    ? args[resumeIndex + 1]
    : null;

  return { dryRun, limit, resumeFromId };
}

/**
 * Checkpoint interface
 */
interface Checkpoint {
  lastProcessedAssetTextId: number; // Changed to track unique headlines, not individual assets
  completedCount: number;
  timestamp: number;
}

/**
 * Error log interface
 */
interface ErrorLog {
  failedAssetTextIds: number[]; // Changed to track unique headlines
  errors: string[];
  timestamp: number;
}

/**
 * Fetch all assets from mock data file
 * @returns Array of Asset objects
 */
async function fetchAllAssets(): Promise<Asset[]> {
  try {
    const assetsPath = path.join(__dirname, '../data/assets.json');
    const rawData = fs.readFileSync(assetsPath, 'utf-8');
    const assets: Asset[] = JSON.parse(rawData);

    // Validate assets array
    if (!Array.isArray(assets) || assets.length === 0) {
      throw new Error('Assets data is empty or invalid');
    }

    // Validate each asset has required fields
    for (const asset of assets) {
      if (!asset.id || !asset.assetText) {
        throw new Error(`Asset missing required fields: ${JSON.stringify(asset)}`);
      }
    }

    console.log(`✓ Loaded ${assets.length} assets from ${assetsPath}`);
    return assets;
  } catch (error: any) {
    throw new Error(`Failed to load assets: ${error.message}`);
  }
}

/**
 * Transform Asset to Pinecone metadata schema
 * @param asset - Asset object from mock data
 * @returns AssetMetadata object for Pinecone
 * @deprecated Use transformAggregatedToMetadata instead for unique headline vectors
 */
function transformAssetToMetadata(asset: Asset): AssetMetadata {
  return {
    id: asset.id.toString(),
    assetTextId: asset.assetTextId.toString(),
    assetText: asset.assetText,
    adId: asset.adId.toString(),
    assetType: asset.assetType,
    impressions: asset.impressions,
    clicks: asset.clicks,
    ctr: asset.ctr / 100, // Convert percentage to decimal (5.2 → 0.052)
    conversions: asset.conversions,
    cvr: asset.cvr / 100, // Convert percentage to decimal
    cpc: asset.cpc,
    cpa: asset.cpa,
    revenue: asset.revenue,
    roas: asset.roas,
    cost: asset.cost,
    createdAt: Math.floor(Date.now() / 1000), // Unix timestamp in seconds
  };
}

/**
 * Transform AggregatedAsset to Pinecone metadata schema
 * Used for storing unique headline vectors with aggregated performance metrics
 * @param aggregated - AggregatedAsset object with unique headline and aggregated metrics
 * @returns AssetMetadata object for Pinecone
 */
function transformAggregatedToMetadata(aggregated: AggregatedAsset): AssetMetadata {
  // Use assetTextId as the vector ID (unique per headline)
  const vectorId = aggregated.assetTextId.toString();

  // Use first adId from the list as representative adId
  const representativeAdId = aggregated.adIds[0]?.toString() || '0';

  return {
    id: vectorId,
    assetTextId: aggregated.assetTextId.toString(),
    assetText: aggregated.assetText,
    adId: representativeAdId,
    assetType: aggregated.assetType,
    impressions: aggregated.impressions,
    clicks: aggregated.clicks,
    ctr: aggregated.ctr / 100, // Convert percentage to decimal (5.2 → 0.052)
    conversions: aggregated.conversions,
    cvr: aggregated.cvr / 100, // Convert percentage to decimal
    cpc: aggregated.cpc,
    cpa: aggregated.cpa,
    revenue: aggregated.revenue,
    roas: aggregated.roas,
    cost: aggregated.cost,
    adsAffected: aggregated.adsAffected, // NEW: Track how many ads use this headline
    createdAt: Math.floor(Date.now() / 1000), // Unix timestamp in seconds
  };
}

/**
 * Batch processing result
 */
interface BatchResult {
  success: boolean;
  count: number;
  errors: string[];
}

/**
 * Process a single batch of aggregated assets
 * @param aggregatedAssets - Batch of unique aggregated assets to process
 * @param batchNum - Batch number (1-indexed)
 * @param totalBatches - Total number of batches
 * @param dryRun - If true, skip embedding generation and upserts
 * @returns Batch processing result
 */
async function processBatch(
  aggregatedAssets: AggregatedAsset[],
  batchNum: number,
  totalBatches: number,
  dryRun: boolean
): Promise<BatchResult> {
  const startTime = Date.now();
  const errors: string[] = [];

  try {
    console.log(`\n[Batch ${batchNum}/${totalBatches}] Processing ${aggregatedAssets.length} unique headlines...`);

    // 1. Extract text for embeddings
    const texts = aggregatedAssets.map((agg) => agg.assetText);

    // 2. Generate batch embeddings (or use mock in dry-run)
    let embeddings: number[][];

    if (dryRun) {
      console.log(`  [DRY RUN] Skipping embedding generation`);
      // Use mock embeddings (array of 1536 zeros)
      embeddings = texts.map(() => new Array(1536).fill(0));
    } else {
      const result = await generateBatchEmbeddings(texts);
      embeddings = result.embeddings;
      console.log(`  ✓ Generated ${embeddings.length} embeddings in ${result.latency_ms}ms`);
    }

    // 3. Transform to metadata (using aggregated data)
    const metadatas = aggregatedAssets.map((agg) => transformAggregatedToMetadata(agg));

    // 4. Prepare batch upsert payload
    const vectors = aggregatedAssets.map((agg, idx) => ({
      id: agg.assetTextId.toString(), // Use assetTextId as vector ID (unique per headline)
      embedding: embeddings[idx],
      metadata: metadatas[idx],
    }));

    // 5. Batch upsert to Pinecone (or skip in dry-run)
    if (dryRun) {
      console.log(`  [DRY RUN] Would upsert ${vectors.length} unique vectors to Pinecone`);
    } else {
      const upsertResult = await batchUpsertAssets(vectors);
      console.log(`  ✓ Upserted ${upsertResult.upsertedCount} unique vectors`);
    }

    const elapsedMs = Date.now() - startTime;
    console.log(`  ✓ Batch completed in ${elapsedMs}ms`);

    return { success: true, count: aggregatedAssets.length, errors };
  } catch (error: any) {
    const errorMessage = `Batch ${batchNum} failed: ${error.message}`;
    console.error(`  ✗ ${errorMessage}`);
    errors.push(errorMessage);

    return { success: false, count: 0, errors };
  }
}

/**
 * Save checkpoint to file
 * @param checkpoint - Checkpoint data
 */
function saveCheckpoint(checkpoint: Checkpoint): void {
  try {
    fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(checkpoint, null, 2));
    console.log(`  ✓ Checkpoint saved: ${checkpoint.completedCount} unique headlines processed`);
  } catch (error: any) {
    console.error(`  ✗ Failed to save checkpoint: ${error.message}`);
  }
}

/**
 * Load checkpoint from file
 * @returns Checkpoint data or null if not found
 */
function loadCheckpoint(): Checkpoint | null {
  try {
    if (!fs.existsSync(CHECKPOINT_FILE)) {
      return null;
    }

    const rawData = fs.readFileSync(CHECKPOINT_FILE, 'utf-8');
    const checkpoint: Checkpoint = JSON.parse(rawData);
    console.log(`✓ Loaded checkpoint: Resume from assetTextId ${checkpoint.lastProcessedAssetTextId}`);
    return checkpoint;
  } catch (error: any) {
    console.error(`✗ Failed to load checkpoint: ${error.message}`);
    return null;
  }
}

/**
 * Save error log to file
 * @param errorLog - Error log data
 */
function saveErrorLog(errorLog: ErrorLog): void {
  try {
    fs.writeFileSync(ERROR_LOG_FILE, JSON.stringify(errorLog, null, 2));
    console.log(`  ✓ Error log saved to ${ERROR_LOG_FILE}`);
  } catch (error: any) {
    console.error(`  ✗ Failed to save error log: ${error.message}`);
  }
}

/**
 * Format time in human-readable format
 * @param ms - Milliseconds
 * @returns Formatted time string
 */
function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}

/**
 * Main migration orchestration
 */
async function main(): Promise<void> {
  const migrationStartTime = Date.now();

  console.log('='.repeat(60));
  console.log('Pinecone Migration Script');
  console.log('='.repeat(60));

  // 1. Parse command-line arguments
  const args = parseCommandLineArgs();
  console.log(`\nConfiguration:`);
  console.log(`  Dry Run: ${args.dryRun ? 'YES (no API calls)' : 'NO'}`);
  console.log(`  Limit: ${args.limit ? `${args.limit} assets` : 'None (all assets)'}`);
  console.log(`  Resume From: ${args.resumeFromId || 'None (start from beginning)'}`);

  // 2. Validate environment variables
  const openaiKey = process.env.OPENAI_API_KEY;
  const pineconeKey = process.env.PINECONE_API_KEY;
  const pineconeIndex = process.env.PINECONE_INDEX_NAME;

  if (!args.dryRun) {
    if (!openaiKey) {
      console.error('\n✗ OPENAI_API_KEY not set in .env file');
      process.exit(2);
    }
    if (!pineconeKey || !pineconeIndex) {
      console.error('\n✗ PINECONE_API_KEY or PINECONE_INDEX_NAME not set in .env file');
      process.exit(2);
    }
  }

  console.log(`\n✓ Environment variables validated`);

  // 3. Fetch all assets
  console.log(`\nFetching assets...`);
  let assets: Asset[];

  try {
    assets = await fetchAllAssets();
  } catch (error: any) {
    console.error(`\n✗ ${error.message}`);
    process.exit(2);
  }

  // 4. Aggregate assets to unique headlines
  console.log(`\nAggregating assets to unique headlines...`);
  const aggregatedAssets = aggregateAssets(assets);
  console.log(`✓ Aggregated ${assets.length} assets → ${aggregatedAssets.length} unique headlines`);

  // 5. Check for existing checkpoint or resume-from argument
  let startIndex = 0;

  if (args.resumeFromId) {
    // Manual resume from specific assetTextId
    const resumeIndex = aggregatedAssets.findIndex((a: AggregatedAsset) => a.assetTextId.toString() === args.resumeFromId);
    if (resumeIndex === -1) {
      console.error(`\n✗ Resume assetTextId ${args.resumeFromId} not found in aggregated assets`);
      process.exit(2);
    }
    startIndex = resumeIndex + 1; // Start from next headline
    console.log(`\n✓ Resuming from assetTextId ${args.resumeFromId} (index ${startIndex})`);
  } else {
    // Check for automatic checkpoint resume
    const checkpoint = loadCheckpoint();
    if (checkpoint) {
      const resumeIndex = aggregatedAssets.findIndex((a: AggregatedAsset) => a.assetTextId === checkpoint.lastProcessedAssetTextId);
      if (resumeIndex !== -1) {
        startIndex = resumeIndex + 1; // Start from next headline
        console.log(`\n✓ Resuming from checkpoint (index ${startIndex})`);
      }
    }
  }

  // 6. Apply limit if specified
  let headlinesToProcess = aggregatedAssets.slice(startIndex);

  if (args.limit) {
    headlinesToProcess = headlinesToProcess.slice(0, args.limit);
    console.log(`\n✓ Limiting migration to ${args.limit} unique headlines`);
  }

  const totalHeadlines = headlinesToProcess.length;
  const totalBatches = Math.ceil(totalHeadlines / BATCH_SIZE);

  console.log(`\nMigration Plan:`);
  console.log(`  Total Unique Headlines: ${totalHeadlines}`);
  console.log(`  Batch Size: ${BATCH_SIZE}`);
  console.log(`  Total Batches: ${totalBatches}`);
  console.log(`  Starting Index: ${startIndex}`);

  // 7. Process batches sequentially
  console.log(`\n${'='.repeat(60)}`);
  console.log('Starting Migration (Unique Headlines)');
  console.log('='.repeat(60));

  let completedCount = 0;
  let failedCount = 0;
  const errorLog: ErrorLog = {
    failedAssetTextIds: [],
    errors: [],
    timestamp: Date.now(),
  };

  for (let i = 0; i < totalBatches; i++) {
    const batchStartIndex = i * BATCH_SIZE;
    const batchEndIndex = Math.min(batchStartIndex + BATCH_SIZE, totalHeadlines);
    const batch = headlinesToProcess.slice(batchStartIndex, batchEndIndex);

    // Process batch with retry logic
    const MAX_RETRIES = 3;
    let batchResult: BatchResult | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      batchResult = await processBatch(batch, i + 1, totalBatches, args.dryRun);

      if (batchResult.success) {
        break; // Success, move to next batch
      } else {
        // Retry with exponential backoff
        if (attempt < MAX_RETRIES) {
          const delayMs = 1000 * Math.pow(2, attempt - 1); // 1s, 2s, 4s
          console.log(`  Retrying batch in ${delayMs}ms (attempt ${attempt + 1}/${MAX_RETRIES})...`);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      }
    }

    // Track results
    if (batchResult && batchResult.success) {
      completedCount += batchResult.count;

      // Save checkpoint after each successful batch (unless dry-run)
      if (!args.dryRun) {
        const lastHeadline = batch[batch.length - 1];
        saveCheckpoint({
          lastProcessedAssetTextId: lastHeadline.assetTextId,
          completedCount: startIndex + completedCount,
          timestamp: Date.now(),
        });
      }
    } else {
      // Batch failed after all retries
      failedCount += batch.length;
      errorLog.failedAssetTextIds.push(...batch.map((a: AggregatedAsset) => a.assetTextId));
      if (batchResult) {
        errorLog.errors.push(...batchResult.errors);
      }
    }

    // Progress tracking
    const elapsedMs = Date.now() - migrationStartTime;
    const progress = Math.round(((completedCount + failedCount) / totalHeadlines) * 100);
    const avgTimePerBatch = elapsedMs / (i + 1);
    const remainingBatches = totalBatches - (i + 1);
    const etaMs = avgTimePerBatch * remainingBatches;

    console.log(`\nProgress: ${completedCount + failedCount}/${totalHeadlines} (${progress}%)`);
    console.log(`  Completed: ${completedCount}, Failed: ${failedCount}`);
    console.log(`  Elapsed: ${formatTime(elapsedMs)}, ETA: ${formatTime(etaMs)}`);
  }

  // 7. Save error log if any failures
  if (failedCount > 0) {
    saveErrorLog(errorLog);
  }

  // 8. Display final summary
  const totalElapsedMs = Date.now() - migrationStartTime;

  console.log(`\n${'='.repeat(60)}`);
  console.log('Migration Summary');
  console.log('='.repeat(60));
  console.log(`Total Unique Headlines Processed: ${completedCount + failedCount}`);
  console.log(`Successful: ${completedCount}`);
  console.log(`Failed: ${failedCount}`);
  console.log(`Total Time: ${formatTime(totalElapsedMs)}`);
  console.log(`Average Time per Batch: ${formatTime(totalElapsedMs / totalBatches)}`);

  if (args.dryRun) {
    console.log(`\n[DRY RUN] No actual embeddings generated or vectors upserted`);
  }

  if (failedCount > 0) {
    console.log(`\n✗ ${failedCount} unique headlines failed to migrate`);
    console.log(`  Error log: ${ERROR_LOG_FILE}`);
    console.log(`  To retry failed headlines, fix errors and re-run migration`);
    process.exit(1); // Partial failure
  } else {
    console.log(`\n✓ Migration completed successfully!`);

    // Clean up checkpoint file on success (unless dry-run)
    if (!args.dryRun && fs.existsSync(CHECKPOINT_FILE)) {
      fs.unlinkSync(CHECKPOINT_FILE);
      console.log(`  ✓ Checkpoint file removed`);
    }

    process.exit(0); // Success
  }
}

// Run migration
main().catch((error) => {
  console.error('\n✗ Fatal error:', error.message);
  process.exit(2);
});
