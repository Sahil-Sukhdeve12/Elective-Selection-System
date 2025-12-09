import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const migrateToRegistrationNumber = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/elective-selection';
    
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Get current indexes
    console.log('\n📋 Current indexes:');
    const indexes = await usersCollection.indexes();
    indexes.forEach(index => {
      console.log('  -', JSON.stringify(index));
    });

    // Drop old rollNumber-related indexes
    const indexesToDrop = [
      'rollNumber_1',
      'rollNumber_department_section_unique',
      'rollNumber_department_semester_section_unique',
      'enrollmentNumber_1'
    ];

    for (const indexName of indexesToDrop) {
      try {
        console.log(`\n🗑️  Dropping ${indexName}...`);
        await usersCollection.dropIndex(indexName);
        console.log(`✅ Dropped ${indexName}`);
      } catch (error) {
        if (error.code === 27) {
          console.log(`ℹ️  ${indexName} does not exist (already removed)`);
        } else {
          console.log(`⚠️  Error dropping ${indexName}:`, error.message);
        }
      }
    }

    // Rename rollNumber field to registrationNumber for all students
    console.log('\n🔄 Renaming rollNumber to registrationNumber...');
    const result = await usersCollection.updateMany(
      { role: 'student', rollNumber: { $exists: true } },
      { $rename: { rollNumber: 'registrationNumber' } }
    );
    console.log(`✅ Updated ${result.modifiedCount} student records`);

    // Also rename enrollmentNumber if it exists
    console.log('\n🔄 Renaming enrollmentNumber to registrationNumber...');
    const result2 = await usersCollection.updateMany(
      { role: 'student', enrollmentNumber: { $exists: true } },
      { $rename: { enrollmentNumber: 'registrationNumber' } }
    );
    console.log(`✅ Updated ${result2.modifiedCount} additional student records`);

    // Create new unique index for registrationNumber
    console.log('\n🔨 Creating unique index for registrationNumber...');
    await usersCollection.createIndex(
      { registrationNumber: 1 },
      {
        unique: true,
        sparse: true,
        name: 'registrationNumber_1'
      }
    );
    console.log('✅ Created unique index for registrationNumber');

    // Verify new indexes
    console.log('\n📋 Updated indexes:');
    const newIndexes = await usersCollection.indexes();
    newIndexes.forEach(index => {
      console.log('  -', JSON.stringify(index));
    });

    // Show sample of updated data
    console.log('\n📊 Sample student data:');
    const sampleStudents = await usersCollection.find({ role: 'student' }).limit(3).toArray();
    sampleStudents.forEach(student => {
      console.log(`  - ${student.name}: ${student.registrationNumber}`);
    });

    console.log('\n✅ Migration completed successfully!');
    console.log('📝 Registration numbers are now globally unique across all students');

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

migrateToRegistrationNumber();
