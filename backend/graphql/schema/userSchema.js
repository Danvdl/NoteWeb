const { gql } = require('apollo-server');

const userSchema = gql`
  extend type Query {
    users: [User]
    user(id: ID!): User
    publicUser(username: String!): PublicUser
  }

  extend type Mutation {
    registerUser(username: String!, email: String!, password: String!, role: String): User
    updateUser(id: ID!, username: String, email: String, password: String, bio: String, avatar_url: String, role: String): User
    deleteUser(id: ID!): Boolean
    changeUserRole(id: ID!, role: String!): User
    login(username: String!, password: String!): AuthPayload
  }

  type User {
    id: ID!
    username: String!
    email: String!
    role: String!
    bio: String
    avatar_url: String
    created_at: String
  }

  type PublicUser {
    id: ID!
    username: String!
    bio: String
    avatar_url: String
  }

  type AuthPayload {
    token: String
    user: User
  }
`;

module.exports = userSchema;
