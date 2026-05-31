// src/controllers/aiController.js

/**
 * GET /api/ai/free-model
 * All logged-in users
 */
const freeModel = (req, res) => {
  return res.status(200).json({
    status: 'success',
    model: 'AI-Genius Free Model v1',
    user: req.user.email,
    role: req.user.role,
    result: 'Hello from the Free AI Model! 🤖 Basic text generation is available to all users.',
  });
};

/**
 * POST /api/ai/premium-model
 * Premium_User and Admin only
 */
const premiumModel = (req, res) => {
  const { prompt } = req.body;
  return res.status(200).json({
    status: 'success',
    model: 'AI-Genius Premium Model v3',
    user: req.user.email,
    role: req.user.role,
    prompt: prompt || '(no prompt provided)',
    result: '✨ Premium AI response: Advanced text & image generation unlocked! Your subscription gives you access to GPT-4 level capabilities.',
  });
};

/**
 * DELETE /api/ai/purge-cache
 * Admin only
 */
const purgeCache = (req, res) => {
  return res.status(200).json({
    status: 'success',
    action: 'CACHE_PURGED',
    performedBy: req.user.email,
    role: req.user.role,
    message: '🗑️ All AI model caches have been successfully purged by Admin.',
    timestamp: new Date().toISOString(),
  });
};

module.exports = { freeModel, premiumModel, purgeCache };
