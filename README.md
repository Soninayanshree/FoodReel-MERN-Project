# RasaRoute (रस + Route)

> **See the रस. Take the Route.**

---

## Overview

**RasaRoute** is a full-stack MERN short-form food reels platform that connects food lovers with local kitchens, cafes, and restaurants. Food Partners showcase dishes through vertical `9:16` video reels, while Users discover nearby kitchens, like, save, comment, follow partners, and open Google Maps directions directly to the storefront.

---

## Live Demo

- **Frontend (Vercel):** `https://your-rasaroute-app.vercel.app` *(replace with your deployed Vercel URL)*
- **API Proxy:** Same-origin `/api/*` requests are rewritten via `frontend/vercel.json` to the Render backend.

---

## Features

### Food Lovers (Users)
- **OTP Email Verification:** Rate-limited registration with 6-digit OTP verification (5-minute expiry, 60-second resend cooldown, max 5 attempts) delivered via the Brevo HTTPS API in production (`devOtp` returned in development).
- **Short Food Reels Feed:** Vertical snap-scrolling `9:16` video feed with mute/unmute, like, save/bookmark, comments, and Web Share support.
- **Global Reel Search:** Debounced search (`600ms`, min 2 characters) across dish name, description, and restaurant/cafe name with paginated results and direct reel deep-linking (`/reels?reel=<id>`).
- **Store Profiles & Follow:** Visit Food Partner storefronts (`/food-partner/:id`), view published and featured reels, follow/unfollow kitchens (backed by MongoDB transactions), and open Google Maps directions.
- **Saved Collections & Profile:** Manage saved food reels (`/saved`) and update profile details and avatar (`/profile`).

### Food Partners (Kitchens & Restaurants)
- **Partner Onboarding:** Registration with `Restaurant / Cafe Name` (`businessName`, 2–60 chars), Indian mobile validation (`^[6-9]\d{9}$`), address validation (`5–150` chars), and Admin approval workflow (`pending`, `approved`, `rejected`).
- **Creator Dashboard:** Overview metrics (with GSAP animations), recent reels, recent comments, follower management (`/followers`), and profile editing.
- **Reel Upload & Management:** Upload `MP4`, `WebM`, or `MOV` reels (`<= 20 MB`, `<= 30s`, shorter side `<= 1080px`) to ImageKit with `Idempotency-Key` protection, daily/monthly upload quotas (`Asia/Kolkata`, defaults `1/day` and `5/month`), automatic ImageKit cleanup on delete or DB failure, and `published` / `featured` / `draft` visibility controls.

### Admin Console
- **Role-Protected Admin Portal:** Dedicated Admin login (`/admin/login`) using HTTP-only JWT cookie authentication.
- **Dashboard & Moderation:** Live statistics for Food Partners, Users, and Food Reels (`/admin/dashboard`), Food Partner approve/reject and account activate/deactivate (`/admin/food-partners`), and User search/filter/activate/deactivate (`/admin/users`) with immediate mid-session deactivation handling (`403 ACCOUNT_DEACTIVATED`).

---

## Tech Stack

- **Frontend:** React 19, Vite, Redux Toolkit & RTK Query, React Router, Tailwind CSS, GSAP, Sonner, Lucide Icons
- **Backend:** Node.js, Express, MongoDB & Mongoose, Zod, Multer, JWT (`httpOnly` cookies), `bcryptjs`, `express-rate-limit`
- **Services:** Vercel (Frontend & `/api/*` rewrite), Render (Backend), MongoDB Atlas (Database), ImageKit (Media Storage), Brevo HTTPS API (Transactional Email)

---

## Project Structure

```text
rasaroute/
├── backend/
│   ├── constants/
│   │   └── enums.js                  # ROLES, FOOD_STATUS, FOOD_PARTNER_STATUS
│   ├── src/
│   │   ├── app.js                    # Express setup, trust proxy, /health, /keep-key-active, routes, error handler
│   │   ├── config/                   # cors.js, env.js, multer.js
│   │   ├── controllers/              # auth, food, food-partner, comment, contact, admin
│   │   ├── db/                       # db.js
│   │   ├── middlewares/              # auth, validateFile, validateRequest, error
│   │   ├── models/                   # User, FoodPartner, Food, Like, Save, Comment, Follow, PendingSignup, Contact
│   │   ├── routes/                   # index, auth, food, food-partner, comment, contact, admin
│   │   ├── scripts/                  # seedAdmin.js (`npm run seed:admin`)
│   │   ├── services/                 # email.service.js (Brevo), emailVerification.service.js, storage.service.js (ImageKit)
│   │   ├── utils/                    # ApiError, asyncHandler, pagination, verificationToken
│   │   └── validations/              # request.validation.js (Zod schemas)
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/               # Navbar, Footer, SearchBar, LogoutConfirmModal, common/Button, common/Logo
│   │   ├── config/                   # brand.js
│   │   ├── constants/                # api.constant.js, roles.constant.js
│   │   ├── features/                 # admin, auth, contact, food-partner, landing, profile, reels, saved
│   │   ├── layouts/                  # MainLayout, AdminLayout
│   │   ├── routes/                   # AppRoutes & role guards
│   │   ├── store/                    # store.js, authSlice.js, apiSlice.js
│   │   ├── styles/                   # index.css, theme.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vercel.json
└── README.md
```

---

## Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/rasaroute.git
cd rasaroute
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env` using `backend/.env.example`:
```env
NODE_ENV=development
PORT=5000

MONGODB_URL=

FRONTEND_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173

JWT_SECRET=
JWT_EXPIRES_IN=

IMAGEKIT_PUBLIC_KEY=
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=

BREVO_API_KEY=
SENDER_EMAIL=
SENDER_NAME=

CRON_SECRET=

REEL_DAILY_UPLOAD_LIMIT=
REEL_MONTHLY_UPLOAD_LIMIT=
```

Start the backend server:
```bash
npm run dev
```
*(In `NODE_ENV=development`, Brevo SMTP/API calls are skipped and `devOtp` is logged to the console and returned in the registration response for local testing.)*

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## Deployment

### Backend (Render)
1. Deploy `backend/` as a Web Service on Render with `npm start` (`node server.js`).
2. Set `NODE_ENV=production` and configure all variables from `backend/.env.example` (including `CORS_ORIGINS` / `FRONTEND_URL` set to your Vercel URL, plus `BREVO_API_KEY` and verified `SENDER_EMAIL`).
3. Express `trust proxy` (`1`) is enabled for `express-rate-limit` behind Render's reverse proxy, and auth cookies are issued with `httpOnly: true`, `sameSite: "lax"`, and `secure: true` in production.
4. `GET /health` is available for Render health checks, and `POST /keep-key-active` (requiring the `x-cron-secret` header matching `CRON_SECRET`) can be triggered on a schedule to keep the Brevo API key active.

### Frontend (Vercel)
1. Deploy `frontend/` to Vercel (`npm run build`, output directory `dist`).
2. Update `frontend/vercel.json` so `/api/:path*` rewrites to your live Render backend (`https://<your-render-service>.onrender.com/api/:path*`), followed by `/(.*) -> /index.html`.
3. Production builds automatically use same-origin `/api` (`frontend/src/constants/api.constant.js`), allowing `SameSite=Lax` HTTP-only cookies to work cleanly without third-party cookie blocking.
