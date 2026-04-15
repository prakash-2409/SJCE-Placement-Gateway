/**
 * Admin User Seed
 * Run: node server/seeds/adminUser.seed.js
 * 
 * Creates the first admin user for the portal.
 * Roll No: ADMIN001, Password: admin123
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User.model');

async function seedAdmin() {
  try {
    await connectDB();
    console.log('🌱 Seeding admin user...');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ rollNo: 'ADMIN001' });
    if (existingAdmin) {
      console.log('   ⚠️  Admin user ADMIN001 already exists. Skipping.');
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash('admin123', salt);

    const admin = await User.create({
      name: 'Portal Administrator',
      rollNo: 'ADMIN001',
      department: 'Placement Cell',
      role: 'admin',
      passwordHash,
      isFirstLogin: true,
      isActive: true,
      batch: 2028,
    });

    console.log('   ✅ Admin user created:');
    console.log(`      Roll No:  ${admin.rollNo}`);
    console.log(`      Password: admin123`);
    console.log(`      ⚠️  Change password on first login!`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Admin seeding failed:', error.message);
    process.exit(1);
  }
}

seedAdmin();
