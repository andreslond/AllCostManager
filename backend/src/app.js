const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use(require('./middleware/requestLogger'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/units', require('./routes/units'));
app.use('/api/inputs', require('./routes/inputs'));
app.use('/api/products', require('./routes/products'));
app.use('/api/input-cost-versions', require('./routes/inputCostVersions'));
app.use('/api/recipe-versions', require('./routes/recipeVersions'));
app.use('/api/recipe-lines', require('./routes/recipeLines'));
app.use('/api/input-mappings', require('./routes/inputMappings'));
app.use('/api/dashboard', require('./routes/dashboard'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: { message: 'Internal server error' } });
});

module.exports = app;