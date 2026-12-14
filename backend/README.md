# Portfolio Contact Backend API

Node.js + Express + Nodemailer backend for Jay Deepak Mane's portfolio contact form.

## Environment Variables (`backend/.env`)

If `backend/.env` does not already exist, copy `backend/.env.example` to `backend/.env` and fill in your Gmail SMTP credentials. Do not overwrite an existing `.env`; it may contain private credentials. From the project root, use `if (-not (Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }` in PowerShell, or `test -f backend/.env || cp backend/.env.example backend/.env` on macOS/Linux:

```env
PORT=5000
NODE_ENV=production
FRONTEND_URL=http://localhost:5173,https://jay-mane-portfolio.vercel.app,https://jay-mane-portfolio-3odk.vercel.app
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_SECURE=true
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_google_app_password
RECEIVER_EMAIL=jaymane9174@gmail.com
AUTO_REPLY_ENABLED=true
```

### Production Notes
- Set the backend Vercel environment variable `FRONTEND_URL` to `http://localhost:5173,https://jay-mane-portfolio.vercel.app,https://jay-mane-portfolio-3odk.vercel.app`. Additional origins can be comma-separated.
- Set the backend Vercel SMTP variables to `EMAIL_HOST=smtp.gmail.com`, `EMAIL_PORT=465`, `EMAIL_SECURE=true`, `RECEIVER_EMAIL=jaymane9174@gmail.com`, and `AUTO_REPLY_ENABLED=true`; provide `EMAIL_USER` and `EMAIL_PASS` as private environment variables.
- Set the frontend Vercel environment variable `VITE_API_URL` to `https://jay-mane-portfolio-xt9u.vercel.app`.
- Never commit `.env` or `backend/.env` to Git.
