import jwt from 'jsonwebtoken';
import { AuthenticationError } from 'apollo-server';

const jwtAuthMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]; // Extract the token from the header
  console.log('JWT Token:', token); // Debugging log to check the token

  if (token) {
    try {
      const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Decoded JWT user:', decodedToken); // Debugging log to check decoded data
      req.user = decodedToken; // Attach JWT user data to the request
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        console.error('Expired JWT token');
        return res.status(401).json({ error: 'Session expired. Please log in again.' });
      } else {
        console.error('Invalid JWT:', error.message);
        return res.status(401).json({ error: 'Invalid authentication token.' });
      }
    }
  } else {
    // If there's no token, let the request pass through without throwing an error
    // This is useful for public endpoints or requests that don't require authentication
    console.log('No authentication token provided. Proceeding as unauthenticated.');
  }
  next();
};

export default jwtAuthMiddleware;
