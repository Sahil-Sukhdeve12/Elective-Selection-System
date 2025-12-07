import nodemailer from 'nodemailer';

// Create email transporter
const createTransporter = () => {
  // Check if email is configured
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    console.warn('⚠️  Email service not configured. Emails will be logged to console only.');
    return null;
  }

  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
};

// Send email function
export const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();

  // If email not configured, log to console instead
  if (!transporter) {
    console.log('\n📧 ============ EMAIL (NOT SENT - NO CONFIG) ============');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('Message:', text || html);
    console.log('=======================================================\n');
    return { success: true, message: 'Email logged to console (email not configured)' };
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || `"Elective System" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error);
    // Log to console as fallback
    console.log('\n📧 ============ EMAIL (FALLBACK) ============');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('Message:', text || html);
    console.log('===========================================\n');
    throw error;
  }
};

// Send password reset email
export const sendPasswordResetEmail = async (email, resetToken, userName) => {
  const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
        .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 5px 5px; }
        .button { display: inline-block; padding: 12px 30px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #6b7280; }
        .code { background-color: #e5e7eb; padding: 10px; border-radius: 5px; font-family: monospace; font-size: 18px; letter-spacing: 2px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 Password Reset Request</h1>
        </div>
        <div class="content">
          <p>Hello ${userName},</p>
          <p>We received a request to reset your password for your Elective Selection System account.</p>
          <p>Click the button below to reset your password:</p>
          <p style="text-align: center;">
            <a href="${resetLink}" class="button">Reset Password</a>
          </p>
          <p>Or copy and paste this link into your browser:</p>
          <p class="code">${resetLink}</p>
          <p><strong>This link will expire in 1 hour.</strong></p>
          <p>If you didn't request this password reset, please ignore this email. Your password will remain unchanged.</p>
          <p>Best regards,<br>Elective Selection System Team</p>
        </div>
        <div class="footer">
          <p>This is an automated message, please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Password Reset Request
    
    Hello ${userName},
    
    We received a request to reset your password for your Elective Selection System account.
    
    Click the link below to reset your password:
    ${resetLink}
    
    This link will expire in 1 hour.
    
    If you didn't request this password reset, please ignore this email.
    
    Best regards,
    Elective Selection System Team
  `;

  return await sendEmail({
    to: email,
    subject: '🔐 Password Reset Request - Elective Selection System',
    html,
    text,
  });
};

// Send elective notification email
export const sendElectiveNotification = async (email, userName, alertData) => {
  const typeEmoji = {
    'general': '📢',
    'elective_reminder': '⏰',
    'deadline': '🚨'
  };

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
        .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 5px 5px; }
        .alert-type { display: inline-block; padding: 5px 15px; background-color: #dbeafe; color: #1e40af; border-radius: 15px; font-size: 14px; margin-bottom: 15px; }
        .message { background-color: white; padding: 20px; border-left: 4px solid #2563eb; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #6b7280; }
        .button { display: inline-block; padding: 12px 30px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${typeEmoji[alertData.type] || '📢'} ${alertData.title}</h1>
        </div>
        <div class="content">
          <p>Hello ${userName},</p>
          <span class="alert-type">${alertData.type.replace('_', ' ').toUpperCase()}</span>
          <div class="message">
            <p>${alertData.message}</p>
          </div>
          ${alertData.targetDepartment ? `<p><strong>Department:</strong> ${alertData.targetDepartment}</p>` : ''}
          ${alertData.targetSemester ? `<p><strong>Semester:</strong> ${alertData.targetSemester}</p>` : ''}
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL}/electives" class="button">View Electives</a>
          </p>
          <p>Best regards,<br>Elective Selection System Team</p>
        </div>
        <div class="footer">
          <p>This is an automated notification from Elective Selection System.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    ${alertData.title}
    
    Hello ${userName},
    
    ${alertData.message}
    
    ${alertData.targetDepartment ? `Department: ${alertData.targetDepartment}` : ''}
    ${alertData.targetSemester ? `Semester: ${alertData.targetSemester}` : ''}
    
    Visit ${process.env.FRONTEND_URL}/electives to view electives.
    
    Best regards,
    Elective Selection System Team
  `;

  return await sendEmail({
    to: email,
    subject: `${typeEmoji[alertData.type] || '📢'} ${alertData.title}`,
    html,
    text,
  });
};

// Send bulk notifications
export const sendBulkNotifications = async (recipients, alertData) => {
  const results = {
    total: recipients.length,
    sent: 0,
    failed: 0,
    errors: []
  };

  for (const recipient of recipients) {
    try {
      await sendElectiveNotification(recipient.email, recipient.name, alertData);
      results.sent++;
    } catch (error) {
      results.failed++;
      results.errors.push({
        email: recipient.email,
        error: error.message
      });
    }
  }

  return results;
};

export default {
  sendEmail,
  sendPasswordResetEmail,
  sendElectiveNotification,
  sendBulkNotifications
};
