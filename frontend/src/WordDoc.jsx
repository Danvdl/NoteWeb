import { useState } from 'react';
import { useLazyQuery } from '@apollo/client';
import { useQuery } from '@apollo/client';
import { useMutation } from '@apollo/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import Navbar from './Navbar';
import Sidebar from './Sidebar.jsx';
import SocketHandler from './components/SocketHandler.jsx';
import NoteEditor from './components/NoteEditor.jsx';
import DeleteConfirmationPopup from './components/DeleteConfirmationPopup.jsx';
import CollaboratorsSection from './components/CollaboratorSection.jsx';
import CollaborativeNotesList from './components/CollaborativeNotesList.jsx';
import { GET_NOTES_CREATED_BY_USER ,DELETE_NOTE} from './graphql/note.js';
import { marked } from 'marked';
import NoteSearch from './components/NoteSearch'; // Import the search component
import { GET_NOTE_CATEGORIES } from './graphql/category'; 


const WordDoc = () => {
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [selectedNote, setSelectedNote] = useState(null);
  const [markdownContent, setMarkdownContent] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  // eslint-disable-next-line no-unused-vars
  const [selectedRole, setSelectedRole] = useState('editor');
  // eslint-disable-next-line no-unused-vars
  const [localOperations, setLocalOperations] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));
  const [filteredNotes, setFilteredNotes] = useState([]);  // New state for filtered notes
  const [getNoteCategories] = useLazyQuery(GET_NOTE_CATEGORIES);
  // Fetch notes created by the current user
  const { data: userNotesData, refetch: refetchUserNotes } = useQuery(GET_NOTES_CREATED_BY_USER, {
    onCompleted: (data) => {
      setFilteredNotes(data.notesCreatedByUser);  // Set filtered notes to initial notes
    },
    onError: (error) => console.error("Error fetching user's notes:", error),
    pollInterval: 5000,  // Polling every 5 seconds to refresh notes
  });

    const [deleteNote] = useMutation(DELETE_NOTE, {
      update(cache, { data: { deleteNote } }) {
        const existingNotes = cache.readQuery({ query: GET_NOTES_CREATED_BY_USER });
        const newNotes = existingNotes.notesCreatedByUser.filter(note => note.id !== deleteNote.id);
    
        // Update the cache with the new list of notes
        cache.writeQuery({
          query: GET_NOTES_CREATED_BY_USER,
          data: { notesCreatedByUser: newNotes },
        });
      },
      onCompleted: () => {
        refetchUserNotes();  // Refetch notes from the server
        setIsDeletePopupOpen(false);  // Close the popup after deletion
        setNoteToDelete(null);  // Clear the selected note to delete
      },
      onError: (error) => {
        console.error('Error deleting the note:', error);
        setErrorMessage('An error occurred while deleting the note.');
      }
    });

    const handleFilterNotes = async ({ category, startDate, endDate, startUpdateDate, endUpdateDate, noteName }) => {
      console.log('Starting search with filters:', { category, startDate, endDate, startUpdateDate, endUpdateDate, noteName });
    
      let filtered = userNotesData?.notesCreatedByUser || [];
    
      // Filter by note name
      if (noteName) {
        filtered = filtered.filter(note => note.title.toLowerCase().includes(noteName.toLowerCase()));
      }
    
      // Filter by category
      if (category) {
        console.log('Filtering by category:', category);
        filtered = await Promise.all(
          filtered.map(async (note) => {
            const { data } = await getNoteCategories({ variables: { noteId: note.id } });
    
            const noteCategories = data?.note?.categories || [];
    
            // Filter notes that have the selected category
            if (noteCategories.some(cat => cat.id === category)) {
              return note;
            }
    
            return null;
          })
        );
        filtered = filtered.filter(note => note !== null); // Remove null values from the array
      }
    
      // Convert startDate and endDate to JavaScript Date objects
      const startDateObj = startDate ? new Date(startDate) : null;
      const endDateObj = endDate ? new Date(endDate) : null;
    
      // Filter by creation date range using `createdAt`
      if (startDateObj) {
        filtered = filtered.filter(note => {
          const noteDate = new Date(parseInt(note.createdAt)); // Convert createdAt to Date
          return noteDate >= startDateObj;
        });
      }
      if (endDateObj) {
        filtered = filtered.filter(note => {
          const noteDate = new Date(parseInt(note.createdAt)); // Convert createdAt to Date
          return noteDate <= endDateObj;
        });
      }
    
      // Convert startUpdateDate and endUpdateDate to JavaScript Date objects
      const startUpdateDateObj = startUpdateDate ? new Date(startUpdateDate) : null;
      const endUpdateDateObj = endUpdateDate ? new Date(endUpdateDate) : null;
    
      // Filter by update date range using `updatedAt`
      if (startUpdateDateObj) {
        filtered = filtered.filter(note => {
          const updateDate = new Date(parseInt(note.updatedAt)); // Convert updatedAt to Date
          return updateDate >= startUpdateDateObj;
        });
      }
      if (endUpdateDateObj) {
        filtered = filtered.filter(note => {
          const updateDate = new Date(parseInt(note.updatedAt)); // Convert updatedAt to Date
          return updateDate <= endUpdateDateObj;
        });
      }
    
      console.log('Filtered notes:', filtered);
      setFilteredNotes(filtered);  // Update filtered notes
    };
    
  
  
  const handleTitleChange = (e) => setNoteTitle(e.target.value);
  const handleMarkdownPreview = () => setMarkdownContent(marked(noteContent));

  // Handle content update from SocketHandler
  const handleContentUpdate = (updatedContent) => {
    setNoteTitle(updatedContent.title || noteTitle);
    setNoteContent(updatedContent.content || noteContent);
  };

  // Use SocketHandler to handle real-time collaboration
  const sendUpdate = SocketHandler({ selectedNote, onContentUpdate: handleContentUpdate });

  const handleContentChange = (e) => {
    if (e && e.target && typeof e.target.value !== 'undefined') {
      const newContent = e.target.value;
      setNoteContent(newContent);
      if (selectedNote?.id) {
        // Only trigger real-time updates if the noteId exists
        sendUpdate({ title: noteTitle, content: newContent });
      }
    }
  };

  // Navigate back to home and refetch notes
  const handleNoteSaved = () => {
    handleBackToHome();
    refetchUserNotes();  // Refetch notes after a new note is created or updated
  };

  const handleOpenCollaborativeNote = (note, role) => {
    setSelectedNote(note);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setIsEditingContent(role === 'editor');
  };

  const handleDeleteNote = (note) => {
    setIsDeletePopupOpen(true);
    setNoteToDelete(note);
  };


  const confirmDeleteNote = async () => {
    if (noteToDelete) {
      try {
        await deleteNote({
          variables: { id: noteToDelete.id },
        });
  
        // Remove the note from the local state
        const updatedNotes = filteredNotes.filter(note => note.id !== noteToDelete.id);
        setFilteredNotes(updatedNotes);
        
        setIsDeletePopupOpen(false);
        setNoteToDelete(null);
      } catch (error) {
        console.error('Error deleting note:', error);
        setErrorMessage('An error occurred while deleting the note.');
      }
    }
  };
  
  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleOpenYourNote = (note) => {
    setSelectedNote(note);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setIsEditingContent(true);
  };

  const handleBackToHome = () => {
    setSelectedNote(null);
    setNoteTitle('');
    setNoteContent('');
    setIsEditingContent(false);
  };

  const handleCreateNewNote = () => {
    setSelectedNote(null);
    setNoteTitle('');
    setNoteContent('');
    setIsEditingContent(true);
  };

  return (
    <div className="min-h-screen h-fit flex flex-col bg-gray-200">
      <div className="w-full bg-blue-600 text-white shadow-lg fixed top-0 z-30">
        <Navbar />
      </div>

      <div className="flex mt-16">
        <Sidebar
          isSidebarOpen={isSidebarOpen}
          toggleSidebar={toggleSidebar}
          notes={userNotesData?.notesCreatedByUser}  // Use filtered notes here
          handleEditNote={handleOpenYourNote}
          handleDeleteNote={handleDeleteNote}
        />

        <div className="flex-1 container mx-auto p-4">
          <button className="absolute mb-4 left-0 pl-2" title="See list of notes" onClick={toggleSidebar}>
            <FontAwesomeIcon icon={faBars} className="text-gray-500 text-2xl" />
          </button>

          <h1 className="text-4xl font-bold mb-6 text-center pt-4">Your Personal Hub</h1>
          {errorMessage && <p className="text-red-500 text-center mb-4">{errorMessage}</p>}

          {!selectedNote && !isEditingContent && (
            <>
              <CollaborativeNotesList
                user={user}
                handleOpenCollaborativeNote={handleOpenCollaborativeNote}
              />
              <button
                onClick={handleCreateNewNote}
                className="mb-4 bg-green-500 text-white py-2 px-4 mt-2 rounded hover:bg-green-400"
              >
                Create New Note
              </button>

              {/* Add the NoteSearch component for filtering */}
              <NoteSearch onFilterNotes={handleFilterNotes} />

              {/* Display the filtered notes */}
              <div className="mt-4">
                <h2 className="text-4xl font-semibold mb-4">Search Results</h2>
                {filteredNotes.length === 0 ? (
                  <p>No notes found</p>
                ) : (
                  <ul className='space-y-2 list-none mr-8 truncate overflow-ellipsis'>
                    {filteredNotes.map(note => (
                      <li
                        key={note.id}
                        onClick={() => handleOpenYourNote(note)} // Open the note in the editor
                        className="cursor-pointer p-2 border-b border-gray-300 hover:bg-gray-100"
                      >
                        <h3 className="font-semibold">{note.title}</h3>
                        <p className="text-gray-600 truncate w-80 overflow-ellipsis">{note.content.slice(0, 50)}</p>
                        <p className="text-gray-400 text-sm">Last updated: {new Date(parseInt(note.updatedAt)).toLocaleDateString()}</p> {/* Display last updated date */}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}

          {(selectedNote || isEditingContent) && (
            <>
              <button
                onClick={handleBackToHome}
                className="mb-4 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-400"
              >
                Back to Notes
              </button>

              <NoteEditor
                noteId={selectedNote?.id || null}
                noteTitle={noteTitle}
                noteContent={noteContent}
                handleTitleChange={handleTitleChange}
                handleContentChange={handleContentChange}
                handleMarkdownPreview={handleMarkdownPreview}
                markdownContent={markdownContent}
                sendUpdate={selectedNote?.id ? sendUpdate : null}  // Only send updates for existing notes
                localOperations={localOperations}
                onNoteSaved={handleNoteSaved}
                refetchUserNotes={refetchUserNotes}
                setFilteredNotes={setFilteredNotes}   // Pass callback for when a note is saved
              />

              {selectedNote && (
                <CollaboratorsSection
                  selectedNote={selectedNote}
                />
              )}
            </>
          )}

          {isDeletePopupOpen && (
            <DeleteConfirmationPopup
              noteToDelete={noteToDelete}
              confirmDeleteNote={confirmDeleteNote}
              setIsDeletePopupOpen={setIsDeletePopupOpen}
            />
          )}
        </div>
      </div>

      {/* Add SocketHandler to handle real-time collaboration */}
      {selectedNote && (
        <SocketHandler
          selectedNote={selectedNote}
          onContentUpdate={handleContentUpdate}
        />
      )}
    </div>
  );
};



export default WordDoc;
