const { Router } = require('express');
const ActivityController = require('../controllers/activityController');
const { authenticate } = require('../middleware/auth');

const router = Router();

router.use(authenticate);

router.get('/:boardId', ActivityController.getActivities);

module.exports = router;