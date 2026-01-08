const express = require('express');
const { authenticate } = require('../middleware/auth');
const router = express.Router();
const recipeVersionsController = require('../controllers/recipeVersionsController');

router.use(authenticate);

router.get('/', recipeVersionsController.getAll);
router.get('/:id', recipeVersionsController.getById);
router.post('/', recipeVersionsController.create);
router.post('/:id/copy', recipeVersionsController.copyVersion);
router.put('/:id', recipeVersionsController.update);
router.delete('/:id', recipeVersionsController.delete);

module.exports = router;