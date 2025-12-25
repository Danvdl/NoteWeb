const { gql } = require('apollo-server');

const categorySchema = gql`
  extend type Query {
    categories: [Category]         # Fetch all categories created by the user
    category(id: ID!): Category    # Fetch a specific category by ID
  }

  extend type Mutation {
    createCategory(name: String!): Category   # Create a new category
    addNoteToCategory(noteId: ID!, categoryId: ID!): Boolean   # Add a note to a category
    updateCategory(id: ID!, name: String!): Category   # Update category name
    deleteCategory(id: ID!): Boolean   # Delete a category
    removeNoteFromCategory(noteId: ID!, categoryId: ID!): Boolean   # Remove a note from a category
  }

  type Category {
    id: ID!                          # Unique identifier for the category
    name: String!                    # Category name
    notes: [Note]                    # List of notes linked to this category
  }
`;

module.exports = categorySchema;
