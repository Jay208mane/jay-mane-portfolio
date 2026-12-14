import {
  createTransporter,
  getReceiverEmail,
  isAutoReplyEnabled,
  isEmailConfigured,
} from '../config/mail.js';
import {
  buildContactEmail,
  buildVisitorAutoReplyEmail,
  sanitizeHeader,
} from '../utils/emailTemplate.js';

function logSmtpError(context, error) {
  const code = error?.code || 'SMTP_ERROR';
  const command = error?.command || 'UNKNOWN';
  const responseCode = error?.responseCode || 'N/A';

  console.error(
    `${context} [code=${code}, command=${command}, responseCode=${responseCode}]`
  );

  if (code === 'EAUTH' || responseCode === 535) {
    console.error(
      'SMTP authentication rejected. Verify EMAIL_USER and ensure EMAIL_PASS in backend/.env is a 16-character Google App Password (not your regular Gmail password).'
    );
  }
}

export async function sendContactEmail(req, res) {
  if (!isEmailConfigured()) {
    console.warn('Contact request received, but SMTP credentials are not configured.');
    return res.status(503).json({
      success: false,
      code: 'EMAIL_NOT_CONFIGURED',
      message: 'Unable to send your message right now. Please try again later.',
    });
  }

  const { name, email, subject, message } = req.validatedContact;
  const senderEmail = (process.env.EMAIL_USER || '').trim();
  const receiverEmail = getReceiverEmail();
  const visitorEmail = sanitizeHeader(email);
  const transporter = createTransporter();

  // EMAIL 1: Admin notification (required for submission success)
  const adminEmail = buildContactEmail({ name, email, subject, message });

  try {
    await transporter.sendMail({
      from: `"Jay Deepak Mane Portfolio" <${senderEmail}>`,
      to: receiverEmail,
      replyTo: visitorEmail,
      subject: adminEmail.mailSubject,
      text: adminEmail.text,
      html: adminEmail.html,
    });
  } catch (error) {
    logSmtpError('Admin notification email failed', error);
    return res.status(500).json({
      success: false,
      code: 'ADMIN_EMAIL_DELIVERY_FAILED',
      message: 'Unable to send your message right now. Please try again later.',
    });
  }

  // EMAIL 2: Visitor auto-reply (only when AUTO_REPLY_ENABLED=true; failure handled gracefully)
  let autoReplyStatus = 'disabled';

  if (isAutoReplyEnabled()) {
    const autoReplyEmail = buildVisitorAutoReplyEmail({ name, subject, message });

    try {
      await transporter.sendMail({
        from: `"Jay Deepak Mane" <${senderEmail}>`,
        to: visitorEmail,
        replyTo: receiverEmail,
        subject: autoReplyEmail.mailSubject,
        text: autoReplyEmail.text,
        html: autoReplyEmail.html,
      });
      autoReplyStatus = 'sent';
    } catch (error) {
      autoReplyStatus = 'failed';
      logSmtpError('Visitor auto-reply email failed', error);
    }
  }

  return res.status(200).json({
    success: true,
    message: "Your message has been sent successfully! I'll get back to you soon.",
    autoReply: autoReplyStatus,
  });
}
