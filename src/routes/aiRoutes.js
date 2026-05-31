// src/routes/aiRoutes.js
const express = require('express');
const { freeModel, premiumModel, purgeCache } = require('../controllers/aiController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication first
router.use(protect);

// Free for all logged-in users
router.get('/free-model', freeModel);

// Premium_User and Admin only
router.post('/premium-model', restrictTo('Premium_User', 'Admin'), premiumModel);

// Admin only
router.delete('/purge-cache', restrictTo('Admin'), purgeCache);

module.exports = router;
