import express from 'express';
import StudentElective from '../models/StudentElective.js';
import StudentElectiveSelection from '../models/StudentElectiveSelection.js';
import { auth, isStudent, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get student selections (student only - returns their own selections)
router.get('/selections', auth, isStudent, async (req, res) => {
  try {
    // Find all selections for this student (using 'student' field, not 'studentId')
    const selections = await StudentElective.find({ 
      student: req.user.id 
    })
    .populate('elective', 'name code credits track category electiveCategory semester')
    .sort({ semester: 1, selectedAt: 1 });
    if (selections.length > 0) {
    }
    
    // Map to match frontend expected format
    const mappedSelections = selections.map(sel => {
      // Extract ObjectId as string
      const electiveId = typeof sel.elective === 'object' && sel.elective !== null
        ? (sel.elective._id ? sel.elective._id.toString() : sel.elective.toString())
        : sel.elective.toString();
      
      return {
        _id: sel._id,
        studentId: sel.student.toString(),  // Map 'student' to 'studentId' for frontend
        electiveId: electiveId,  // Extract the actual ID from populated object
        semester: sel.semester,
        track: sel.track,
        category: sel.elective?.category || [],
        status: sel.status || 'selected',
        selectedAt: sel.selectedAt,
        createdAt: sel.createdAt
      };
    });
    
    res.json({
      success: true,
      selections: mappedSelections,
      count: mappedSelections.length
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Internal server error',
      details: error.message 
    });
  }
});

// Get selections for a specific student (admin only)
router.get('/selections/:studentId', auth, isAdmin, async (req, res) => {
  try {
    const { studentId } = req.params;
    // Use 'student' field, not 'studentId'
    const selections = await StudentElective.find({ 
      student: studentId 
    })
    .populate('elective', 'name code credits track category electiveCategory semester')
    .sort({ semester: 1, selectedAt: 1 });
    // Map to match frontend expected format
    const mappedSelections = selections.map(sel => {
      // Extract ObjectId as string
      const electiveId = typeof sel.elective === 'object' && sel.elective !== null
        ? (sel.elective._id ? sel.elective._id.toString() : sel.elective.toString())
        : sel.elective.toString();
      
      return {
        _id: sel._id,
        studentId: sel.student.toString(),
        electiveId: electiveId,
        semester: sel.semester,
        track: sel.track,
        category: sel.elective?.category || [],
        status: sel.status || 'selected',
        selectedAt: sel.selectedAt
      };
    });
    
    res.json({
      success: true,
      selections: mappedSelections,
      count: mappedSelections.length
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Internal server error',
      details: error.message 
    });
  }
});

// Get ALL student selections (admin only) - for reports
router.get('/all-selections', auth, isAdmin, async (req, res) => {
  try {
    // Get all selections across all students
    const selections = await StudentElective.find({})
      .populate('elective', 'name code credits track category electiveCategory semester')
      .populate('student', 'name email rollNumber department semester section')
      .sort({ student: 1, semester: 1, selectedAt: 1 });
    if (selections.length > 0) {

    }
    
    // Map to match frontend expected format
    const mappedSelections = selections.map((sel, index) => {
      // Extract the actual ObjectId strings from populated documents
      const studentId = typeof sel.student === 'object' && sel.student !== null
        ? (sel.student._id ? sel.student._id.toString() : sel.student.toString())
        : sel.student.toString();
      
      const electiveId = typeof sel.elective === 'object' && sel.elective !== null
        ? (sel.elective._id ? sel.elective._id.toString() : sel.elective.toString())
        : sel.elective.toString();
      
      if (index < 3) {
      }
      
      return {
        _id: sel._id,
        studentId: studentId,
        electiveId: electiveId,
        semester: sel.semester,
        track: sel.track,
        category: sel.elective?.category || [],
        status: sel.status || 'selected',
        selectedAt: sel.selectedAt,
        createdAt: sel.createdAt
      };
    });

    const legacySelections = await StudentElectiveSelection.find({})
      .populate('electiveId', 'name code credits track category electiveCategory semester')
      .sort({ semester: 1, selectedAt: 1 })
      .lean();
    const mappedLegacySelections = legacySelections.map(sel => {
      const elective = sel.electiveId && typeof sel.electiveId === 'object'
        ? sel.electiveId
        : undefined;

      return {
        _id: sel._id,
        studentId: String(sel.studentId),
        electiveId: String(elective?._id || sel.electiveId),
        semester: sel.semester,
        track: elective?.track || sel.track || '',
        category: Array.isArray(sel.category)
          ? sel.category
          : sel.category ? [sel.category] : [],
        status: sel.status || 'selected',
        selectedAt: sel.selectedAt,
        createdAt: sel.createdAt
      };
    });
    const uniqueSelections = [...new Map(
      [...mappedSelections, ...mappedLegacySelections].map(selection => [
        `${selection.studentId}:${selection.electiveId}:${selection.semester}`,
        selection
      ])
    ).values()];

    res.json({
      success: true,
      selections: uniqueSelections,
      count: uniqueSelections.length
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Internal server error',
      details: error.message 
    });
  }
});

export default router;
