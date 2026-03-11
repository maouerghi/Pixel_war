require('dotenv').config();
const express = require('express');
const cors = require('cors');

const redisClient = require('./redis');
const pixelRoutes = require('./routes/pixels');
const eventsRoutes = require('./routes/events');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  credentials: false
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Request logging
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${timestamp}] ${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
  });
  
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API Routes
app.use('/api', pixelRoutes);
app.get('/api/events', eventsRoutes.handleSSE);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    path: req.path,
    method: req.method
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(' Error:', err);
  
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(status).json({
    error: message,
    status: status,
    timestamp: new Date().toISOString()
  });
});

const server = app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║     🚀 Pixel War Backend Server       ║
╚════════════════════════════════════════╝

Server running on http://localhost:${PORT}
 Health check: http://localhost:${PORT}/health
API: http://localhost:${PORT}/api/
 SSE Events: http://localhost:${PORT}/api/events

Environment: ${process.env.NODE_ENV || 'development'}
Redis: ${process.env.REDIS_URL || 'redis://localhost:6379'}

 Ready to receive connections!
  `);
});

process.on('SIGINT', async () => {
  console.log('\n\n Shutting down gracefully...');
  
  server.close(async () => {
    console.log(' Server closed');
    await redisClient.quit();
    console.log(' Redis connection closed');
    process.exit(0);
  });
  
  setTimeout(() => {
    console.error(' Forced shutdown');
    process.exit(1);
  }, 10000);
});

module.exports = app;
