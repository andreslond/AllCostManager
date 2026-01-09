const pool = require('../config/database');
const Logger = require('../utils/logger');
const { createUserSupabaseClient } = require('../config/auth');

const getProducts = async (req, res) => {
  try {
    const { product_id, version, start_date, end_date } = req.query;

    Logger.info('DashboardController.getProducts: Fetching dashboard products', {
      userId: req.user?.id,
      filters: { product_id, version, start_date, end_date }
    });

    let query = `
      SELECT
        p.id as product_id,
        p.name as product_name,
        rv.id as version_id,
        rv.version,
        rv.sale_price,
        rv.total_cost,
        rv.margin_percentage,
        rv.created_at as version_created_at
      FROM ar_costing.products p
      JOIN ar_costing.recipe_versions rv ON p.id = rv.product_id
      WHERE 1=1
    `;
    let params = [];
    let paramIndex = 1;

    if (product_id) {
      query += ` AND p.id = $${paramIndex}`;
      params.push(product_id);
      paramIndex++;
    }
    if (version) {
      query += ` AND rv.version = $${paramIndex}`;
      params.push(version);
      paramIndex++;
    }
    if (start_date) {
      query += ` AND rv.created_at >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }
    if (end_date) {
      query += ` AND rv.created_at <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }

    query += ' ORDER BY p.name, rv.created_at DESC';

    const { rows } = await pool.query(query, params);

    // Add warnings
    const results = rows.map(row => {
      const marginPercentage = parseFloat(row.margin_percentage || 0);
      const warnings = [];
      if (marginPercentage < 75) {
        warnings.push('Margin below 75% target');
      }
      if (marginPercentage < 60) {
        warnings.push('Margin critically low (<60%)');
      }
      return {
        ...row,
        warnings
      };
    });

    Logger.info('DashboardController.getProducts: Dashboard data retrieved', {
      userId: req.user?.id,
      resultCount: results.length,
      filters: { product_id, version, start_date, end_date }
    });

    res.json(results);
  } catch (error) {
    Logger.error('DashboardController.getProducts: Error fetching dashboard products', {
      userId: req.user?.id,
      error: error.message,
      stack: error.stack,
      filters: req.query
    });
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

const getHistoricalComparison = async (req, res) => {
  try {
    const { product_id, start_date, end_date } = req.query;
    if (!product_id) {
      return res.status(400).json({ error: 'product_id is required' });
    }

    let query = `
      SELECT
        rv.version,
        rv.created_at,
        rv.total_cost,
        rv.margin_percentage,
        rv.sale_price
      FROM ar_costing.recipe_versions rv
      WHERE rv.product_id = $1
    `;
    let params = [product_id];
    let paramIndex = 2;

    if (start_date) {
      query += ` AND rv.created_at >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }
    if (end_date) {
      query += ` AND rv.created_at <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }

    query += ' ORDER BY rv.created_at DESC';

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching historical comparison:', error);
    res.status(500).json({ error: 'Failed to fetch historical data' });
  }
};

const getUserProducts = async (req, res) => {
  try {
    const supabase = createUserSupabaseClient(req.supabaseToken);

    const { data, error } = await supabase
      .from('ar_costing.products')
      .select('*');

    if (error) {
      Logger.error('DashboardController.getUserProducts: Error fetching user products', {
        userId: req.user?.id,
        error: error.message
      });
      return res.status(500).json({ error: error.message });
    }

    Logger.info('DashboardController.getUserProducts: User products retrieved', {
      userId: req.user?.id,
      resultCount: data.length
    });

    res.json(data);
  } catch (error) {
    Logger.error('DashboardController.getUserProducts: Unexpected error', {
      userId: req.user?.id,
      error: error.message,
      stack: error.stack
    });
    res.status(500).json({ error: 'Failed to fetch user products' });
  }
};

module.exports = {
  getProducts,
  getHistoricalComparison,
  getUserProducts
};