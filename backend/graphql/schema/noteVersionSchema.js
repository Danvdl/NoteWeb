const { gql } = require('apollo-server');

const noteVersionSchema = gql`
  extend type Query {
    noteVersions(noteId: ID!): [NoteVersion]
  }

  extend type Mutation {
    createNoteVersion(noteId: ID!, content: String!): NoteVersion
  }

  type NoteVersion {
    id: ID!
    noteId: ID!
    content: String!
    createdAt: String!
  }
`;

module.exports = noteVersionSchema;
