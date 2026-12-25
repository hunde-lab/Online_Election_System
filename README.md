# CivicVote — Online Election Voting System

A full-stack web application for conducting simulated online elections, built with **React 19, Vite, Tailwind CSS, Node.js, Express 5, Sequelize 6, and MySQL**.

> **Disclaimer:** This project is an **educational and portfolio simulation**. It is not government-certified and is not suitable for official public elections without independent security, privacy, accessibility, and legal audits.

---

## Features

### Public
- Modern civic-tech landing page with live election status, snapshot metrics, and countdown timer
- Public election results dashboard with interactive **Doughnut** and **Bar** charts (Recharts), detailed tally table, tie detection, and auto-refresh
- Clear labeling between **Preliminary / Live Results**, **Final Results**, and **Withheld Results**
- Light / dark theme toggle with persistence
- Fully responsive navigation and layouts across mobile, tablet, and desktop

### Voter Portal
- Two-step sign-in: **Fayda National ID + Date of Birth** followed by backend-verified **6-digit OTP** (demo code surfaced only when `NODE_ENV=development`)
- Dedicated **Voter Dashboard** with personalized greeting, eligibility badge, election schedule countdown, voting instructions, and participation receipt reference
- Clean ballot selection experience with search, sort, visual selection state, sticky review bar, and confirmation modal
- Atomic server-side vote submission inside a database transaction with row locking and duplicate-vote prevention
- Real SHA-256 participation receipt hash on the confirmation page (party selection is never shown in receipts or admin views)

### Admin Console
- Role-protected login supporting `admin` and `super_admin` JWT claims
- Overview analytics dashboard with KPI cards, party vote bar chart, turnout doughnut chart, and full party standings (including 0-vote parties)
- Election control panel: open/close voting, update election title/description, schedule start/end times, and toggle public results visibility
- Political party management (create, edit, search, delete blocked if votes exist)
- Registered voter management with server-side search, status filter, pagination, add & edit modals (never displays ballot choice or resets `has_voted`)
- Non-sensitive audit activity log timeline

---

## Verified Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 3.4, React Router DOM 7, Axios, Recharts 3, Heroicons, Headless UI, React Hot Toast, canvas-confetti |
| **Backend** | Node.js, Express 5, Sequelize 6, mysql2, JSON Web Tokens (JWT), bcryptjs, express-validator, Helmet, CORS, dotenv |
| **Database** | MySQL (XAMPP recommended) |

---

## Project Structure

```text
online-election-system/
├── backend/
│   ├── server.js                      # Express app entry point, CORS, Helmet, health check
│   ├── .env.example                   # Environment template (copy to .env)
│   └── src/
│       ├── config/database.js         # Sequelize config & safe additive table initialization
│       ├── controllers/               # voterController, adminController, resultsController
│       ├── middleware/                # auth, validator, errorHandler, rateLimiter
│       ├── models/                    # Voter, Party, Vote, Admin, ElectionStatus, ElectionSetting, ActivityLog
│       ├── routes/                    # voterRoutes, adminRoutes, resultsRoutes
│       └── utils/                     # generateToken, voteHash, otpStore, electionHelper, activityLogger, ageCalculator, seed, smokeTest
├── database/
│   ├── schema.sql                     # Fresh installation schema
│   └── migrations/001_improvements.sql # Non-destructive migration for existing databases
└── frontend/
    ├── index.html                     # Inter font & no-flash theme loader
    ├── .env.example                   # Frontend API URL template (copy to .env)
    └── src/
        ├── components/
        │   ├── ui/                    # Reusable design system components
        │   ├── admin/                 # PartyModal, VoterModal, ElectionSettingsPanel
        │   ├── Layout.jsx, Navbar.jsx, Footer.jsx, LoadingSpinner.jsx
        ├── context/                   # AuthContext, ThemeContext
        ├── pages/                     # Home, VoterLogin, VoterDashboard, Voting, VoteSuccess, Results, AdminLogin, AdminDashboard, NotFound
        └── services/api.js            # Role-aware Axios client
```

---

## Local Setup (VS Code + XAMPP + MySQL)

### Prerequisites
- **Node.js** v18+ (recommended v20+)
- **XAMPP** with **MySQL** running on port `3306`
- **VS Code** (and optional **Postman** for API testing)

### 1. Database Setup
Start **MySQL** from the XAMPP Control Panel, then open phpMyAdmin (`http://localhost/phpmyadmin`) or the MySQL CLI:

- **Fresh installation:** Import [database/schema.sql](database/schema.sql) to create `election_system` and all tables.
- **Existing database:** **Back up first**, then run [database/migrations/001_improvements.sql](database/migrations/001_improvements.sql):
  ```bash
  mysqldump -u root election_system > backup.sql
  mysql -u root election_system < database/migrations/001_improvements.sql
  ```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and set strong local values (never commit `.env`!):
- `JWT_SECRET`: a random string of at least 32 characters
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` (used by the seed script only)

Run the safe, idempotent seed script (creates default admin, sample parties, demo voters, and initial election status/settings **only if missing**):
```bash
node src/utils/seed.js
```

Start the backend API:
```bash
npm run dev
```
Verify health at `http://localhost:5000/api/health`.

### 3. Frontend Setup
Open a second terminal in VS Code:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open the URL printed by Vite (default: `http://localhost:5173`).

---

## Testing & Verification

### Frontend Build & Lint
```bash
cd frontend
npm run lint
npm run build
```

### Backend API Smoke Tests
With the backend server running and MySQL connected:
```bash
cd backend
node src/utils/smokeTest.js
```
To also test admin login and voter/admin role isolation:
```bash
# PowerShell
$env:ADMIN_EMAIL="your_admin_email"; $env:ADMIN_PASSWORD="your_admin_password"; node src/utils/smokeTest.js
```

---

## Security & Privacy Notes
- Passwords are hashed with **bcryptjs**.
- JWT secrets are required from environment variables (server fails fast if missing or too short).
- Pre-OTP tokens (`voter_otp`) are strictly rejected on all voting routes.
- Admin tokens are rejected on voter-only routes (and vice versa).
- Login, OTP, and vote endpoints are protected by in-memory rate limiters.
- Input validation runs on all write/auth endpoints via `express-validator`.
- **Privacy Architecture Note:** The existing relational `votes` table retains both `voter_id` and `party_id` for compatibility with existing data. While API responses, receipts, and admin interfaces never reveal a voter's selected party, anyone with direct database access could inspect `votes`. For stronger anonymity in a future revision, decouple ballot choices from voter participation records.
- **OTP Delivery Note:** OTP codes are simulated and logged/returned only when `NODE_ENV=development`. Production deployments require an SMS/email gateway and Redis-backed OTP/rate-limit stores.
