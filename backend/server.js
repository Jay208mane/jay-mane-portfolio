
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';

import {
  isAutoReplyEnabled,
  isEmailConfigured,
} from './config/mail.js';

import contactRoutes from './routes/contactRoutes.js';

// Resolve current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local environment variables
dotenv.config({
  path: path.resolve(__dirname, '.env'),
});
dotenv.config({
  path: path.resolve(__dirname, '../.env'),
});

// Initialize Express
const app = express();
const PORT = Number.parseInt(process.env.PORT || '3000', 10);

app.set('trust proxy', 1);

// Frontend build directory
const frontendDistPath = path.resolve(__dirname, '../dist');

// Allowed frontend origins
const configuredOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'https://jaymane-portfolio.onrender.com',
  'https://jay-mane-portfolio.vercel.app',
  'https://jay-mane-portfolio-3odk.vercel.app',
  'https://jay-mane-portfolio-2003.onrender.com',
  ...configuredOrigins,
];

// CORS configuration
app.use(cors((req, callback) => {
  const origin = req.get('origin');
  if (!origin) {
    return callback(null, { origin: true });
  }

  const normalized = origin.replace(/\/+$/, '');
  const forwardedHost = (req.get('x-forwarded-host') || '')
    .split(',')[0]
    .trim();
  const reqHost = req.get('host');
  let isSameOrigin = false;
  try {
    const originHost = new URL(normalized).host;
    isSameOrigin = Boolean(
      (reqHost && originHost === reqHost) ||
      (forwardedHost && originHost === forwardedHost)
    );
  } catch {
    isSameOrigin = false;
  }

  if (allowedOrigins.includes(normalized) || isSameOrigin) {
    return callback(null, {
      origin: true,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
      credentials: false,
    });
  }

  return callback(new Error('Origin not allowed by CORS'));
}));

// Parse JSON requests
app.use(express.json({ limit: '16kb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    ok: true,
    service: 'portfolio-contact-api',
    emailConfigured: isEmailConfigured(),
    autoReplyEnabled: isAutoReplyEnabled(),
  });
});

// Contact API
app.use('/api/contact', contactRoutes);

// Serve frontend static files
app.use(express.static(frontendDistPath));

// React frontend fallback
app.get(/^(?!\/api\/).*/, (req, res, next) => {
  res.sendFile(
    path.join(frontendDistPath, 'index.html'),
    (error) => {
      if (error) next(error);
    }
  );
});

// API and other unknown routes
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      code: 'INVALID_JSON',
      message: 'Invalid JSON request payload.',
    });
  }

  if (err?.message === 'Origin not allowed by CORS') {
    console.warn(
      'CORS request rejected for origin:',
      req.get('origin') || 'unknown'
    );

    return res.status(403).json({
      success: false,
      code: 'CORS_ORIGIN_DENIED',
      message: 'Cross-origin request blocked.',
    });
  }

  console.error(
    'Unhandled server error:',
    err?.message || 'UNKNOWN_ERROR'
  );

  return res.status(500).json({
    success: false,
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Unable to process your request right now.',
  });
});

// Start server
if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Portfolio backend listening on http://0.0.0.0:${PORT} | ` +
      `CORS origins: ${allowedOrigins.join(', ')} | ` +
      `emailConfigured=${isEmailConfigured()} | ` +
      `autoReplyEnabled=${isAutoReplyEnabled()}`
    );
  });
}

export default app;
