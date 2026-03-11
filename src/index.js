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

