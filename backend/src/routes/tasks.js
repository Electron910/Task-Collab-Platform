const { Router } = require('express');
const TaskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createTaskSchema, updateTaskSchema, moveTaskSchema } = require('../validators/taskValidator');

const router = Router();

router.use(authenticate);

router.post('/', validate(createTaskSchema), TaskController.createTask);
router.get('/:id', TaskController.getTask);
router.put('/:id', validate(updateTaskSchema), TaskController.updateTask);
router.delete('/:id', TaskController.deleteTask);
router.put('/:id/move', validate(moveTaskSchema), TaskController.moveTask);
router.put('/reorder/:listId', TaskController.reorderTasks);

module.exports = router;