import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load from root .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Connect to MongoDB
const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MongoDB URI not found in environment variables');
    }
    await mongoose.connect(uri);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
};

// Define Elective Schema
const electiveSchema = new mongoose.Schema({
  name: String,
  code: String,
  electiveCategory: String,
  semester: Number,
  track: String
});

const Elective = mongoose.model('Elective', electiveSchema);

// Update elective categories based on code patterns
const updateElectiveCategories = async () => {
  try {
    console.log('🔄 Starting elective category update...\n');
    
    // Get all electives
    const electives = await Elective.find({});
    console.log(`📋 Found ${electives.length} electives\n`);
    
    let pe1Count = 0;
    let pe2Count = 0;
    let otherCount = 0;
    
    for (const elective of electives) {
      const code = (elective.code || '').trim();
      let newCategory = null;
      
      // Check for PE1 patterns (codes ending with 311-315)
      if (code.endsWith('311') || code.endsWith('312') || code.endsWith('313') || 
          code.endsWith('314') || code.endsWith('315')) {
        newCategory = 'Program_Elective1';
        pe1Count++;
        console.log(`✅ PE1: ${elective.name} (${code})`);
      }
      // Check for PE2 patterns (codes ending with 316-320)
      else if (code.endsWith('316') || code.endsWith('317') || code.endsWith('318') || 
               code.endsWith('319') || code.endsWith('320')) {
        newCategory = 'Program_Elective2';
        pe2Count++;
        console.log(`✅ PE2: ${elective.name} (${code})`);
      }
      else {
        otherCount++;
        console.log(`ℹ️  Other: ${elective.name} (${code})`);
      }
      
      // Update if category changed
      if (newCategory && elective.electiveCategory !== newCategory) {
        await Elective.updateOne(
          { _id: elective._id },
          { $set: { electiveCategory: newCategory } }
        );
        console.log(`   ↳ Updated electiveCategory to ${newCategory}`);
      }
    }
    
    console.log('\n📊 Summary:');
    console.log(`   PE1 Electives: ${pe1Count}`);
    console.log(`   PE2 Electives: ${pe2Count}`);
    console.log(`   Other Electives: ${otherCount}`);
    console.log('\n✅ Update completed!');
    
  } catch (error) {
    console.error('❌ Error updating categories:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n👋 Database connection closed');
  }
};

// Run the update
connectDB().then(() => updateElectiveCategories());
