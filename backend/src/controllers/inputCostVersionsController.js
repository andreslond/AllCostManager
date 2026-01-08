const pool = require('../config/database');
const Joi = require('joi');
const VersioningService = require('../services/versioningService');
const Logger = require('../utils/logger');

const getAll = async (req, res) => {
  try {
    const { input_id, version } = req.query;
    let query = 'SELECT * FROM ar_costing.input_cost_versions';
    let params = [];
    if (input_id) {
      query += ' WHERE input_id = $1';
      params.push(input_id);
    }
    if (version) {
      query += (params.length ? ' AND' : ' WHERE') + ' version = $' + (params.length + 1);
      params.push(version);
    }
    query += ' ORDER BY created_at DESC';
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching input cost versions:', error);
    res.status(500).json({ error: 'Failed to fetch input cost versions' });
  }
};

const getHistory = async (req, res) => {
  try {
    const { input_id } = req.params;
    const { rows } = await pool.query(
      'SELECT * FROM ar_costing.input_cost_versions WHERE input_id = $1 ORDER BY version DESC',
      [input_id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching cost history:', error);
    res.status(500).json({ error: 'Failed to fetch cost history' });
  }
};

const create = async (req, res) => {
  try {
    const schema = Joi.object({
      input_id: Joi.string().uuid().required(),
      quantity_purchased: Joi.number().positive().required(),
      total_purchase_price: Joi.number().positive().required(),
      start_date: Joi.date().required(),
      source: Joi.string().optional()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { input_id, quantity_purchased, total_purchase_price, start_date, source } = value;
    const version = VersioningService.generateInputCostVersion();

    Logger.info('InputCostVersionsController.create: Creating cost version', {
      userId: req.user?.id,
      input_id,
      version,
      quantity_purchased,
      total_purchase_price,
      start_date,
      source
    });

    // Check if version already exists for this input
    const existing = await pool.query(
      'SELECT id FROM ar_costing.input_cost_versions WHERE input_id = $1 AND version = $2',
      [input_id, version]
    );
    if (existing.rows.length > 0) {
      Logger.warn('InputCostVersionsController.create: Version already exists', {
        userId: req.user?.id,
        input_id,
        version
      });
      return res.status(409).json({ error: 'Cost version already exists for this input and period' });
    }

    const { rows } = await pool.query(
      'INSERT INTO ar_costing.input_cost_versions (input_id, version, quantity_purchased, total_purchase_price, start_date, source) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [input_id, version, quantity_purchased, total_purchase_price, start_date, source]
    );

    Logger.info('InputCostVersionsController.create: Cost version created', {
      userId: req.user?.id,
      costVersionId: rows[0].id,
      input_id,
      version,
      unit_cost: rows[0].unit_cost
    });

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error creating input cost version:', error);
    res.status(500).json({ error: 'Failed to create input cost version' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const schema = Joi.object({
      quantity_purchased: Joi.number().positive(),
      total_purchase_price: Joi.number().positive(),
      source: Joi.string()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    // Check if used in recipes and get impact summary
    const used = await pool.query(
      'SELECT rv.product_id, p.name as product_name, rv.version as recipe_version FROM ar_costing.recipe_lines rl JOIN ar_costing.recipe_versions rv ON rl.recipe_version_id = rv.id JOIN ar_costing.products p ON rv.product_id = p.id WHERE rl.unit_cost_snapshot IN (SELECT unit_cost FROM ar_costing.input_cost_versions WHERE id = $1)',
      [id]
    );
    const impact = used.rows;
    const { quantity_purchased, total_purchase_price, source } = value;
    const { rows } = await pool.query(
      'UPDATE ar_costing.input_cost_versions SET quantity_purchased = COALESCE($1, quantity_purchased), total_purchase_price = COALESCE($2, total_purchase_price), source = COALESCE($3, source), updated_at = NOW() WHERE id = $4 RETURNING *',
      [quantity_purchased, total_purchase_price, source, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Input cost version not found' });
    }
    res.json({
      ...rows[0],
      impact_warning: impact.length > 0 ? `This change affects ${impact.length} recipe(s): ${impact.map(i => `${i.product_name} v${i.recipe_version}`).join(', ')}` : null
    });
  } catch (error) {
    console.error('Error updating input cost version:', error);
    res.status(500).json({ error: 'Failed to update input cost version' });
  }
};

const deleteVersion = async (req, res) => {
  try {
    const { id } = req.params;
    // Check if used in recipes
    const used = await pool.query(
      'SELECT rv.product_id, p.name as product_name, rv.version as recipe_version FROM ar_costing.recipe_lines rl JOIN ar_costing.recipe_versions rv ON rl.recipe_version_id = rv.id JOIN ar_costing.products p ON rv.product_id = p.id WHERE rl.unit_cost_snapshot IN (SELECT unit_cost FROM ar_costing.input_cost_versions WHERE id = $1)',
      [id]
    );
    if (used.rows.length > 0) {
      return res.status(409).json({ error: `Cannot delete cost version that is used in recipes: ${used.rows.map(r => `${r.product_name} v${r.recipe_version}`).join(', ')}` });
    }
    const { rows } = await pool.query('DELETE FROM ar_costing.input_cost_versions WHERE id = $1 RETURNING *', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Input cost version not found' });
    }
    res.json({ message: 'Input cost version deleted successfully' });
  } catch (error) {
    console.error('Error deleting input cost version:', error);
    res.status(500).json({ error: 'Failed to delete input cost version' });
  }
};

module.exports = {
  getAll,
  getHistory,
  create,
  update,
  delete: deleteVersion
};