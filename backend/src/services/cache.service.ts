/**
 * Cache Service
 *
 * Provides Redis-based caching with graceful fallback to in-memory cache.
 * Connects to AWS ElastiCache when REDIS_URL is configured, otherwise uses in-memory Map.
 */

import { createClient, RedisClientType } from 'redis';
import { config } from '../config.js';

type CacheMode = 'redis' | 'in-memory';
type CacheStatus = 'connected' | 'fallback';

// In-memory cache fallback
const inMemoryCache = new Map<string, { value: any; expiresAt: number }>();

// Redis client instance
let redisClient: RedisClientType | null = null;
let cacheMode: CacheMode = 'in-memory';
let cacheStatus: CacheStatus = 'fallback';
let lastError: string | undefined;

/**
 * Initialize cache service
 * Attempts to connect to Redis if REDIS_URL is configured, otherwise uses in-memory cache
 */
export async function initialize(): Promise<void> {
  // If no Redis URL configured, use in-memory cache
  if (!config.redis.url) {
    console.log('[CacheService] No REDIS_URL configured, using in-memory cache');
    cacheMode = 'in-memory';
    cacheStatus = 'fallback';
    return;
  }

  try {
    console.log('[CacheService] Attempting to connect to Redis...');

    redisClient = createClient({
      url: config.redis.url,
      socket: {
        connectTimeout: 5000, // 5 second timeout for connection attempts
        reconnectStrategy: false, // Don't auto-reconnect, use fallback instead
      },
    });

    // Set up error handler BEFORE connecting to prevent unhandled errors
    redisClient.on('error', (err) => {
      // Only log the first error, not every retry
      if (!lastError) {
        console.warn('[CacheService] Redis connection error:', err.message);
        lastError = err.message;
        cacheStatus = 'fallback';
      }
    });

    redisClient.on('connect', () => {
      console.log('[CacheService] Redis client connected');
      cacheStatus = 'connected';
      cacheMode = 'redis';
      lastError = undefined;
    });

    redisClient.on('ready', () => {
      console.log('[CacheService] Redis client ready');
    });

    // Connect to Redis with timeout
    await Promise.race([
      redisClient.connect(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Connection timeout')), 5000)
      )
    ]);

  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    console.warn('[CacheService] Failed to connect to Redis, falling back to in-memory cache:', errorMessage);
    lastError = errorMessage;
    cacheMode = 'in-memory';
    cacheStatus = 'fallback';

    // Clean up the failed client
    if (redisClient) {
      try {
        await redisClient.disconnect();
      } catch (disconnectErr) {
        // Ignore disconnect errors
      }
      redisClient = null;
    }
  }
}

/**
 * Get value from cache
 */
export async function cacheGet(key: string): Promise<any | null> {
  if (cacheMode === 'redis' && redisClient) {
    try {
      const value = await redisClient.get(key);
      return value ? JSON.parse(value) : null;
    } catch (err) {
      console.error('[CacheService] Redis get error:', err);
      // Fall back to in-memory cache on error
      return inMemoryCacheGet(key);
    }
  }

  return inMemoryCacheGet(key);
}

/**
 * Set value in cache with optional TTL
 */
export async function cacheSet(key: string, value: any, ttl?: number): Promise<void> {
  const ttlSeconds = ttl || config.redis.ttl;

  if (cacheMode === 'redis' && redisClient) {
    try {
      await redisClient.setEx(key, ttlSeconds, JSON.stringify(value));
      return;
    } catch (err) {
      console.error('[CacheService] Redis set error:', err);
      // Fall back to in-memory cache on error
    }
  }

  inMemoryCacheSet(key, value, ttlSeconds);
}

/**
 * Delete value from cache
 */
export async function cacheDelete(key: string): Promise<void> {
  if (cacheMode === 'redis' && redisClient) {
    try {
      await redisClient.del(key);
      return;
    } catch (err) {
      console.error('[CacheService] Redis delete error:', err);
      // Fall back to in-memory cache on error
    }
  }

  inMemoryCache.delete(key);
}

/**
 * Get all keys matching pattern
 */
export async function cacheKeys(pattern: string = '*'): Promise<string[]> {
  if (cacheMode === 'redis' && redisClient) {
    try {
      return await redisClient.keys(pattern);
    } catch (err) {
      console.error('[CacheService] Redis keys error:', err);
      // Fall back to in-memory cache on error
    }
  }

  // In-memory cache: filter keys by pattern (simple glob matching)
  const allKeys = Array.from(inMemoryCache.keys());
  if (pattern === '*') {
    return allKeys;
  }

  // Convert glob pattern to regex
  const regexPattern = pattern.replace(/\*/g, '.*').replace(/\?/g, '.');
  const regex = new RegExp(`^${regexPattern}$`);
  return allKeys.filter(key => regex.test(key));
}

/**
 * Get cache health status
 */
export function getHealthStatus() {
  return {
    status: cacheStatus,
    mode: cacheMode,
    error: lastError,
    timestamp: Date.now(),
  };
}

/**
 * Disconnect from Redis (cleanup)
 */
export async function disconnect(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}

// In-memory cache helper functions

function inMemoryCacheGet(key: string): any | null {
  const entry = inMemoryCache.get(key);
  if (!entry) {
    return null;
  }

  // Check if expired
  if (Date.now() > entry.expiresAt) {
    inMemoryCache.delete(key);
    return null;
  }

  return entry.value;
}

function inMemoryCacheSet(key: string, value: any, ttlSeconds: number): void {
  const expiresAt = Date.now() + ttlSeconds * 1000;
  inMemoryCache.set(key, { value, expiresAt });
}

/**
 * Cleanup function for graceful shutdown
 * Call this when the process is terminating
 */
export async function cleanup(): Promise<void> {
  if (redisClient) {
    console.log('[CacheService] Cleaning up Redis connection...');
    await disconnect();
  }
}

/**
 * Cache key builder utilities for date-range-aware caching
 */

/**
 * Build cache key for assets with date range
 * Format: assets:{customerId}:{startDate}:{endDate}:{type}
 * Example: assets:5533110357:2024-01-01:2024-01-31:raw
 */
export function getCacheKey(
  customerId: string,
  startDate: string,
  endDate: string,
  type: 'raw' | 'aggregated'
): string {
  return `assets:${customerId}:${startDate}:${endDate}:${type}`;
}

/**
 * Build cache key for sync status
 * Format: assets:sync:status
 */
export function getSyncStatusKey(): string {
  return 'assets:sync:status';
}

/**
 * Build cache key for sync lock
 * Format: assets:sync:lock
 */
export function getSyncLockKey(): string {
  return 'assets:sync:lock';
}

// Export as service object
export const CacheService = {
  initialize,
  get: cacheGet,
  set: cacheSet,
  delete: cacheDelete,
  keys: cacheKeys,
  getHealthStatus,
  disconnect,
  cleanup,
};
