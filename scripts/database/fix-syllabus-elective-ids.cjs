/**
 * Migration Script: Fix Syllabus Elective IDs
 * 
 * Problem: Some syllabi have elective names stored in electiveId instead of MongoDB _id
 * Solution: Find syllabi with invalid IDs and update them to use the correct _id
 */

require('dotenv').config({ path: './config/env/.env' });
const mongoose = require('mongoose');

const syllabusSchema = new mongoose.Schema({
  electiveId: String,
  title: String,
  description: String,
  pdfData: String,
  pdfFileName: String,
  uploadedBy: String,
  uploadedAt: { type: Date, default: Date.now },
  academicYear: String,
  semester: Number,
  version: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true },
  targetDepartment: String,
  targetSemester: Number
});

const electiveSchema = new mongoose.Schema({
  name: String,
  code: String,
  department: String,
  semester: Number,
  credits: Number,
  description: String,
  instructor: String,
  maxStudents: Number,
  minEnrollment: Number,
  maxEnrollment: Number,
  enrolledStudents: Number,
  image: String,
  deadline: Date,
  category: [String],
  electiveCategory: String,
  subjectType: String,
  track: String,
  createdAt: { type: Date, default: Date.now }
});

const Syllabus = mongoose.model('Syllabus', syllabusSchema);
const Elective = mongoose.model('Elective', electiveSchema);

async function fixSyllabusElectiveIds() {
  try {
    console.log('🔧 Starting syllabus electiveId migration...');
    console.log('📊 Connecting to MongoDB...');
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get all syllabi
    const syllabi = await Syllabus.find({});
    console.log(`📚 Found ${syllabi.length} syllabi in database`);

    // Get all electives
    const electives = await Elective.find({});
    console.log(`📖 Found ${electives.length} electives in database`);

    let fixedCount = 0;
    let skippedCount = 0;
    let notFoundCount = 0;

    for (const syllabus of syllabi) {
      // Skip complete syllabus documents
      if (syllabus.electiveId === 'COMPLETE_SYLLABUS') {
        console.log(`⏭️  Skipping complete syllabus: ${syllabus.pdfFileName}`);
        skippedCount++;
        continue;
      }

      // Check if electiveId is a valid MongoDB ObjectId
      const isValidObjectId = mongoose.Types.ObjectId.isValid(syllabus.electiveId);
      
      if (isValidObjectId) {
        // Check if this ObjectId exists in electives
        const electiveExists = electives.find(e => e._id.toString() === syllabus.electiveId);
        if (electiveExists) {
          console.log(`✓ Valid ID for: ${syllabus.pdfFileName} -> ${electiveExists.name}`);
          skippedCount++;
          continue;
        }
      }

      // Try to find elective by name
      console.log(`🔍 Attempting to fix syllabus: ${syllabus.pdfFileName}`);
      console.log(`   Current electiveId: ${syllabus.electiveId}`);
      
      const matchingElective = electives.find(e => 
        e.name === syllabus.electiveId ||
        e.name.toLowerCase().includes(syllabus.electiveId.toLowerCase()) ||
        syllabus.electiveId.toLowerCase().includes(e.name.toLowerCase())
      );

      if (matchingElective) {
        console.log(`   ✅ Found matching elective: ${matchingElective.name} (${matchingElective._id})`);
        
        // Update the syllabus
        await Syllabus.updateOne(
          { _id: syllabus._id },
          { $set: { electiveId: matchingElective._id.toString() } }
        );
        
        console.log(`   ✓ Updated electiveId to: ${matchingElective._id}`);
        fixedCount++;
      } else {
        console.log(`   ❌ No matching elective found for: ${syllabus.electiveId}`);
        console.log(`   File: ${syllabus.pdfFileName}`);
        notFoundCount++;
      }
    }

    console.log('\n📊 Migration Summary:');
    console.log(`   ✅ Fixed: ${fixedCount}`);
    console.log(`   ⏭️  Skipped (already correct): ${skippedCount}`);
    console.log(`   ❌ Not found: ${notFoundCount}`);
    console.log(`   📚 Total: ${syllabi.length}`);

    if (fixedCount > 0) {
      console.log('\n✨ Migration completed successfully!');
    } else if (notFoundCount > 0) {
      console.log('\n⚠️  Migration completed with warnings. Some syllabi could not be matched.');
    } else {
      console.log('\n✓ All syllabi already have correct IDs. No changes needed.');
    }

  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await mongoose.connection.close();
    console.log('👋 Database connection closed');
  }
}

// Run the migration
fixSyllabusElectiveIds()
  .then(() => {
    console.log('\n🎉 Script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Script failed:', error);
    process.exit(1);
  });
