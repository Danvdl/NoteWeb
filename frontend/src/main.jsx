import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ApolloClient, InMemoryCache, ApolloProvider, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { ApolloLink } from '@apollo/client';
const ws = new WebSocket('ws://localhost:8080')

// WebSockets
ws.onopen = () => { 
  console.log('Connected to WebSocket server');
}; 

ws.onmessage = (event) => {
  try {
    const message = JSON.parse(event.data);
    const { userId, documentId, transformedOperation, error } = message;

    if (error) {
      console.error('Error from server:', error);
      return;
    }

    console.log(`Received from ${userId} for document ${documentId}:`, transformedOperation);
    // Update the frontend state with the transformed operation
    updateFrontendState(documentId, transformedOperation);
  } catch (error) {
    console.error('Error processing message:', error);
  }
};

ws.onclose = () => {
  console.log('Disconnected from WebSocket server');
};

ws.onerror = (error) => {
  console.error('WebSocket error:', error);
};

function updateFrontendState(data) {
  console.log('Updating state with:', data);
  // Implement your state update logic here
}
// Create an HTTP link to the GraphQL server
const httpLink = createHttpLink({
  uri: 'http://localhost:4000/graphql',
});

// Error handling link
const errorLink = onError(({ graphQLErrors }) => {
  if (graphQLErrors) {
    graphQLErrors.forEach(({ message, extensions }) => {
      if (extensions && extensions.code) {
        switch (extensions.code) {
          case 'INVALID_CREDENTIALS':
            alert('Invalid username or password. Please try again.');
            break;
          case 'UNAUTHENTICATED':
            alert('You must be logged in to perform this action.');
            window.location.href = '/login';
            break;
          case 'FORBIDDEN':
            alert('You do not have permission to perform this action.');
            break;
          case 'INVALID_EMAIL_FORMAT':
            alert('The email format is invalid. Please enter a valid email address.');
            break;
          case 'INVALID_USERNAME_LENGTH':
            alert('Username must be between 3 and 50 characters.');
            break;
          case 'USERNAME_OR_EMAIL_IN_USE':
            alert('The username or email is already in use. Please choose another one.');
            break;
          case 'USER_CREATION_FAILED':
            alert('An error occurred while creating the user. Please try again.');
            break;
          case 'USER_CREATION_ERROR':
            alert('Failed to create user due to server error. Please contact support.');
            break;
          case 'LOGIN_ERROR':
            alert('An error occurred during login. Please try again.');
            break;
          case 'USER_UPDATE_FAILED':
            alert('Failed to update user information. Please try again.');
            break;
          case 'USER_UPDATE_ERROR':
            alert('An error occurred while updating user information. Please contact support.');
            break;
          default:
            alert(`Unexpected error: ${message}`);
        }
      } else {
        alert(`Error: ${message}`);
      }
    });
  }
});


// Use setContext to include the JWT token in the headers of every request
const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  };
});

// Combine the error link and authentication link with the HTTP link
const client = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
});

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ApolloProvider client={client}>
      <App />
    </ApolloProvider>
  </React.StrictMode>
);
