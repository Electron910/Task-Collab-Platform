const { Router } = require('express');
const BoardController = require('../controllers/boardController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createBoardSchema, updateBoardSchema, addMemberSchema } = require('../validators/boardValidator');

const router = Router();

router.use(authenticate);

router.get('/', BoardController.getBoards);
router.get('/:id', BoardController.getBoardById);
router.post('/', validate(createBoardSchema), BoardController.createBoard);
router.put('/:id', validate(updateBoardSchema), BoardController.updateBoard);
router.delete('/:id', BoardController.deleteBoard);

// Members
router.post('/:id/members', validate(addMemberSchema), BoardController.addMember);
router.delete('/:id/members/:memberId', BoardController.removeMember);

module.exports = router;