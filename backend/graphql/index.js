const { makeExecutableSchema } = require('@graphql-tools/schema');
const typeDefs = require('./schema'); // Ensure this is the path to your combined type definitions
const resolvers = require('./resolvers'); // Ensure this is the path to your combined resolvers

const schema = makeExecutableSchema({
  typeDefs,
  resolvers,
});

console.log(JSON.stringify(schema, null, 2)); // Add this to see the full schema object

module.exports = schema;
