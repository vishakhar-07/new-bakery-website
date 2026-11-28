require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/User');

const createStaff = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = 'staff@mybakery.com';

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log('Staff account already exists');
      return;
    }

    await User.create({
      name: 'Test Staff',
      email,
      password: 'Staff@12345',
      role: 'staff'
    });

    console.log('Staff account created successfully');
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createStaff();