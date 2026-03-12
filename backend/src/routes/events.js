const redisClient = require('../redis');

// Store all connected SSE clients
const clients = new Set();

// Store last grid state for new connections
let lastGridState = {};

// ============================================================
// SSE Handler
// ============================================================

const handleSSE = async (req, res) => {
  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  // Optional: Disable gzip compression for SSE
  res.setHeader('Content-Encoding', 'identity');
  
  // Add client to connected set
  clients.add(res);
  const clientId = clients.size;
  console.log(` New SSE client connected [ID: ${clientId}]. Total: ${clients.size}`);
  
  // Send initial grid state to new client
  try {
    // Get current grid from Redis
    const redisGrid = await redisClient.hGetAll('grid');
    
    // Convert to array format
    const gridArray = Object.entries(redisGrid).map(([key, color]) => {
      const [x, y] = key.split(':').map(Number);
      return { x, y, color };
    });
    
    // Update lastGridState
    lastGridState = {};
    gridArray.forEach(pixel => {
      lastGridState[`${pixel.x}:${pixel.y}`] = pixel.color;
    });
    
    // Send initial data
    const initialData = JSON.stringify(gridArray);
    res.write(`data: ${initialData}\n\n`);
    console.log(` Sent initial grid state (${gridArray.length} pixels) to client [ID: ${clientId}]`);
  } catch (err) {
    console.error(' Error sending initial state:', err);
  }
  
  // Heartbeat to keep connection alive
  // (Some proxies close idle connections after 60s)
  const heartbeatInterval = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch (err) {
      // Client disconnected
      clearInterval(heartbeatInterval);
      clients.delete(res);
    }
  }, 30000); // Every 30 seconds
  
  // Handle client disconnect
  req.on('close', () => {
    clients.delete(res);
    clearInterval(heartbeatInterval);
    console.log(`🔌 SSE client disconnected [ID: ${clientId}]. Total: ${clients.size}`);
  });
  
  // Handle errors
  req.on('error', (err) => {
    console.error(` SSE client error [ID: ${clientId}]:`, err);
    clients.delete(res);
    clearInterval(heartbeatInterval);
  });
};

// ============================================================
// Broadcast Pixel Update
// ============================================================

const broadcastPixelUpdate = (pixel) => {
  // Format: { x, y, color }
  const message = JSON.stringify(pixel);
  
  // Update last grid state
  const key = `${pixel.x}:${pixel.y}`;
  lastGridState[key] = pixel.color;
  
  console.log(` Broadcasting pixel update to ${clients.size} client(s): ${message}`);
  
  // Send to all connected clients
  clients.forEach((client, index) => {
    try {
      client.write(`data: ${message}\n\n`);
    } catch (err) {
      // Client disconnected or error writing
      console.error(` Error writing to client [Index: ${index}]:`, err.message);
      clients.delete(client);
    }
  });
};

// ============================================================
// Get Connected Clients Count
// ============================================================

const getClientCount = () => {
  return clients.size;
};

module.exports = {
  handleSSE,
  broadcastPixelUpdate,
  getClientCount
};