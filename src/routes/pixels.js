const express = require('express');
const router = express.Router();
const redisClient = require('../redis');
const { broadcastPixelUpdate } = require('./events');

// GET /api/pixels
router.get('/pixels', async (req, res, next) => {
  try {
    console.log(' Fetching all pixels from Redis...');
    
    const pixels = await redisClient.hGetAll('grid');
    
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

// POST /api/pixel
router.post('/pixel', async (req, res, next) => {
  try {
    const { x, y, color } = req.body;
    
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
    
    if (!/^#[0-9A-F]{6}$/i.test(color)) {
      return res.status(400).json({
        error: 'Invalid color format. Expected hex color (e.g., #FF0000)',
        received: color
      });
    }
    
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
    
    console.log(`🎨 Setting pixel ${key} = ${color}`);
    await redisClient.hSet('grid', key, color);
    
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

// DELETE /api/pixel
router.delete('/pixel', async (req, res, next) => {
  try {
    const { x, y } = req.body;
    
    if (x === undefined || y === undefined) {
      return res.status(400).json({
        error: 'Missing x or y parameter'
      });
    }
    
    const key = `${x}:${y}`;
    
    console.log(` Deleting pixel ${key}`);
    const deleted = await redisClient.hDel('grid', key);
    
    if (deleted === 0) {
      return res.status(404).json({
        error: 'Pixel not found'
      });
    }
    
    console.log(` Pixel deleted`);
    
    res.json({
      success: true,
      deleted: true,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error(' Error deleting pixel:', error);
    next(error);
  }
});

// POST /api/clear
router.post('/clear', async (req, res, next) => {
  try {
    console.log('🧹 Clearing grid...');
    
    await redisClient.del('grid');
    
    console.log(' Grid cleared');
    
    res.json({
      success: true,
      message: 'Grid cleared',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Error clearing grid:', error);
    next(error);
  }
});

module.exports = router;
