const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const pool = require('../../config/db');
const { ApolloError, AuthenticationError, UserInputError } = require('apollo-server');
const validator = require('validator');

// Utility function to check role-based permissions
const checkRole = (user, allowedRoles) => {
  if (!user) {
    throw new AuthenticationError('You must be logged in to perform this action.', 'UNAUTHENTICATED');
  }
  if (!allowedRoles.includes(user.role)) {
    throw new AuthenticationError('You do not have the required permissions to perform this action.', 'FORBIDDEN');
  }
};

const userResolvers = {
  Query: {
    users: async (_, __, { user }) => {
      checkRole(user, ['admin']); // Only admins can view all users
      const result = await pool.query('SELECT id, username, email, role, bio, avatar_url, created_at FROM users');
      return result.rows;
    },
    user: async (_, { id }, { user }) => {
      if (user.role !== 'admin' && String(user.id) !== String(id)) {
        throw new AuthenticationError('You do not have permission to view this user’s data.', 'FORBIDDEN');
      }
      const result = await pool.query('SELECT id, username, email, role, bio, avatar_url, created_at FROM users WHERE id = $1', [id]);
      console.log('Database result:', result.rows[0]);
      return result.rows[0];
    },
    publicUser: async (_, { username }) => {
      const result = await pool.query('SELECT id, username, bio, avatar_url FROM users WHERE username = $1', [username]);
      return result.rows[0];
    },
  },
  Mutation: {
    registerUser: async (_, { username, email, password, role = 'user' }) => {
      try {
        if (!validator.isEmail(email)) {
          throw new UserInputError('Invalid email format', 'INVALID_EMAIL_FORMAT');
        }

        if (!validator.isLength(username, { min: 3, max: 50 })) {
          throw new UserInputError('Username must be between 3 and 50 characters', 'INVALID_USERNAME_LENGTH');
        }

        const existingUser = await pool.query('SELECT * FROM users WHERE username = $1 OR email = $2', [username, email]);
        if (existingUser.rows.length > 0) {
          throw new UserInputError('Username or email already in use', 'USERNAME_OR_EMAIL_IN_USE');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query(
          'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *',
          [username, email, hashedPassword, role]
        );

        if (!result.rows[0]) {
          throw new ApolloError('Failed to create user', 'USER_CREATION_FAILED');
        }

        return result.rows[0];
      } catch (error) {
        console.error('Registration error:', error.message);
        throw new ApolloError('An error occurred while creating the user', 'USER_CREATION_ERROR');
      }
    },

    login: async (_, { username, password }) => {
      try {
        console.log('Received login request:', username);
        const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
        const user = result.rows[0];
    
        if (!user) {
          console.error('User not found with username:', username);
          throw new AuthenticationError('Invalid username or password', 'INVALID_CREDENTIALS');
        }
    
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
          console.error('Invalid password for user:', username);
          throw new AuthenticationError('Invalid username or password', 'INVALID_CREDENTIALS');
        }
    
        const token = jwt.sign(
          { id: user.id, username: user.username, role: user.role },
          process.env.JWT_SECRET,
          { expiresIn: '1h' }
        );
    
        console.log('User authenticated successfully:', username);
        return { token, user };
      } catch (error) {
        // Check if the error is already a known error type, then re-throw it
        if (error instanceof AuthenticationError || error instanceof UserInputError) {
          throw error; // Re-throw known error types without modification
        }
    
        // Otherwise, handle it as a generic error
        console.error('Login error:', error.message);
        throw new ApolloError('An error occurred during login', 'LOGIN_ERROR');
      }
    },
    

    updateUser: async (_, { id, username, email, password, bio, avatar_url, role }, { user }) => {
      try {
        console.log(`Authenticated user ID from token: ${user.id}`);
        console.log(`ID being updated: ${id}`);

        if (String(user.id) !== String(id)) {
          console.error(`Permission denied for user ${user.username} with role ${user.role}`);
          throw new AuthenticationError('You do not have permission to update this user’s data.', 'FORBIDDEN');
        }

        const hashedPassword = password ? await bcrypt.hash(password, 10) : null;

        const result = await pool.query(
          `UPDATE users 
           SET username = COALESCE($1, username), 
               email = COALESCE($2, email), 
               password = COALESCE($3, password), 
               bio = COALESCE($4, bio), 
               avatar_url = COALESCE($5, avatar_url),
               role = COALESCE($6, role)
           WHERE id = $7
           RETURNING id, username, email, bio, avatar_url, role, created_at`,
          [username, email, hashedPassword, bio, avatar_url, role, id]
        );

        if (!result.rows[0]) {
          console.error('Failed to update user: no rows returned from the database.');
          throw new ApolloError('Failed to update user', 'USER_UPDATE_FAILED');
        }

        return result.rows[0];
      } catch (error) {
        if (error instanceof AuthenticationError || error instanceof UserInputError) {
          throw error; // Re-throw known error types without modification
        }
    
        // Otherwise, handle it as a generic error
        console.error('Update error:', error.message);
        throw new ApolloError('An error occurred while updating the user', 'USER_UPDATE_ERROR');
      }
    },
  },
};

module.exports = userResolvers;
