const pool = require('../config/database');

class VersioningService {
  static generateInputCostVersion() {
    // Format: YYMM (e.g., 2501)
    const now = new Date();
    const year = String(now.getFullYear()).slice(-2);
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}${month}`;
  }

  static async generateRecipeVersion(productId) {
    const result = await pool.query(
      'SELECT version FROM ar_costing.recipe_versions WHERE product_id = $1 ORDER BY version DESC LIMIT 1',
      [productId]
    );
    if (result.rows.length === 0) {
      return '2025.01.001';
    }
    const lastVersion = result.rows[0].version;
    const parts = lastVersion.split('.');
    const newIter = String(parseInt(parts[2]) + 1).padStart(3, '0');
    return `${parts[0]}.${parts[1]}.${newIter}`;
  }

  static async createRecipeVersion(productId, costVersion, salePrice, sourceVersionId = null) {
    const newVersion = await this.generateRecipeVersion(productId);
    // Start transaction
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Insert new recipe version
      const recipeResult = await client.query(
        'INSERT INTO ar_costing.recipe_versions (product_id, version, sale_price) VALUES ($1, $2, $3) RETURNING id',
        [productId, newVersion, salePrice]
      );
      const recipeVersionId = recipeResult.rows[0].id;
      // Clone lines from source recipe (latest or specified)
      const sourceId = sourceVersionId || (await client.query(
        'SELECT id FROM ar_costing.recipe_versions WHERE product_id = $1 ORDER BY created_at DESC LIMIT 1',
        [productId]
      )).rows[0]?.id;
      if (sourceId) {
        const lines = await client.query(
          'SELECT input_id, quantity FROM ar_costing.recipe_lines WHERE recipe_version_id = $1',
          [sourceId]
        );
        for (const line of lines.rows) {
          // Get cost for the specified version or latest
          const costQuery = costVersion ?
            'SELECT unit_cost FROM ar_costing.input_cost_versions WHERE input_id = $1 AND version = $2 ORDER BY created_at DESC LIMIT 1' :
            'SELECT unit_cost FROM ar_costing.input_cost_versions WHERE input_id = $1 ORDER BY created_at DESC LIMIT 1';
          const costParams = costVersion ? [line.input_id, costVersion] : [line.input_id];
          const costResult = await client.query(costQuery, costParams);
          const unitCost = costResult.rows.length > 0 ? costResult.rows[0].unit_cost : 0;
          await client.query(
            'INSERT INTO ar_costing.recipe_lines (recipe_version_id, input_id, quantity, unit_cost_snapshot) VALUES ($1, $2, $3, $4)',
            [recipeVersionId, line.input_id, line.quantity, unitCost]
          );
        }
      }
      await client.query('COMMIT');
      return recipeVersionId;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

module.exports = VersioningService;