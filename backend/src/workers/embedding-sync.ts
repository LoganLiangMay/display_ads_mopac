/**
 * Embedding Sync Worker
 * Story 5.3: Background worker that embeds headline TEXT daily
 *
 * Key Architecture:
 * - Runs daily at 2am (configurable via SYNC_INTERVAL)
 * - Embeds headline TEXT ONLY (no metrics stored in Pinecone)
 * - Incremental embedding (only new headlines)
 * - Per-account Pinecone namespaces (customer_{customerId})
 * - Distributed lock to prevent concurrent syncs
 * - Tracks sync progress in Redis
 * - Graceful error handling with exponential backoff
 *
 * Note: Using Pinecone for MVP (Phase 4 will migrate to MongoDB Atlas inside VPC)
 */

import cron from 'node-cron';
import { config } from '../config.js';
import { getDispatcherService } from '../services/dispatcher.service.js';
import { generateBatchEmbeddings } from '../services/embedding.service.js';
import { cacheGet, cacheSet, cacheDelete, getSyncStatusKey, getSyncLockKey } from '../services/cache.service.js';
import { Pinecone } from '@pinecone-database/pinecone';
import { getPineconeClient, getIndexName } from '../services/pinecone.service.js';

// Constants
const LOCK_TTL = 7200; // 2 hours in seconds
const SYNC_STATUS_TTL = 86400; // 24 hours in seconds
const MAX_RETRIES = 3;
const RETRY_DELAYS = [1000, 2000, 4000]; // Exponential backoff: 1s, 2s, 4s

/**
 * Sync status interface
 */
interface SyncStatus {
  status: 'idle' | 'in-progress' | 'completed' | 'error';
  step: string;
  progress?: number;
  lastSync?: number;
  nextSync?: number;
  errors?: string[];
}

/**
 * Calculate default date range (last 30 days from today)
 */
function getDefaultDateRange(): { startDate: string; endDate: string } {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 30);

  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
  };
}

/**
 * Update sync status in Redis
 */
async function updateSyncStatus(status: Partial<SyncStatus>): Promise<void> {
  const statusKey = getSyncStatusKey();
  const currentStatus = await cacheGet(statusKey) as SyncStatus || {
    status: 'idle',
    step: 'Initializing',
    errors: [],
  };

  const updatedStatus: SyncStatus = {
    ...currentStatus,
    ...status,
  };

  await cacheSet(statusKey, updatedStatus, SYNC_STATUS_TTL);
  console.log(`[EmbeddingWorker] Status updated: ${updatedStatus.status} - ${updatedStatus.step}`);
}

/**
 * Acquire distributed lock for sync operation
 * @returns true if lock acquired, false if already locked
 */
async function acquireSyncLock(): Promise<boolean> {
  const lockKey = getSyncLockKey();
  const existingLock = await cacheGet(lockKey);

  if (existingLock) {
    console.log('[EmbeddingWorker] Sync already in progress (lock held)');
    return false;
  }

  // Acquire lock with TTL
  await cacheSet(lockKey, { acquired: Date.now() }, LOCK_TTL);
  console.log('[EmbeddingWorker] Lock acquired');
  return true;
}

/**
 * Release distributed lock
 */
async function releaseSyncLock(): Promise<void> {
  const lockKey = getSyncLockKey();
  await cacheDelete(lockKey);
  console.log('[EmbeddingWorker] Lock released');
}

/**
 * Get existing vectors from Pinecone namespace
 * @param namespace - Pinecone namespace (customer_{customerId})
 * @returns Set of existing headline texts
 */
async function getExistingVectors(namespace: string): Promise<Set<string>> {
  try {
    const client = await getPineconeClient();
    const indexName = getIndexName();
    const index = client.index(indexName);

    // List all vectors in namespace using pagination
    const existingTexts = new Set<string>();
    let paginationToken: string | undefined = undefined;

    do {
      const listResponse = await index.namespace(namespace).listPaginated({
        limit: 100,
        paginationToken,
      });

      // Extract metadata with assetText
      for (const vector of listResponse.vectors || []) {
        const metadata = vector.metadata as { assetText?: string };
        if (metadata?.assetText) {
          existingTexts.add(metadata.assetText);
        }
      }

      paginationToken = listResponse.pagination?.next;
    } while (paginationToken);

    console.log(`[EmbeddingWorker] Found ${existingTexts.size} existing vectors in namespace: ${namespace}`);
    return existingTexts;
  } catch (error) {
    console.error('[EmbeddingWorker] Error fetching existing vectors:', error);
    throw error;
  }
}

/**
 * Generate batch embeddings for headlines with retry logic
 * Handles batching in chunks of 100 (OpenAI API limit)
 * @param headlines - Array of headline texts
 * @returns Array of embeddings (vectors)
 */
async function generateBatchEmbeddingsForHeadlines(headlines: string[]): Promise<number[][]> {
  const BATCH_SIZE = 100; // OpenAI embedding API limit
  const allEmbeddings: number[][] = [];

  // Process in batches of 100
  for (let i = 0; i < headlines.length; i += BATCH_SIZE) {
    const batch = headlines.slice(i, i + BATCH_SIZE);
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        console.log(`[EmbeddingWorker] Generating embeddings for batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(headlines.length / BATCH_SIZE)} (${batch.length} headlines)...`);

        // Call embedding service
        const response = await generateBatchEmbeddings(batch);
        const embeddings = response.embeddings;

        console.log(`[EmbeddingWorker] ✅ Generated ${embeddings.length} embeddings`);
        allEmbeddings.push(...embeddings);
        break; // Success, move to next batch
      } catch (error) {
        lastError = error as Error;
        console.error(`[EmbeddingWorker] Batch embedding generation failed (attempt ${attempt + 1}):`, error);

        // Exponential backoff (if not last attempt)
        if (attempt < MAX_RETRIES - 1) {
          const delay = RETRY_DELAYS[attempt];
          console.log(`[EmbeddingWorker] Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          // Max retries exhausted for this batch
          throw new Error(`Failed to generate embeddings for batch ${Math.floor(i / BATCH_SIZE) + 1} after ${MAX_RETRIES} attempts: ${lastError?.message}`);
        }
      }
    }
  }

  console.log(`[EmbeddingWorker] ✅ Total embeddings generated: ${allEmbeddings.length}`);
  return allEmbeddings;
}

/**
 * Upsert vectors to Pinecone namespace
 * @param namespace - Pinecone namespace (customer_{customerId})
 * @param vectors - Array of vectors with id, values, and metadata
 */
async function upsertToPinecone(
  namespace: string,
  vectors: Array<{ id: string; values: number[]; metadata: Record<string, any> }>
): Promise<void> {
  try {
    const client = await getPineconeClient();
    const indexName = getIndexName();
    const index = client.index(indexName);

    // Batch upsert (Pinecone supports up to 100 vectors per batch)
    const BATCH_SIZE = 100;
    for (let i = 0; i < vectors.length; i += BATCH_SIZE) {
      const batch = vectors.slice(i, i + BATCH_SIZE);
      await index.namespace(namespace).upsert(batch);
      console.log(`[EmbeddingWorker] Upserted batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(vectors.length / BATCH_SIZE)}`);
    }

    console.log(`[EmbeddingWorker] ✅ Upserted ${vectors.length} vectors to namespace: ${namespace}`);
  } catch (error) {
    console.error('[EmbeddingWorker] Error upserting to Pinecone:', error);
    throw error;
  }
}

/**
 * Sync embeddings for a single account
 * @param customerId - Google Ads customer ID
 */
async function syncAccountEmbeddings(customerId: string): Promise<void> {
  try {
    await updateSyncStatus({
      status: 'in-progress',
      step: `Syncing account ${customerId}`,
      progress: 0,
    });

    // 1. Determine default date range (last 30 days)
    const { startDate, endDate } = getDefaultDateRange();
    console.log(`[EmbeddingWorker] Date range: ${startDate} to ${endDate}`);

    await updateSyncStatus({
      step: `Fetching headlines for ${customerId}`,
      progress: 10,
    });

    // 2. Fetch aggregated headlines from Dispatcher
    const dispatcher = getDispatcherService();
    const assets = await dispatcher.fetchAssetPerformance(startDate, endDate);
    console.log(`[EmbeddingWorker] Fetched ${assets.length} assets`);

    // 3. Extract headline TEXT only (ignore metrics)
    const headlines = [...new Set(assets.map(a => a.assetText))]; // Dedupe
    console.log(`[EmbeddingWorker] Extracted ${headlines.length} unique headlines`);

    await updateSyncStatus({
      step: `Checking existing vectors in Pinecone`,
      progress: 30,
    });

    // 4. Check Pinecone for existing vectors
    const namespace = `customer_${customerId}`;
    const existingTexts = await getExistingVectors(namespace);

    // 5. Find new headlines (incremental strategy)
    const newHeadlines = headlines.filter(h => !existingTexts.has(h));
    console.log(`[EmbeddingWorker] Found ${newHeadlines.length} new headlines to embed`);

    if (newHeadlines.length === 0) {
      console.log('[EmbeddingWorker] No new headlines to embed, skipping...');
      await updateSyncStatus({
        status: 'completed',
        step: 'No new headlines to embed',
        progress: 100,
        lastSync: Date.now(),
        nextSync: Date.now() + 86400000, // 24 hours
      });
      return;
    }

    await updateSyncStatus({
      step: `Embedding ${newHeadlines.length} new headlines`,
      progress: 50,
    });

    // 6. Embed ONLY new headlines (batch processing)
    const embeddings = await generateBatchEmbeddingsForHeadlines(newHeadlines);

    await updateSyncStatus({
      step: `Upserting ${embeddings.length} vectors to Pinecone`,
      progress: 75,
    });

    // 7. Upsert to Pinecone namespace
    const vectors = embeddings.map((embedding, index) => ({
      id: `headline_${Date.now()}_${index}`, // Unique ID
      values: embedding,
      metadata: {
        assetText: newHeadlines[index],
        assetTextId: `${customerId}_${newHeadlines[index].substring(0, 10)}`, // Simplified ID
        customerId,
      },
    }));

    await upsertToPinecone(namespace, vectors);

    // Success!
    await updateSyncStatus({
      status: 'completed',
      step: `Successfully synced ${newHeadlines.length} new headlines`,
      progress: 100,
      lastSync: Date.now(),
      nextSync: Date.now() + 86400000, // 24 hours
    });

    console.log(`[EmbeddingWorker] ✅ Sync completed for account ${customerId}`);
  } catch (error) {
    console.error(`[EmbeddingWorker] Error syncing account ${customerId}:`, error);

    await updateSyncStatus({
      status: 'error',
      step: `Error syncing account ${customerId}`,
      errors: [(error as Error).message],
    });

    throw error;
  }
}

/**
 * Sync embeddings for all customer accounts
 */
export async function syncAllAccounts(): Promise<void> {
  // Acquire distributed lock
  const lockAcquired = await acquireSyncLock();
  if (!lockAcquired) {
    console.log('[EmbeddingWorker] Sync skipped (already in progress)');
    return;
  }

  try {
    console.log('[EmbeddingWorker] Starting embedding sync for all accounts...');

    await updateSyncStatus({
      status: 'in-progress',
      step: 'Starting sync',
      progress: 0,
    });

    // For MVP, sync single customer from config
    const customerId = config.dispatcher.customerId;
    if (!customerId) {
      throw new Error('GOOGLE_ADS_CUSTOMER_ID not configured');
    }

    await syncAccountEmbeddings(customerId);

    console.log('[EmbeddingWorker] ✅ All accounts synced successfully');
  } catch (error) {
    console.error('[EmbeddingWorker] Sync failed:', error);

    await updateSyncStatus({
      status: 'error',
      step: 'Sync failed',
      errors: [(error as Error).message],
    });
  } finally {
    // Always release lock
    await releaseSyncLock();
  }
}

/**
 * Schedule embedding sync worker
 * @returns Cron job instance
 */
export function scheduleEmbeddingSync(): cron.ScheduledTask {
  const interval = config.sync.interval;

  console.log(`[EmbeddingWorker] Scheduling worker (cron: ${interval})`);

  // Validate cron syntax
  if (!cron.validate(interval)) {
    throw new Error(`Invalid cron interval: ${interval}`);
  }

  // Schedule cron job
  const task = cron.schedule(interval, async () => {
    console.log('[EmbeddingWorker] Cron triggered, starting sync...');
    await syncAllAccounts();
  });

  // Optional: Run initial sync on startup if configured
  if (config.sync.onStartup) {
    console.log('[EmbeddingWorker] SYNC_ON_STARTUP=true, scheduling initial sync in 30s...');
    setTimeout(async () => {
      console.log('[EmbeddingWorker] Running initial sync...');
      await syncAllAccounts();
    }, 30000);
  }

  return task;
}
