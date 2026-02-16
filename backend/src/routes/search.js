const { Router } = require('express');
const SearchController = require('../controllers/searchController');
const { authenticate } = require('../middleware/auth');

const router = Router();

router.use(authenticate);

router.get('/:boardId/tasks', SearchController.searchTasks);

module.exports = router;