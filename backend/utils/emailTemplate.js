export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHeader(value = '') {
  return String(value).replace(/[\r\n\0]+/g, ' ').trim();
}

export function buildContactEmail({ name, email, subject, message }) {
  const cleanSubject = sanitizeHeader(subject);
  const cleanName = sanitizeHeader(name);
  const cleanEmail = sanitizeHeader(email);

  const safeName = escapeHtml(cleanName);
  const safeEmail = escapeHtml(cleanEmail);
  const safeSubject = escapeHtml(cleanSubject);
  const safeMessageHtml = escapeHtml(message).replace(/\r?\n/g, '<br />');

  const mailSubject = `New Portfolio Enquiry – ${cleanSubject}`;

  const text = [
    'New message received from your portfolio.',
    '',
    `Name: ${cleanName}`,
    `Email: ${cleanEmail}`,
    `Subject: ${cleanSubject}`,
    '',
    'Message:',
    message,
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeSubject}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#070B14;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#F8FAFC;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#070B14;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background-color:#101827;border:1px solid #1E293B;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="height:4px;background:linear-gradient(90deg,#00D4FF,#8B5CF6);"></td>
            </tr>
            <tr>
              <td style="padding:28px 28px 16px 28px;">
                <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:#00D4FF;">
                  Portfolio Contact Notification
                </p>
                <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;color:#F8FAFC;">
                  New message received from your portfolio.
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 28px 24px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0B1220;border:1px solid #1E293B;border-radius:12px;">
                  <tr>
                    <td style="padding:14px 18px;border-bottom:1px solid #1E293B;">
                      <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#94A3B8;margin-bottom:4px;">Name</span>
                      <span style="font-size:15px;font-weight:600;color:#F8FAFC;">${safeName}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:14px 18px;border-bottom:1px solid #1E293B;">
                      <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#94A3B8;margin-bottom:4px;">Email</span>
                      <a href="mailto:${safeEmail}" style="font-size:15px;font-weight:600;color:#00D4FF;text-decoration:none;">${safeEmail}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:14px 18px;">
                      <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#94A3B8;margin-bottom:4px;">Subject</span>
                      <span style="font-size:15px;font-weight:600;color:#F8FAFC;">${safeSubject}</span>
                    </td>
                  </tr>
                </table>

                <div style="margin-top:20px;background-color:#0B1220;border:1px solid #1E293B;border-radius:12px;padding:18px;">
                  <p style="margin:0 0 10px 0;font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#8B5CF6;font-weight:700;">
                    Message
                  </p>
                  <p style="margin:0;font-size:15px;line-height:1.65;color:#F8FAFC;word-break:break-word;">
                    ${safeMessageHtml}
                  </p>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px 24px 28px;border-top:1px solid #1E293B;">
                <p style="margin:0;font-size:12px;line-height:1.5;color:#94A3B8;">
                  Tip: Reply directly to this email to respond to <strong style="color:#F8FAFC;">${safeName}</strong> via the Reply-To header.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { mailSubject, text, html };
}

export function buildVisitorAutoReplyEmail({ name, subject, message }) {
  const cleanName = sanitizeHeader(name);
  const cleanSubject = sanitizeHeader(subject);

  const safeName = escapeHtml(cleanName);
  const safeSubject = escapeHtml(cleanSubject);
  const safeMessageHtml = escapeHtml(message).replace(/\r?\n/g, '<br />');

  const mailSubject = 'Thank you for contacting Jay Mane!';

  const text = [
    `Hi ${cleanName},`,
    '',
    'Thank you for reaching out! Your message has been successfully received, and I will review it and get back to you as soon as possible.',
    '',
    'Here is a copy of your enquiry:',
    `Subject: ${cleanSubject}`,
    '',
    'Message:',
    message,
    '',
    'Best regards,',
    'Jay Deepak Mane',
    'MERN Stack Developer',
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(mailSubject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#070B14;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#F8FAFC;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#070B14;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background-color:#101827;border:1px solid #1E293B;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="height:4px;background:linear-gradient(90deg,#00D4FF,#8B5CF6);"></td>
            </tr>
            <tr>
              <td style="padding:28px 28px 16px 28px;">
                <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:#00D4FF;">
                  Enquiry Confirmation
                </p>
                <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;color:#F8FAFC;">
                  Hi ${safeName}, thank you for contacting Jay Mane!
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 28px 24px 28px;">
                <p style="margin:0 0 18px 0;font-size:15px;line-height:1.65;color:#CBD5E1;">
                  Your message has been <strong style="color:#00D4FF;">successfully received</strong>. I appreciate you reaching out and will get back to you soon.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0B1220;border:1px solid #1E293B;border-radius:12px;">
                  <tr>
                    <td style="padding:14px 18px;border-bottom:1px solid #1E293B;">
                      <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#94A3B8;margin-bottom:4px;">Submitted Subject</span>
                      <span style="font-size:15px;font-weight:600;color:#F8FAFC;">${safeSubject}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 18px;">
                      <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#8B5CF6;font-weight:700;margin-bottom:8px;">Your Message</span>
                      <p style="margin:0;font-size:14px;line-height:1.65;color:#E2E8F0;word-break:break-word;">
                        ${safeMessageHtml}
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px 24px 28px;border-top:1px solid #1E293B;">
                <p style="margin:0;font-size:14px;font-weight:700;color:#F8FAFC;">
                  Jay Deepak Mane
                </p>
                <p style="margin:4px 0 0 0;font-size:12px;color:#00D4FF;">
                  MERN Stack Developer
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { mailSubject, text, html };
}
