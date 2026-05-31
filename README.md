# 🤖 AI-Genius — JWT Auth & RBAC Backend

Secure, stateless authentication and authorization subsystem for the AI-Genius SaaS platform. Built with **Node.js**, **Express**, and **JWT**.

---

## 🗂️ Project Structure

```
ai-genius/
├── src/
│   ├── server.js                   # Entry point
│   ├── config/
│   │   └── jwt.js                  # Token sign/verify helpers
│   ├── controllers/
│   │   ├── authController.js       # Login, Refresh, Logout
│   │   └── aiController.js         # Mock AI endpoints
│   ├── middleware/
│   │   ├── auth.js                 # protect + restrictTo
│   │   └── errorHandler.js         # Centralized error handling
│   ├── models/
│   │   └── db.js                   # Mock in-memory DB
│   └── routes/
│       ├── authRoutes.js
│       └── aiRoutes.js
├── postman/
│   └── AI-Genius.postman_collection.json
├── .env                            # ⚠️ Never commit this
├── .env.example                    # Commit this instead
├── .gitignore
└── package.json
```

---

## ⚙️ Setup in VS Code (Step-by-Step)

### Step 1 — Open the project in VS Code
```bash
# Open VS Code in the project folder
code ai-genius
```
Or: Open VS Code → File → Open Folder → select `ai-genius`

### Step 2 — Install dependencies
Open the **integrated terminal** (`` Ctrl+` `` or View → Terminal):
```bash
npm install
```

### Step 3 — Create your `.env` file
The `.env` file is already included in this project. If you need to recreate it:
```bash
cp .env.example .env
```
Then open `.env` and fill in your own secrets.

### Step 4 — Run the server

**Development mode** (auto-restarts on file changes):
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

You should see:
```
✅ Mock database initialized with seed users
🚀 AI-Genius Auth Server running on http://localhost:3000
```

### Step 5 — Test with Postman

1. Open **Postman** (download from https://postman.com if needed)
2. Click **Import** → select `postman/AI-Genius.postman_collection.json`
3. Run requests in order (see workflow below)

---

## 🔑 Test Accounts (Pre-seeded)

| Role         | Email                     | Password     |
|--------------|---------------------------|--------------|
| Admin        | admin@aigenius.com        | Admin@123    |
| Premium_User | premium@aigenius.com      | Premium@123  |
| Free_User    | free@aigenius.com         | Free@123     |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint             | Description                        |
|--------|----------------------|------------------------------------|
| POST   | `/api/auth/login`    | Login → returns access token + sets refresh cookie |
| POST   | `/api/auth/refresh`  | Refreshes access token using cookie |
| POST   | `/api/auth/logout`   | Revokes refresh token + clears cookie |

### AI (all require `Authorization: Bearer <token>`)
| Method | Endpoint                  | Roles Allowed              |
|--------|---------------------------|----------------------------|
| GET    | `/api/ai/free-model`      | All logged-in users        |
| POST   | `/api/ai/premium-model`   | Premium_User, Admin        |
| DELETE | `/api/ai/purge-cache`     | Admin only                 |

---

## 🔄 Full Workflow

```
1. POST /api/auth/login          → Get access token (15m) + refresh cookie (7d)
2. GET  /api/ai/free-model       → Works for all roles
3. POST /api/ai/premium-model    → Works for Premium + Admin; 403 for Free_User
4. DELETE /api/ai/purge-cache    → Works for Admin only; 403 for others
5. [Access token expires after 15 min]
6. POST /api/auth/refresh        → Gets new access token from cookie
7. POST /api/auth/logout         → Revokes refresh token
```

---

## 🔐 Security Features

- ✅ Passwords hashed with **bcrypt** (salt rounds = 10)
- ✅ Access Token: **15 minutes**, sent in response body
- ✅ Refresh Token: **7 days**, stored in `httpOnly; Secure; SameSite=Strict` cookie
- ✅ Refresh token **whitelist** (revoked on logout)
- ✅ JWT payload contains only `id`, `email`, `role` — **no passwords**
- ✅ Secrets managed via **dotenv** / `.env`
- ✅ Centralized error handling with proper **401/403** status codes
- ✅ RBAC via composable `restrictTo(...roles)` middleware

---

## 📦 Dependencies

| Package        | Purpose                        |
|----------------|--------------------------------|
| express        | Web framework                  |
| jsonwebtoken   | JWT sign & verify              |
| bcryptjs       | Password hashing               |
| cookie-parser  | Read httpOnly cookies          |
| dotenv         | Environment variable loading   |
| uuid           | Generate unique user IDs       |
| nodemon        | Auto-restart in dev (devDep)   |
