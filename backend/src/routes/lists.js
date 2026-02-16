const { Router } = require('express');
const ListController = require('../controllers/listController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createListSchema, updateListSchema, reorderListSchema } = require('../validators/listValidator');

const router = Router();

router.use(authenticate);

router.post('/', validate(createListSchema), ListController.createList);
router.put('/:id', validate(updateListSchema), ListController.updateList);
router.delete('/:id', ListController.deleteList);
router.put('/reorder/:boardId', validate(reorderListSchema), ListController.reorderLists);

module.exports = router;