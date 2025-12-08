import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '..', 'config', 'env', '.env') });

async function fixElectiveCodeIndex() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('electives');

    // Get existing indexes
    const indexes = await collection.indexes();
    console.log('\nCurrent indexes on electives collection:');
    indexes.forEach(idx => console.log(`  - ${idx.name}:`, idx.key));

    // Check if old code_1 index exists
    const codeIndex = indexes.find(idx => idx.name === 'code_1');
    
    if (codeIndex) {
      console.log('\n⚠ Found old code_1 index (unique, not sparse)');
      console.log('Dropping old index...');
      await collection.dropIndex('code_1');
      console.log('✓ Old index dropped');
    }

    // Create new sparse unique index
    console.log('\nCreating new sparse unique index on code field...');
    await collection.createIndex(
      { code: 1 }, 
      { 
        unique: true, 
        sparse: true,
        name: 'code_1_sparse'
      }
    );
    console.log('✓ New sparse unique index created');

    // Verify new indexes
    const newIndexes = await collection.indexes();
    console.log('\nUpdated indexes:');
    newIndexes.forEach(idx => {
      if (idx.key.code) {
        console.log(`  - ${idx.name}:`, idx.key, idx.sparse ? '(sparse)' : '(not sparse)');
      }
    });

    console.log('\n✓ Index migration completed successfully!');
    console.log('You can now add multiple electives with null/empty course codes.');
    
  } catch (error) {
    console.error('\n✗ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
}

fixElectiveCodeIndex();
