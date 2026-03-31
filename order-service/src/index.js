require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 3004;

app.use(cors());
app.use(express.json());

app.use('/api', orderRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'Order Service is running', timestamp: new Date() });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Order Service connected to MongoDB');
    app.listen(PORT, () => console.log(`Order Service running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
