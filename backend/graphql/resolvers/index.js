const noteResolvers = require('./noteResolvers');
const userResolvers = require('./userResolvers');
const categoryResolvers = require('./categoryResolvers');
const noteVersionResolvers = require('./noteVersionResolvers');
const liveEditResolvers = require('./liveEditResolvers');

const resolvers = {
  Query: {
    ...noteResolvers.Query,
    ...userResolvers.Query,
    ...categoryResolvers.Query,
  },
  Mutation: {
    ...noteResolvers.Mutation,
    ...userResolvers.Mutation,
    ...categoryResolvers.Mutation,
  },
  Note: {
    ...noteResolvers.Note,  // Include the Note-specific field resolvers
  }
};

module.exports = resolvers;
