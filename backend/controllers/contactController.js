
import {
  getResendClient,
  getReceiverEmail,
  getSenderEmail,
  isAutoReplyEnabled,
  isEmailConfigured,
} from '../config/mail.js';

import {
  buildContactEmail,
  buildVisitorAutoReplyEmail,
  sanitizeHeader,
} from '../utils/emailTemplate.js';

function logEmailError(context, error) {
  console.error(`${context}:`, {
    name: error?.name || 'EMAIL_ERROR',
    message: error?.message || 'Unknown email error',
    statusCode: error?.statusCode || 'N/A',
    error: error?.error || undefined,
  });
}

async function sendEmail(resend, emailData) {
  const { data, error } = await resend.emails.send(emailData);

  if (error) {
    throw error;
  }

  if (!data?.id) {
    throw new Error('Email provider did not return an email ID.');
  }

  return data;
}

export async function sendContactEmail(req, res) {
  if (!isEmailConfigured()) {
    console.warn('Resend email configuration is incomplete.');

    return res.status(503).json({
      success: false,
      code: 'EMAIL_NOT_CONFIGURED',
      message: 'Unable to send your message right now. Please try again later.',
    });
  }

  const { name, email, subject, message } = req.validatedContact;

  const receiverEmail = getReceiverEmail();
  const senderEmail = getSenderEmail();
  const visitorEmail = sanitizeHeader(email);

  const resend = getResendClient();

  // EMAIL 1: Admin notification
  const adminEmail = buildContactEmail({
    name,
    email,
    subject,
    message,
  });

  try {
    await sendEmail(resend, {
      from: senderEmail,
      to: [receiverEmail],
      replyTo: visitorEmail,
      subject: adminEmail.mailSubject,
      text: adminEmail.text,
      html: adminEmail.html,
    });
  } catch (error) {
    logEmailError('Admin notification email failed', error);

    return res.status(500).json({
      success: false,
      code: 'ADMIN_EMAIL_DELIVERY_FAILED',
      message: 'Unable to send your message right now. Please try again later.',
    });
  }

  // EMAIL 2: Visitor auto-reply
  let autoReplyStatus = 'disabled';

  if (isAutoReplyEnabled()) {
    const autoReplyEmail = buildVisitorAutoReplyEmail({
      name,
      subject,
      message,
    });

    try {
      await sendEmail(resend, {
        from: senderEmail,
        to: [visitorEmail],
        replyTo: receiverEmail,
        subject: autoReplyEmail.mailSubject,
        text: autoReplyEmail.text,
        html: autoReplyEmail.html,
      });

      autoReplyStatus = 'sent';
    } catch (error) {
      autoReplyStatus = 'failed';
      logEmailError('Visitor auto-reply email failed', error);
    }
  }

  return res.status(200).json({
    success: true,
    message: "Your message has been sent successfully! I'll get back to you soon.",
    autoReply: autoReplyStatus,
  });
}
