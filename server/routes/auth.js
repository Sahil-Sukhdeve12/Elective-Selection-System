import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Initialize default admin user (call this once on startup)
router.post('/init-admin', async (req, res) => {
  try {
    // Check if admin already exists
    const adminExists = await User.findOne({ role: 'admin' });
    
    if (adminExists) {
      return res.status(400).json({ 
        success: false, 
        message: 'Admin user already exists',
        admin: {
          email: adminExists.email,
          name: adminExists.name
        }
      });
    }

    // Create default admin user
    const hashedPassword = await bcrypt.hash('admin@123', 10);
    const adminUser = new User({
      name: 'System Administrator',
      email: 'admin@college.edu',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date()
    });

    await adminUser.save();

    console.log('✅ Default admin user created');
    console.log('   Email: admin@college.edu');
    console.log('   Password: admin@123');

    res.status(201).json({
      success: true,
      message: 'Admin user created successfully',
      credentials: {
        email: 'admin@college.edu',
        password: 'admin@123'
      },
      note: 'Please change the password immediately after first login'
    });
  } catch (error) {
    console.error('Error creating admin user:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create admin user',
      error: error.message 
    });
  }
});

// Register user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, department, semester, rollNumber, rollNo, section, mobile, registrationNumber } = req.body;

    console.log('📝 Registration attempt:', { 
      email, 
      role, 
      rollNumber, 
      rollNo, 
      department, 
      semester,
      section,
      mobile,
      registrationNumber,
      bodyKeys: Object.keys(req.body)
    });

    // Use rollNumber if provided, otherwise fallback to rollNo or registrationNumber
    const finalRollNumber = rollNumber || rollNo || registrationNumber;

    // Validate required fields
    if (!name || !email || !password) {
      console.log('❌ Missing required fields:', { name: !!name, email: !!email, password: !!password });
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (role === 'student' && (!finalRollNumber || !department || !semester)) {
      console.log('❌ Missing student required fields:', { finalRollNumber, department, semester });
      return res.status(400).json({ 
        message: 'Roll number, department, and semester are required for students' 
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ User already exists:', email);
      return res.status(400).json({ message: 'Email or registration number already exists' });
    }

    // Check if roll number already exists for students
    if (role === 'student' && finalRollNumber) {
      const existingRollNumber = await User.findOne({ rollNumber: finalRollNumber });
      if (existingRollNumber) {
        console.log('❌ Roll number already exists:', finalRollNumber);
        return res.status(400).json({ message: 'Email or registration number already exists' });
      }
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      rollNumber: role === 'student' ? finalRollNumber : undefined,
      department: role === 'student' ? department : undefined,
      semester: role === 'student' ? semester : undefined,
      section: role === 'student' ? section : undefined,
      mobile: mobile || undefined
    });

    await user.save();
    console.log('✅ User created successfully:', { email, rollNumber: finalRollNumber });

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        semester: user.semester,
        section: user.section,
        mobile: user.mobile,
        rollNumber: user.rollNumber,
        isNewUser: user.isNewUser
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ 
        message: `${field} already exists. Please use a different ${field}.`
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err: any) => err.message);
      return res.status(400).json({ 
        message: messages.join(', ')
      });
    }
    
    res.status(500).json({ 
      message: 'Internal server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        semester: user.semester,
        section: user.section,
        mobile: user.mobile,
        rollNumber: user.rollNumber,
        isNewUser: user.isNewUser,
        preferences: user.preferences
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        semester: user.semester,
        section: user.section,
        mobile: user.mobile,
        rollNumber: user.rollNumber,
        isNewUser: user.isNewUser,
        preferences: user.preferences
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, department, semester, preferences, isNewUser, rollNo, rollNumber, section, email, mobile } = req.body;
    
    console.log('Profile update request:', { name, department, semester, rollNo, rollNumber, section, email, mobile });
    
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (department) updateData.department = department;
    if (semester) updateData.semester = semester;
    if (section) updateData.section = section;
    if (rollNo) updateData.rollNo = rollNo;
    if (rollNumber) updateData.rollNumber = rollNumber;
    if (mobile) updateData.mobile = mobile;
    if (preferences) updateData.preferences = preferences;
    if (typeof isNewUser === 'boolean') updateData.isNewUser = isNewUser;

    console.log('Update data prepared:', updateData);

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('User updated successfully:', user.email);

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        semester: user.semester,
        section: user.section,
        rollNo: user.rollNo,
        rollNumber: user.rollNumber,
        mobile: user.mobile,
        isNewUser: user.isNewUser,
        preferences: user.preferences
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    res.status(500).json({ 
      error: 'Internal server error', 
      details: error.message,
      type: error.name 
    });
  }
});

// Request password reset
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if user exists or not (security best practice)
      return res.json({ 
        message: 'If an account with that email exists, a password reset link has been sent.' 
      });
    }

    // Generate reset token
    const resetToken = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET + user.password, // Include password to invalidate token if password changes
      { expiresIn: '1h' }
    );

    // Import email service
    const { sendPasswordResetEmail } = await import('../services/emailService.js');

    // Send email
    try {
      await sendPasswordResetEmail(user.email, resetToken, user.name);
      console.log('✅ Password reset email sent to:', user.email);
    } catch (emailError) {
      console.error('❌ Email send failed:', emailError);
      // Log token to console as fallback
      console.log('\n🔐 PASSWORD RESET TOKEN (Email failed to send):');
      console.log('Email:', user.email);
      console.log('Reset Link:', `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`);
      console.log('Token expires in 1 hour\n');
    }

    res.json({
      message: 'If an account with that email exists, a password reset link has been sent.'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Reset password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Decode token to get user ID
    let decoded;
    try {
      // First decode without verification to get user ID
      decoded = jwt.decode(token);
      if (!decoded || !decoded.id) {
        return res.status(400).json({ message: 'Invalid or expired reset token' });
      }
    } catch (error) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    // Find user
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    // Verify token with user's current password
    try {
      jwt.verify(token, process.env.JWT_SECRET + user.password);
    } catch (error) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    // Hash new password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    user.password = hashedPassword;
    await user.save();

    console.log('✅ Password reset successful for:', user.email);

    res.json({
      message: 'Password has been reset successfully. You can now login with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
