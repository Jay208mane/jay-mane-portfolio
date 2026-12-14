import nodemailer from 'nodemailer';

const PLACEHOLDER_VALUES = new Set([
  '',
  'your_email@gmail.com',
  'your_gmail@gmail.com',
  'your_app_password',
  '12 digit pasword',
  'same as above',
  'my password in .env',
]);

export function isEmailConfigured() {
  const user = (process.env.EMAIL_USER || '').trim();
  const pass = (process.env.EMAIL_PASS || '').trim();
  const host = (process.env.EMAIL_HOST || 'smtp.gmail.com').trim();

  if (!host || !user || !pass) return false;
  if (
    PLACEHOLDER_VALUES.has(user.toLowerCase()) ||
    PLACEHOLDER_VALUES.has(pass.toLowerCase())
  ) {
    return false;
  }
  return true;
}

export function getReceiverEmail() {
  const receiver = (process.env.RECEIVER_EMAIL || '').trim();
  const fallback = (process.env.EMAIL_USER || '').trim();
  return receiver || fallback;
}

export function isAutoReplyEnabled() {
  return String(process.env.AUTO_REPLY_ENABLED || 'false').trim().toLowerCase() === 'true';
}

export function createTransporter() {
  const parsedPort = Number.parseInt(process.env.EMAIL_PORT || '465', 10);
  const port = Number.isNaN(parsedPort) ? 465 : parsedPort;
  const secure = process.env.EMAIL_SECURE === undefined
    ? port === 465
    : String(process.env.EMAIL_SECURE).toLowerCase() === 'true';
  const host = (process.env.EMAIL_HOST || 'smtp.gmail.com').trim();
  const user = (process.env.EMAIL_USER || '').trim();
  let pass = (process.env.EMAIL_PASS || '').trim();

  // Google App Passwords are often copied with spaces (e.g. "abcd efgh ijkl mnop")
  if (host.includes('gmail.com') && /^[a-zA-Z]{4}(\s+[a-zA-Z]{4}){3}$/.test(pass)) {
    pass = pass.replace(/\s+/g, '');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}
