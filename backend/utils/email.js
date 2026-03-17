const nodemailer = require('nodemailer');
const { logger } = require('./logger');

const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST || 'smtp.gmail.com',
  port:   parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    await transporter.sendMail({
      from:    `"${process.env.FROM_NAME || 'Ride Raksha'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
      to, subject, html, text,
    });
    logger.info(`Email sent to ${to}`);
  } catch (err) {
    logger.error('Email send failed:', err.message);
    throw err;
  }
};

/* ── Email Templates ─────────────────────────────────────────── */
const emailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to Ride Raksha! 🚗',
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; background: #101010; color: #f0ede8; padding: 40px; border-radius: 8px;">
        <h1 style="color: #FF5E00; font-size: 32px; margin-bottom: 16px;">RIDE RAKSHA</h1>
        <h2 style="font-size: 20px; margin-bottom: 12px;">Welcome, ${name}! 👋</h2>
        <p style="color: #a8a49e; line-height: 1.6;">Your account is ready. Start booking verified mechanics near you — 24/7, on demand.</p>
        <a href="${process.env.CLIENT_URL}" style="display: inline-block; margin-top: 24px; padding: 12px 28px; background: #FF5E00; color: white; border-radius: 4px; text-decoration: none; font-weight: 600;">Book Now →</a>
      </div>`,
  }),

  bookingConfirmed: (name, bookingId, service) => ({
    subject: `Booking Confirmed #${bookingId} - Ride Raksha`,
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; background: #101010; color: #f0ede8; padding: 40px; border-radius: 8px;">
        <h1 style="color: #FF5E00;">RIDE RAKSHA</h1>
        <h2>Booking Confirmed ✓</h2>
        <p style="color: #a8a49e;">Hi ${name}, your ${service} booking <strong>#${bookingId}</strong> has been confirmed. A mechanic is being assigned to you.</p>
      </div>`,
  }),

  passwordReset: (resetUrl) => ({
    subject: 'Password Reset - Ride Raksha',
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; background: #101010; color: #f0ede8; padding: 40px; border-radius: 8px;">
        <h1 style="color: #FF5E00;">RIDE RAKSHA</h1>
        <h2>Reset Your Password</h2>
        <p style="color: #a8a49e;">Click the button below to reset your password. This link expires in 10 minutes.</p>
        <a href="${resetUrl}" style="display: inline-block; margin-top: 24px; padding: 12px 28px; background: #FF5E00; color: white; border-radius: 4px; text-decoration: none;">Reset Password →</a>
        <p style="color: #5a5750; font-size: 12px; margin-top: 16px;">If you didn't request this, ignore this email.</p>
      </div>`,
  }),
};

module.exports = { sendEmail, emailTemplates };
