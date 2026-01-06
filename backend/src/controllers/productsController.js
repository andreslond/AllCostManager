const pool = require('../config/database');
const Joi = require('joi');

const getAll = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM ar_costing.products ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      'SELECT p.*, rv.version as latest_version, rv.sale_price FROM ar_costing.products p LEFT JOIN ar_costing.recipe_versions rv ON p.id = rv.product_id AND rv.created_at = (SELECT MAX(created_at) FROM ar_costing.recipe_versions WHERE product_id = p.id) WHERE p.id = $1',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
};

const create = async (req, res) => {
  try {
    const schema = Joi.object({
      name: Joi.string().min(1).max(255).required(),
      category: Joi.string().optional()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { name, category } = value;
    const { rows } = await pool.query(
      'INSERT INTO ar_costing.products (name, category) VALUES ($1, $2) RETURNING *',
      [name, category]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error creating product:', error);
    if (error.code === '23505') {
      res.status(409).json({ error: 'Product with this name already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create product' });
    }
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const schema = Joi.object({
      name: Joi.string().min(1).max(255),
      category: Joi.string()
    });
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const { name, category } = value;
    const { rows } = await pool.query(
      'UPDATE ar_costing.products SET name = COALESCE($1, name), category = COALESCE($2, category), updated_at = NOW() WHERE id = $3 RETURNING *',
      [name, category, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error updating product:', error);
    if (error.code === '23505') {
      res.status(409).json({ error: 'Product with this name already exists' });
    } else {
      res.status(500).json({ error: 'Failed to update product' });
    }
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('DELETE FROM ar_costing.products WHERE id = $1 RETURNING *', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  delete: deleteProduct
};