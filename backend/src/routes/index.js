const express = require('express');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Public routes - explicitly define public routes here
// Example: router.post('/auth/login', authController.login);
// Currently, no public routes under /api, all are protected by default

// Apply authentication middleware to all subsequent routes
router.use(requireAuth);

// Mount protected route modules
router.use('/auth', require('./auth'));
router.use('/units', require('./units'));
router.use('/inputs', require('./inputs'));
router.use('/products', require('./products'));
router.use('/input-cost-versions', require('./inputCostVersions'));
router.use('/recipe-versions', require('./recipeVersions'));
router.use('/recipe-lines', require('./recipeLines'));
router.use('/input-mappings', require('./inputMappings'));
router.use('/dashboard', require('./dashboard'));

module.exports = router;