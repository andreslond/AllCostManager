const pool = require('../config/database');
const Joi = require('joi');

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
      version: Joi.string().pattern(/^\d{4}\.\d{2}$/).required(),
      unit_cost: Joi.number().positive().required(),
      start_date: Joi.date().required(),
      source: Joi.string().optional()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { input_id, version, unit_cost, start_date, source } = value;
    // Check if version already exists for this input
    const existing = await pool.query(
      'SELECT id FROM ar_costing.input_cost_versions WHERE input_id = $1 AND version = $2',
      [input_id, version]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Cost version already exists for this input and period' });
    }
    const { rows } = await pool.query(
      'INSERT INTO ar_costing.input_cost_versions (input_id, version, unit_cost, start_date, source) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [input_id, version, unit_cost, start_date, source]
    );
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
      unit_cost: Joi.number().positive(),
      source: Joi.string()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    // Check if used in recipes
    const used = await pool.query(
      'SELECT id FROM ar_costing.recipe_lines WHERE unit_cost_snapshot IN (SELECT unit_cost FROM ar_costing.input_cost_versions WHERE id = $1)',
      [id]
    );
    if (used.rows.length > 0) {
      return res.status(409).json({ error: 'Cannot update cost version that is used in recipes' });
    }
    const { unit_cost, source } = value;
    const { rows } = await pool.query(
      'UPDATE ar_costing.input_cost_versions SET unit_cost = COALESCE($1, unit_cost), source = COALESCE($2, source) WHERE id = $3 RETURNING *',
      [unit_cost, source, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Input cost version not found' });
    }
    res.json(rows[0]);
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
      'SELECT id FROM ar_costing.recipe_lines WHERE unit_cost_snapshot IN (SELECT unit_cost FROM ar_costing.input_cost_versions WHERE id = $1)',
      [id]
    );
    if (used.rows.length > 0) {
      return res.status(409).json({ error: 'Cannot delete cost version that is used in recipes' });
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