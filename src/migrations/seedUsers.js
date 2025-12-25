require('dotenv').config();
const mongoose = require('mongoose');
const { User } = require('../models');

const testUsers = [
  {
    username: 'ro_betau',
    email: 'ro.betau@mykad.gov.my',
    passwordHash: 'Password123!',
    role: 'registration_officer',
    assignedVillage: 'PHG-BETAU-001',
    preferredLanguage: 'semai',
    preferredDialect: 'semai'
  },
  {
    username: 'ro_sungkai',
    email: 'ro.sungkai@mykad.gov.my',
    passwordHash: 'Password123!',
    role: 'registration_officer',
    assignedVillage: 'PRK-SUNGKAI-002',
    preferredLanguage: 'temiar',
    preferredDialect: 'temiar'
  },
  {
    username: 'jpn_pahang',
    email: 'jpn.pahang@mykad.gov.my',
    passwordHash: 'Password123!',
    role: 'jpn_officer',
    assignedDistrict: 'PHG',
    preferredLanguage: 'ms',
    preferredDialect: 'ms'
  },
  {
    username: 'admin',
    email: 'admin@mykad.gov.my',
    passwordHash: 'Admin123!',
    role: 'jpn_admin',
    assignedDistrict: 'ALL',
    preferredLanguage: 'en',
    preferredDialect: 'en'
  }
];

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    // Clear existing users
    await User.deleteMany({});
    console.log('🗑️  Cleared existing user data');
    
    // Insert users one by one to trigger pre-save hooks
    for (const userData of testUsers) {
      await User.create(userData);
    }
    
    console.log(`✅ Seeded ${testUsers.length} test users`);
    
    // Display results
    const users = await User.find().select('-passwordHash');
    console.log('\n👥 Test Users:');
    users.forEach(user => {
      console.log(`   - ${user.username} (${user.role})`);
      console.log(`     Password: ${user.username === 'admin' ? 'Admin123!' : 'Password123!'}`);
    });
    
    await mongoose.connection.close();
    console.log('\n✅ Seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedUsers();