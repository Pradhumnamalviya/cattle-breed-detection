const express = require('express');
const router = express.Router();
const { registerAnimal, getAnimalHistory, searchAnimals, upload } = require('../controllers/animalController');


// Animal registration route
router.post('/register', registerAnimal);

// Get animal history for FLW
router.get('/history/:flwId', getAnimalHistory);

// Search animals
router.get('/search', searchAnimals);

// Get single animal by ID
router.get('/:id', async (req, res) => {
  try {
    const Animal = require('../models/Animal');
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res.status(404).json({ success: false, error: 'Animal not found' });
    }
    res.json({ success: true, data: animal });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

