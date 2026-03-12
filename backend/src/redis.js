const redis = require('redis');

// Get Redis URL from environment or use default
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

console.log(` Connecting to Redis at: ${REDIS_URL}`);

// Create Redis client
const client = redis.createClient({
  url: REDIS_URL,
  socket: {
    // Auto-reconnect on disconnect
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        console.error(' Redis max retries exceeded');
        return new Error('Redis max retries exceeded');
      }
      const delay = retries * 50;
      console.log(` Redis reconnecting... (attempt ${retries})`);
      return delay;
    }
  }
});

// Event handlers
client.on('error', (err) => {
  console.error(' Redis Client Error:', err);
});

client.on('connect', () => {
  console.log(' Redis connected');
});

client.on('ready', () => {
  console.log(' Redis ready to use');
});

client.on('end', () => {
  console.log(' Redis connection closed');
});

// Connect to Redis
(async () => {
  try {
    await client.connect();
    console.log(' Successfully connected to Redis');
    
    // Test connection
    const pong = await client.ping();
    console.log(` Redis PING response: ${pong}`);
  } catch (err) {
    console.error(' Failed to connect to Redis:', err);
    process.exit(1);
  }
})();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n Shutting down...');
  await client.quit();
  process.exit(0);
});

module.exports = client;