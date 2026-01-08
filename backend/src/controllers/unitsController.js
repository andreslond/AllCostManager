const pool = require('../config/database');
const Joi = require('joi');
const Logger = require('../utils/logger');

const getAll = async (req, res) => {
  try {
    Logger.info('UnitsController.getAll: Fetching all units', {
      userId: req.user?.id,
      query: req.query
    });

    const { rows } = await pool.query('SELECT * FROM ar_costing.units ORDER BY name');

    Logger.info('UnitsController.getAll: Successfully fetched units', {
      userId: req.user?.id,
      count: rows.length
    });

    res.json(rows);
  } catch (error) {
    Logger.error('UnitsController.getAll: Error fetching units', {
      userId: req.user?.id,
      error: error.message,
      stack: error.stack
    });
    res.status(500).json({ error: 'Failed to fetch units' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT * FROM ar_costing.units WHERE id = $1', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching unit:', error);
    res.status(500).json({ error: 'Failed to fetch unit' });
  }
};

const create = async (req, res) => {
  try {
    const schema = Joi.object({
      name: Joi.string().min(1).max(100).required(),
      symbol: Joi.string().min(1).max(20).required()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      Logger.warn('UnitsController.create: Validation failed', {
        userId: req.user?.id,
        validationError: error.details[0].message,
        body: req.body
      });
      return res.status(400).json({ error: error.details[0].message });
    }
    const { name, symbol } = value;

    Logger.info('UnitsController.create: Creating new unit', {
      userId: req.user?.id,
      name,
      symbol
    });

    const { rows } = await pool.query(
      'INSERT INTO ar_costing.units (name, symbol) VALUES ($1, $2) RETURNING *',
      [name, symbol]
    );

    Logger.info('UnitsController.create: Unit created successfully', {
      userId: req.user?.id,
      unitId: rows[0].id,
      name,
      symbol
    });

    res.status(201).json(rows[0]);
  } catch (error) {
    Logger.error('UnitsController.create: Error creating unit', {
      userId: req.user?.id,
      error: error.message,
      stack: error.stack,
      body: req.body
    });
    if (error.code === '23505') { // unique violation
      res.status(409).json({ error: 'Unit with this name or symbol already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create unit' });
    }
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const schema = Joi.object({
      name: Joi.string().min(1).max(100),
      symbol: Joi.string().min(1).max(20)
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { name, symbol } = value;
    const { rows } = await pool.query(
      'UPDATE ar_costing.units SET name = COALESCE($1, name), symbol = COALESCE($2, symbol) WHERE id = $3 RETURNING *',
      [name, symbol, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error updating unit:', error);
    if (error.code === '23505') {
      res.status(409).json({ error: 'Unit with this name or symbol already exists' });
    } else {
      res.status(500).json({ error: 'Failed to update unit' });
    }
  }
};

const deleteUnit = async (req, res) => {
  try {
    const { id } = req.params;
    // Check if used in inputs
    const used = await pool.query('SELECT id FROM ar_costing.inputs WHERE unit_id = $1 LIMIT 1', [id]);
    if (used.rows.length > 0) {
      return res.status(409).json({ error: 'Cannot delete unit that is used by inputs' });
    }
    const { rows } = await pool.query('DELETE FROM ar_costing.units WHERE id = $1 RETURNING *', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    res.json({ message: 'Unit deleted successfully' });
  } catch (error) {
    console.error('Error deleting unit:', error);
    res.status(500).json({ error: 'Failed to delete unit' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  delete: deleteUnit
};