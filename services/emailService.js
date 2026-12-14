const nodemailer = require('nodemailer');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT) || 587;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function buildEmailHtml(student) {
  const rows = [
    ['Name', student.name],
    ['Student ID', student.studentId || '-'],
    ['Email', student.email],
    ['Mobile Number', student.mobileNumber || '-'],
    ['Department', student.department || '-'],
    ['Year', student.year || '-'],
  ];

  const tableRows = rows
    .map(
      ([label, val]) =>
        `<tr><td style="padding:6px 12px;font-weight:600;border:1px solid #ddd;">${escapeHtml(
          label
        )}</td><td style="padding:6px 12px;border:1px solid #ddd;">${escapeHtml(
          val
        )}</td></tr>`
    )
    .join('');

  return `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#222;">
      <h2>Registration Confirmed</h2>
      <p>Hi ${escapeHtml(student.name)},</p>
      <p>Your registration is complete. Here are your submitted details:</p>
      <table style="border-collapse:collapse;width:100%;margin:16px 0;">
        ${tableRows}
      </table>
      <p>Your personal QR code (containing all your details):</p>
      <p><img src="cid:student-qr" alt="Student QR Code" style="width:220px;height:220px;" /></p>
    </div>
  `;
}

/**
 * Send an automated registration email with the QR code to the student's email.
 */
async function sendStudentRegistrationEmail(student, qrBuffer) {
  if (!student.email) {
    return { sent: false, reason: 'Student email is missing.' };
  }

  if (!isSmtpConfigured()) {
    console.warn(
      `[automation] Skipping email to ${student.email}: SMTP_HOST/SMTP_USER/SMTP_PASS not configured.`
    );
    return { sent: false, reason: 'SMTP is not configured in .env.' };
  }

  const transporter = createTransporter();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const filename = `student-${student.studentId || student.id}-qr.png`;

  const info = await transporter.sendMail({
    from,
    to: student.email,
    subject: 'Registration Confirmed - Your Student QR Code',
    html: buildEmailHtml(student),
    attachments: [
      {
        filename,
        content: qrBuffer,
        cid: 'student-qr',
      },
    ],
  });

  return { sent: true, messageId: info.messageId, to: student.email };
}

module.exports = {
  isSmtpConfigured,
  sendStudentRegistrationEmail,
};
