const express = require('express');
const { authenticate } = require('../middleware/auth');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.use(authenticate);

router.get('/products', dashboardController.getProducts);
router.get('/historical', dashboardController.getHistoricalComparison);

module.exports = router;