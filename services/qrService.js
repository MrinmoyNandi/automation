const QRCode = require('qrcode');

/**
 * Build the structured student details payload encoded into the QR scanner.
 */
function buildStudentQrPayload(student) {
  return {
    id: student.id,
    studentId: student.studentId,
    name: student.name,
    email: student.email,
    mobileNumber: student.mobileNumber,
    department: student.department,
    year: student.year,
    role: student.role,
  };
}

/**
 * Generate a QR code (PNG buffer and data URL) containing the student's details.
 */
async function generateStudentQr(student) {
  const payload = buildStudentQrPayload(student);
  const serialized = JSON.stringify(payload);

  const [buffer, dataUrl] = await Promise.all([
    QRCode.toBuffer(serialized, { type: 'png', width: 320, margin: 2 }),
    QRCode.toDataURL(serialized, { width: 320, margin: 2 }),
  ]);

  return { payload, buffer, dataUrl };
}

module.exports = {
  buildStudentQrPayload,
  generateStudentQr,
};
