require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const restaurantRoutes = require('./routes/restaurantRoutes');
require('./config/db');

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'foodtech-server' });
});

app.use('/api/restaurants', restaurantRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Foodtech backend running on http://localhost:${PORT}`);
});
