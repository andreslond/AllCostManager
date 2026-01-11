const express = require('express');
const router = express.Router();
const inputsController = require('../controllers/inputs.controller');

router.get('/', inputsController.getAll);
router.get('/:id', inputsController.getById);
router.post('/', inputsController.create);
router.put('/:id', inputsController.update);
router.delete('/:id', inputsController.delete);

module.exports = router;