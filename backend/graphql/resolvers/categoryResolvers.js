const pool = require('../../config/db');
const { AuthenticationError } = require('apollo-server');

const categoryResolvers = {
  Query: {
    categories: async (_, __, { user }) => {
      if (!user) throw new AuthenticationError('You must be logged in to view categories');
      // Fetch categories only created by the logged-in user
      const result = await pool.query('SELECT * FROM categories WHERE user_id = $1', [user.id]);
      return result.rows;
    },
    category: async (_, { id }, { user }) => {
      if (!user) throw new AuthenticationError('You must be logged in to view this category');
      // Fetch category by ID and ensure it's the user's category
      const result = await pool.query('SELECT * FROM categories WHERE id = $1 AND user_id = $2', [id, user.id]);
      if (result.rows.length === 0) {
        throw new AuthenticationError('You do not have permission to view this category');
      }
      return result.rows[0];
    },
  },
  Mutation: {
    createCategory: async (_, { name }, { user }) => {
      if (!user) throw new AuthenticationError('You must be logged in to create categories');
      // Insert category with associated user_id
      const result = await pool.query('INSERT INTO categories (name, user_id) VALUES ($1, $2) RETURNING *', [name, user.id]);
      return result.rows[0];
    },
    updateCategory: async (_, { id, name }, { user }) => {
      if (!user) throw new AuthenticationError('You must be logged in to update categories');
      // Update category only if it belongs to the logged-in user
      const result = await pool.query('UPDATE categories SET name = $1 WHERE id = $2 AND user_id = $3 RETURNING *', [name, id, user.id]);
      if (result.rows.length === 0) {
        throw new AuthenticationError('You do not have permission to update this category');
      }
      return result.rows[0];
    },
    deleteCategory: async (_, { id }, { user }) => {
      if (!user) throw new AuthenticationError('You must be logged in to delete categories');
      // Delete category only if it belongs to the logged-in user
      const result = await pool.query('DELETE FROM categories WHERE id = $1 AND user_id = $2 RETURNING *', [id, user.id]);
      if (result.rowCount === 0) {
        throw new AuthenticationError('You do not have permission to delete this category');
      }
      return true;
    },
    addNoteToCategory: async (_, { noteId, categoryId }, { user }) => {
      if (!user) throw new AuthenticationError('You must be logged in to add a note to a category');
      // Ensure the category belongs to the user
      const categoryCheck = await pool.query('SELECT * FROM categories WHERE id = $1 AND user_id = $2', [categoryId, user.id]);
      if (categoryCheck.rows.length === 0) {
        throw new AuthenticationError('You do not have permission to add a note to this category');
      }
      // Add note to category
      await pool.query('INSERT INTO note_categories (note_id, category_id) VALUES ($1, $2)', [noteId, categoryId]);
      return true;
    },
    removeNoteFromCategory: async (_, { noteId, categoryId }, { user }) => {
      if (!user) throw new AuthenticationError('You must be logged in to remove a note from a category');
      // Ensure the category belongs to the user
      const categoryCheck = await pool.query('SELECT * FROM categories WHERE id = $1 AND user_id = $2', [categoryId, user.id]);
      if (categoryCheck.rows.length === 0) {
        throw new AuthenticationError('You do not have permission to remove a note from this category');
      }
      // Remove note from category
      await pool.query('DELETE FROM note_categories WHERE note_id = $1 AND category_id = $2', [noteId, categoryId]);
      return true;
    },
  },
};

module.exports = categoryResolvers;
