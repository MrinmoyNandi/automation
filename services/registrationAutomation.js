const { generateStudentQr } = require('./qrService');
const { sendStudentRegistrationEmail } = require('./emailService');

/**
 * Generate a QR scanner for a newly saved student and send an automated email.
 */
async function runStudentRegistrationAutomation(student) {
  const qr = await generateStudentQr(student);

  let emailResult;
  try {
    emailResult = await sendStudentRegistrationEmail(student, qr.buffer);
  } catch (err) {
    console.error(`[automation] Failed to send email to ${student.email}:`, err);
    emailResult = { sent: false, error: err.message };
  }

  return {
    qrCodeDataUrl: qr.dataUrl,
    email: emailResult,
  };
}

module.exports = {
  runStudentRegistrationAutomation,
};
