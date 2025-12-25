const noteSchema = require('./noteSchema');
const userSchema = require('./userSchema');

const categorySchema = require('./categorySchema');
const noteVersionSchema = require('./noteVersionSchema');
const liveEditSchema = require('./liveEditSchema');
const baseSchema = require('./baseSchema')

module.exports = [
  baseSchema,
  noteSchema,
  userSchema,

  categorySchema,
  noteVersionSchema,
  liveEditSchema,
 
];