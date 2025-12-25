const { Pool } = require('../../config/db');

class Collaboration {
  static async findByNoteId(note_id) {
    const result = await Pool.query('SELECT * FROM collaborations WHERE note_id = $1', [note_id]);
    return result.rows;
  }

  static async create({ note_id, user_id, role }) {
    const result = await Pool.query(
      'INSERT INTO collaborations (note_id, user_id, role) VALUES ($1, $2, $3) RETURNING *',
      [note_id, user_id, role]
    );
    return result.rows[0];
  }
}

module.exports = Collaboration;