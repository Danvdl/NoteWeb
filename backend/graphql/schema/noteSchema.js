const { gql } = require('apollo-server');

const noteSchema = gql`
  extend type Query {
    notes(orderBy: String, category: String): [Note]
    note(id: ID!): Note
    notesByCategory(category: String!): [Note]
    notesCreatedByUser: [Note]
    notesUserCanCollaborateOn: [Note]
  }

  extend type Mutation {
    createNote(title: String!, content: String!): Note
    updateNote(id: ID!, title: String, content: String): Note
    deleteNote(id: ID!): Boolean
    addCollaborator(noteId: ID!, userId: ID!, role: String!): Collaboration
    removeCollaborator(noteId: ID!, userId: ID!): Boolean
  }

  type Note {
    id: ID!
    userId: ID!
    title: String!
    content: String!
    createdAt: String
    updatedAt: String
    user: User
    collaborators: [Collaboration] # The collaborators field exists on the Note type, not Query
    categories: [Category]
  }

  type Collaboration {

  noteId: ID!  # Ensure that noteId is correctly defined as non-nullable
  userId: ID!
  role: String!
  user: User
}
type Category {
  id: ID!
  name: String!
  user: User!
}

`;

module.exports = noteSchema;
