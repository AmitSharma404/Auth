# Linkdrop

A full-stack URL shortener with cookie-based authentication. Turn long links into short, shareable ones, sign in securely, and (in progress) track how your links perform.

The repository is split into two independent apps: a **React + Vite client** (`Client/`) and an **Express + MongoDB server** (`Server/`).

---

## Table of contents

- [Why this project](#why-this-project)
- [Tech stack](#tech-stack)
- [Features](#features)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API reference](#api-reference)
- [Data models](#data-models)
- [How a short link flows through the app](#how-a-short-link-flows-through-the-app)
- [Current status and roadmap](#current-status-and-roadmap)
- [Known limitations](#known-limitations)
- [Author](#author)

---

## Why this project

Most URL shorteners are a single input box. Linkdrop is built as a small product instead: a marketing-style landing page, a proper authentication system (register, login, logout, password reset), a personal dashboard for your links, and an admin view of the whole system. It is also a practical playground for the parts of a real app that tutorials skip — HTTP-only cookie sessions, protected routes, shared auth context, toast feedback and server-side validation.

---

## Tech stack

**Frontend (`Client/`)**

| Concern | Choice |
| --- | --- |
| Framework | React 19 |
| Build tool | Vite 7 |
| Styling | Tailwind CSS 4 (via `@tailwindcss/vite`) + a hand-written stylesheet in `src/index.css` |
| Routing | React Router 7 (`BrowserRouter`) |
| HTTP client | Axios (shared instance with `withCredentials`) |
| Notifications | Sonner toasts |
| Animation | Motion |
| Linting | ESLint 9 with React Hooks and React Refresh plugins |

**Backend (`Server/`)**

| Concern | Choice |
| --- | --- |
| Runtime | Node.js (ES modules, `"type": "module"`) |
| Framework | Express 5 |
| Database | MongoDB with Mongoose 9 |
| Auth | JSON Web Tokens (`jsonwebtoken`) stored in HTTP-only cookies |
| Password hashing | `bcryptjs` (10 salt rounds) |
| Other | `cookie-parser`, `cors`, `dotenv`, `nodemailer` |
| Package manager | pnpm (both apps ship a `pnpm-lock.yaml`) |

---

## Features

### Implemented

- **User registration** — name, email and password are validated, checked for duplicates, hashed with bcrypt, saved, and immediately signed in with a 7-day JWT cookie.
- **Login** — credential check with bcrypt, then the same 7-day JWT cookie is issued.
- **Logout** — clears the `token` cookie.
- **URL shortening** — accepts a long URL, generates a random 6-character code, stores it, and returns the short URL. Duplicate submissions return the existing short link instead of creating a new one.
- **Short-code resolution** — `GET /api/auth/:shortCode` looks up the stored record and returns the original long URL.
- **Single-page client** with routes for home (`/`), login/register (`/login`), admin (`/admin`), short-link redirect (`/:shortCode`) and a 404 page.
- **Shared auth state** — a React context (`MyContext`) loads the session once, exposes `user`, `isAuthLoading`, `authError`, `refreshAuth()` and `signOut()`, and re-checks the session after login.
- **Polished UI** — landing page with hero and "how it works" sections, an auth screen with four modes (login, register, forgot password, reset password), copy-to-clipboard on the generated short link, inline error banners, loading states and toast feedback.
- **Client-side URL validation** — rejects non-URL input and anything that is not `http:` or `https:` before hitting the API.

### Built in the client, waiting on server endpoints

These screens and calls exist in the frontend and are already styled, but the matching server routes are not written yet:

- Session check on app load (`GET /session`) and the personal dashboard (`GET /stats` — stats cards, top links bar chart, link table).
- Forgot-password and reset-password flows (`POST /forgot-password`, `POST /reset-password`) using the OTP fields already present on the user model.
- Admin dashboard (`GET /admin/overview`, `GET /admin/users?page=`, `GET /admin/links?page=`) with paginated user and link tables.

---

## Project structure

```
Auth/
├── Client/                     # React + Vite frontend
│   ├── index.html
│   ├── vite.config.js          # React + Tailwind plugins
│   ├── eslint.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx            # Mounts App inside MyContextProvider
│       ├── App.jsx             # All routes
│       ├── index.css           # Design system and page styles
│       ├── Auth/
│       │   ├── Login.jsx       # Login / register / forgot / reset screen
│       │   ├── ProtectedRoute.jsx
│       │   └── NotFound.jsx
│       ├── Components/
│       │   ├── ShortUrl.jsx    # Shortener widget + copy button
│       │   ├── Dashboard.jsx   # Stats, top links, link table
│       │   ├── RedirectTorealUrl.jsx
│       │   └── Canvas.jsx
│       ├── Pages/
│       │   ├── Home.jsx        # Landing page + signed-in state
│       │   ├── AdminDashboard.jsx
│       │   └── MyContext.jsx   # Auth context provider
│       ├── api/getnewUrl.jsx
│       └── utils/axiosInstance.js
│
└── Server/                     # Express + MongoDB backend
    ├── server.js               # App setup, middleware, routes, listen
    ├── package.json
    ├── config/
    │   ├── mongodb.js          # Mongoose connection
    │   └── nodemailer.js       # Mail transport (empty placeholder)
    ├── Routes/authRoutes.js
    ├── Controller/authController.js
    ├── Middlewares/authenticate.js
    ├── Models/
    │   ├── userModels.js
    │   └── urlModel.js
    └── utils/urlshortnercode.js  # 6-character code generator
```

---

## Getting started

### Prerequisites

- Node.js 18 or newer
- pnpm (`npm i -g pnpm`) — both apps are set up for pnpm
- A MongoDB database (local instance or a free MongoDB Atlas cluster)

### 1. Clone the repository

```bash
git clone https://github.com/AmitSharma404/Auth.git
cd Auth
```

### 2. Start the server

```bash
cd Server
pnpm install
```

Create a `.env` file inside `Server/`:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>
JWT_SECRET=replace-with-a-long-random-string
NODE_ENV=development
```

Then run it:

```bash
pnpm dev     # node --watch server.js
```

You should see `Database connected` and `Server is listening at PORT: 3000`. A quick check: open `http://localhost:3000/login` — it returns `Api is working`.

### 3. Start the client

In a second terminal:

```bash
cd Client
pnpm install
pnpm dev
```

Vite serves the app at `http://localhost:5173`. The client's Axios instance points at `http://localhost:3000/api/auth/`, so keep the server on port 3000 (or update `src/utils/axiosInstance.js`).

---

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `PORT` | Server | Port Express listens on |
| `MONGODB_URI` | Server | MongoDB connection string |
| `JWT_SECRET` | Server | Secret used to sign and verify JWTs |
| `NODE_ENV` | Server | `production` switches cookies to `secure` + `sameSite: "none"` |

The client reads no environment variables today; the API base URL is hard-coded in `Client/src/utils/axiosInstance.js`.

---

## API reference

Base path: `/api/auth`

| Method | Endpoint | Body / params | Auth | Response |
| --- | --- | --- | --- | --- |
| `POST` | `/register` | `{ name, email, password }` | — | `201 { success, message }` + `token` cookie |
| `POST` | `/login` | `{ email, password }` | — | `{ success, message }` + `token` cookie |
| `POST` | `/logout` | — | Cookie | `{ success, message }`, clears `token` cookie |
| `POST` | `/` | `{ longUrl }` | — | `201 { success, id, message, shortCode, shortUrl }` |
| `GET` | `/:shortCode` | — | — | `{ success, longUrl }` or `404` |

`GET /login` (outside the API prefix) is a plain health check that returns `Api is working`.

**Responses in short**

- Register: `400` on missing fields, `{ success: false, message: "User already exists" }` for a duplicate email, `201` on success.
- Login: `{ success: false, message: "Invalid Email" }` or `"Password didn't match"` on failure.
- Shorten: if the same `longUrl` was already shortened, it returns `success: false` together with the existing `shortUrl` and `shortCode`, so the client can show the old link instead of creating a duplicate.

---

## Data models

**User** (`Models/userModels.js`)

| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | required |
| `email` | String | required, unique |
| `password` | String | required, bcrypt hash |
| `verifyOTP` | Number | reserved for email verification |
| `verifyOTPExpireAt` | Number | reserved |
| `IsAccountVerifued` | Boolean | default `false` |
| `resetOTP` | Number | reserved for password reset |
| `resetOtpExpireAt` | Number | reserved |
| `createdAt` / `updatedAt` | Date | from `timestamps: true` |

**Url** (`Models/urlModel.js`)

| Field | Type | Notes |
| --- | --- | --- |
| `longUrl` | String | required, the destination |
| `shortUrl` | String | required, unique |
| `shortCode` | String | required, unique, 6 random letters |

---

## How a short link flows through the app

1. The user pastes a link into `ShortUrl.jsx`. The component checks it is a valid `http`/`https` URL.
2. `POST /api/auth/` sends `{ longUrl }` to the server.
3. The controller looks for an existing record with that `longUrl`. If found, it returns the stored short link; if not, `generatecode()` builds a 6-character code, and a new `Url` document is saved with `shortUrl = http://localhost:5173/<code>`.
4. The client shows the short link with a copy button and refreshes the dashboard.
5. When someone opens `/<shortCode>`, React Router renders `RedirectTorealUrl.jsx`, which calls `GET /api/auth/:shortCode`, receives the original URL and sends the browser there.

---

## Current status and roadmap

Working today: registration, login, logout, shortening, duplicate handling and short-code lookup.

Next up, roughly in order:

- [ ] Implement `GET /session` so the client can restore the signed-in user on page load.
- [ ] Add click tracking (`clickCount`, `lastVisited`) to the URL model, increment it on each redirect, and build `GET /stats`.
- [ ] Write the forgot/reset password endpoints and wire up `nodemailer` (the config file is currently empty).
- [ ] Add a `role` field to the user model and build the `/admin/*` endpoints the admin dashboard calls.
- [ ] Replace the permissive `authenticate` middleware with real JWT verification from the cookie.
- [ ] Scope CORS to the client origin instead of accepting every origin with credentials.
- [ ] Generate the short link from `CLIENT_URL` / request host instead of hard-coded `localhost:5173`.
- [ ] Add request validation, rate limiting on auth routes, and a `.env.example` for both apps.
- [ ] Add tests and deploy (client on Vercel/Netlify, server on Render/Railway, database on MongoDB Atlas).

---

## Known limitations

- Several client screens (personal dashboard, password reset, admin panel) call endpoints that the server does not expose yet, so they currently show error states.
- `ProtectedRoute.jsx` renders its children unconditionally — route protection is commented out until the session endpoint exists.
- The `authenticate` middleware only logs a timestamp; it does not verify the JWT.
- The code generator can occasionally produce a duplicate code, which would hit the unique index on `shortCode`; a retry-on-collision loop would make it robust.
- Passwords are hashed but there is no minimum-length or strength check on the server.

---

## Author

**Amit Sharma**
GitHub: [@AmitSharma404](https://github.com/AmitSharma404)

---

Built with React, Express and MongoDB.
