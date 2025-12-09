// Quick migration script - paste your MongoDB URI below
const mongoose = require('mongoose');

// PASTE YOUR PRODUCTION MONGODB URI HERE:
const MONGODB_URI = 'mongodb+srv://your-connection-string-here';

async function migrate() {
  try {
    console.log('🔌 Connecting to production MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected!');

    const db = mongoose.connection.db;
    const users = db.collection('users');

    // Drop old indexes
    console.log('\n🗑️ Dropping old indexes...');
    try { await users.dropIndex('rollNumber_1'); console.log('✅ Dropped rollNumber_1'); } catch (e) { console.log('ℹ️ rollNumber_1 not found'); }
    try { await users.dropIndex('rollNo_1'); console.log('✅ Dropped rollNo_1'); } catch (e) { console.log('ℹ️ rollNo_1 not found'); }
    try { await users.dropIndex('rollNumber_department_section_unique'); console.log('✅ Dropped compound index'); } catch (e) { console.log('ℹ️ compound index not found'); }

    // Rename field
    console.log('\n🔄 Renaming rollNumber to registrationNumber...');
    const result = await users.updateMany(
      { role: 'student', rollNumber: { $exists: true } },
      { $rename: { rollNumber: 'registrationNumber' } }
    );
    console.log(`✅ Updated ${result.modifiedCount} students`);

    // Create new index
    console.log('\n🔨 Creating registrationNumber index...');
    await users.createIndex(
      { registrationNumber: 1 },
      { unique: true, sparse: true, name: 'registrationNumber_1' }
    );
    console.log('✅ Index created!');

    console.log('\n✅ Migration complete!');
    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

migrate();
