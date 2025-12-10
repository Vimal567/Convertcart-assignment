const path = require('path');
require('dotenv').config({path: path.join(__dirname, ".env.example")});
const express = require('express');
const mongoose = require('mongoose');
const searchRoutes = require('./routes/search');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/dishsearch';

mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('MongoDB connection error', err);
    process.exit(1);
  });

app.use('/search', searchRoutes);

app.get('/', (req, res) => {
  res.json({ ok: true, message: 'Welcome! Api is working!' });
});

app.listen(PORT, () => {
  console.log(`Server connected to the port ${PORT}`);
});
