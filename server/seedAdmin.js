require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const exists = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (exists) {
      console.log('Admin already exists');
    } else {
      await User.create({
        name: 'Admin',
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        role: 'admin',
      });
      console.log('Admin created');
    }
  } catch (error) {
    console.log('Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();