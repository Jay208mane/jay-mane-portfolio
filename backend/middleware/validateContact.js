const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

const URL_REGEX = /(https?:\/\/|www\.)/gi;

function normalizeText(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim();
}

export function validateContact(req, res, next) {
  const body = req.body || {};

  // Honeypot anti-spam check
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Unable to process this submission.',
    });
  }

  const name = normalizeText(body.name);
  const email = normalizeText(body.email);
  const subject = normalizeText(body.subject);
  const message = normalizeText(body.message);

  const errors = {};

  if (!name || name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject || subject.length < 3) {
    errors.subject = 'Please provide a brief subject (at least 3 characters).';
  } else if (subject.length > 150) {
    errors.subject = 'Subject must be 150 characters or fewer.';
  }

  if (!message || message.length < 10) {
    errors.message = 'Please write a message of at least 10 characters.';
  } else if (message.length > 1500) {
    errors.message = 'Message must be 1500 characters or fewer.';
  } else {
    const urlMatches = message.match(URL_REGEX);
    if (urlMatches && urlMatches.length > 3) {
      errors.message = 'Message contains too many links.';
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Please correct the highlighted fields and try again.',
      errors,
    });
  }

  req.validatedContact = {
    name,
    email,
    subject,
    message,
  };

  return next();
}
