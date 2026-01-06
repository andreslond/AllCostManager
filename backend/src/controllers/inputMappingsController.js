const pool = require('../config/database');
const Joi = require('joi');

const getAll = async (req, res) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM ar_costing.input_mappings';
    let params = [];
    if (status) {
      query += ' WHERE status = $1';
      params.push(status);
    }
    query += ' ORDER BY created_at DESC';
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching input mappings:', error);
    res.status(500).json({ error: 'Failed to fetch input mappings' });
  }
};

const create = async (req, res) => {
  try {
    const schema = Joi.object({
      external_source_name: Joi.string().required(),
      sheets_source_name: Joi.string().optional(),
      input_id: Joi.string().uuid().optional()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { external_source_name, sheets_source_name, input_id } = value;
    const { rows } = await pool.query(
      'INSERT INTO ar_costing.input_mappings (external_source_name, sheets_source_name, input_id) VALUES ($1, $2, $3) RETURNING *',
      [external_source_name, sheets_source_name, input_id]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error creating input mapping:', error);
    if (error.code === '23505') {
      res.status(409).json({ error: 'Mapping already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create input mapping' });
    }
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const schema = Joi.object({
      input_id: Joi.string().uuid(),
      status: Joi.string().valid('pending', 'validated')
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { input_id, status } = value;
    const { rows } = await pool.query(
      'UPDATE ar_costing.input_mappings SET input_id = COALESCE($1, input_id), status = COALESCE($2, status), updated_at = NOW() WHERE id = $3 RETURNING *',
      [input_id, status, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Input mapping not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error updating input mapping:', error);
    res.status(500).json({ error: 'Failed to update input mapping' });
  }
};

const deleteMapping = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('DELETE FROM ar_costing.input_mappings WHERE id = $1 RETURNING *', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Input mapping not found' });
    }
    res.json({ message: 'Input mapping deleted successfully' });
  } catch (error) {
    console.error('Error deleting input mapping:', error);
    res.status(500).json({ error: 'Failed to delete input mapping' });
  }
};

module.exports = {
  getAll,
  create,
  update,
  delete: deleteMapping
};