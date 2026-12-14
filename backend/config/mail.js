
import { Resend } from 'resend';

export function isEmailConfigured() {
  return Boolean(
    process.env.RESEND_API_KEY?.trim() &&
    process.env.RESEND_FROM_EMAIL?.trim() &&
    process.env.RECEIVER_EMAIL?.trim()
  );
}

export function getReceiverEmail() {
  return (process.env.RECEIVER_EMAIL || '').trim();
}

export function getSenderEmail() {
  return (process.env.RESEND_FROM_EMAIL || '').trim();
}

export function isAutoReplyEnabled() {
  return (
    String(process.env.AUTO_REPLY_ENABLED || 'false')
      .trim()
      .toLowerCase() === 'true'
  );
}

export function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured.');
  }

  return new Resend(apiKey);
}
