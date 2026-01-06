const pool = require('../config/database');
const Joi = require('joi');
const VersioningService = require('../services/versioningService');

const getAll = async (req, res) => {
  try {
    const { product_id } = req.query;
    let query = 'SELECT * FROM ar_costing.recipe_versions';
    let params = [];
    if (product_id) {
      query += ' WHERE product_id = $1';
      params.push(product_id);
    }
    query += ' ORDER BY created_at DESC';
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching recipe versions:', error);
    res.status(500).json({ error: 'Failed to fetch recipe versions' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      'SELECT rv.*, json_agg(json_build_object(\'input_id\', rl.input_id, \'quantity\', rl.quantity, \'unit_cost_snapshot\', rl.unit_cost_snapshot, \'line_total_cost\', rl.line_total_cost)) as lines FROM ar_costing.recipe_versions rv LEFT JOIN ar_costing.recipe_lines rl ON rv.id = rl.recipe_version_id WHERE rv.id = $1 GROUP BY rv.id',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Recipe version not found' });
    }
    const recipe = rows[0];
    // Calculate totals
    const lines = recipe.lines || [];
    const totalCost = lines.reduce((sum, line) => sum + parseFloat(line.line_total_cost || 0), 0);
    const margin = parseFloat(recipe.sale_price) - totalCost;
    const costPercentage = totalCost > 0 ? (totalCost / parseFloat(recipe.sale_price)) * 100 : 0;
    res.json({
      ...recipe,
      total_cost: totalCost,
      margin,
      cost_percentage: costPercentage
    });
  } catch (error) {
    console.error('Error fetching recipe version:', error);
    res.status(500).json({ error: 'Failed to fetch recipe version' });
  }
};

const create = async (req, res) => {
  try {
    const schema = Joi.object({
      product_id: Joi.string().uuid().required(),
      cost_version: Joi.string().pattern(/^\d{4}\.\d{2}$/).required(),
      sale_price: Joi.number().positive().required()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { product_id, cost_version, sale_price } = value;
    const recipeVersionId = await VersioningService.createRecipeVersion(product_id, cost_version, sale_price);
    // Return the created recipe
    const response = await pool.query(
      'SELECT * FROM ar_costing.recipe_versions WHERE id = $1',
      [recipeVersionId]
    );
    res.status(201).json(response.rows[0]);
  } catch (error) {
    console.error('Error creating recipe version:', error);
    res.status(500).json({ error: 'Failed to create recipe version' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const schema = Joi.object({
      sale_price: Joi.number().positive().required()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { sale_price } = value;
    const { rows } = await pool.query(
      'UPDATE ar_costing.recipe_versions SET sale_price = $1 WHERE id = $2 RETURNING *',
      [sale_price, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Recipe version not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error updating recipe version:', error);
    res.status(500).json({ error: 'Failed to update recipe version' });
  }
};

const deleteVersion = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('DELETE FROM ar_costing.recipe_versions WHERE id = $1 RETURNING *', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Recipe version not found' });
    }
    res.json({ message: 'Recipe version deleted successfully' });
  } catch (error) {
    console.error('Error deleting recipe version:', error);
    res.status(500).json({ error: 'Failed to delete recipe version' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  delete: deleteVersion
};