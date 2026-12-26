import nodemailer, { Transporter, SendMailOptions } from 'nodemailer';
import path from 'path';
import fs from 'fs';

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  const user = process.env.GMAIL_USER || process.env.SMTP_USER;
  const pass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;

  if (!user || !pass || user.includes('your_email')) {
    throw new Error('Gmail SMTP credentials not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD in backend/.env');
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '465', 10),
      secure: process.env.SMTP_SECURE === 'false' ? false : true,
      auth: { user, pass },
    });
  }

  return transporter;
}

export async function sendOtpEmail(toEmail: string, otp: string): Promise<void> {
  const mailTransporter = getTransporter();

  // Find logo path
  const logoPath = path.resolve(__dirname, '../../../ServHub.png');
  const hasLogo = fs.existsSync(logoPath);

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your ServHub Verification Code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f7f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f7f6; padding: 40px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 520px; background-color: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          
          <!-- Dark Green Header (#1E2E23) -->
          <tr>
            <td style="background-color: #1E2E23; padding: 36px 24px; text-align: center;">
              ${hasLogo ? '<img src="cid:servhub-logo" alt="ServHub" width="70" height="70" style="display: block; margin: 0 auto 12px auto; object-fit: contain;" />' : ''}
              <h1 style="margin: 0; font-size: 28px; font-weight: 900; color: #ffffff; letter-spacing: -0.5px;">
                <span style="color: #0066FF;">Serv</span><span style="color: #00C853;">Hub</span>
              </h1>
              <p style="margin: 6px 0 0 0; color: #8fa895; font-size: 11px; text-transform: uppercase; letter-spacing: 2.5px; font-weight: 700;">
                Find. Book. Fix.
              </p>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 40px 32px; text-align: center;">
              <h2 style="margin: 0 0 12px 0; color: #0f172a; font-size: 22px; font-weight: 800;">
                Verify Your Identity
              </h2>
              <p style="margin: 0 0 28px 0; color: #64748b; font-size: 14px; line-height: 22px;">
                Please use the 6-digit verification code below to securely log into your ServHub account.
              </p>
              
              <!-- 6-digit OTP Box -->
              <div style="background-color: #f8fafc; border: 2px dashed #0066FF; border-radius: 14px; padding: 22px 28px; display: inline-block; margin-bottom: 28px;">
                <span style="font-family: 'SF Mono', Consolas, Monaco, monospace; font-size: 38px; font-weight: 900; letter-spacing: 8px; color: #0B2545; display: inline-block;">
                  ${otp}
                </span>
              </div>

              <!-- Security Warning -->
              <div style="background-color: #fef2f2; border: 1px solid #fee2e2; border-radius: 12px; padding: 12px 16px; margin-bottom: 24px;">
                <p style="margin: 0; color: #dc2626; font-size: 13px; font-weight: 700;">
                  ⏳ Valid for 5 minutes only
                </p>
                <p style="margin: 4px 0 0 0; color: #991b1b; font-size: 12px;">
                  Do not share this code with anyone. ServHub representatives will never ask for your OTP.
                </p>
              </div>

              <p style="margin: 0; color: #94a3b8; font-size: 12px; line-height: 18px;">
                If you did not request this email, please safely disregard it.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 24px; text-align: center;">
              <p style="margin: 0; color: #94a3b8; font-size: 11px; font-weight: 500;">
                © ${new Date().getFullYear()} ServHub · Find. Book. Fix. · Perundurai, Tamil Nadu
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const mailOptions: SendMailOptions = {
    from: process.env.SMTP_FROM || `"ServHub - Find. Book. Fix." <${process.env.GMAIL_USER || process.env.SMTP_USER}>`,
    to: toEmail,
    subject: `${otp} is your ServHub verification code`,
    text: `Your ServHub verification code is: ${otp}\n\nThis code will expire in 5 minutes.\n\nServHub - Find. Book. Fix.`,
    html,
    attachments: hasLogo
      ? [
          {
            filename: 'ServHub.png',
            path: logoPath,
            cid: 'servhub-logo',
          },
        ]
      : [],
  };

  await mailTransporter.sendMail(mailOptions);
}
