const express = require('express');
const { authenticate } = require('../middleware/auth');
const router = express.Router();
const recipeLinesController = require('../controllers/recipeLinesController');

router.use(authenticate);

router.get('/', recipeLinesController.getAll);
router.post('/', recipeLinesController.create);
router.put('/:id', recipeLinesController.update);
router.delete('/:id', recipeLinesController.delete);

module.exports = router;