const pool = require('../../config/db');


const noteVersionResolvers = {
  Query: {
    noteVersions: async (_, { noteId }) => {
      const result = await pool.query('SELECT * FROM note_versions WHERE note_id = $1', [noteId]);
      return result.rows;
    },
  },
  Mutation: {
    createNoteVersion: async (_, { noteId, content }) => {
      const result = await pool.query(
        'INSERT INTO note_versions (note_id, content) VALUES ($1, $2) RETURNING *',
        [noteId, content]
      );
      return result.rows[0];
    },
  },
};

module.exports = noteVersionResolvers;
