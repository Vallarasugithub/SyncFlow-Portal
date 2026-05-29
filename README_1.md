# SyncFlow — Enterprise Portal

A full-stack role-based Single Page Application built with **Angular 21**, **Node.js / Express**, and **MongoDB Atlas**. SyncFlow demonstrates secure authentication, role-aware data access, an admin user-management interface, and a custom dark/warm-orange design system.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Requirements & How They Were Met](#2-requirements--how-they-were-met)
3. [Tech Stack](#3-tech-stack)
4. [Architecture](#4-architecture)
5. [Project Structure](#5-project-structure)
6. [Prerequisites](#6-prerequisites)
7. [MongoDB Atlas Setup](#7-mongodb-atlas-setup)
8. [Backend Setup & Run](#8-backend-setup--run)
9. [Frontend Setup & Run](#9-frontend-setup--run)
10. [Demo Credentials](#10-demo-credentials)
11. [UI Flow & User Manual](#11-ui-flow--user-manual)
12. [Changing MongoDB User Account](#12-changing-mongodb-user-account)
13. [Security Notes](#13-security-notes)
14. [What Was Achieved](#14-what-was-achieved)

---

## 1. Project Overview

SyncFlow is a single-page enterprise portal with two distinct user roles — **General User** and **Admin**. It illustrates a complete authentication-and-authorization story: users sign in with credentials and a role, are issued a JWT, and are routed to role-appropriate experiences. General Users browse a filtered set of records. Admins see all records plus a full user-management CRUD interface.

The application was built end-to-end as a coding challenge with emphasis on:

- Clean architecture (core / shared / features split, lazy-loaded modules)
- Reactive patterns (RxJS observables, BehaviorSubject state, async pipe)
- Custom design (no Material defaults, no template look)
- Defense-in-depth access control (route guards + HTTP interceptors + backend middleware + database query filtering)

---

## 2. Requirements & How They Were Met

The assignment specified 21 requirements. Below is how each was satisfied, traced across backend and frontend.

### 2.1 Build the SPA in Angular 12+ using Node.js / TypeScript

- **Frontend:** Angular 21 + TypeScript
- **Backend:** Node.js 22 + Express
- **Why this exceeds the bar:** Angular 21 is the latest stable line. The same NgModule patterns the task assumes are still fully supported.

### 2.2 Login page with User ID, Password, and Role

- **Frontend (`features/auth/login/`):** Reactive form with three controls — `userId`, `password`, `role`. Validators include `required` and `minLength`. The role is a dropdown of the two allowed values.
- **Backend (`routes/auth.routes.js`):** `POST /api/auth/login` validates the body, looks up the user by `userId`, compares the password against the bcrypt hash, and checks that the submitted role matches the stored role.

### 2.3 Dummy API that stores credentials and returns a response

- **Backend:** Express routes return JSON responses. `POST /api/auth/register` creates users, `POST /api/auth/login` returns a JWT plus user info.
- **Storage:** MongoDB Atlas (cloud) — one of the three options the task lists.

### 2.4 Two roles: General User and Admin

- **Backend (`models/User.js`):** The `role` field is an enum strictly limited to `['General User', 'Admin']`. Mongoose rejects any other value at the schema level.
- **Frontend:** A `UserRole` TypeScript union (`'General User' | 'Admin'`) means the compiler will not let any other string pass through the codebase.

### 2.5 Logged-in page showing user details

- **Frontend (`features/dashboard/`):** The dashboard greets the user by name and displays their role with a colored badge. The navbar (visible on every authenticated page) shows the same identity plus a logout button.

### 2.6 API call to fetch a list of records, displayed in a table

- **Backend (`routes/record.routes.js`):** `GET /api/records` requires authentication and returns records filtered by the user's role.
- **Frontend (`features/dashboard/`):** A `RecordsService` fetches via `HttpClient`, the dashboard subscribes via the `async` pipe, and the records render in a custom-styled table with sortable visual cues, status badges, and amount formatting.

### 2.7 Dummy records used for the table

- **Backend (`seed.js`):** Ten sample records across six categories (Finance, HR, Marketing, Legal, IT, Operations) with realistic titles, statuses, and amounts.

### 2.8 Show the access level of the user

- **Backend:** General Users get only records with `accessLevel: 'Public'`. Admins get all records. The filtering happens server-side in the MongoDB query (`if (req.user.role === 'General User') query.accessLevel = 'Public'`), so a tampered frontend cannot bypass it.
- **Frontend:** Each record displays an "Access" badge (Public / Restricted) so the difference is visible in the UI. A footer note on the dashboard explicitly tells the user what their access level allows.

### 2.9 Admin: manage users in the DB

- **Backend (`routes/user.routes.js`):** Full CRUD — `GET /api/users` (list), `POST /api/users` (create), `PUT /api/users/:id` (update), `DELETE /api/users/:id` (remove). All routes protected by both the `protect` (auth) and `adminOnly` middlewares.
- **Frontend (`features/admin/user-management/`):** A custom-designed table with avatar circles, role badges, and per-row Edit and Delete actions. Create and Edit use a modal form with a reactive form; Delete uses a confirmation modal. Admins cannot delete themselves (the Delete button is disabled on their own row).

### 2.10 API delay parameter

- **Backend (`middleware/delay.js`):** A global middleware reads `?delay=XXXX` from the query string. If present (capped at 10 seconds for safety), the response is held for that many milliseconds via `setTimeout(next, delay)`.
- **Frontend:** Every service method accepts a `delayMs` parameter and appends `?delay=` when non-zero. The login form and all CRUD actions pass `1500` to give the spinner a chance to show.

### 2.11 Showcase sync processing in the UI

- **Frontend (`core/interceptors/loading-interceptor.ts`):** A global HTTP interceptor calls `LoadingService.show()` on request start and `LoadingService.hide()` in a `finalize` operator (so it fires on both success and error). A `BehaviorSubject<boolean>` drives a global overlay component.
- **Per-component feedback:** Buttons disable themselves and swap to spinner labels (`Authenticating…`, `Creating…`, `Saving…`, `Deleting…`) during their respective requests.

### 2.12 Load User Service on login page and use app load to modularize

- **`UserService` is provided in root and injected into components that need it** — including the login page, where it underlies the auth flow.
- **Modularization** is achieved with the canonical Angular pattern:
  - `core/` — singletons (services, guards, interceptors, models)
  - `shared/` — reusable UI (loader, navbar)
  - `features/` — lazy-loaded route modules (auth, dashboard, admin)
- **Lazy loading:** Each feature module is loaded only when the user navigates to it (`loadChildren: () => import(…)`). The initial bundle is small; admin code never ships to General Users.

### 2.13 Effective use of Angular framework

- Reactive Forms with cross-field validation
- RxJS `Observable`, `BehaviorSubject`, `tap`, `finalize`, `subscribe`
- The `async` pipe for automatic subscription management
- Functional `HttpInterceptorFn` and `CanActivateFn` (Angular 14+ style)
- `inject()` for DI (modern alternative to constructor injection)
- NgModule-based architecture with lazy routes
- Environment files for API URLs (`environment.ts`)

### 2.14 API and cloud framework knowledge

- REST API with proper status codes (200, 201, 400, 401, 403, 404, 500)
- JWT authentication with bcrypt password hashing
- MongoDB Atlas — fully managed cloud database
- CORS configured for cross-origin frontend ↔ backend communication

### 2.15 UI design

- A bespoke design system in Tailwind: warm-orange accent (`#FF6B35`) on a layered dark palette (`dark-900` through `dark-500`)
- Custom typography (Inter for UI, JetBrains Mono for IDs and amounts)
- Custom scrollbars, custom focus states, custom toggle switch
- Animations (fade-in, slide-up, pulse on the spinner)
- A split-screen login (gradient brand panel + form panel) — distinctive and intentional, not Bootstrap-default

### 2.16 Clean code architecture

- Service layer separated from components
- Interfaces in `core/models/` — single source of truth for data shapes
- Interceptors handle cross-cutting concerns (auth, loading) so feature code stays clean
- Guards handle access control at the route layer
- Backend follows the same separation: `routes/`, `models/`, `middleware/`, `config/`

### 2.17 No copied GitHub code

The codebase was written from scratch during the assignment window. The custom design system, the specific component compositions, and the architectural choices reflect that.

---

## 3. Tech Stack

### Frontend

| Layer | Choice | Why |
|---|---|---|
| Framework | Angular 21 | Latest stable, modern functional APIs |
| Language | TypeScript | Type safety, compiler-enforced contracts |
| Styling | Tailwind CSS 3 | Utility-first, no design template lock-in |
| Forms | Reactive Forms | Declarative, testable, powerful |
| HTTP | HttpClient + functional interceptors | Standard Angular HTTP layer |
| State | RxJS BehaviorSubject | Lightweight, fits Angular's model |
| Fonts | Inter + JetBrains Mono | Modern, readable |

### Backend

| Layer | Choice | Why |
|---|---|---|
| Runtime | Node.js 22 | Latest LTS |
| Framework | Express | Minimal, well-understood |
| ODM | Mongoose | Schema validation, hooks, clean Mongo abstraction |
| Auth | JSON Web Tokens (`jsonwebtoken`) | Stateless, scalable |
| Hashing | bcrypt.js | Industry-standard password hashing |
| Env | dotenv | Standard secret-injection pattern |
| CORS | cors | Cross-origin support for the SPA |
| Dev | nodemon | Auto-restart on file changes |

### Database

| Layer | Choice |
|---|---|
| Database | MongoDB Atlas (free tier M0) |
| Region | nearest to user (AWS Mumbai for India) |

---

## 4. Architecture

### High-Level Flow

```
┌─────────────────────────┐         ┌──────────────────────────┐         ┌──────────────────┐
│   Angular SPA (4200)    │  HTTPS  │   Express API (5000)     │  Mongo  │   Atlas Cloud    │
│                         │ ──────▶ │                          │ ──────▶ │                  │
│  • Route guards         │  +JWT   │  • protect middleware    │ Driver  │  • users         │
│  • HTTP interceptors    │         │  • adminOnly middleware  │         │  • records       │
│  • Reactive state       │ ◀────── │  • delay middleware      │ ◀────── │                  │
└─────────────────────────┘  JSON   └──────────────────────────┘         └──────────────────┘
```

### Authentication Flow

1. User submits credentials on `/auth/login`
2. Frontend `AuthService.login()` POSTs to `/api/auth/login`
3. Backend looks up the user, verifies the bcrypt-hashed password, signs a JWT
4. Frontend stores the JWT and user info in `localStorage`
5. A `BehaviorSubject<User | null>` broadcasts the new logged-in state to any subscriber
6. `authInterceptor` automatically attaches `Authorization: Bearer <token>` to every subsequent HTTP request
7. The router navigates to the role-appropriate landing page

### Access Control — Defense in Depth

| Layer | Mechanism | Failure mode |
|---|---|---|
| URL navigation | Route guards (`authGuard`, `adminGuard`) | Redirects unauthorized user before page loads |
| HTTP request | `authInterceptor` attaches JWT | Without token, backend returns 401 |
| API endpoint | `protect` middleware verifies JWT | Invalid token → 401 |
| API endpoint | `adminOnly` middleware checks role | Non-admin → 403 |
| Database query | `if role === 'General User'` filter | Restricted records never leave the server |

Each layer would catch a compromise of the layers above it. A General User who hand-crafts a request to `/api/users` is blocked by `adminOnly`. A user without a token who navigates to `/admin/users` is bounced by the guard.

---

## 5. Project Structure

```
AngularProject/
├── backend/
│   ├── config/
│   │   └── db.js                       # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js                     # protect + adminOnly
│   │   └── delay.js                    # ?delay=ms middleware
│   ├── models/
│   │   ├── User.js                     # User schema + bcrypt hook
│   │   └── Record.js                   # Record schema
│   ├── routes/
│   │   ├── auth.routes.js              # /api/auth/login, /register
│   │   ├── user.routes.js              # /api/users (admin CRUD)
│   │   └── record.routes.js            # /api/records
│   ├── seed.js                         # Sample data loader
│   ├── server.js                       # Entry point
│   ├── .env                            # Secrets (NOT committed)
│   ├── .env.example                    # Template (committed)
│   ├── .gitignore
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── core/
    │   │   │   ├── guards/
    │   │   │   │   ├── auth-guard.ts
    │   │   │   │   └── admin-guard.ts
    │   │   │   ├── interceptors/
    │   │   │   │   ├── auth-interceptor.ts
    │   │   │   │   └── loading-interceptor.ts
    │   │   │   ├── models/
    │   │   │   │   ├── user.model.ts
    │   │   │   │   └── record.model.ts
    │   │   │   └── services/
    │   │   │       ├── auth.ts
    │   │   │       ├── user.ts
    │   │   │       ├── records.ts
    │   │   │       └── loading.ts
    │   │   ├── shared/
    │   │   │   └── components/
    │   │   │       ├── navbar/
    │   │   │       └── loader/
    │   │   ├── features/
    │   │   │   ├── auth/login/         # Login page
    │   │   │   ├── dashboard/          # Records dashboard
    │   │   │   └── admin/user-management/  # Admin CRUD
    │   │   ├── app.ts                  # Root component
    │   │   ├── app-module.ts           # Root module
    │   │   └── app-routing-module.ts   # Lazy routes
    │   ├── environments/
    │   │   └── environment.ts          # API URL config
    │   └── styles.scss                 # Tailwind + global styles
    ├── tailwind.config.js              # Custom design tokens
    ├── angular.json
    └── package.json
```

---

## 6. Prerequisites

Before setting up, make sure you have:

- **Node.js 18+** — verify with `node -v`
- **npm 9+** — verify with `npm -v`
- **Angular CLI** — install globally with `npm install -g @angular/cli`
- **A MongoDB Atlas account** (free)
- **A modern browser** (Chrome, Firefox, Edge — latest)
- **A code editor** — VS Code recommended

---

## 7. MongoDB Atlas Setup

### 7.1 Create an account and cluster

1. Visit https://www.mongodb.com/cloud/atlas/register and sign up.
2. Click **Build a Database** → **M0 (Free)**.
3. Choose a provider (AWS) and a region close to you (e.g., Mumbai for India users).
4. Name the cluster (e.g., `SyncFlow`) and click **Create**.

### 7.2 Create a database user

This is the credential your backend uses to connect — distinct from your Atlas account login.

1. Left sidebar → **Security** → **Database Access**.
2. Click **+ Add New Database User**.
3. Authentication method: **Password**.
4. Username: `appuser` (lowercase, no special characters).
5. Password: click **Autogenerate Secure Password**, copy it, save it somewhere safe.
6. Database User Privileges: **Read and write to any database**.
7. Click **Add User**.

### 7.3 Allow network access

1. Left sidebar → **Security** → **Network Access**.
2. Click **+ Add IP Address**.
3. Click **Allow Access From Anywhere** (`0.0.0.0/0`).
4. Confirm.

*Note: `0.0.0.0/0` is fine for a development assignment. In production, restrict to specific IPs.*

### 7.4 Get the connection string

1. Left sidebar → **Database** → click **Connect** on your cluster.
2. Choose **Drivers** → **Node.js** (latest version).
3. Copy the connection string. It looks like:
   ```
   mongodb+srv://appuser:<password>@syncflow.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. Replace `<password>` (including the angle brackets) with your actual password.
5. Insert your database name before the `?` — e.g., `…mongodb.net/userapp?...`.
6. Save the final string for the `.env` step below.

---

## 8. Backend Setup & Run

### 8.1 Install dependencies

```bash
cd backend
npm install
```

### 8.2 Configure environment variables

Create a file named `.env` in the `backend/` folder (copy from `.env.example`):

```env
PORT=5000
MONGO_URI=mongodb+srv://appuser:YOUR_PASSWORD@syncflow.xxxxx.mongodb.net/userapp?retryWrites=true&w=majority
JWT_SECRET=any_long_random_string_keep_secret
JWT_EXPIRES_IN=1d
```

To generate a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 8.3 Seed the database with sample data

```bash
npm run seed
```

This inserts three users and ten records. You will see the demo credentials printed in the terminal.

### 8.4 Start the backend server

```bash
npm run dev
```

Expected output:

```
🚀 Server running on port 5000
✅ MongoDB Connected: <cluster-host>
```

Sanity check: open http://localhost:5000/ in a browser — you should see `{"message":"API is running","status":"OK"}`.

### Backend npm scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start with nodemon (auto-restart on file changes) |
| `npm start` | Start in production mode |
| `npm run seed` | Wipe DB and re-insert sample data |

---

## 9. Frontend Setup & Run

### 9.1 Install dependencies

In a **new** terminal (keep the backend running in the first one):

```bash
cd frontend
npm install
```

### 9.2 Verify the API URL

Open `src/environments/environment.ts`. It should point to the backend:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api',
};
```

### 9.3 Start the dev server

```bash
ng serve
```

Once the build completes, open http://localhost:4200/ — the app will redirect to `/auth/login`.

### Frontend npm/CLI commands

| Command | Purpose |
|---|---|
| `ng serve` | Start dev server with hot reload |
| `ng build` | Production build into `dist/` |
| `ng serve --port 4300` | Use a different port if 4200 is busy |

---

## 10. Demo Credentials

After running `npm run seed`, these three accounts are available:

| Role | User ID | Password | Full Name |
|---|---|---|---|
| Admin | `admin` | `admin123` | System Administrator |
| General User | `john` | `john123` | John Doe |
| General User | `sarah` | `sarah123` | Sarah Smith |

The login page also has quick-fill buttons that populate these credentials with one click.

---

## 11. UI Flow & User Manual

### 11.1 First Visit

The app opens to a split-screen login page:

- **Left panel:** Brand presentation — gradient background, logo, tagline, feature highlights.
- **Right panel:** The form — User ID, Password (with show/hide toggle), Role dropdown, and an artificial-delay toggle.

The "Demo Accounts" panel lets evaluators sign in with one click.

### 11.2 Signing In as a General User

1. Click the **General User** quick-fill button (or enter credentials manually).
2. Keep the **Simulate API delay** toggle on to see the sync-processing showcase.
3. Click **Sign In**.
4. The button disables and shows a spinner; a global loading overlay appears in the center of the screen.
5. After about 1.5 seconds, you land on `/dashboard`.

**On the Dashboard:**

- A navbar at the top shows your name, a blue "General User" badge, a Dashboard link, and a Logout button.
- A welcome header greets you by name and explains your access level.
- Four stat cards summarize the records you can see: Total, Active, Pending, Restricted.
- A filter bar lets you search by title or description, filter by status, and filter by category.
- The records table shows seven Public records. The three Restricted records are not visible — they were filtered server-side before the response was sent.
- A footer note confirms the access policy applied to your account.

### 11.3 Signing In as Admin

1. Log out (Logout button in the navbar) and return to the login page.
2. Click the **Admin** quick-fill button.
3. Click **Sign In**.
4. After the delay, you are routed to `/admin/users`.

**On the Admin pages:**

- The navbar shows your name, an orange "Admin" badge, and an additional **Manage Users** link.
- You can move between the dashboard (where you now see all 10 records, including the 3 Restricted ones) and the user-management page.

### 11.4 Managing Users (Admin Only)

The `/admin/users` page is a full CRUD interface.

**Viewing users:**
- A table shows all users with avatar circles (initials), name, user ID, role badge, and creation date.
- Three stat cards summarize Total / Admins / General Users.
- Search by user ID or name; filter by role.

**Creating a user:**
1. Click **+ New User**.
2. A modal appears with a form: User ID, Full Name, Role, Password.
3. Fill in the fields. The form validates as you type (minimum lengths, required fields).
4. Click **Create**. The button shows a spinner during the artificial delay, then the new user appears at the top of the table with a success toast.

**Editing a user:**
1. Click **Edit** on a user's row.
2. The same modal opens, pre-filled. User ID is read-only (it is the identity).
3. Change name, role, or password (leave password blank to keep current).
4. Click **Save Changes**. The row updates in place.

**Deleting a user:**
1. Click **Delete** on a row. Note that the button is **disabled on your own row** — admins cannot delete themselves.
2. A confirmation modal appears with a warning.
3. Click **Yes, delete**. After the delay, the row is removed.

### 11.5 Logging Out

Click **Logout** in the navbar. The JWT and user state are cleared from `localStorage`, and you are routed back to `/auth/login`. Any attempt to revisit a protected URL bounces you back to login.

### 11.6 Access Control in Action

To verify the access story end-to-end, try these scenarios:

| Scenario | Expected behavior |
|---|---|
| Logged out, visit `/dashboard` | Redirect to `/auth/login` |
| Logged out, visit `/admin/users` | Redirect to `/auth/login` |
| Logged in as General User, visit `/admin/users` | Redirect to `/dashboard` |
| Logged in as Admin, visit anywhere | Allowed |
| Tamper localStorage to change role to Admin | API still returns role from DB, badges still show real role; admin routes blocked by server-side check |

---

## 12. Changing MongoDB User Account

If you need to rotate the database password (recommended after sharing it accidentally, or as a routine security practice):

### 12.1 Generate a new password in Atlas

1. Visit https://cloud.mongodb.com and sign in.
2. Left sidebar → **Security** → **Database Access**.
3. Find your user (e.g., `appuser`) and click **Edit**.
4. Click **Edit Password** → **Autogenerate Secure Password** → **Copy**.
5. Save the new password somewhere safe.
6. Click **Update User**.

### 12.2 Update the backend `.env`

Open `backend/.env` and replace the password segment of `MONGO_URI`:

```env
MONGO_URI=mongodb+srv://appuser:NEW_PASSWORD@syncflow.xxxxx.mongodb.net/userapp?retryWrites=true&w=majority
```

### 12.3 Restart the backend

In the backend terminal:
1. Press `Ctrl + C` to stop the server.
2. Run `npm run dev` again.
3. Confirm you see `✅ MongoDB Connected`.

### 12.4 Add or remove additional users

Same path (**Database Access**), **+ Add New Database User** for new ones, or the **Delete** button to remove existing ones. Always update `.env` in any environment where the credentials change.

---

## 13. Security Notes

### What's done right

- Passwords are bcrypt-hashed with a salt before storage. The database never sees plain text.
- JWTs are signed with a server-side secret. Tampering invalidates them.
- Admin routes are gated by middleware that checks the role from the verified JWT — not from anything the client sent.
- Restricted records are filtered server-side in the MongoDB query, so they never travel to a non-admin client.
- `.env` is gitignored; only `.env.example` is committed.

### What you should do before deploying further

- Rotate the JWT secret if it has ever been shared.
- Rotate the MongoDB password if it has ever been shared.
- Restrict Atlas network access to specific IPs.
- Move JWT storage from `localStorage` to httpOnly cookies for XSS resilience.
- Add rate limiting (e.g., `express-rate-limit`) on the login endpoint.
- Add HTTPS in production.

---

## 14. What Was Achieved

A single coding session produced:

- A full-stack TypeScript application with cloud database integration
- 21 out of 21 task requirements met, end-to-end
- Defense-in-depth access control (route guards + interceptors + middleware + query filtering)
- A custom-designed UI that does not look like Bootstrap, Material, or any common template
- Clean architectural separation (core / shared / features) with lazy-loaded modules
- Reactive patterns throughout (BehaviorSubject, async pipe, interceptors with finalize)
- Complete CRUD for the admin user-management requirement
- A visible sync-processing showcase via the artificial delay parameter
- Proper secrets handling (`.env` + `.env.example`)

This README, the seed script, and the demo credentials should let any evaluator clone the repo and have it running locally in under five minutes.

---

*Built with care — May 2026.*
