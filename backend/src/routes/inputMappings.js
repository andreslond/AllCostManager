const express = require('express');
const router = express.Router();
const inputMappingsController = require('../controllers/inputMappingsController');

router.get('/', inputMappingsController.getAll);
router.post('/', inputMappingsController.create);
router.put('/:id', inputMappingsController.update);
router.delete('/:id', inputMappingsController.delete);

module.exports = router;