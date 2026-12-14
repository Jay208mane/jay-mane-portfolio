# Jay Deepak Mane — Portfolio

A responsive developer portfolio built with React and Vite. It features a dark navy interface with cyan and purple accents, animated 3D visuals, project and skills showcases, a career timeline, and a contact form.

## Features

- Responsive Home, About, Skills, Projects, Journey, GitHub, and Contact sections
- Animated interactions and a Three.js background, with reduced-motion support
- Project details modal and resume download
- Contact form backed by an optional Express API with validation and rate limiting

## Tech Stack

- React 18 and Vite
- Tailwind CSS
- Framer Motion and GSAP
- Three.js and Lucide icons
- Express and Nodemailer for contact-form email delivery

## Run locally

Requirements: Node.js and npm. Install dependencies and start both frontend and backend with one command:

```sh
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and the API on `http://localhost:5000`. For contact-form email delivery, configure the SMTP variables in `backend/.env` using `backend/.env.example` as a template. Never commit `.env` files.

## Single-server production deployment

The production Express server serves the built Vite frontend and the `/api` endpoints from the same origin. Build and start with:

```sh
npm install
npm run build
npm start
```

A Render Blueprint is included in `render.yaml`. Create a Render Blueprint from this repository, then add the private `EMAIL_USER` and `EMAIL_PASS` environment variables in the Render dashboard. The health endpoint is `/api/health`. See `DEPLOYMENT.md` for the deployment steps.

## Project Structure

```text
backend/       Express contact API and email configuration
public/        Static assets, profile photo, and resume
src/
  components/  Shared UI components
  data/        Portfolio profile, skills, projects, and journey content
  sections/    Main portfolio sections
  styles/      Global styles and theme
  three/       Three.js background
```

The profile photo is loaded from `public/images/profile.jpeg`, and the resume is loaded from `public/resume/Jay_Deepak_Mane_Resume.pdf`.
