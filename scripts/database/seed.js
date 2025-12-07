import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '..', '..', 'config', 'env', '.env') });

import User from '../../server/models/User.js';
import Elective from '../../server/models/Elective.js';

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/elective-selection';
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Elective.deleteMany({});
    
    console.log('Cleared existing data');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin@123', 10);
    const admin = new User({
      name: 'System Administrator',
      email: 'admin@college.edu',
      password: adminPassword,
      role: 'admin'
    });
    await admin.save();
    console.log('✅ Created admin user');
    console.log('   Email: admin@college.edu');
    console.log('   Password: admin@123');

    // Create student user
    const studentPassword = await bcrypt.hash('student@123', 10);
    const student = new User({
      name: 'Test Student',
      email: 'student@college.edu',
      password: studentPassword,
      rollNumber: '21CS001',
      role: 'student',
      department: 'Artificial Intelligence',
      semester: 3,
      section: 'A'
    });
    await student.save();
    console.log('✅ Created student user');
    console.log('   Email: student@college.edu');
    console.log('   Password: student@123');
    console.log('   Roll Number: 21CS001');

    // No hardcoded electives - admins will create them through the interface
    console.log('\n📊 Database setup complete - no hardcoded electives created.');
    console.log('Admins can create electives through the admin dashboard.');
    
    console.log('\n' + '='.repeat(50));
    console.log('🔐 LOGIN CREDENTIALS');
    console.log('='.repeat(50));
    console.log('ADMIN:');
    console.log('  Email: admin@college.edu');
    console.log('  Password: admin@123');
    console.log('\nSTUDENT:');
    console.log('  Email: student@college.edu');
    console.log('  Password: student@123');
    console.log('='.repeat(50) + '\n');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
  }
};

const runSeed = async () => {
  await connectDB();
  await seedData();
};

runSeed();
