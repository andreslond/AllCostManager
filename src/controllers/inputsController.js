const pool = require('../config/database');
const Joi = require('joi');

const getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const { rows } = await pool.query(
      'SELECT * FROM ar_costing.inputs ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching inputs:', error);
    res.status(500).json({ error: 'Failed to fetch inputs' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT * FROM ar_costing.inputs WHERE id = $1', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Input not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching input:', error);
    res.status(500).json({ error: 'Failed to fetch input' });
  }
};

const create = async (req, res) => {
  try {
    const schema = Joi.object({
      normalized_name: Joi.string().min(1).max(255).required(),
      unit: Joi.string().min(1).max(50).required()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { normalized_name, unit } = value;
    const { rows } = await pool.query(
      'INSERT INTO ar_costing.inputs (normalized_name, unit) VALUES ($1, $2) RETURNING *',
      [normalized_name, unit]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error creating input:', error);
    if (error.code === '23505') { // unique violation
      res.status(409).json({ error: 'Input with this normalized name already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create input' });
    }
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const schema = Joi.object({
      normalized_name: Joi.string().min(1).max(255),
      unit: Joi.string().min(1).max(50)
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { normalized_name, unit } = value;
    const { rows } = await pool.query(
      'UPDATE ar_costing.inputs SET normalized_name = COALESCE($1, normalized_name), unit = COALESCE($2, unit), updated_at = NOW() WHERE id = $3 RETURNING *',
      [normalized_name, unit, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Input not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error updating input:', error);
    if (error.code === '23505') {
      res.status(409).json({ error: 'Input with this normalized name already exists' });
    } else {
      res.status(500).json({ error: 'Failed to update input' });
    }
  }
};

const deleteInput = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('DELETE FROM ar_costing.inputs WHERE id = $1 RETURNING *', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Input not found' });
    }
    res.json({ message: 'Input deleted successfully' });
  } catch (error) {
    console.error('Error deleting input:', error);
    res.status(500).json({ error: 'Failed to delete input' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  delete: deleteInput
};