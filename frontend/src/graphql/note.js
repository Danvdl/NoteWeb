import { gql } from "@apollo/client";

// Queries

// Fetch all notes for the current user
export const GET_ALL_NOTES = gql`
  query GetAllNotes($orderBy: String, $category: String) {
    notes(orderBy: $orderBy, category: $category) {
      id
      title
      content
      user {
        username
      }
    }
  }
`;

// Fetch notes by category
export const GET_NOTES_BY_CATEGORY = gql`
  query GetNotesByCategory($category: String!) {
    notesByCategory(category: $category) {
      id
      title
      content
      user {
        username
      }
    }
  }
`;

// Fetch notes created by the current authenticated user
export const GET_NOTES_CREATED_BY_USER = gql`
  query GetNotesCreatedByUser {
    notesCreatedByUser {
      id
      title
      content
      createdAt
      updatedAt
    }
  }
`;



// Fetch notes the current user can collaborate on
export const GET_NOTES_USER_CAN_COLLABORATE_ON = gql`
  query GetNotesUserCanCollaborateOn {
  notesUserCanCollaborateOn {
    id
    title
    content
    user {
      id
      username
    }
    collaborators {
      noteId
      userId
      role
      user {
        id
        username
      }
    }
  }
}
  `;


// Fetch a specific note by ID
export const GET_NOTE_BY_ID = gql`
    query GetNoteById($id: ID!) {
        note(id: $id) {
            id
            title
            content
            user {
                username
            }
        }
    }
`;

// Mutations

// Create a new note
export const CREATE_NOTE = gql`
    mutation CreateNote($title: String!, $content: String!) {
        createNote(title: $title, content: $content) {
            id
            title
            content
            user {
                username
            }
        }
    }
`;

// Update a note
export const UPDATE_NOTE = gql`
    mutation UpdateNote($id: ID!, $title: String, $content: String) {
        updateNote(id: $id, title: $title, content: $content) {
            id
            title
            content
            updatedAt
        }
    }
`;


// Delete a note
export const DELETE_NOTE = gql`
    mutation DeleteNote($id: ID!) {
        deleteNote(id: $id)
    }
`;


// Queries

// Fetch all collaborations for a specific note
export const GET_COLLABORATIONS_FOR_NOTE = gql`
 query GetCollaborationsForNote($noteId: ID!) {
  note(id: $noteId) {
    id
    title
    user {  # This will trigger the 'user' resolver
      id
      username
    }
    collaborators {  # This will trigger the 'collaborators' resolver
    
      userId
      role
      user {
        id
        username
      }
    }
  }
}

`;





// Mutations

// Add a collaborator to a note
export const ADD_COLLABORATOR = gql`
  mutation AddCollaborator($noteId: ID!, $userId: ID!, $role: String!) {
    addCollaborator(noteId: $noteId, userId: $userId, role: $role) {
      noteId
      userId
      role
    }
  }
`;


// Remove a collaborator from a note
export const REMOVE_COLLABORATOR = gql`
  mutation RemoveCollaborator($noteId: ID!, $userId: ID!) {
    removeCollaborator(noteId: $noteId, userId: $userId)
  }
`;
