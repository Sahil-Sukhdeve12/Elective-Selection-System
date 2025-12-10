import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from root .env
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Import models
const ElectiveSchema = new mongoose.Schema({
  name: String,
  code: String,
  enrolledStudents: { type: Number, default: 0 },
  maxEnrollment: Number,
  maxStudents: Number
});

const StudentElectiveSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  elective: { type: mongoose.Schema.Types.ObjectId, ref: 'Elective' },
  semester: Number,
  track: String,
  status: String,
  selectedAt: Date
});

const Elective = mongoose.model('Elective', ElectiveSchema);
const StudentElective = mongoose.model('StudentElective', StudentElectiveSchema);

async function syncEnrollmentCounts() {
  try {
    // Connect to MongoDB
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get all electives
    const electives = await Elective.find({});
    console.log(`📚 Found ${electives.length} electives`);

    let syncedCount = 0;
    let fixedCount = 0;

    for (const elective of electives) {
      // Count actual StudentElective documents
      const actualCount = await StudentElective.countDocuments({ 
        elective: elective._id 
      });

      const currentCount = elective.enrolledStudents || 0;

      if (currentCount !== actualCount) {
        console.log(`\n🔧 Fixing "${elective.name}" (${elective.code})`);
        console.log(`   Current enrolledStudents: ${currentCount}`);
        console.log(`   Actual selections count: ${actualCount}`);
        
        // Update the field
        await Elective.findByIdAndUpdate(elective._id, { 
          enrolledStudents: actualCount 
        });
        
        fixedCount++;
      }

      syncedCount++;
      
      if (syncedCount % 10 === 0) {
        console.log(`⏳ Progress: ${syncedCount}/${electives.length} electives processed...`);
      }
    }

    console.log('\n✨ Sync complete!');
    console.log(`📊 Total electives: ${electives.length}`);
    console.log(`✅ Fixed electives: ${fixedCount}`);
    console.log(`⏭️ Already correct: ${electives.length - fixedCount}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
}

// Run the script
syncEnrollmentCounts();
