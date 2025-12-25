const { Pool } = require('../../config/db');

class NoteVersion {
  static async findByNoteId(note_id) {
    const result = await Pool.query('SELECT * FROM note_versions WHERE note_id = $1', [note_id]);
    return result.rows;
  }

  static async create({ note_id, content }) {
    const result = await Pool.query(
      'INSERT INTO note_versions (note_id, content) VALUES ($1, $2) RETURNING *',
      [note_id, content]
    );
    return result.rows[0];
  }
}

module.exports = NoteVersion;