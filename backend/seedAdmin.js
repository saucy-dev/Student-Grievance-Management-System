/**
 * seedAdmin.js
 * Run this ONCE to create the admin user in MongoDB.
 *
 * Usage:
 *   node seedAdmin.js
 *
 * Credentials created:
 *   Email   : admin@grievance.com
 *   Password: Admin@1234
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Student = require('./models/Student');

const ADMIN_EMAIL = 'admin@grievance.com';
const ADMIN_PASSWORD = 'Admin@1234';
const ADMIN_NAME = 'System Admin';

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existing = await Student.findOne({ email: ADMIN_EMAIL });
    if (existing) {
      console.log('⚠️  Admin already exists:', ADMIN_EMAIL);
      console.log('   Role:', existing.role);
      await mongoose.disconnect();
      return;
    }

    // Create admin (password is hashed by the pre-save hook)
    const admin = await Student.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'admin',
    });

    console.log('🎉 Admin user created successfully!');
    console.log('   Name    :', admin.name);
    console.log('   Email   :', admin.email);
    console.log('   Password: Admin@1234  (change this in production!)');
    console.log('   Role    :', admin.role);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

seed();
