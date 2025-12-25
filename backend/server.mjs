import express from 'express';
import { graphqlHTTP } from 'express-graphql';
import schema from './graphql/index.js';
import jwtAuthMiddleware from './middleware/auth.mjs';
import { ExpressAuth } from '@auth/express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { WebSocketServer } from 'ws';
import { transformOperation } from './OperationalTransformation.mjs';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const server = createServer(app);

// Track connected users and document state (moved before WebSocket initialization)
const connectedUsers = {};
const documentStates = {};

const wss = new WebSocketServer({ port: 8080 }); 

wss.on('connection', (ws) => {
  const userId = uuidv4();
  ws.userId = userId;

  console.log(`User connected: ${userId}`);

  ws.on('message', (message) => {
    try {
      const parsedMessage = JSON.parse(message);
      const { operations, newOperation, clientVersion, serverVersion, documentId } = parsedMessage;

      console.log(`Received from ${userId}:`, parsedMessage);

      // Apply operation transform logic
      const transformedOperation = transformOperation(operations, newOperation, clientVersion, serverVersion);

      // Update document state
      if (!documentStates[documentId]) {
        documentStates[documentId] = [];
      }
      documentStates[documentId].push(transformedOperation);
      console.log(`Document state updated:`, documentStates[documentId]);
      
      // Include userId in the transformed operation
      const messageToSend = {
        userId,
        documentId,
        transformedOperation,
      };

      // Broadcast the transformed operation to all clients
      wss.clients.forEach(client => {
        if (client.readyState === 1) { // WebSocket.OPEN = 1
          client.send(JSON.stringify(messageToSend));
        }
      });
    } catch (error) {
      console.error(`Error processing message from ${userId}:`, error);
      ws.send(JSON.stringify({ error: 'Error processing your message' }));
    }
  });

  ws.on('close', () => {
    console.log(`User disconnected: ${userId}`);
  });

  ws.on('error', (error) => {
    console.error(`WebSocket error for user ${userId}:`, error);
  });
});

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Add CORS middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST'],
  credentials: true,
}));

// Parse JSON bodies
app.use(express.json());
app.set('trust proxy', true);

// Setup Auth.js middleware for OAuth
app.use('/auth', ExpressAuth({
  secret: process.env.AUTH_SECRET,
  session: { cookie: { secure: process.env.NODE_ENV === 'production' } },
}));

// Use custom JWT middleware for authentication
app.use(jwtAuthMiddleware);

// GraphQL endpoint
app.use(
  '/graphql',
  graphqlHTTP((req) => {
    return {
      schema,
      context: { user: req.user },
      graphiql: true,
    };
  })
);

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Authenticate the user using JWT
  socket.on('authenticate', (token) => {
    try {
      const user = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = user; // Attach user info to the socket object
      console.log(`User authenticated: ${user.username}`);
    } catch (error) {
      console.log('JWT authentication failed:', error.message);
      socket.emit('unauthorized');
      socket.disconnect(); // Disconnect unauthorized users
    }
  });

  // Join a specific document room
  socket.on('join_document', (documentId) => {
    if (!socket.user) {
      socket.emit('unauthorized');
      return;
    }

    socket.join(documentId);
    console.log(`User ${socket.id} joined document ${documentId}`);

    // Initialize document state if not present
    if (!documentStates[documentId]) {
      documentStates[documentId] = { content: '', version: 0, operations: [] };
    }

    // Send the current document state to the joining user
    socket.emit('document_state', documentStates[documentId]);

    // Track users and the documents they are viewing
    connectedUsers[socket.id] = { userId: socket.user.id, documentId };

    // Notify other users in the room
    socket.to(documentId).emit('user_joined', { userId: socket.user.id, username: socket.user.username });
  });

  // Listen for document updates and apply Operational Transformation
  socket.on('document_update', ({ documentId, operation, clientVersion }) => {
    if (!socket.user) {
      socket.emit('unauthorized');
      return;
    }
  
    console.log(`Received document update from user ${socket.id} for document ${documentId}`);
    console.log(`Operation received:`, operation);
    console.log(`Client version: ${clientVersion}`);
  
    const documentState = documentStates[documentId];
    if (!documentState) {
      console.error(`No document state found for documentId: ${documentId}`);
      return;
    }
  
    // Apply OT: Transform the incoming operation based on the current version
    const transformedOperation = transformOperation(documentState.operations, operation, clientVersion, documentState.version);
    
    // Apply the transformed operation to the document's content
    if (transformedOperation.type === 'insert') {
      documentState.content =
        documentState.content.slice(0, transformedOperation.position) +
        transformedOperation.value +
        documentState.content.slice(transformedOperation.position);
    } else if (transformedOperation.type === 'delete') {
      documentState.content =
        documentState.content.slice(0, transformedOperation.position) +
        documentState.content.slice(transformedOperation.position + transformedOperation.length);
    }
  
    console.log(`Updated document content: ${documentState.content}`);
  
    // Update document state and version
    documentState.version += 1;
    documentState.operations.push(transformedOperation);
  
    // Broadcast the transformed update to other users in the room
    socket.to(documentId).emit('receive_document_update', {
      operation: transformedOperation,
      version: documentState.version,
      content: documentState.content, // Send the updated content
    });
  
    // Send acknowledgment of update
    socket.emit('update_acknowledged', { version: documentState.version });
  });
  

  // Handle user disconnection
  socket.on('disconnect', () => {
    const userInfo = connectedUsers[socket.id];

    if (userInfo) {
      const { userId, documentId } = userInfo;
      console.log(`User ${socket.id} (UserId: ${userId}) disconnected from document ${documentId}`);

      // Remove from connected users
      delete connectedUsers[socket.id];

      // Notify other users in the document room
      socket.to(documentId).emit('user_left', { userId });
    }
  });
});

// Start the server on the specified port
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
