import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.example.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || 'user@example.com',
    pass: process.env.SMTP_PASS || 'password',
  },
});

export const sendOTP = async (to: string, otp: string) => {
  try {
    const info = await transporter.sendMail({
      from: '"ZKQSecureAuth Auth" <noreply@zkqsecureauth.com>',
      to,
      subject: 'Your ZKQSecureAuth Login OTP',
      text: `Your One-Time Password is: ${otp}. It will expire in 5 minutes.`,
      html: `<b>Your One-Time Password is: ${otp}</b><br>It will expire in 5 minutes.`,
    });
    console.log('OTP Email sent: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending OTP Email:', error);
    return false;
  }
};
