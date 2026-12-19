# Learnova

> **A NEW WAY TO LEARN.**

> **Live Demo:** https://learnova-mocha-xi.vercel.app

A full-stack MERN Learning Management System built with **Node.js, Express 5, MongoDB/Mongoose, React 19, and Tailwind CSS v4**. Students can browse and filter learning materials (videos and study guides), watch embedded lectures, track lesson completion and bookmarks across subjects, and manage their profiles, while admins publish and manage content through a role-protected console.

## Key Features

### Authentication & Security (`backend`)
- **JWT Access & Refresh Token Rotation:** Short-lived access tokens paired with `HttpOnly` refresh cookies (`14d` expiry).
- **Hashed Session Storage & Reuse Detection:** Refresh tokens, email verification tokens, and password reset tokens are hashed with `SHA-256` before storing in MongoDB; compromised/reused refresh tokens revoke active sessions.
- **Multi-Device Session Limit:** Tracks active sessions (up to 5 devices) with automatic expiry pruning.
- **Account Protection:** `bcrypt` password hashing, `express-rate-limit` on auth endpoints, and automatic 15-minute lockout after 5 failed login attempts.
- **Role-Based Access Control (RBAC):** Distinct `STUDENT` and `ADMIN` permissions enforced via `verifyJWT` and `authorizeRoles`.

### Learning Management & Student Experience (`backend` + `frontend`)
- **Student Dashboard:** Overall completion percentage bar, per-subject progress chips, debounced search, subject/format (`VIDEO` / `PDF`) filters, status filters (`Completed`, `Not Completed`, `Bookmarked`), and pagination.
- **Lesson Viewer:** Embedded YouTube player for video lessons, external resource opener for PDFs/notes, and live completion/bookmark toggles.
- **Admin Console:** Publish, edit, and delete learning materials plus platform stats (registered students, published materials, total completions).
- **Profile Management:** Update student details (`fullName`, `class`, `schoolName`, `phone`) and change passwords securely.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Backend | Node.js, Express 5, MongoDB, Mongoose 9, JWT, bcrypt, express-validator, express-rate-limit, Nodemailer + Mailgen |
| Frontend | React 19, Vite 8, React Router DOM, Tailwind CSS v4, Lucide React |
| API Docs | Postman Collection (`backend/LMS.postman_collection.json`) |

## Project Structure

```text
Learnova/
├── backend/
│   ├── src/
│   │   ├── controllers/   # auth, user, material, progress, healthcheck
│   │   ├── db/            # MongoDB connection
│   │   ├── middlewares/   # JWT auth, RBAC role check, validator, rate limiter
│   │   ├── models/        # User, Material, Progress schemas
│   │   ├── routes/        # /api/v1/{auth,users,materials,progress,healthcheck}
│   │   ├── scripts/       # Idempotent demo seed script
│   │   ├── services/      # Progress summary aggregation helper
│   │   ├── utils/         # ApiError, ApiResponse, asyncHandler, constants, mail
│   │   └── validators/    # express-validator rules
│   └── LMS.postman_collection.json
└── frontend/
    └── src/
        ├── components/    # Navbar, ProtectedRoute, MaterialCard
        ├── context/       # AuthContext & useAuth hook
        ├── lib/           # API client with auto refresh-token retry
        └── pages/         # Login, Register, VerifyEmail, Forgot/Reset, Dashboard, Lesson, Profile, Admin
```

## Setup & Running Locally

### 1. Configure Backend
```bash
cd backend
npm install
```
Copy `backend/.env.example` to `backend/.env` and fill in your MongoDB URI, JWT secrets, and Mailtrap SMTP credentials.

Seed demo accounts and sample CS learning materials:
```bash
npm run seed
```

Start the backend server (runs on `http://localhost:8000` by default):
```bash
npm run dev
```

### 2. Configure & Run Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` requests automatically to `http://localhost:8000`.

### Demo Credentials (after `npm run seed`)
- **Student:** `student@learnova.com` / `Student@1234`
- **Admin:** `admin@learnova.com` / `Admin@1234`

## API Endpoints Overview

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/verify-email/:token`, `POST /api/v1/auth/refresh-token`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/current-user`, `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password/:token`, `POST /api/v1/auth/change-password` |
| Users | `GET /api/v1/users/profile`, `PUT /api/v1/users/profile`, `GET /api/v1/users/admin/stats` (Admin) |
| Materials | `GET /api/v1/materials`, `GET /api/v1/materials/:id`, `POST /api/v1/materials` (Admin), `PATCH /api/v1/materials/:id` (Admin), `DELETE /api/v1/materials/:id` (Admin) |
| Progress | `GET /api/v1/progress/me`, `PATCH /api/v1/progress/:materialId` |

## Building Frontend for Production

```bash
cd frontend && npm run lint && npm run build
```
