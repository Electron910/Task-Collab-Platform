/**
 * Redis Configuration
 * 
 * Redis is used for:
 * 1. Socket.IO adapter for horizontal scaling (multi-server support)
 * 2. Rate limiting store
 * 3. Caching frequently accessed data (board data, user sessions)
 * 4. Pub/Sub for real-time event distribution across server instances
 * 
 * Note: Redis is OPTIONAL for single-server deployment.
 * The app falls back gracefully if Redis is not available.
 */

let redisClient = null;
let isRedisConnected = false;

// Only attempt Redis connection if REDIS_URL is configured
const REDIS_URL = process.env.REDIS_URL || null;

async function initializeRedis() {
  // If no Redis URL configured, skip Redis setup
  if (!REDIS_URL) {
    console.log('⚠️  Redis URL not configured - running without Redis (single-server mode)');
    console.log('   Set REDIS_URL in .env to enable Redis features');
    return null;
  }

  try {
    // Dynamic import to avoid errors if ioredis is not installed
    let Redis;
    try {
      Redis = require('ioredis');
    } catch (err) {
      console.log('⚠️  ioredis package not installed - running without Redis');
      console.log('   Run: npm install ioredis');
      return null;
    }

    redisClient = new Redis(REDIS_URL, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 5) {
          console.error('❌ Redis: Max retry attempts reached');
          return null; // Stop retrying
        }
        const delay = Math.min(times * 200, 2000);
        console.log(`🔄 Redis: Retrying connection in ${delay}ms (attempt ${times})`);
        return delay;
      },
      reconnectOnError(err) {
        const targetErrors = ['READONLY', 'ECONNRESET', 'ETIMEDOUT'];
        return targetErrors.some(e => err.message.includes(e));
      },
      lazyConnect: true,
      connectTimeout: 10000,
      enableReadyCheck: true,
      keepAlive: 30000
    });

    // Event handlers
    redisClient.on('connect', () => {
      console.log('🔌 Redis: Connecting...');
    });

    redisClient.on('ready', () => {
      isRedisConnected = true;
      console.log('✅ Redis: Connected and ready');
    });

    redisClient.on('error', (err) => {
      isRedisConnected = false;
      console.error('❌ Redis Error:', err.message);
    });

    redisClient.on('close', () => {
      isRedisConnected = false;
      console.log('🔌 Redis: Connection closed');
    });

    redisClient.on('reconnecting', (delay) => {
      console.log(`🔄 Redis: Reconnecting in ${delay}ms`);
    });

    redisClient.on('end', () => {
      isRedisConnected = false;
      console.log('🔌 Redis: Connection ended');
    });

    // Attempt connection
    await redisClient.connect();

    return redisClient;
  } catch (error) {
    console.error('❌ Redis initialization failed:', error.message);
    console.log('⚠️  Continuing without Redis - some features may be limited');
    redisClient = null;
    isRedisConnected = false;
    return null;
  }
}

/**
 * Get the Redis client instance
 * @returns {object|null} Redis client or null if not connected
 */
function getRedisClient() {
  if (!redisClient || !isRedisConnected) {
    return null;
  }
  return redisClient;
}

/**
 * Check if Redis is available and connected
 * @returns {boolean}
 */
function isRedisAvailable() {
  return isRedisConnected && redisClient !== null;
}

/**
 * Gracefully close Redis connection
 */
async function closeRedis() {
  if (redisClient) {
    try {
      await redisClient.quit();
      console.log('✅ Redis: Connection closed gracefully');
    } catch (err) {
      console.error('⚠️  Redis: Error during disconnect:', err.message);
      redisClient.disconnect();
    }
    redisClient = null;
    isRedisConnected = false;
  }
}

// ============================================
// Cache Helper Functions
// ============================================

/**
 * Set a value in Redis cache with optional TTL
 * @param {string} key - Cache key
 * @param {*} value - Value to cache (will be JSON stringified)
 * @param {number} ttlSeconds - Time to live in seconds (default: 300 = 5 min)
 * @returns {boolean} Success status
 */
async function cacheSet(key, value, ttlSeconds = 300) {
  const client = getRedisClient();
  if (!client) return false;

  try {
    const serialized = JSON.stringify(value);
    if (ttlSeconds > 0) {
      await client.setex(key, ttlSeconds, serialized);
    } else {
      await client.set(key, serialized);
    }
    return true;
  } catch (err) {
    console.error('Redis cacheSet error:', err.message);
    return false;
  }
}

/**
 * Get a value from Redis cache
 * @param {string} key - Cache key
 * @returns {*|null} Parsed value or null
 */
async function cacheGet(key) {
  const client = getRedisClient();
  if (!client) return null;

  try {
    const data = await client.get(key);
    if (data === null) return null;
    return JSON.parse(data);
  } catch (err) {
    console.error('Redis cacheGet error:', err.message);
    return null;
  }
}

/**
 * Delete a key from Redis cache
 * @param {string} key - Cache key
 * @returns {boolean} Success status
 */
async function cacheDel(key) {
  const client = getRedisClient();
  if (!client) return false;

  try {
    await client.del(key);
    return true;
  } catch (err) {
    console.error('Redis cacheDel error:', err.message);
    return false;
  }
}

/**
 * Delete all keys matching a pattern
 * @param {string} pattern - Key pattern (e.g., "board:*")
 * @returns {boolean} Success status
 */
async function cacheDelPattern(pattern) {
  const client = getRedisClient();
  if (!client) return false;

  try {
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(...keys);
    }
    return true;
  } catch (err) {
    console.error('Redis cacheDelPattern error:', err.message);
    return false;
  }
}

// ============================================
// Cache Key Generators
// ============================================

const CacheKeys = {
  board: (boardId) => `board:${boardId}`,
  boardLists: (boardId) => `board:${boardId}:lists`,
  userBoards: (userId) => `user:${userId}:boards`,
  boardActivities: (boardId, page) => `board:${boardId}:activities:page:${page}`,
  userSession: (userId) => `session:${userId}`,

  // Invalidation helpers
  invalidateBoard: async (boardId) => {
    await cacheDelPattern(`board:${boardId}*`);
  },
  invalidateUserBoards: async (userId) => {
    await cacheDel(CacheKeys.userBoards(userId));
  }
};

module.exports = {
  initializeRedis,
  getRedisClient,
  isRedisAvailable,
  closeRedis,
  cacheSet,
  cacheGet,
  cacheDel,
  cacheDelPattern,
  CacheKeys
};