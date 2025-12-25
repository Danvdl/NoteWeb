# NoteWeb

A modern, collaborative note-taking application with real-time editing capabilities built with React, Node.js, GraphQL, and WebSockets.

## Features

- 🚀 **Real-time Collaboration** - Edit notes simultaneously with other users using Operational Transformation
- 📝 **Markdown Support** - Write notes in markdown with live preview
- 🔐 **Secure Authentication** - JWT-based authentication with user management
- 📁 **Category Organization** - Organize notes into custom categories
- 🔍 **Advanced Search** - Filter notes by category, date, and keywords
- 👥 **Collaboration Management** - Share notes with other users and manage permissions
- 🎨 **Modern UI** - Clean, responsive interface built with Tailwind CSS
- 💾 **Auto-save** - Notes are automatically saved as you type

## Tech Stack

### Frontend
- React 18
- Vite
- Apollo Client (GraphQL)
- Socket.io Client
- Tailwind CSS
- React Router
- Marked (Markdown parser)

### Backend
- Node.js
- Express
- GraphQL (express-graphql)
- Socket.io
- PostgreSQL (via Supabase)
- JWT Authentication
- WebSockets

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL database (or Supabase account)

## Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd NoteWeb
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory (see `.env.example`):

```env
PORT=4000
FRONTEND_URL=http://localhost:5173
AUTH_SECRET=your_auth_secret_key_change_in_production
JWT_SECRET=change_this_jwt_secret_in_production
NODE_ENV=development
SUPABASE_DATABASE_URL=your_database_connection_string_here
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

### 4. Database Setup

The application uses PostgreSQL. You can either:
- Set up a local PostgreSQL instance
- Use Supabase (recommended)

Update the `SUPABASE_DATABASE_URL` in your `.env` file with your database connection string.

## Running the Application

### Development Mode

1. **Start the backend server:**

```bash
cd backend
npm run dev
```

The server will run on `http://localhost:4000` and WebSocket server on port `8080`.

2. **Start the frontend development server:**

```bash
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:5173`.

## Project Structure

```
NoteWeb/
├── backend/
│   ├── config/              # Database configuration
│   ├── graphql/             # GraphQL schemas and resolvers
│   │   ├── models/          # Data models
│   │   ├── resolvers/       # GraphQL resolvers
│   │   └── schema/          # GraphQL type definitions
│   ├── middleware/          # Authentication middleware
│   ├── notes-app/           # Note-related utilities
│   ├── server.mjs           # Main server file
│   └── OperationalTransformation.mjs  # OT logic for real-time editing
│
└── frontend/
    ├── public/              # Static assets
    ├── src/
    │   ├── components/      # React components
    │   │   ├── NoteEditor.jsx
    │   │   ├── SocketHandler.jsx
    │   │   ├── CollaboratorSection.jsx
    │   │   └── ...
    │   ├── graphql/         # GraphQL queries and mutations
    │   ├── App.jsx          # Main app component
    │   ├── HomePage.jsx     # Home page
    │   ├── WordDoc.jsx      # Note editor page
    │   ├── SignIn.jsx       # Sign in page
    │   ├── SignUp.jsx       # Sign up page
    │   └── main.jsx         # Entry point
    └── index.html
```

## Usage

### Creating a Note

1. Sign up or sign in to your account
2. Navigate to the editor
3. Enter a title and start writing
4. Your note is automatically saved

### Collaborating on Notes

1. Open a note you own
2. Click on the collaboration section
3. Search for users by email
4. Add collaborators with appropriate permissions (viewer/editor)

### Organizing with Categories

1. Create categories from the note editor
2. Assign notes to categories
3. Filter notes by category on the home page

### Real-time Editing

- When multiple users edit the same note, changes are synchronized in real-time
- Operational Transformation ensures consistency across all clients
- See other users' cursors and changes as they type

## API Endpoints

### GraphQL Endpoint
```
POST http://localhost:4000/graphql
```

Available queries and mutations include:
- User management (createUser, login, updateUser)
- Note operations (createNote, updateNote, deleteNote, getNotes)
- Category management (createCategory, addNoteToCategory)
- Collaboration (addCollaborator, removeCollaborator)

### WebSocket Events

The application uses Socket.io for real-time communication:

- `authenticate` - Authenticate user with JWT token
- `join_document` - Join a document room for collaboration
- `document_update` - Send document updates
- `receive_document_update` - Receive updates from other users

## Security Considerations

⚠️ **Important**: Before deploying to production:

1. Change all default secrets in `.env` file
2. Use environment-specific configuration
3. Enable HTTPS in production
4. Set `NODE_ENV=production`
5. Review and update CORS settings
6. Implement rate limiting
7. Set up proper database security rules

## Building for Production

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm run preview
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using modern web technologies
