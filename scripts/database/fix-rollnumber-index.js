/**
 * Migration Script: Fix Roll Number Unique Index
 * 
 * This script removes the global unique index on rollNumber
 * and creates a compound unique index for rollNumber + department + section
 * 
 * This allows students in different sections to have the same roll number.
 * For example: Roll No 45 in Section A is different from Roll No 45 in Section B
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/elective-selection';

async function fixRollNumberIndex() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Get existing indexes
    console.log('\n📋 Current indexes on users collection:');
    const indexes = await usersCollection.indexes();
    indexes.forEach(index => {
      console.log('  -', JSON.stringify(index));
    });

    // Drop the old rollNumber unique index if it exists
    try {
      console.log('\n🗑️  Attempting to drop old rollNumber unique index...');
      await usersCollection.dropIndex('rollNumber_1');
      console.log('✅ Dropped old rollNumber_1 index');
    } catch (error) {
      if (error.code === 27) {
        console.log('ℹ️  rollNumber_1 index does not exist (already removed or never created)');
      } else {
        console.log('⚠️  Error dropping index:', error.message);
      }
    }

    // Create the new compound unique index
    console.log('\n🔨 Creating new compound unique index (rollNumber + department + semester + section)...');
    await usersCollection.createIndex(
      { rollNumber: 1, department: 1, semester: 1, section: 1 },
      {
        unique: true,
        partialFilterExpression: {
          role: 'student',
          rollNumber: { $exists: true, $type: 'string' }
        },
        name: 'rollNumber_department_semester_section_unique'
      }
    );
    console.log('✅ Created compound unique index');

    // Verify new indexes
    console.log('\n📋 Updated indexes on users collection:');
    const newIndexes = await usersCollection.indexes();
    newIndexes.forEach(index => {
      console.log('  -', JSON.stringify(index));
    });

    console.log('\n✅ Migration completed successfully!');
    console.log('📝 Students can now have the same roll number in different semesters and sections');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the migration
fixRollNumberIndex()
  .then(() => {
    console.log('\n🎉 Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Fatal error:', error);
    process.exit(1);
  });
