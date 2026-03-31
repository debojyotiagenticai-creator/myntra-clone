require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const productRoutes = require('./routes/productRoutes');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

app.use('/api', productRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'Product Service is running', timestamp: new Date() });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Product Service connected to MongoDB');
    app.listen(PORT, () => console.log(`Product Service running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
