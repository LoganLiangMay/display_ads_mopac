import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from project root
dotenv.config({ path: path.join(__dirname, '../../..', '.env') });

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

/**
 * Initialize and validate Pinecone client
 * @throws Error if API key or index name is missing/invalid
 */
function initializePinecone(): Pinecone {
  const apiKey = process.env.PINECONE_API_KEY;
  const indexName = process.env.PINECONE_INDEX_NAME;

  if (!validatePineconeConfig(apiKey, indexName)) {
    throw new Error(
      'Invalid or missing Pinecone configuration. ' +
      'Please ensure PINECONE_API_KEY and PINECONE_INDEX_NAME are set in your .env file'
    );
  }

  return new Pinecone({ apiKey: apiKey! });
}

// Export configured Pinecone client instance
export const pinecone = initializePinecone();
export const indexName: string = process.env.PINECONE_INDEX_NAME || '';

/**
 * Metadata schema for Pinecone vectors
 * Matches the Asset model for compatibility (IV2)
 */
export interface AssetMetadata {
  assetId: string;
  assetTextId: string;
  text: string;
  adId: string;
  impressions: number;
  clicks: number;
  CTR: number;
  conversions: number;
  CVR: number;
  CPC: number;
  CPA: number;
  revenue: number;
  ROAS: number;
  spend: number;
  assetType: 'headline' | 'description' | 'image';
  createdAt: number;
  [key: string]: string | number; // Index signature for Pinecone RecordMetadata
}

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
    const index = pinecone.index(indexName);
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
 * @param assetId - The unique asset ID (used as Pinecone vector ID)
 * @param embedding - The 1536-dimension embedding vector
 * @param metadata - Asset metadata (performance metrics, text, etc.)
 * @returns Promise with success status
 * @throws Error if validation fails or Pinecone API error occurs
 */
export async function upsertAsset(
  assetId: string,
  embedding: number[],
  metadata: AssetMetadata
): Promise<{ success: boolean }> {
  // Validate assetId
  if (!assetId || assetId.trim().length === 0) {
    throw new Error('assetId is required and cannot be empty');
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
    const index = pinecone.index(indexName);

    await index.upsert([
      {
        id: assetId,
        values: embedding,
        metadata: metadata,
      },
    ]);

    console.log(`Upserted asset: ${assetId}`);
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
    assetId: string;
    embedding: number[];
    metadata: AssetMetadata;
  }>
): Promise<{ success: boolean; upsertedCount: number }> {
  // Validate assets array
  if (!assets || !Array.isArray(assets)) {
    throw new Error('assets must be an array');
  }

  if (assets.length === 0) {
    throw new Error('assets array cannot be empty');
  }

  try {
    const index = pinecone.index(indexName);
    let totalUpserted = 0;

    // Pinecone supports up to 100 vectors per upsert
    const BATCH_SIZE = 100;

    // Process in chunks of 100
    for (let i = 0; i < assets.length; i += BATCH_SIZE) {
      const chunk = assets.slice(i, i + BATCH_SIZE);

      // Transform to Pinecone vector format
      const vectors = chunk.map((asset) => ({
        id: asset.assetId,
        values: asset.embedding,
        metadata: asset.metadata,
      }));

      await index.upsert(vectors);
      totalUpserted += vectors.length;

      console.log(
        `Upserted batch ${Math.floor(i / BATCH_SIZE) + 1}: ${vectors.length} assets`
      );
    }

    console.log(`Total upserted: ${totalUpserted} assets`);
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
  topK: number = 50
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
    const index = pinecone.index(indexName);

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
    const results = await index.query(queryRequest);
    const latency = Date.now() - startTime;

    console.log(
      `Query completed in ${latency}ms, returned ${results.matches?.length || 0} results`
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
 * @param assetId - The asset ID to delete
 * @returns Promise with success status
 * @throws Error if validation fails or Pinecone API error occurs
 */
export async function deleteAsset(
  assetId: string
): Promise<{ success: boolean }> {
  // Validate assetId
  if (!assetId || assetId.trim().length === 0) {
    throw new Error('assetId is required and cannot be empty');
  }

  try {
    const index = pinecone.index(indexName);

    await index.deleteOne(assetId);

    console.log(`Deleted asset: ${assetId}`);
    return { success: true };
  } catch (error: any) {
    console.error('Pinecone delete error:', error);
    throw new Error(
      `Failed to delete asset: ${error?.message || 'Unknown error'}`
    );
  }
}
