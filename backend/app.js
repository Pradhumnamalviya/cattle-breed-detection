const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./config/database');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const animalRoutes = require('./routes/animals');
const breedRoutes = require('./routes/breeds');

const app = express();

connectDB();

app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

// Serve images statically
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/animals', animalRoutes);
app.use('/api/breeds', breedRoutes);

app.get('/health', (req, res) => {
  res.json({
    status: 'Backend running',
    database: 'MongoDB connected',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
