const pool = require('../../config/db');

const liveEditResolvers = {
  Query: {
    liveEdits: async (_, { noteId }) => {
      const result = await pool.query('SELECT * FROM live_edit WHERE note_id = $1', [noteId]);
      return result.rows;
    },
  },
  Mutation: {
    startLiveEdit: async (_, { noteId, userId }) => {
      const result = await pool.query(
        'INSERT INTO live_edit (note_id, user_id, is_editing) VALUES ($1, $2, true) ON CONFLICT (note_id, user_id) DO UPDATE SET is_editing = true RETURNING *',
        [noteId, userId]
      );
      return result.rows[0];
    },
    stopLiveEdit: async (_, { noteId, userId }) => {
      await pool.query('UPDATE live_edit SET is_editing = false WHERE note_id = $1 AND user_id = $2', [noteId, userId]);
      return true;
    },
  },
};

module.exports = liveEditResolvers;
