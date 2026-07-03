import nodemailer from "nodemailer";

let transporter;

/**
 * Configure and fetch the Nodemailer transporter dynamically.
 * Fallback to Ethereal mock account if SMTP env credentials are not fully configured.
 */
export const getTransporter = async () => {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    console.log(`Configuring Nodemailer with custom SMTP Host: ${host}`);
    transporter = nodemailer.createTransport({
      host,
      port: Number(port) || 587,
      secure: Number(port) === 465,
      auth: {
        user,
        pass,
      },
    });
  } else {
    console.log("No custom SMTP credentials found. Creating an Ethereal test account...");
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log("Ethereal Test Account successfully created!");
    console.log(`User: ${testAccount.user}`);
    console.log(`Password: ${testAccount.pass}`);
  }
  return transporter;
};

/**
 * Send interview invitation email to shortlisted candidate
 */
export const sendInterviewEmail = async ({
  candidateName,
  candidateEmail,
  jobTitle,
  date,
  time,
  mode,
  meetingLink,
  officeAddress,
  notes,
  recruiterName,
  recruiterEmail,
}) => {
  const currentTransporter = await getTransporter();
  const companyName = process.env.COMPANY_NAME || "TechCorp";
  const currentYear = new Date().getFullYear();

  // Create email subject
  const subject = "Interview Invitation";

  // Build mode details HTML
  let modeDetailsHtml = "";
  if (mode === "Online") {
    modeDetailsHtml = `
      <div style="margin-bottom: 12px; font-size: 15px;">
        <span style="font-weight: 700; width: 130px; color: #475569; display: inline-block;">Meeting Link:</span>
        <span style="color: #0f172a;"><a href="${meetingLink}" target="_blank" style="color: #2563eb; text-decoration: none; font-weight: 600;">${meetingLink}</a></span>
      </div>
    `;
  } else {
    modeDetailsHtml = `
      <div style="margin-bottom: 12px; font-size: 15px;">
        <span style="font-weight: 700; width: 130px; color: #475569; display: inline-block;">Office Address:</span>
        <span style="color: #0f172a; font-weight: 500;">${officeAddress}</span>
      </div>
    `;
  }

  // Build notes HTML
  const notesHtml = notes
    ? `
      <div style="margin-top: 25px; padding: 15px; background-color: #f8fafc; border-left: 4px solid #94a3b8; border-radius: 4px;">
        <h4 style="margin: 0 0 8px 0; color: #334155; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em;">Additional Notes:</h4>
        <p style="margin: 0; color: #475569; font-style: italic; font-size: 14px; line-height: 1.5;">${notes}</p>
      </div>
    `
    : "";

  // Action button HTML (only for Online mode)
  const actionButtonHtml = mode === "Online"
    ? `
      <div style="text-align: center; margin-top: 25px; margin-bottom: 15px;">
        <a href="${meetingLink}" target="_blank" style="background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 700; display: inline-block;">Join Interview Meeting</a>
      </div>
    `
    : "";

  // Construct full HTML email body
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Interview Invitation</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f1f5f9; color: #1e293b; margin: 0; padding: 0; -webkit-font-smoothing: antialiased;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f1f5f9; padding: 40px 10px;">
        <tr>
          <td align="center">
            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
              
              <!-- Brand Header Banner -->
              <tr>
                <td style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 40px 30px; text-align: center;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 800; letter-spacing: -0.025em;">Interview Invitation</h1>
                  <p style="margin: 8px 0 0 0; color: #bfdbfe; font-size: 14px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em;">${companyName} Applicant Tracking</p>
                </td>
              </tr>
              
              <!-- Content Body -->
              <tr>
                <td style="padding: 40px 35px; background-color: #ffffff;">
                  <h2 style="margin: 0 0 16px 0; color: #0f172a; font-size: 20px; font-weight: 700;">Dear ${candidateName},</h2>
                  <p style="margin: 0 0 24px 0; color: #475569; font-size: 16px; line-height: 1.6;">
                    Congratulations! We are pleased to inform you that you have been shortlisted for the <strong>${jobTitle}</strong> position. 
                    We were highly impressed by your qualifications and would love to invite you for an interview to learn more about you.
                  </p>
                  
                  <!-- Interview Detail Card -->
                  <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 5px solid #2563eb; border-radius: 10px; padding: 25px; margin-bottom: 24px;">
                    <h3 style="margin: 0 0 15px 0; color: #1e293b; font-size: 16px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.025em;">Interview Details</h3>
                    
                    <div style="margin-bottom: 12px; font-size: 15px;">
                      <span style="font-weight: 700; width: 130px; color: #475569; display: inline-block;">Date:</span>
                      <span style="color: #0f172a; font-weight: 600;">${date}</span>
                    </div>
                    
                    <div style="margin-bottom: 12px; font-size: 15px;">
                      <span style="font-weight: 700; width: 130px; color: #475569; display: inline-block;">Time:</span>
                      <span style="color: #0f172a; font-weight: 600;">${time}</span>
                    </div>
                    
                    <div style="margin-bottom: 12px; font-size: 15px;">
                      <span style="font-weight: 700; width: 130px; color: #475569; display: inline-block;">Mode:</span>
                      <span style="color: #0f172a; font-weight: 600;">${mode}</span>
                    </div>
                    
                    ${modeDetailsHtml}
                  </div>
                  
                  ${actionButtonHtml}
                  ${notesHtml}
                  
                  <p style="margin: 30px 0 0 0; color: #475569; font-size: 16px; line-height: 1.6;">
                    If you have any questions or need to reschedule, please reply directly to this email.
                  </p>
                  
                  <p style="margin: 25px 0 0 0; color: #475569; font-size: 16px; line-height: 1.6;">
                    Best regards,<br>
                    <strong style="color: #0f172a;">${recruiterName || "The Hiring Team"}</strong><br>
                    <span style="color: #64748b; font-size: 14px;">Careers & Recruitment at ${companyName}</span>
                  </p>
                </td>
              </tr>
              
              <!-- Footer Area -->
              <tr>
                <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 25px 35px; text-align: center; color: #64748b; font-size: 12px; line-height: 1.6;">
                  <p style="margin: 0 0 8px 0; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #475569;">${companyName} Career Services</p>
                  <p style="margin: 0 0 8px 0;">This email was sent to ${candidateEmail} regarding your application for the ${jobTitle} role.</p>
                  <p style="margin: 0;">&copy; ${currentYear} ${companyName}. All rights reserved.</p>
                </td>
              </tr>
              
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const senderUser = process.env.SMTP_USER || (currentTransporter.options?.auth?.user || "careers@techcorp.com");

  const mailOptions = {
    from: `"${companyName} Careers" <${senderUser}>`,
    to: candidateEmail,
    replyTo: recruiterEmail || senderUser,
    subject,
    html: htmlContent,
  };

  const info = await currentTransporter.sendMail(mailOptions);
  console.log(`Email successfully sent: ${info.messageId}`);

  // If using Ethereal fallback, log URL for viewing in browser
  const testUrl = nodemailer.getTestMessageUrl(info);
  if (testUrl) {
    console.log(`[Ethereal Mock Email Service] Preview URL: ${testUrl}`);
  }

  return { info, testUrl };
};
