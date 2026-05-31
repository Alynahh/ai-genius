// src/server.js
require('dotenv').config();

const express = require('express');
const cookieParser = require('cookie-parser');
const { initDB } = require('./models/db');
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Global Middleware ───────────────────────────────────────────────────────
app.use(express.json());
app.use(cookieParser());

// ─── Routes ─────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: '🤖 Welcome to AI-Genius Auth API',
    version: '1.0.0',
    endpoints: {
      auth: {
        login: 'POST /api/auth/login',
        refresh: 'POST /api/auth/refresh',
        logout: 'POST /api/auth/logout',
      },
      ai: {
        freeModel: 'GET /api/ai/free-model',
        premiumModel: 'POST /api/ai/premium-model',
        purgeCache: 'DELETE /api/ai/purge-cache',
      },
    },
    testAccounts: {
      admin: { email: 'admin@aigenius.com', password: 'Admin@123' },
      premium: { email: 'premium@aigenius.com', password: 'Premium@123' },
      free: { email: 'free@aigenius.com', password: 'Free@123' },
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} not found.`,
  });
});

// ─── Centralized Error Handler ───────────────────────────────────────────────
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────────────────────────
const startServer = async () => {
  await initDB(); // seed mock database
  app.listen(PORT, () => {
    console.log(`\n🚀 AI-Genius Auth Server running on http://localhost:${PORT}`);
    console.log(`📖 Test accounts:`);
    console.log(`   Admin:        admin@aigenius.com    / Admin@123`);
    console.log(`   Premium User: premium@aigenius.com  / Premium@123`);
    console.log(`   Free User:    free@aigenius.com     / Free@123\n`);
  });
};

startServer();
