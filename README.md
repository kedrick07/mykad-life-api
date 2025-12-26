# MyKad L.I.F.E. — Setup & Run Guide

**MyKad L.I.F.E.** (Locality-Integrated Field Evidence System) is an offline-first birth registration platform for Malaysia's Orang Asli communities. This guide covers setup and running both the backend API and frontend application.

---

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 18+** (LTS recommended) — [Download](https://nodejs.org/)
- **npm 9+** or **yarn**
- **MongoDB 5+** (local or cloud) — [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **Git**

### Verify Installation

```bash
node --version    # Should be v18+
npm --version     # Should be 9+
git --version     # Any recent version
```

---

## Backend Setup (API Server)

### 1. Clone the Backend Repository

```bash
git clone https://github.com/kedrick07/mykad-life-api.git
cd mykad-life-api
```

### 2. Install Dependencies

```bash
npm install
```

Expected packages: Express.js, Mongoose, Passport.js, bcryptjs, Helmet, CORS, Winston, Joi, etc.

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/mykad-life-dev
# OR if using MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mykad-life-dev?retryWrites=true&w=majority

# JWT & Auth
JWT_SECRET=your-super-secret-jwt-key-here-min-32-chars
JWT_EXPIRE=15m
REFRESH_TOKEN_EXPIRE=7d

# CORS
FRONTEND_URL=http://localhost:5173

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads

# Logging
LOG_LEVEL=debug
```

**Important:** Replace `JWT_SECRET` with a strong random string (at least 32 characters). In production, use a secrets manager.

### 4. Create MongoDB Database

If using local MongoDB:

```bash
# Start MongoDB daemon (on macOS/Linux)
mongod

# Or on Windows, use MongoDB GUI or start service
```

If using **MongoDB Atlas** (cloud), get your connection URI and paste it in `.env.local`.

### 5. Seed Initial Data

```bash
npm run seed
```

This creates:
- **Test Users:**
  - Registration Officer: `username: officer01`, `password: Officer@123`
  - JPN Officer: `username: jpn01`, `password: JPN@123`
- **KIG Data:** Settlement codes (Kampung Identity Grid)

### 6. Start the Backend Server

```bash
npm start
```

Expected output:
```
✓ Server running on http://localhost:3000
✓ MongoDB connected
✓ Listening for requests...
```

### 7. Verify Backend is Running

Test the health endpoint in another terminal:

```bash
curl http://localhost:3000/api/health
```

Should return:
```json
{ "status": "ok", "message": "Backend is running" }
```

---

## Frontend Setup (React + Vite)

### 1. Clone the Frontend Repository (New Terminal)

```bash
git clone https://github.com/kedrick07/mykad-life-frontend.git
cd mykad-life-frontend
```

### 2. Install Dependencies

```bash
npm install
```

Expected packages: React, Vite, Axios, i18next, IndexedDB, Lucide React, etc.

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# API Server
VITE_API_URL=http://localhost:3000

# App Config
VITE_APP_NAME=MyKad L.I.F.E.
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_OFFLINE=true
VITE_ENABLE_AUDIO=true
VITE_ENABLE_CAMERA=true
VITE_ENABLE_GPS=true
```

### 4. Start the Frontend Development Server

```bash
npm run dev
```

Expected output:
```
  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### 5. Open in Browser

Navigate to **http://localhost:5173** in your web browser.

---

## Testing the Application

### Login Credentials

**Role: Registration Officer (Village)**
```
Username: officer01
Password: Officer@123
```
Can: Create birth registration cases, upload evidence, manage offline drafts

**Role: JPN Officer (National Registration)**
```
Username: jpn01
Password: JPN@123
```
Can: Review cases, approve/reject, export to national system

### Test Workflow (Registration Officer)

1. **Login** with `officer01` credentials
2. **Select Role** → "Registration Officer"
3. **Select Language** → English (or test different dialects)
4. **Create New Case** → Start the 4-step wizard:
   - Step 1: Parent Verification (enter NRIC, try camera capture)
   - Step 2: Baby Details (enter birth info)
   - Step 3: Evidence Collection (camera, audio, GPS — test offline mode)
   - Step 4: Review & Submit (confirm before sending)
5. **Check Sync Status** → Offline cases are queued locally; sync when online

### Test Workflow (JPN Officer)

1. **Login** with `jpn01` credentials
2. **View Dashboard** → See pending cases by village
3. **Open Queue** → Filter by status, village, priority
4. **Review Case** → View evidence (photos, audio), parent details
5. **Make Decision** → Approve, reject, or request more info
6. **Sync to HQ** → Export approved cases

---

## Troubleshooting

### Backend Issues

**Port 3000 already in use:**
```bash
# Change port in .env.local
PORT=3001

# Or kill the process on port 3000
# macOS/Linux:
lsof -ti:3000 | xargs kill -9
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**MongoDB connection failed:**
- Verify MongoDB is running: `mongosh` (MongoDB Shell)
- Check `MONGODB_URI` in `.env.local`
- If using MongoDB Atlas, whitelist your IP address

**JWT secret not set:**
- Ensure `.env.local` includes `JWT_SECRET` with 32+ characters
- Restart the server after updating `.env`

**Database doesn't have test users:**
```bash
npm run seed
```

### Frontend Issues

**API connection refused:**
- Verify backend is running on `http://localhost:3000`
- Check `VITE_API_URL` in `.env.local`
- Check browser console (F12) for CORS errors

**Port 5173 already in use:**
```bash
# Vite will auto-increment to 5174, 5175, etc.
# Or explicitly specify:
npm run dev -- --port 5174
```

**Offline features not working:**
- Check IndexedDB in DevTools: **Application** → **IndexedDB** → `mykad-life`
- Ensure browser supports IndexedDB (all modern browsers do)
- Clear cache: DevTools → **Application** → **Clear storage**

**Camera/Microphone not working:**
- Ensure HTTPS or localhost (browsers block media API on HTTP)
- Check browser permissions (Settings → Privacy)
- Test in Chrome DevTools: **Sensors** tab

---

## Project Structure

### Backend (`mykad-life-api`)
```
src/
├── server.js              # Express app entry point
├── config/                # Configuration (database, env, CORS)
├── middleware/            # Auth, validation, error handling
├── routes/                # API endpoints
├── controllers/           # Business logic
├── models/                # Mongoose schemas
├── services/              # Reusable logic
├── utils/                 # Helpers (crypto, logger, errors)
└── uploads/               # Evidence files (local storage)
```

### Frontend (`mykad-life-frontend`)
```
src/
├── main.jsx               # Vite entry point
├── App.jsx                # Router & role-based routes
├── hooks/                 # Custom hooks (auth, offline, sync)
├── context/               # React Context (auth, app state, language)
├── components/            # Reusable UI components
├── screens/               # Full page screens (RO & JPN workflows)
├── utils/                 # Helpers (API client, validation, storage)
├── i18n/                  # Multi-language & dialect support
└── styles/                # Global CSS & tokens
```

---

## API Endpoints (Quick Reference)

### Authentication
- `POST /api/auth/login` — Login (username, password)
- `POST /api/auth/logout` — Logout (invalidate session)
- `POST /api/auth/refresh` — Refresh JWT token

### Cases (Birth Registrations)
- `POST /api/cases` — Create new case (RO only)
- `GET /api/cases` — List cases (filtered by role)
- `GET /api/cases/:id` — Get case details
- `PUT /api/cases/:id` — Update case (RO or JPN)
- `DELETE /api/cases/:id` — Soft delete case

### Evidence (Photos, Audio, GPS)
- `POST /api/evidence/upload` — Upload evidence file
- `GET /api/evidence/:id` — Retrieve evidence file

### KIG (Kampung Identity Grid)
- `GET /api/kig` — List all villages (offline-loaded)
- `GET /api/kig/state/:code` — Filter by state

### Audit Logs
- `GET /api/audit` — View audit trail (admin/JPN only)
- `GET /api/audit/case/:id` — History for specific case

---

## Development Scripts

### Backend
```bash
npm start              # Run server
npm run dev           # Run with nodemon (auto-reload)
npm run seed          # Seed test data
npm test              # Run unit & integration tests
npm run lint          # Check code style
```

### Frontend
```bash
npm run dev           # Start dev server
npm run build         # Build for production
npm run preview       # Preview production build
npm run test          # Run tests
npm run lint          # Check code style
```

---

## Environment Checklist

Before running the app, verify:

- [ ] Node.js 18+ installed
- [ ] MongoDB running (local or Atlas)
- [ ] Backend `.env.local` configured with `MONGODB_URI` and `JWT_SECRET`
- [ ] Frontend `.env.local` configured with `VITE_API_URL`
- [ ] Backend started on `http://localhost:3000`
- [ ] Frontend started on `http://localhost:5173`
- [ ] Can login with test credentials (officer01 or jpn01)
- [ ] Browser console shows no CORS or API errors
- [ ] Camera & microphone permissions granted (if testing evidence capture)

---

## Next Steps

1. **Explore the Dashboard** → Review the UI for Registration Officer and JPN Officer roles
2. **Test Offline Mode** → Toggle DevTools Network to "Offline" and create a case
3. **Review API Docs** → Check `docs/API.md` in backend repo for endpoint details
4. **Read Security** → See `security/SECURITY.md` for threat model and security practices
5. **Contribute** → Fork the repos, create feature branches, submit pull requests

---

## Support & Troubleshooting

**Issues?**
1. Check the troubleshooting section above
2. Review server logs: `tail -f logs/app.log` (if logging is enabled)
3. Check browser DevTools Console (F12) for client-side errors
4. Verify all `.env.local` variables are set correctly

**Deployment?**
See `docs/DEPLOYMENT.md` in each repo for production checklist (HTTPS, environment secrets, database hardening, etc.)

---

## License

This project is part of the GodamLah Smart ID Hackathon 2025 (Inclusivity Track). See LICENSE.md in each repository for details.

---

**Happy coding! 🚀**

Last Updated: December 26, 2025
