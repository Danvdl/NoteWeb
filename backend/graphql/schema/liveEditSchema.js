const { gql } = require('apollo-server');

const liveEditSchema = gql`
  extend type Query {
    liveEdits(noteId: ID!): [LiveEdit]
  }

  extend type Mutation {
    startLiveEdit(noteId: ID!, userId: ID!): LiveEdit
    stopLiveEdit(noteId: ID!, userId: ID!): Boolean
  }

  type LiveEdit {
    noteId: ID!
    userId: ID!
    isEditing: Boolean!
    lastActive: String!
  }
`;

module.exports = liveEditSchema;
