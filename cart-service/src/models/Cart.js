const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  brand: { type: String },
  image: { type: String },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  size: { type: String, required: true },
  color: { type: String },
  quantity: { type: Number, required: true, min: 1, max: 10 }
});

const cartSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  items: [cartItemSchema],
  totalItems: { type: Number, default: 0 },
  totalPrice: { type: Number, default: 0 },
  totalDiscount: { type: Number, default: 0 }
}, { timestamps: true });

cartSchema.methods.recalculate = function() {
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.totalPrice = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  this.totalDiscount = this.items.reduce((sum, item) => {
    const orig = item.originalPrice || item.price;
    return sum + ((orig - item.price) * item.quantity);
  }, 0);
};

module.exports = mongoose.model('Cart', cartSchema);
