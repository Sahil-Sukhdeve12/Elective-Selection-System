import express from 'express';
import SystemConfig from '../models/SystemConfig.js';
import { auth, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get system configuration (no auth required for default values)
router.get('/', async (req, res) => {
  try {
    // Find the main config (there should only be one)
    let config = await SystemConfig.findOne({ configId: 'main' });
    
    // If no config exists, return default one
    if (!config) {
      config = new SystemConfig({
        configId: 'main',
        departments: ['Artificial Intelligence', 'Computer Science', 'Information Technology'],
        sections: ['A', 'B', 'C'],
        semesters: [1, 2, 3, 4, 5, 6, 7, 8],
        sessionYears: [],
        electiveCategories: ['Program Elective (PEC)', 'Open Elective (OEC)', 'Humanities and Social Sciences (HSMC)', 'Indian Knowledge System (IKS)']
      });
      await config.save();
    }
    res.json({
      success: true,
      config: {
        departments: config.departments || [],
        sections: config.sections || [],
        semesters: config.semesters || [],
        sessionYears: config.sessionYears || [],
        electiveCategories: config.electiveCategories || []
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Internal server error',
      details: error.message 
    });
  }
});

// Update system configuration (admin only)
router.put('/', auth, isAdmin, async (req, res) => {
  try {

    // Find or create the main config
    let config = await SystemConfig.findOne({ configId: 'main' });
    
    if (!config) {
      config = new SystemConfig({ configId: 'main' });
    }
    
    // Update fields if provided
    if (req.body.departments !== undefined) {
      config.departments = req.body.departments;
    }
    if (req.body.sections !== undefined) {
      config.sections = req.body.sections;
    }
    if (req.body.semesters !== undefined) {
      config.semesters = req.body.semesters;
    }
    if (req.body.sessionYears !== undefined) {
      config.sessionYears = req.body.sessionYears;
    }
    if (req.body.electiveCategories !== undefined) {
      config.electiveCategories = req.body.electiveCategories;
    }
    
    await config.save();
    res.json({
      success: true,
      message: 'System configuration updated successfully',
      config: {
        departments: config.departments || [],
        sections: config.sections || [],
        semesters: config.semesters || [],
        sessionYears: config.sessionYears || [],
        electiveCategories: config.electiveCategories || []
      }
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
