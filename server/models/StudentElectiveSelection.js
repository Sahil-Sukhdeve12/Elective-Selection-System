import mongoose from 'mongoose';

const studentElectiveSelectionSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true
  },
  electiveId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Elective',
    required: true
  },
  semester: {
    type: Number,
    required: true,
    min: 1,
    max: 8
  },
  category: [{
    type: String
  }],
  status: {
    type: String,
    default: 'selected'
  },
  selectedAt: {
    type: Date
  }
}, {
  collection: 'studentelectiveselections',
  strict: false
});

export default mongoose.model('StudentElectiveSelection', studentElectiveSelectionSchema);
