const { Router } = require('express');
const authRoutes = require('./auth');
const boardRoutes = require('./boards');
const listRoutes = require('./lists');
const taskRoutes = require('./tasks');
const activityRoutes = require('./activities');
const searchRoutes = require('./search');
const { apiLimiter } = require('../middleware/rateLimiter');

const router = Router();

router.use(apiLimiter);

router.use('/auth', authRoutes);
router.use('/boards', boardRoutes);
router.use('/lists', listRoutes);
router.use('/tasks', taskRoutes);
router.use('/activities', activityRoutes);
router.use('/search', searchRoutes);

module.exports = router;