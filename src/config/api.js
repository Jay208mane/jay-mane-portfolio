const DEVELOPMENT_API_URL = 'http://localhost:5000';
const configuredApiUrl = String(import.meta.env.VITE_API_URL || '').trim();

function parseApiUrl(value) {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url;
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}

const parsedApiUrl = parseApiUrl(configuredApiUrl);
const configuredApiOrigin = parsedApiUrl?.origin || '';
const hostname = parsedApiUrl?.hostname.toLowerCase() || '';
const isLocalApiUrl =
  hostname === 'localhost' ||
  hostname.endsWith('.localhost') ||
  hostname === '[::1]' ||
  hostname === '::1' ||
  /^127\./.test(hostname);

export const API_BASE_URL = import.meta.env.DEV
  ? configuredApiOrigin || DEVELOPMENT_API_URL
  : configuredApiOrigin && !isLocalApiUrl
    ? configuredApiOrigin
    : configuredApiOrigin;
