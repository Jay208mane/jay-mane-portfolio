# Single-server deployment (Render)

This project now builds the React/Vite frontend and serves it from the same Express process as the contact API. The production API uses the same origin (`/api/contact`); no second backend URL is required.

## Deploy

1. Push this project folder to a GitHub repository (do not commit `.env` files).
2. In Render, create a **Blueprint** and select the repository. Render reads `render.yaml`.
3. In the service's Environment settings, add the private SMTP values:
   - `EMAIL_USER` = your Gmail address
   - `EMAIL_PASS` = your Google 16-character App Password (not your normal Gmail password)
4. Deploy. Render builds with `npm install && npm run build` and starts with `npm start`.
5. Test `https://YOUR-SERVICE.onrender.com/api/health`. The portfolio is at the service root.

`EMAIL_USER` and `EMAIL_PASS` are intentionally not included. Add them as Render environment variables; never put credentials in source control. If email is not configured, the site still loads but the contact form cannot deliver messages.

## Run locally

```sh
npm install
npm --prefix backend install
npm run dev
```

For a production-like local run:

```sh
npm install
npm run build
npm start
```

Set the SMTP variables in `backend/.env` if you want to test contact email locally. The app loads that file for local use.
