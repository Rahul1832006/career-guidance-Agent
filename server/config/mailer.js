const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${process.env.APP_NAME || 'Career Guidance Agent'}" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      text: text || '',
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending failed:', error.message);
    throw new Error(`Email sending failed: ${error.message}`);
  }
};

// Email templates
const emailTemplates = {
  verifyEmail: (name, verificationUrl) => ({
    subject: 'Verify Your Email - Career Guidance Agent',
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0;">
        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🎯 Career Guidance Agent</h1>
            <p style="color: rgba(255,255,255,0.8); margin-top: 8px;">AI-Powered Career Advisor</p>
          </div>
          <div style="padding: 40px;">
            <h2 style="color: #333; margin-top: 0;">Hello, ${name}! 👋</h2>
            <p style="color: #666; line-height: 1.6;">Welcome to Career Guidance Agent. Please verify your email address to get started on your career journey.</p>
            <div style="text-align: center; margin: 32px 0;">
              <a href="${verificationUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: bold;">Verify Email Address</a>
            </div>
            <p style="color: #999; font-size: 14px;">This link expires in 24 hours. If you didn't create an account, please ignore this email.</p>
          </div>
          <div style="background: #f8f9fa; padding: 20px; text-align: center; color: #999; font-size: 12px;">
            © ${new Date().getFullYear()} Career Guidance Agent. All rights reserved.
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  resetPassword: (name, resetUrl) => ({
    subject: 'Reset Your Password - Career Guidance Agent',
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0;">
        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
          <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 40px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🔐 Password Reset</h1>
          </div>
          <div style="padding: 40px;">
            <h2 style="color: #333; margin-top: 0;">Hello, ${name}!</h2>
            <p style="color: #666; line-height: 1.6;">We received a request to reset your password. Click the button below to create a new password.</p>
            <div style="text-align: center; margin: 32px 0;">
              <a href="${resetUrl}" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: bold;">Reset Password</a>
            </div>
            <p style="color: #999; font-size: 14px;">This link expires in 10 minutes. If you didn't request a password reset, please ignore this email and your password will remain unchanged.</p>
          </div>
          <div style="background: #f8f9fa; padding: 20px; text-align: center; color: #999; font-size: 12px;">
            © ${new Date().getFullYear()} Career Guidance Agent. All rights reserved.
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  welcomeEmail: (name) => ({
    subject: 'Welcome to Career Guidance Agent! 🎉',
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0;">
        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
          <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 40px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🎯 Welcome Aboard!</h1>
          </div>
          <div style="padding: 40px;">
            <h2 style="color: #333; margin-top: 0;">Congratulations, ${name}! 🎉</h2>
            <p style="color: #666; line-height: 1.6;">Your account has been verified. You're now ready to explore your career path with AI-powered guidance.</p>
            <h3 style="color: #444;">Here's what you can do:</h3>
            <ul style="color: #666; line-height: 2;">
              <li>🤖 Get AI-powered career recommendations</li>
              <li>📊 Take career assessments</li>
              <li>📄 Analyze and build your resume</li>
              <li>🗺️ Create personalized learning roadmaps</li>
              <li>💼 Find job and internship opportunities</li>
            </ul>
          </div>
          <div style="background: #f8f9fa; padding: 20px; text-align: center; color: #999; font-size: 12px;">
            © ${new Date().getFullYear()} Career Guidance Agent. All rights reserved.
          </div>
        </div>
      </body>
      </html>
    `,
  }),
};

module.exports = { sendEmail, emailTemplates };
