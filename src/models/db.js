// src/models/db.js
// Mock in-memory database (replace with MongoDB/PostgreSQL in production)

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

// Pre-seed users (passwords are hashed at startup - see initDB)
let users = [];

// Whitelist of valid refresh tokens (in production, store in DB/Redis)
let refreshTokenWhitelist = new Set();

const initDB = async () => {
  const salt = await bcrypt.genSalt(10);

  users = [
    {
      id: uuidv4(),
      email: 'admin@aigenius.com',
      password: await bcrypt.hash('Admin@123', salt),
      role: 'Admin',
    },
    {
      id: uuidv4(),
      email: 'premium@aigenius.com',
      password: await bcrypt.hash('Premium@123', salt),
      role: 'Premium_User',
    },
    {
      id: uuidv4(),
      email: 'free@aigenius.com',
      password: await bcrypt.hash('Free@123', salt),
      role: 'Free_User',
    },
  ];

  console.log('✅ Mock database initialized with seed users');
};

const findUserByEmail = (email) =>
  users.find((u) => u.email === email) || null;

const findUserById = (id) =>
  users.find((u) => u.id === id) || null;

const addRefreshToken = (token) => refreshTokenWhitelist.add(token);

const hasRefreshToken = (token) => refreshTokenWhitelist.has(token);

const removeRefreshToken = (token) => refreshTokenWhitelist.delete(token);

module.exports = {
  initDB,
  findUserByEmail,
  findUserById,
  addRefreshToken,
  hasRefreshToken,
  removeRefreshToken,
};
