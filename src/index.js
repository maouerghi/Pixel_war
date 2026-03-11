const express = require('express');
const router = express.Router();
const redisClient = require('../redis');
const { broadcastPixelUpdate } = require('./events');

// ============================================================
// GET /api/pixels - Récupérer tous les pixels
// ============================================================

router.get('/pixels', async (req, res, next) => {
  try {
    console.log(' Fetching all pixels from Redis...');
    
    // Get all pixels from Redis hash named 'grid'
    const pixels = await redisClient.hGetAll('grid');
    
    // Convert from Redis format { "x:y": "color" } to array
    const pixelArray = Object.entries(pixels).map(([key, color]) => {
      const [x, y] = key.split(':').map(Number);
      return { x, y, color };
    });
    
    console.log(` Found ${pixelArray.length} pixels`);
    
    res.json({
      success: true,
      pixels: pixelArray,
      count: pixelArray.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error(' Error fetching pixels:', error);
    next(error);
  }
});


// ============================================================
// POST /api/pixel - Définir un pixel
// ============================================================

router.post('/pixel', async (req, res, next) => {
  try {
    const { x, y, color } = req.body;
    
    // Validation
    if (x === undefined || x === null) {
      return res.status(400).json({
        error: 'Missing parameter: x',
        received: req.body
      });
    }
    
    if (y === undefined || y === null) {
      return res.status(400).json({
        error: 'Missing parameter: y',
        received: req.body
      });
    }
    
    if (!color) {
      return res.status(400).json({
        error: 'Missing parameter: color',
        received: req.body
      });
    }
    
    // Validate color format (hex)
    if (!/^#[0-9A-F]{6}$/i.test(color)) {
      return res.status(400).json({
        error: 'Invalid color format. Expected hex color (e.g., #FF0000)',
        received: color
      });
    }
    
    // Validate coordinates
    if (!Number.isInteger(x) || !Number.isInteger(y)) {
      return res.status(400).json({
        error: 'x and y must be integers',
        received: { x, y }
      });
    }
    
    if (x < 0 || y < 0 || x >= 50 || y >= 50) {
      return res.status(400).json({
        error: 'Coordinates out of bounds. Expected 0-49 for both x and y',
        received: { x, y }
      });
    }
    
    const key = `${x}:${y}`;
    
    // HSET is atomic in Redis (no race conditions)
    console.log(` Setting pixel ${key} = ${color}`);
    await redisClient.hSet('grid', key, color);
    
    // Broadcast to all connected SSE clients
    broadcastPixelUpdate({ x, y, color });
    
    console.log(` Pixel set successfully`);
    
    res.status(201).json({
      success: true,
      pixel: { x, y, color },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error(' Error setting pixel:', error);
    next(error);
  }
});