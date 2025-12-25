import { gql } from "@apollo/client";

// Queries

// Fetch all categories created by the logged-in user
export const GET_ALL_CATEGORIES = gql`
    query GetAllCategories {
        categories {
            id
            name
            notes {
                id
                title
                content
            }
        }
    }
`;

// Fetch a specific category by ID along with its associated notes
export const GET_CATEGORY_BY_ID = gql`
    query GetCategoryById($id: ID!) {
        category(id: $id) {
            id
            name
            notes {
                id
                title
                content
            }
        }
    }
`;

// Mutations

// Create a new category
export const CREATE_CATEGORY = gql`
    mutation CreateCategory($name: String!) {
        createCategory(name: $name) {
            id
            name
        }
    }
`;

// Update a category's name
export const UPDATE_CATEGORY = gql`
    mutation UpdateCategory($id: ID!, $name: String!) {
        updateCategory(id: $id, name: $name) {
            id
            name
        }
    }
`;

// Delete a category
export const DELETE_CATEGORY = gql`
    mutation DeleteCategory($id: ID!) {
        deleteCategory(id: $id)
    }
`;

// Add a note to a category
export const ADD_NOTE_TO_CATEGORY = gql`
    mutation AddNoteToCategory($noteId: ID!, $categoryId: ID!) {
        addNoteToCategory(noteId: $noteId, categoryId: $categoryId)
    }
`;

// Remove a note from a category
export const REMOVE_NOTE_FROM_CATEGORY = gql`
    mutation RemoveNoteFromCategory($noteId: ID!, $categoryId: ID!) {
        removeNoteFromCategory(noteId: $noteId, categoryId: $categoryId)
    }
`;
export const GET_NOTE_CATEGORIES = gql`
    query GetNoteCategories($noteId: ID!) {
        note(id: $noteId) {
            id
            title
            categories {
                id
                name
            }
        }
    }
`;
