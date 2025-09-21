const express = require('express');
const router = express.Router();
const { predictBreed } = require('../utils/aiModel');

// Breed recognition with base64 image
router.post('/recognize-base64', async (req, res) => {
  try {
    const { image } = req.body;
    
    if (!image) {
      return res.status(400).json({
        success: false,
        error: 'Image data is required'
      });
    }

    const predictions = await predictBreed(image);
    
    res.json({
      success: true,
      predictions: predictions,
      message: 'Breed recognition completed successfully'
    });
  } catch (error) {
    console.error('Breed recognition error:', error);
    res.status(500).json({
      success: false,
      error: 'Breed recognition failed',
      message: error.message
    });
  }
});

// Get all available breeds
router.get('/list', (req, res) => {
  const breeds = [
    'Gir', 'Holstein Friesian', 'Jersey', 'Sahiwal', 'Red Sindhi',
    'Tharparkar', 'Kankrej', 'Ongole', 'Hariana', 'Deoni'
  ];
  
  res.json({
    success: true,
    data: breeds
  });
});

// Get breed information
router.get('/info/:breedName', (req, res) => {
  const { breedName } = req.params;
  
  // Mock breed info - replace with actual breed database
  const breedInfo = {
    name: breedName,
    origin: 'India',
    characteristics: 'Hardy, good milk production',
    avgWeight: '400-500 kg',
    milkProduction: '10-15 liters/day'
  };
  
  res.json({
    success: true,
    data: breedInfo
  });
});

module.exports = router;
