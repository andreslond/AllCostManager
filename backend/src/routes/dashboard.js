const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.get('/products', dashboardController.getProducts);
router.get('/historical', dashboardController.getHistoricalComparison);
router.get('/user-products', dashboardController.getUserProducts);

module.exports = router;