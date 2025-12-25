const { Pool } = require('../../config/db');

class Category {
  static async findById(id) {
    const result = await Pool.query('SELECT * FROM categories WHERE id = $1', [id]);
    return result.rows[0];
  }

  static async create({ name }) {
    const result = await Pool.query(
      'INSERT INTO categories (name) VALUES ($1) RETURNING *',
      [name]
    );
    return result.rows[0];
  }
}

module.exports = Category;