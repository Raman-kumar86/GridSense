import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Create Transporter
// Ideally use environment variables. For now, we'll log if they are missing.
const transporter = nodemailer.createTransport({
  service: "gmail", // Or use 'host', 'port' for other providers
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // App Password, not login password
  },
});

// Helper to wrap HTML in a nice template
const wrapTemplate = (title, bodyContent) => `
  <div style="font-family: 'Courier New', monospace; background-color: #050505; color: #e0e0e0; padding: 20px; border: 1px solid #333;">
    <div style="text-align: center; margin-bottom: 20px;">
       <h1 style="color: #00E676; margin: 0;">⚡ GridSense</h1>
       <p style="color: #666; font-size: 12px; margin-top: 5px;">POWER SUPPLY DASHBOARD</p>
    </div>
    <div style="background-color: #111; padding: 20px; border-radius: 8px; border: 1px solid #222;">
      <h2 style="color: #fff; margin-top: 0;">${title}</h2>
      ${bodyContent}
    </div>
    <div style="text-align: center; margin-top: 20px; color: #444; font-size: 10px;">
      &copy; ${new Date().getFullYear()} GridSense Systems. Automated Notification.
    </div>
  </div>
`;

/**
 * Send Welcome Email
 */
export const sendWelcomeEmail = async (toEmail, name) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("⚠️ Email credentials missing. Skipping Welcome Email.");
    return;
  }

  const html = wrapTemplate(
    "Welcome to the Grid!",
    `
    <p>Hello <strong style="color: #00E676;">${name || "User"}</strong>,</p>
    <p>Your account has been successfully created. You now have access to the GridSense telemetry dashboard.</p>
    
    <div style="margin: 20px 0; padding: 15px; background: #002200; border-left: 4px solid #00E676; color: #fff;">
       <strong>Access Level:</strong> OPERATOR<br/>
       <strong>Status:</strong> ACTIVE
    </div>

    <p>Please log in to initialize your session.</p>
    <a href="http://localhost:5173/login" style="display: inline-block; background: #00E676; color: #000; padding: 10px 20px; text-decoration: none; font-weight: bold; border-radius: 4px; margin-top: 10px;">GO TO DASHBOARD</a>
    `
  );

  try {
    await transporter.sendMail({
      from: '"GridSense Security" <' + process.env.EMAIL_USER + ">",
      to: toEmail,
      subject: "Welcome to GridSense - Access Granted",
      html,
    });
    console.log(`📧 Welcome email sent to ${toEmail}`);
  } catch (error) {
    console.error("❌ Error sending welcome email:", error);
  }
};

/**
 * Send Login Alert
 */
export const sendLoginAlert = async (toEmail, name) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("⚠️ Email credentials missing. Skipping Login Alert.");
    return;
  }

  const html = wrapTemplate(
    "New Login Detected",
    `
    <p>Hello <strong style="color: #00E676;">${name || "User"}</strong>,</p>
    <p>A new sign-in was detected on your GridSense account.</p>
    
    <div style="margin: 20px 0; padding: 15px; background: #221100; border-left: 4px solid #FFAB00; color: #fff;">
       <strong>Time:</strong> ${new Date().toLocaleString()}<br/>
       <strong>Device:</strong> Web Client
    </div>

    <p style="color: #888; font-size: 12px;">If this wasn't you, please contact admin immediately.</p>
    `
  );

  try {
    await transporter.sendMail({
      from: '"GridSense Security" <' + process.env.EMAIL_USER + ">",
      to: toEmail,
      subject: "Security Alert: New Login",
      html,
    });
    console.log(`📧 Login alert sent to ${toEmail}`);
  } catch (error) {
    console.error("❌ Error sending login alert:", error);
  }
};
