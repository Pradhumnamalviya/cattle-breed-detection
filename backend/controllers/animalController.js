const Animal = require('../models/Animal');
const { predictBreed } = require('../utils/aiModel');
const fs = require('fs');
const path = require('path');

const registerAnimal = async (req, res) => {
  try {
    const {
      tagId,
      ownerName,
      ownerPhone,
      animalType,
      sex,
      age,
      location,
      breed,
      imageBase64,
      userId
    } = req.body;

    // Check for duplicate tagId
    const existing = await Animal.findOne({ tagId });
    if (existing) {
      return res.status(400).json({
        success: false,
        error: 'Animal with this Tag ID already exists'
      });
    }

    // Save image file if provided
    let imageUrl = null;
    if (imageBase64) {
      const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
      const filename = `${tagId}_${Date.now()}.jpg`;
      const uploadDir = path.join(__dirname, '../uploads/images');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const filePath = path.join(uploadDir, filename);
      fs.writeFileSync(filePath, base64Data, 'base64');
      imageUrl = `/uploads/images/${filename}`;
    }

    const animal = new Animal({
      tagId,
      ownerName,
      ownerPhone,
      animalType,
      sex,
      age,
      location,
      breed,
      registeredBy: userId || 'system',
      imageUrl
    });

    await animal.save();

    res.json({
      success: true,
      message: 'Animal registered successfully',
      animalId: animal._id,
      data: animal
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

const getAnimalHistory = async (req, res) => {
  try {
    const { flwId } = req.params;
    const animals = await Animal.find({ registeredBy: flwId }).sort({ createdAt: -1 });
    res.json({ success: true, data: animals });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const searchAnimals = async (req, res) => {
  try {
    const { tagId, breed, dateFrom, dateTo } = req.query;
    const query = {};
    if (tagId) query.tagId = { $regex: tagId, $options: 'i' };
    if (breed) query.breed = { $regex: breed, $options: 'i' };
    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) query.createdAt.$lte = new Date(dateTo);
    }
    const animals = await Animal.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: animals });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  registerAnimal,
  getAnimalHistory,
  searchAnimals
};
