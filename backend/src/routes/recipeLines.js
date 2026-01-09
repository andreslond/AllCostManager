const express = require('express');
const router = express.Router();
const recipeLinesController = require('../controllers/recipeLinesController');

router.get('/', recipeLinesController.getAll);
router.post('/', recipeLinesController.create);
router.put('/:id', recipeLinesController.update);
router.delete('/:id', recipeLinesController.delete);

module.exports = router;