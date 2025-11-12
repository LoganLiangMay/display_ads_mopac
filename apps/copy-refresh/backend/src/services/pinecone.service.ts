import { Pinecone } from '@pinecone-database/pinecone';
import type { AssetMetadata } from '../../../types/models.js';
import { getSecret } from './secrets.service.js';

/**
 * Validates Pinecone configuration
 * @param apiKey - The Pinecone API key to validate
 * @param indexName - The Pinecone index name to validate
 * @returns true if valid, false otherwise
 */
export function validatePineconeConfig(
  apiKey: string | undefined,
  indexName: string | undefined
): boolean {
  // Validate API key
  if (!apiKey) {
    return false;
  }

  if (typeof apiKey !== 'string') {
    return false;
  }

  if (apiKey.trim().length === 0) {
    return false;
  }

  // Pinecone API keys are typically at least 20 characters
  if (apiKey.length < 20) {
    return false;
  }

  // Validate index name
  if (!indexName) {
    return false;
  }

  if (typeof indexName !== 'string') {
    return false;
  }

  if (indexName.trim().length === 0) {
    return false;
  }

  return true;
}

// Cached Pinecone client instance
let pineconeClient: Pinecone | null = null;
let cachedIndexName: string | null = null;

/**
 * Get or initialize Pinecone client.
 * Uses lazy initialization to fetch API key and environment from AWS Secrets Manager.
 * @returns Promise with configured Pinecone client
 * @throws Error if API key or index name is missing/invalid
 */
export async function getPineconeClient(): Promise<Pinecone> {
  // Return cached client if already initialized
  if (pineconeClient) {
    return pineconeClient;
  }

  // Fetch credentials from AWS Secrets Manager (or .env in local dev)
  const apiKey = await getSecret('/sam/dev/pinecone/api-key');
  const environment = await getSecret('/sam/dev/pinecone/environment');

  // Get index name from environment variable (not a secret)
  const indexName = process.env.PINECONE_INDEX_NAME;

  if (!validatePineconeConfig(apiKey, indexName)) {
    throw new Error(
      'Invalid or missing Pinecone configuration. ' +
      'Please ensure Pinecone secrets are configured in AWS Secrets Manager or .env file'
    );
  }

  // Initialize Pinecone client
  pineconeClient = new Pinecone({ apiKey });
  cachedIndexName = indexName!;

  return pineconeClient;
}

/**
 * Get the Pinecone index name.
 * @returns The index name
 * @throws Error if index name is not configured
 */
export function getIndexName(): string {
  const indexName = process.env.PINECONE_INDEX_NAME;
  if (!indexName) {
    throw new Error('PINECONE_INDEX_NAME is not set in environment variables');
  }
  return indexName;
}

// Re-export AssetMetadata for convenience
export { AssetMetadata };

/**
 * Health check response interface
 */
export interface PineconeHealthCheckResult {
  success: boolean;
  stats?: {
    dimension?: number;
    indexFullness?: number;
    totalRecordCount?: number;
    namespaces?: Record<string, { recordCount: number }>;
  };
  error?: string;
}

/**
 * Check Pinecone connection and retrieve index stats
 * @returns Promise with connection status, index stats, or error message
 */
export async function checkPineconeConnection(): Promise<PineconeHealthCheckResult> {
  try {
    const client = await getPineconeClient();
    const indexName = getIndexName();
    const index = client.index(indexName);
    const stats = await index.describeIndexStats();

    return {
      success: true,
      stats: {
        dimension: stats.dimension,
        indexFullness: stats.indexFullness,
        totalRecordCount: stats.totalRecordCount,
        namespaces: stats.namespaces,
      },
    };
  } catch (error: any) {
    // Handle specific error types
    if (error?.status === 401 || error?.message?.includes('Unauthorized')) {
      return {
        success: false,
        error: 'Invalid or missing Pinecone API key. Check your configuration.',
      };
    }

    if (error?.status === 404 || error?.message?.includes('not found')) {
      return {
        success: false,
        error: `Pinecone index "${indexName}" not found. Please create the index first.`,
      };
    }

    if (error?.code === 'ECONNREFUSED' || error?.code === 'ENOTFOUND') {
      return {
        success: false,
        error: 'Failed to connect to Pinecone. Check your network connection.',
      };
    }

    if (error?.code === 'ETIMEDOUT' || error?.message?.includes('timeout')) {
      return {
        success: false,
        error: 'Pinecone request timeout. Please try again.',
      };
    }

    // Generic error
    return {
      success: false,
      error: `Pinecone error: ${error?.message || 'Unknown error'}`,
    };
  }
}

/**
 * Upsert a single asset to Pinecone
 * @param id - The unique asset ID (used as Pinecone vector ID)
 * @param embedding - The 1536-dimension embedding vector
 * @param metadata - Asset metadata (performance metrics, text, etc.)
 * @returns Promise with success status
 * @throws Error if validation fails or Pinecone API error occurs
 */
export async function upsertAsset(
  id: string,
  embedding: number[],
  metadata: AssetMetadata,
  namespace?: string
): Promise<{ success: boolean }> {
  // Validate id
  if (!id || id.trim().length === 0) {
    throw new Error('id is required and cannot be empty');
  }

  // Validate embedding
  if (!embedding || !Array.isArray(embedding)) {
    throw new Error('embedding must be an array');
  }

  if (embedding.length !== 1536) {
    throw new Error(
      `embedding must be an array of 1536 numbers, got ${embedding.length}`
    );
  }

  // Validate metadata (basic check - ensure required fields exist)
  if (!metadata || typeof metadata !== 'object') {
    throw new Error('metadata is required and must be an object');
  }

  try {
    const client = await getPineconeClient();
    const indexName = getIndexName();
    const index = client.index(indexName);

    // Story 5.3: Support namespace upserts (customer_{customerId})
    const targetIndex = namespace ? index.namespace(namespace) : index;

    await targetIndex.upsert([
      {
        id: id,
        values: embedding,
        metadata: metadata,
      },
    ]);

    console.log(`Upserted asset: ${id}` + (namespace ? ` (namespace: ${namespace})` : ''));
    return { success: true };
  } catch (error: any) {
    console.error('Pinecone upsert error:', error);
    throw new Error(
      `Failed to upsert asset: ${error?.message || 'Unknown error'}`
    );
  }
}

/**
 * Batch upsert multiple assets to Pinecone
 * Automatically chunks large batches (Pinecone limit: 100 vectors per request)
 * @param assets - Array of assets with embeddings and metadata
 * @returns Promise with success status and total upserted count
 * @throws Error if validation fails or Pinecone API error occurs
 */
export async function batchUpsertAssets(
  assets: Array<{
    id: string;
    embedding: number[];
    metadata: AssetMetadata;
  }>,
  namespace?: string
): Promise<{ success: boolean; upsertedCount: number }> {
  // Validate assets array
  if (!assets || !Array.isArray(assets)) {
    throw new Error('assets must be an array');
  }

  if (assets.length === 0) {
    throw new Error('assets array cannot be empty');
  }

  try {
    const client = await getPineconeClient();
    const indexName = getIndexName();
    const index = client.index(indexName);

    // Story 5.3: Support namespace upserts (customer_{customerId})
    const targetIndex = namespace ? index.namespace(namespace) : index;

    let totalUpserted = 0;

    // Pinecone supports up to 100 vectors per upsert
    const BATCH_SIZE = 100;

    // Process in chunks of 100
    for (let i = 0; i < assets.length; i += BATCH_SIZE) {
      const chunk = assets.slice(i, i + BATCH_SIZE);

      // Transform to Pinecone vector format
      const vectors = chunk.map((asset) => ({
        id: asset.id,
        values: asset.embedding,
        metadata: asset.metadata,
      }));

      await targetIndex.upsert(vectors);
      totalUpserted += vectors.length;

      console.log(
        `Upserted batch ${Math.floor(i / BATCH_SIZE) + 1}: ${vectors.length} assets` +
        (namespace ? ` (namespace: ${namespace})` : '')
      );
    }

    console.log(`Total upserted: ${totalUpserted} assets` + (namespace ? ` (namespace: ${namespace})` : ''));
    return { success: true, upsertedCount: totalUpserted };
  } catch (error: any) {
    console.error('Pinecone batch upsert error:', error);
    throw new Error(
      `Failed to batch upsert assets: ${error?.message || 'Unknown error'}`
    );
  }
}

/**
 * Query Pinecone for relevant assets using semantic search with metadata filtering
 * @param embedding - The query embedding vector (1536 dimensions)
 * @param filters - Metadata filters (e.g., { CTR: { $gte: 0.05 } })
 * @param topK - Number of results to return (default: 50, max: 100)
 * @returns Promise with array of matches (id, score, metadata)
 * @throws Error if validation fails or Pinecone API error occurs
 */
export async function queryRelevantAssets(
  embedding: number[],
  filters: Record<string, any> = {},
  topK: number = 50,
  namespace?: string
): Promise<Array<{ id: string; score: number; metadata: AssetMetadata }>> {
  // Validate embedding
  if (!embedding || !Array.isArray(embedding)) {
    throw new Error('embedding must be an array');
  }

  if (embedding.length !== 1536) {
    throw new Error(
      `embedding must be an array of 1536 numbers, got ${embedding.length}`
    );
  }

  // Validate topK
  if (topK <= 0) {
    throw new Error('topK must be a positive integer');
  }

  if (topK > 100) {
    throw new Error('topK cannot exceed 100');
  }

  try {
    const client = await getPineconeClient();
    const indexName = getIndexName();
    const index = client.index(indexName);

    const queryRequest: any = {
      vector: embedding,
      topK: topK,
      includeMetadata: true,
    };

    // Add filters if provided
    if (filters && Object.keys(filters).length > 0) {
      queryRequest.filter = filters;
    }

    const startTime = Date.now();

    // Story 5.3: Support namespace queries (customer_{customerId})
    const results = namespace
      ? await index.namespace(namespace).query(queryRequest)
      : await index.query(queryRequest);

    const latency = Date.now() - startTime;

    console.log(
      `Query completed in ${latency}ms, returned ${results.matches?.length || 0} results` +
      (namespace ? ` (namespace: ${namespace})` : '')
    );

    // Transform results to expected format
    const matches = results.matches?.map((match) => ({
      id: match.id,
      score: match.score || 0,
      metadata: match.metadata as unknown as AssetMetadata,
    })) || [];

    return matches;
  } catch (error: any) {
    console.error('Pinecone query error:', error);
    throw new Error(
      `Failed to query assets: ${error?.message || 'Unknown error'}`
    );
  }
}

/**
 * Delete an asset from Pinecone by its ID
 * @param id - The asset ID to delete
 * @returns Promise with success status
 * @throws Error if validation fails or Pinecone API error occurs
 */
export async function deleteAsset(
  id: string
): Promise<{ success: boolean }> {
  // Validate id
  if (!id || id.trim().length === 0) {
    throw new Error('id is required and cannot be empty');
  }

  try {
    const client = await getPineconeClient();
    const indexName = getIndexName();
    const index = client.index(indexName);

    await index.deleteOne(id);

    console.log(`Deleted asset: ${id}`);
    return { success: true };
  } catch (error: any) {
    console.error('Pinecone delete error:', error);
    throw new Error(
      `Failed to delete asset: ${error?.message || 'Unknown error'}`
    );
  }
}
