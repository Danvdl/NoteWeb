const pool = require('../../config/db');
const { AuthenticationError } = require('apollo-server');

// Utility function to check if the user has permissions for a specific note
const checkNoteAccess = async (user, noteId, requiredRoles) => {
  console.log("Checking note access for user:", user.id, "on noteId:", noteId);

  if (user.role === 'admin') {
    console.log("User is admin, full access granted.");
    return; // Admins always have full access
  }

  console.log("Querying for user's role in the note...");
  const result = await pool.query('SELECT role FROM collaborations WHERE note_id = $1 AND user_id = $2', [noteId, user.id]);
  console.log("Query result for note access:", result.rows);

  if (result.rows.length === 0) {
    console.error('User does not have access to this note.');
    throw new AuthenticationError('FORBIDDEN', 'You do not have access to this note.');
  }

  const userRoleInNote = result.rows[0].role;
  console.log("User's role in the note:", userRoleInNote);

  if (!requiredRoles.includes(userRoleInNote)) {
    console.error('User does not have the required permissions for this note.');
    throw new AuthenticationError('FORBIDDEN', 'You do not have access to this note.');
  }
};

const noteResolvers = {
  Query: {
    // Fetch all notes created by the user with their categories
    notesCreatedByUser: async (_, __, { user }) => {
      console.log("Fetching notes created by user:", user.id);
      if (!user) throw new AuthenticationError('You must be logged in to view your created notes.');
      
      const result = await pool.query(`
        SELECT notes.id, notes.title, notes.content, notes.created_at, notes.updated_at, 
               json_agg(json_build_object('id', categories.id, 'name', categories.name)) as categories
        FROM notes
        LEFT JOIN note_categories ON notes.id = note_categories.note_id
        LEFT JOIN categories ON note_categories.category_id = categories.id
        WHERE notes.user_id = $1
        GROUP BY notes.id
      `, [user.id]);

      console.log("Query result for notes created by user:", result.rows);

      return result.rows.map(row => ({
        ...row,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        categories: row.categories || []
      }));
    },

    // Fetch notes where the user is a collaborator
    notesUserCanCollaborateOn: async (_, __, { user }) => {
      console.log("Fetching notes user can collaborate on:", user.id);
      if (!user) throw new AuthenticationError('You must be logged in to view collaborative notes.');

      const result = await pool.query(`
        SELECT 
          notes.*
        FROM notes 
        JOIN collaborations ON notes.id = collaborations.note_id
        WHERE collaborations.user_id = $1 AND notes.user_id != $1
      `, [user.id]);

      const notes = result.rows;

      const formattedNotes = await Promise.all(notes.map(async (note) => {
        const userResult = await pool.query('SELECT id, username FROM users WHERE id = $1', [note.user_id]);
        const creator = userResult.rows[0] || null;

        const collaboratorsResult = await pool.query(`
          SELECT collaborations.note_id, collaborations.user_id, collaborations.role, users.username
          FROM collaborations
          JOIN users ON collaborations.user_id = users.id
          WHERE collaborations.note_id = $1 AND collaborations.user_id != $2
        `, [note.id, note.user_id]);

        const collaborators = collaboratorsResult.rows.map(row => ({
          noteId: row.note_id,
          userId: row.user_id,
          role: row.role,
          user: {
            id: row.user_id,
            username: row.username,
          },
        }));

        return {
          ...note,
          user: creator,
          collaborators,
        };
      }));

      console.log("Formatted collaborative notes:", formattedNotes);
      return formattedNotes;
    },

    // Fetch a specific note by its ID
    note: async (_, { id }, { user }) => {
      console.log("Fetching note by id:", id);
      await checkNoteAccess(user, id, ['editor', 'viewer']);
      const result = await pool.query('SELECT * FROM notes WHERE id = $1', [id]);
      console.log("Query result for note:", result.rows[0]);
      return result.rows[0];
    },
  },

  Mutation: {
    // Create a new note
    createNote: async (_, { title, content }, { user }) => {
      console.log("Creating note with title:", title, "and content:", content);
      if (!user) throw new AuthenticationError('UNAUTHENTICATED', 'You must be logged in to create a note.');

      const result = await pool.query(
        'INSERT INTO notes (user_id, title, content) VALUES ($1, $2, $3) RETURNING *',
        [user.id, title, content]
      );
      const newNote = result.rows[0];
      console.log("New note created:", newNote);

      await pool.query(
        'INSERT INTO collaborations (note_id, user_id, role) VALUES ($1, $2, $3)',
        [newNote.id, user.id, 'editor']
      );
      console.log("Creator added as collaborator in the note.");

      return {
        ...newNote,
        user: {
          id: user.id,
          username: user.username,
        },
        categories: [] // New note starts without categories
      };
    },

    // Update a note and optionally assign a category
    updateNote: async (_, { id, title, content, categoryId }, { user }) => {
      console.log("Updating note with id:", id, "new title:", title, "and content:", content);
    
      // Check if the user has access to update the note
      await checkNoteAccess(user, id, ['editor']);
    
      // Update the note in the database
      const result = await pool.query(
        'UPDATE notes SET title = $1, content = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
        [title, content, id]
      );
    
      // Check if the note was successfully updated
      if (!result || !result.rows.length) {
        throw new AuthenticationError('FORBIDDEN', 'Failed to update note. You do not have the required permissions.');
      }
    
      console.log("Note updated:", result.rows[0]);
    
      // Optionally assign a category to the note if provided
      if (categoryId) {
        await pool.query(
          'INSERT INTO note_categories (note_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [id, categoryId]
        );
        console.log(`Assigned category ${categoryId} to note ${id}`);
      }
    
      // Fetch updated categories
      const categoriesResult = await pool.query(`
        SELECT categories.* FROM categories
        JOIN note_categories ON categories.id = note_categories.category_id
        WHERE note_categories.note_id = $1
      `, [id]);
    
      // Return the updated note with its categories
      return {
        ...result.rows[0],
        createdAt: result.rows[0].created_at,
        updatedAt: result.rows[0].updated_at,
        categories: categoriesResult.rows || []
      };
    },
    

    // Delete a note
    deleteNote: async (_, { id }, { user }) => {
      console.log("Deleting note with id:", id);
      await checkNoteAccess(user, id, ['editor']);

      console.log("Deleting collaborations for note:", id);
      await pool.query('DELETE FROM collaborations WHERE note_id = $1', [id]);

      await pool.query('DELETE FROM notes WHERE id = $1', [id]);
      console.log("Note and associated collaborations deleted successfully.");
      return true;
    },

    // Add a collaborator to a note
    addCollaborator: async (_, { noteId, userId, role }, { user }) => {
      console.log(`addCollaborator called with noteId: ${noteId}, userId: ${userId}, role: ${role}`);
      await checkNoteAccess(user, noteId, ['editor']);
      if (!result.rows.length) {
        throw new AuthenticationError('FORBIDDEN', 'You cannot add a collaborator to this note.');
      }
      console.log('Access check passed for user:', user.id);

      const result = await pool.query(
        'INSERT INTO collaborations (note_id, user_id, role) VALUES ($1, $2, $3) RETURNING *',
        [noteId, userId, role]
      );
      console.log("Collaborator added to database:", result.rows[0]);

      return {
        id: result.rows[0].id,
        noteId: result.rows[0].note_id,
        userId: result.rows[0].user_id,
        role: result.rows[0].role,
      };
    },

    // Remove a collaborator from a note
    removeCollaborator: async (_, { noteId, userId }, { user }) => {
      console.log(`removeCollaborator called with noteId: ${noteId}, userId: ${userId}`);
      await checkNoteAccess(user, noteId, ['editor']);
      if (!result.rows.length) {
        throw new AuthenticationError('FORBIDDEN', 'You cannot remove a collaborator from this note.');
      }
      await pool.query(
        'DELETE FROM collaborations WHERE note_id = $1 AND user_id = $2',
        [noteId, userId]
      );
      console.log("Collaborator removed from the note.");
      return true;
    },
  },

  // Resolvers for Note type
  Note: {
    // Fetch the user (creator) of the note
    user: async (parent) => {
      console.log("Fetching user for note:", parent.id);
      const result = await pool.query('SELECT id, username FROM users WHERE id = $1', [parent.user_id]);
      return result.rows[0] || null;
    },

    // Fetch the collaborators for the note
    collaborators: async (parent) => {
      console.log("Fetching collaborators for note:", parent.id);

      const result = await pool.query(`
        SELECT collaborations.note_id, collaborations.user_id, collaborations.role, users.username
        FROM collaborations
        JOIN users ON collaborations.user_id = users.id
        WHERE collaborations.note_id = $1 AND collaborations.user_id != $2
      `, [parent.id, parent.user_id]);

      return result.rows.map(row => ({
        noteId: row.note_id,
        userId: row.user_id,
        role: row.role,
        user: {
          id: row.user_id,
          username: row.username,
        }
      }));
    },

    // Fetch the categories for the note
    categories: async (parent) => {
      console.log("Fetching categories for note:", parent.id);
      const result = await pool.query(`
        SELECT categories.* FROM categories
        JOIN note_categories ON categories.id = note_categories.category_id
        WHERE note_categories.note_id = $1
      `, [parent.id]);

      return result.rows;
    },
  }
};

module.exports = noteResolvers;
