import express from 'express';
import { auth, isAdmin } from '../middleware/auth.js';
import { sendBulkNotifications, sendEmail } from '../services/emailService.js';
import User from '../models/User.js';

const router = express.Router();

// Send alert email to specific users (Admin only)
router.post('/send-email', auth, isAdmin, async (req, res) => {
  try {
    const { subject, message, recipients, alertType, filters } = req.body;

    console.log('📧 Email notification request:', { 
      recipientCount: recipients?.length,
      alertType,
      filters 
    });

    if (!recipients || recipients.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No recipients specified' 
      });
    }

    // Send emails
    const alertData = {
      title: subject,
      message,
      type: alertType || 'general',
      targetDepartment: filters?.department,
      targetSemester: filters?.semester
    };

    const results = await sendBulkNotifications(recipients, alertData);

    console.log('✅ Bulk email results:', results);

    res.json({
      success: true,
      message: `Email sent to ${results.sent} out of ${results.total} recipients`,
      sentCount: results.sent,
      failedCount: results.failed,
      errors: results.errors
    });
  } catch (error) {
    console.error('❌ Email send error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send emails',
      error: error.message
    });
  }
});

// Send email to specific user IDs (Admin only)
router.post('/send-to-users', auth, isAdmin, async (req, res) => {
  try {
    const { userIds, subject, message } = req.body;

    if (!userIds || userIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No user IDs specified'
      });
    }

    // Fetch users
    const users = await User.find({ _id: { $in: userIds } }).select('name email');
    
    const recipients = users.map(user => ({
      name: user.name,
      email: user.email
    }));

    const alertData = {
      title: subject,
      message,
      type: 'general'
    };

    const results = await sendBulkNotifications(recipients, alertData);

    res.json({
      success: true,
      message: `Email sent to ${results.sent} out of ${results.total} recipients`,
      sentCount: results.sent,
      failedCount: results.failed
    });
  } catch (error) {
    console.error('❌ Email send error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send emails',
      error: error.message
    });
  }
});

// Send test email (Admin only)
router.post('/test-email', auth, isAdmin, async (req, res) => {
  try {
    const { recipientEmail } = req.body;

    const testEmail = recipientEmail || req.user.email;

    await sendEmail({
      to: testEmail,
      subject: '✅ Test Email - Elective Selection System',
      html: '<h1>Email Configuration Successful!</h1><p>Your email service is working correctly.</p>',
      text: 'Email Configuration Successful! Your email service is working correctly.'
    });

    res.json({
      success: true,
      message: `Test email sent successfully to ${testEmail}`
    });
  } catch (error) {
    console.error('❌ Test email error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send test email',
      error: error.message
    });
  }
});

export default router;
