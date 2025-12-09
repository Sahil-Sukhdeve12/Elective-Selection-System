import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const checkDuplicates = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Find all students with roll number 45
    const students = await usersCollection.find({ 
      rollNumber: '45',
      role: 'student'
    }).toArray();

    console.log('\n📋 Students with Roll Number 45:');
    console.log('================================');
    
    if (students.length === 0) {
      console.log('No students found with roll number 45');
    } else {
      students.forEach((student, index) => {
        console.log(`\nStudent ${index + 1}:`);
        console.log(`  Name: ${student.name}`);
        console.log(`  Email: ${student.email}`);
        console.log(`  Department: ${student.department}`);
        console.log(`  Section: ${student.section}`);
        console.log(`  Semester: ${student.semester}`);
        console.log(`  Roll Number: ${student.rollNumber}`);
        console.log(`  ID: ${student._id}`);
      });
    }

    // Check current indexes
    console.log('\n\n📊 Current Indexes on Users Collection:');
    console.log('========================================');
    const indexes = await usersCollection.indexes();
    indexes.forEach(index => {
      console.log(`\n${index.name}:`);
      console.log(`  Keys: ${JSON.stringify(index.key)}`);
      if (index.unique) console.log(`  Unique: true`);
      if (index.partialFilterExpression) {
        console.log(`  Partial Filter: ${JSON.stringify(index.partialFilterExpression)}`);
      }
    });

    await mongoose.connection.close();
    console.log('\n✅ Check completed');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

checkDuplicates();
