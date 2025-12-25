const { Pool } = require('../../config/db');

class Note {
  static async findById(id) {
    const result = await Pool.query('SELECT * FROM notes WHERE id = $1', [id]);
    return result.rows[0];
  }

  static async create({ user_id, title, content }) {
    const result = await Pool.query(
      'INSERT INTO notes (user_id, title, content) VALUES ($1, $2, $3) RETURNING *',
      [user_id, title, content]
    );
    return result.rows[0];
  }
}

module.exports = Note;