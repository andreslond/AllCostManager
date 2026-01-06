const express = require('express');
const { authenticate } = require('../middleware/auth');
const router = express.Router();
const inputCostVersionsController = require('../controllers/inputCostVersionsController');

router.use(authenticate);

router.get('/', inputCostVersionsController.getAll);
router.get('/history/:input_id', inputCostVersionsController.getHistory);
router.post('/', inputCostVersionsController.create);
router.put('/:id', inputCostVersionsController.update);
router.delete('/:id', inputCostVersionsController.delete);

module.exports = router;