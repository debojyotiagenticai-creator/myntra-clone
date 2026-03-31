require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cartRoutes = require('./routes/cartRoutes');

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

app.use('/api', cartRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'Cart Service is running', timestamp: new Date() });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Cart Service connected to MongoDB');
    app.listen(PORT, () => console.log(`Cart Service running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
