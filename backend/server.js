
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';

import {
  createTransporter,
  getReceiverEmail,
  isAutoReplyEnabled,
  isEmailConfigured,
} from './config/mail.js';

import contactRoutes from './routes/contactRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = Number.parseInt(process.env.PORT || '5000', 10);
// Serve the built React frontend before API CORS middleware.
const frontendDistPath = path.resolve(__dirname, '../dist');
app.use(express.static(frontendDistPath));

app.set('trust proxy', 1);

const configuredOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const allowedOrigins = [
  ...new Set([
    'http://localhost:5173',
    'https://jay-mane-portfolio.vercel.app',
    'https://jay-mane-portfolio-3odk.vercel.app',
    ...configuredOrigins,
  ]),
];

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);

    const normalized = origin.replace(/\/+$/, '');

    if (allowedOrigins.includes(normalized)) {
      return callback(null, true);
    }

    return callback(new Error('Origin not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  credentials: false,
}));

app.use(express.json({ limit: '16kb' }));

// Serve the built React frontend from this same Express server in production.
const frontendDistPath = path.resolve(__dirname, '../dist');
app.use(express.static(frontendDistPath));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    ok: true,
    service: 'portfolio-contact-api',
    emailConfigured: isEmailConfigured(),
  });
});

app.use('/api/contact', contactRoutes);

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  return res.sendFile(path.join(frontendDistPath, 'index.html'), (error) => {
    if (error) next(error);
  });
});

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});

app.use((err, req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      code: 'INVALID_JSON',
      message: 'Invalid JSON request payload.',
    });
  }

  if (err?.message === 'Origin not allowed by CORS') {
    console.warn('CORS request rejected for origin:', req.get('origin') || 'unknown');
    return res.status(403).json({
      success: false,
      code: 'CORS_ORIGIN_DENIED',
      message: 'Cross-origin request blocked.',
    });
  }

  console.error('Unhandled server error:', err?.message || 'UNKNOWN_ERROR');

  return res.status(500).json({
    success: false,
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Unable to send your message right now. Please try again later.',
  });
});

// Vercel imports this Express application as a serverless handler.
export default app;

// Local development only.
if (!process.env.VERCEL) {
  app.listen(PORT, async () => {
    const configured = isEmailConfigured();
    const autoReply = isAutoReplyEnabled();

    console.log(
      `Portfolio backend listening on port ${PORT} | CORS origins: ${allowedOrigins.join(', ')} | emailConfigured=${configured} | autoReplyEnabled=${autoReply}`
    );

    if (!configured) {
      console.warn('SMTP is not configured. Check backend/.env.');
      return;
    }

    try {
      const transporter = createTransporter();
      await transporter.verify();
      console.log(`SMTP ready for delivery to ${getReceiverEmail()}`);
    } catch (error) {
      const code = error?.code || 'SMTP_VERIFY_FAILED';
      const responseCode = error?.responseCode || 'N/A';

      console.error(
        `SMTP verification failed [code=${code}, responseCode=${responseCode}]`
      );
    }
  });
}
