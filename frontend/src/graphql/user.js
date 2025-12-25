import { gql } from "@apollo/client";

// Queries

// Fetch a user by ID (Admin only)
export const GET_USER_BY_ID = gql`
    query GetUserById($id: ID!) {
        user(id: $id) {
        id
        username
        email
        role
        bio
        avatar_url  
        created_at
        }
    }
`;

// Fetch public user information by username
export const GET_PUBLIC_USER = gql`
    query GetPublicUser($username: String!) {
        publicUser(username: $username) {
            id
            username
            bio
            avatar_url
        }
    }
`;

// Fetch all users (Admin only)
export const GET_ALL_USERS = gql`
    query GetAllUsers {
        users {
            id
            username
            email
            role
            bio
            avatar_url
            createdAt
        }
    }
`;

// Mutations

// Register a new user
export const REGISTER_USER = gql`
    mutation RegisterUser($username: String!, $email: String!, $password: String!, $role: String) {
        registerUser(username: $username, email: $email, password: $password, role: $role) {
            id
            username
            email
        }
    }
`;

// Login user
export const LOGIN_USER = gql`
    mutation LoginUser($username: String!, $password: String!) {
        login(username: $username, password: $password) {
            token
            user {
                id
                username
                email
                role
            }
        }
    }
`;

// Update user details
export const UPDATE_USER = gql`
    mutation UpdateUser($id: ID!, $username: String, $email: String, $password: String, $bio: String, $avatar_url: String, $role: String) {
        updateUser(id: $id, username: $username, email: $email, password: $password, bio: $bio, avatar_url: $avatar_url, role: $role) {
            id
            username
            email
            bio
            avatar_url
            role
        }
    }
`;

// Delete a user (Admin or self-deletion)
export const DELETE_USER = gql`
    mutation DeleteUser($id: ID!) {
        deleteUser(id: $id)
    }
`;
