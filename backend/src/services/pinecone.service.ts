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

  return new Pinecone({ apiKey });
}

// Export configured Pinecone client instance
export const pinecone = initializePinecone();
export const indexName = process.env.PINECONE_INDEX_NAME!;

/**
 * Health check response interface
 */
export interface PineconeHealthCheckResult {
  success: boolean;
  stats?: {
    dimension?: number;
    indexFullness?: number;
    totalVectorCount?: number;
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
        totalVectorCount: stats.totalVectorCount,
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
