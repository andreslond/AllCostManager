const pool = require('../config/database');

async function findAll({ limit, offset }) {
  const { rows } = await pool.query(
    `
    SELECT i.*, u.name AS unit_name, u.symbol AS unit_symbol
    FROM ar_costing.inputs i
    JOIN ar_costing.units u ON i.unit_id = u.id
    ORDER BY i.created_at DESC
    LIMIT $1 OFFSET $2
    `,
    [limit, offset]
  );
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query(
    `
    SELECT i.*, u.name AS unit_name, u.symbol AS unit_symbol
    FROM ar_costing.inputs i
    JOIN ar_costing.units u ON i.unit_id = u.id
    WHERE i.id = $1
    `,
    [id]
  );
  return rows[0] || null;
}

async function create({ normalized_name, unit_id }) {
  const { rows } = await pool.query(
    `
    INSERT INTO ar_costing.inputs (normalized_name, unit_id)
    VALUES ($1, $2)
    RETURNING *
    `,
    [normalized_name, unit_id]
  );
  return rows[0];
}

async function update(id, { normalized_name, unit_id }) {
  const { rows } = await pool.query(
    `
    UPDATE ar_costing.inputs
    SET
      normalized_name = COALESCE($1, normalized_name),
      unit_id = COALESCE($2, unit_id),
      updated_at = NOW()
    WHERE id = $3
    RETURNING *
    `,
    [normalized_name, unit_id, id]
  );
  return rows[0] || null;
}

async function remove(id) {
  const { rows } = await pool.query(
    `DELETE FROM ar_costing.inputs WHERE id = $1 RETURNING *`,
    [id]
  );
  return rows[0] || null;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
