const { Pool } = require('../../config/db');

class User {
  static async findById(id) {
    const result = await Pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0];
  }

  static async create({ username, email, password, role, avatar_url, bio }) {
    const result = await Pool.query(
      'INSERT INTO users (username, email, password, role, avatar_url, bio) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [username, email, password, role, avatar_url, bio]
    );
    return result.rows[0];
  }
}

module.exports = User;