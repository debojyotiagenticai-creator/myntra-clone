require('dotenv').config({ path: '../auth-service/.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function seedUsers() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/myntra_auth');

  const User = mongoose.model('User', new mongoose.Schema({
    firstName: String, lastName: String, email: { type: String, unique: true },
    password: String, phone: String, role: { type: String, default: 'user' },
    addresses: Array, avatar: String, isActive: { type: Boolean, default: true }
  }, { timestamps: true }));

  await User.deleteMany({});

  const hashedAdmin = await bcrypt.hash('admin123', 12);
  const hashedUser = await bcrypt.hash('user123', 12);

  await User.create([
    {
      firstName: 'Admin', lastName: 'User', email: 'admin@myntra.com',
      password: hashedAdmin, phone: '9876543210', role: 'admin',
      addresses: [{ name: 'Admin Office', street: '100 Admin Road', city: 'Bangalore', state: 'Karnataka', pincode: '560001', phone: '9876543210', isDefault: true }]
    },
    {
      firstName: 'Test', lastName: 'User', email: 'user@myntra.com',
      password: hashedUser, phone: '9876543211', role: 'user',
      addresses: [{ name: 'Home', street: '42 MG Road', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', phone: '9876543211', isDefault: true }]
    }
  ]);

  console.log('Demo users created:');
  console.log('  Admin: admin@myntra.com / admin123');
  console.log('  User:  user@myntra.com / user123');

  await mongoose.disconnect();
}

seedUsers().catch(console.error);
