require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Record = require('./models/Record');
const connectDB = require('./config/db');

const seedUsers = [
  { userId: 'admin', password: 'admin123', role: 'Admin', fullName: 'System Administrator' },
  { userId: 'john', password: 'john123', role: 'General User', fullName: 'John Doe' },
  { userId: 'sarah', password: 'sarah123', role: 'General User', fullName: 'Sarah Smith' },
];

const seedRecords = [
  { title: 'Q1 Revenue Report', category: 'Finance', status: 'Completed', accessLevel: 'Public', amount: 125000, description: 'Quarterly financial summary' },
  { title: 'Employee Handbook', category: 'HR', status: 'Active', accessLevel: 'Public', amount: 0, description: 'Updated company policies' },
  { title: 'Product Launch Plan', category: 'Marketing', status: 'Pending', accessLevel: 'Public', amount: 50000, description: 'New product rollout strategy' },
  { title: 'Confidential M&A Document', category: 'Legal', status: 'Active', accessLevel: 'Restricted', amount: 2500000, description: 'Merger discussions' },
  { title: 'Server Infrastructure Audit', category: 'IT', status: 'Active', accessLevel: 'Restricted', amount: 75000, description: 'Annual security audit' },
  { title: 'Customer Feedback Analysis', category: 'Marketing', status: 'Completed', accessLevel: 'Public', amount: 15000, description: 'Q4 customer survey results' },
  { title: 'Office Renovation Budget', category: 'Operations', status: 'Pending', accessLevel: 'Public', amount: 200000, description: 'HQ remodeling project' },
  { title: 'Executive Compensation Review', category: 'HR', status: 'Active', accessLevel: 'Restricted', amount: 0, description: 'C-suite salary review' },
  { title: 'Marketing Campaign 2026', category: 'Marketing', status: 'Active', accessLevel: 'Public', amount: 85000, description: 'Annual brand campaign' },
  { title: 'Archived Project Files', category: 'IT', status: 'Archived', accessLevel: 'Public', amount: 0, description: 'Legacy project documentation' },
];

const runSeed = async () => {
  try {
    await connectDB();
    console.log('🌱 Clearing existing data...');
    await User.deleteMany({});
    await Record.deleteMany({});

    console.log('🌱 Inserting users...');
    for (const u of seedUsers) {
      await User.create(u); // create() triggers the pre-save hash hook
    }

    console.log('🌱 Inserting records...');
    await Record.insertMany(seedRecords);

    console.log('✅ Seeding complete!');
    console.log('\nLogin credentials:');
    console.log('  Admin       → userId: admin  | password: admin123');
    console.log('  General User → userId: john   | password: john123');
    console.log('  General User → userId: sarah  | password: sarah123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

runSeed();