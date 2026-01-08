const pool = require('../config/database');
const Joi = require('joi');

const getAll = async (req, res) => {
  try {
    const { recipe_version_id } = req.query;
    let query = 'SELECT * FROM ar_costing.recipe_lines';
    let params = [];
    if (recipe_version_id) {
      query += ' WHERE recipe_version_id = $1';
      params.push(recipe_version_id);
    }
    query += ' ORDER BY created_at DESC';
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching recipe lines:', error);
    res.status(500).json({ error: 'Failed to fetch recipe lines' });
  }
};

const create = async (req, res) => {
  try {
    const schema = Joi.object({
      recipe_version_id: Joi.string().uuid().required(),
      input_id: Joi.string().uuid().required(),
      quantity: Joi.number().positive().required()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { recipe_version_id, input_id, quantity } = value;
    // Get current cost
    const costResult = await pool.query(
      'SELECT unit_cost FROM ar_costing.input_cost_versions WHERE input_id = $1 ORDER BY created_at DESC LIMIT 1',
      [input_id]
    );
    const unitCost = costResult.rows.length > 0 ? costResult.rows[0].unit_cost : 0;
    // Check if line already exists
    const existing = await pool.query(
      'SELECT id FROM ar_costing.recipe_lines WHERE recipe_version_id = $1 AND input_id = $2',
      [recipe_version_id, input_id]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Input already exists in this recipe version' });
    }
    const { rows } = await pool.query(
      'INSERT INTO ar_costing.recipe_lines (recipe_version_id, input_id, quantity, unit_cost_snapshot) VALUES ($1, $2, $3, $4) RETURNING *',
      [recipe_version_id, input_id, quantity, unitCost]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error creating recipe line:', error);
    res.status(500).json({ error: 'Failed to create recipe line' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const schema = Joi.object({
      quantity: Joi.number().positive()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { quantity } = value;
    const { rows } = await pool.query(
      'UPDATE ar_costing.recipe_lines SET quantity = $1 WHERE id = $2 RETURNING recipe_version_id',
      [quantity, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Recipe line not found' });
    }
    // Get impact
    const impact = await pool.query(
      'SELECT p.name as product_name, rv.version as recipe_version FROM ar_costing.recipe_versions rv JOIN ar_costing.products p ON rv.product_id = p.id WHERE rv.id = $1',
      [rows[0].recipe_version_id]
    );
    const result = await pool.query('SELECT * FROM ar_costing.recipe_lines WHERE id = $1', [id]);
    res.json({
      ...result.rows[0],
      impact_warning: impact.rows.length > 0 ? `This change affects ${impact.rows[0].product_name} v${impact.rows[0].recipe_version}` : null
    });
  } catch (error) {
    console.error('Error updating recipe line:', error);
    res.status(500).json({ error: 'Failed to update recipe line' });
  }
};

const deleteLine = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('DELETE FROM ar_costing.recipe_lines WHERE id = $1 RETURNING *', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Recipe line not found' });
    }
    res.json({ message: 'Recipe line deleted successfully' });
  } catch (error) {
    console.error('Error deleting recipe line:', error);
    res.status(500).json({ error: 'Failed to delete recipe line' });
  }
};

module.exports = {
  getAll,
  create,
  update,
  delete: deleteLine
};