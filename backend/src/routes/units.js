const express = require('express');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();
const unitsController = require('../controllers/unitsController');

router.use(requireAuth);

router.get('/', unitsController.getAll);
router.get('/:id', unitsController.getById);
router.post('/', unitsController.create);
router.put('/:id', unitsController.update);
router.delete('/:id', unitsController.delete);

module.exports = router;