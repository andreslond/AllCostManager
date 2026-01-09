const express = require('express');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();
const productsController = require('../controllers/productsController');

router.use(requireAuth);

router.get('/', productsController.getAll);
router.get('/:id', productsController.getById);
router.post('/', productsController.create);
router.put('/:id', productsController.update);
router.delete('/:id', productsController.delete);

module.exports = router;