/**
 * Redis client with graceful fallback to in-memory cache
 */

const redis = require('redis');
const logger = require('./logger');

let client = null;
let inMemoryCache = new Map();
let usingInMemory = false;

/**
 * Initialize Redis client (or fallback to in-memory)
 */
async function initRedis() {
  const redisUrl = process.env.REDIS_URL;

  if (!redisUrl) {
    logger.warn('REDIS_URL not set, using in-memory cache');
    usingInMemory = true;
    return;
  }

  try {
    client = redis.createClient({ url: redisUrl });

    client.on('error', (err) => {
      logger.error('Redis connection error', { error: err.message });
      usingInMemory = true;
    });

    await client.connect();
    logger.info('Connected to Redis', { url: redisUrl });
  } catch (error) {
    logger.error('Failed to connect to Redis, using in-memory fallback', {
      error: error.message
    });
    usingInMemory = true;
  }
}

/**
 * Get value from cache
 */
async function get(key) {
  if (usingInMemory || !client) {
    return inMemoryCache.get(key);
  }

  try {
    return await client.get(key);
  } catch (error) {
    logger.error('Redis GET error, falling back to in-memory', {
      key,
      error: error.message
    });
    return inMemoryCache.get(key);
  }
}

/**
 * Set value in cache with TTL
 */
async function set(key, value, ttl = parseInt(process.env.REDIS_TTL || '86400')) {
  if (usingInMemory || !client) {
    inMemoryCache.set(key, value);
    // Simple TTL for in-memory (not precise, but good enough for fallback)
    setTimeout(() => inMemoryCache.delete(key), ttl * 1000);
    return;
  }

  try {
    await client.setEx(key, ttl, value);
  } catch (error) {
    logger.error('Redis SET error, falling back to in-memory', {
      key,
      error: error.message
    });
    inMemoryCache.set(key, value);
  }
}

/**
 * Delete value from cache
 */
async function del(key) {
  if (usingInMemory || !client) {
    return inMemoryCache.delete(key);
  }

  try {
    return await client.del(key);
  } catch (error) {
    logger.error('Redis DEL error', { key, error: error.message });
    return inMemoryCache.delete(key);
  }
}

module.exports = {
  initRedis,
  get,
  set,
  del,
  isUsingInMemory: () => usingInMemory,
};
