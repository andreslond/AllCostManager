const express = require('express');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Public routes - explicitly define public routes here
// Example: router.post('/auth/login', authController.login);
// Currently, no public routes under /api, all are protected by default

// Apply authentication middleware to all subsequent routes
router.use(requireAuth);

// Mount protected route modules
router.use('/v1/auth', require('./auth'));
router.use('/v1/units', require('./units'));
router.use('/v1/inputs', require('./inputs'));
router.use('/v1/products', require('./products'));
router.use('/v1/input-cost-versions', require('./inputCostVersions'));
router.use('/v1/recipe-versions', require('./recipeVersions'));
router.use('/v1/recipe-lines', require('./recipeLines'));
router.use('/v1/input-mappings', require('./inputMappings'));
router.use('/v1/dashboard', require('./dashboard'));

module.exports = router;