const { Pool } = require('../../config/db');

class LiveEdit {
  static async findByNoteId(note_id) {
    const result = await Pool.query('SELECT * FROM live_edit WHERE note_id = $1', [note_id]);
    return result.rows;
  }

  static async createOrUpdate({ note_id, user_id, is_editing }) {
    const result = await Pool.query(
      'INSERT INTO live_edit (note_id, user_id, is_editing) VALUES ($1, $2, $3) ON CONFLICT (note_id, user_id) DO UPDATE SET is_editing = $3 RETURNING *',
      [note_id, user_id, is_editing]
    );
    return result.rows[0];
  }
}

module.exports = LiveEdit;