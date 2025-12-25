import { useRef, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useMutation, useQuery } from '@apollo/client';
import { CREATE_NOTE, UPDATE_NOTE,GET_NOTES_CREATED_BY_USER } from '../graphql/note';  // Import note mutations
import { GET_ALL_CATEGORIES, CREATE_CATEGORY, ADD_NOTE_TO_CATEGORY,  } from '../graphql/category';  // Import category queries/mutations
import { transformOperation } from './OperationalTransformation';  // Import OT logic

const NoteEditor = ({
  noteId,
  noteTitle,
  noteContent,
  handleTitleChange,
  handleContentChange,
  handleMarkdownPreview,
  markdownContent,
  sendUpdate,  // Real-time update handler from parent (SocketHandler)
  receiveOperation,  // Incoming operation for OT
  localOperations,
  refetchUserNotes,  // List of local operations to transform incoming updates
}) => {
  const debounceRef = useRef(null);

  // State for error messages
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  // eslint-disable-next-line no-unused-vars
  const [noteCategories, setNoteCategories] = useState([]);

  // Fetch all categories created by the logged-in user
  const { data: categoriesData } = useQuery(GET_ALL_CATEGORIES);

  // Fetch categories associated with the note

  

  // Mutations for creating/updating notes and managing categories
  const [createNote] = useMutation(CREATE_NOTE, {
    onCompleted: (data) => {
      console.log('Note created successfully:', data.createNote);
      setErrorMessage(null);  // Clear any previous errors
    },
    onError: (error) => {
      console.error('Failed to create note:', error);
      setErrorMessage('Failed to create note. Please try again.');
    }
  });

  const [updateNote] = useMutation(UPDATE_NOTE, {
    update(cache, { data: { updateNote } }) {
      try {
        // Read the current notes from the cache
        const existingNotes = cache.readQuery({ query: GET_NOTES_CREATED_BY_USER });
        
        // Find and update the modified note in the cache
        const updatedNotes = existingNotes.notesCreatedByUser.map(note => 
          note.id === updateNote.id ? updateNote : note
        );
  
        // Write the updated notes back into the cache
        cache.writeQuery({
          query: GET_NOTES_CREATED_BY_USER,
          data: { notesCreatedByUser: updatedNotes },
        });
      } catch (e) {
        console.error("Error updating cache after note update:", e);
      }
    },
    onCompleted: () => {
      refetchUserNotes();  // Optionally refetch notes from the server after an update
      setErrorMessage(null);  // Clear any previous errors
    },
    onError: (error) => {
      console.error('Failed to update note:', error);
      setErrorMessage('Failed to update note. Please try again.');
    }
  });
  
  
 

  const [createCategory] = useMutation(CREATE_CATEGORY, {
    onCompleted: (data) => {
      console.log('Category created:', data.createCategory);
      setSelectedCategory(data.createCategory.id);  // Automatically select the new category
      setNewCategoryName('');  // Clear the new category input
    },
    onError: (error) => {
      console.error('Error creating category:', error);
    }
  });

  const [addNoteToCategory] = useMutation(ADD_NOTE_TO_CATEGORY, {
    onCompleted: () => {
      //refetchNoteCategories();  // Refetch note categories after assignment
    },
    onError: (error) => {
      console.error('Error assigning note to category:', error);
    }
  });

  // Apply transformation for incoming updates from the server
  useEffect(() => {
    if (receiveOperation) {
      const transformedContent = transformOperation(localOperations, receiveOperation);  // Apply OT
      handleContentChange(transformedContent);  // Update the content
    }
  }, [receiveOperation, handleContentChange, localOperations]);

  // Handle debouncing for real-time updates
  const triggerUpdate = (updatedNote) => {
    console.log('Triggering real-time update:', updatedNote);
    console.log('Note ID:', noteId);
    if (!noteId) return;  // Only trigger real-time update if the noteId exists (for existing notes or after creation)

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      sendUpdate && sendUpdate(updatedNote);  // Send real-time update if sendUpdate exists
    }, 300);  // Adjust debounce timing as needed
  };

  // Handle Save or Update depending on the presence of noteId
  const handleSaveNoteContent = async () => {
    const updatedNote = { title: noteTitle, content: noteContent };
  
    try {
      let newNoteId = noteId;  // Initialize with existing noteId (if updating)
  
      if (noteId) {
        // Update existing note
        await updateNote({
          variables: {
            id: noteId,
            title: noteTitle,
            content: noteContent,
          }
        });
  
        // Trigger real-time update only for existing notes
        triggerUpdate(updatedNote);  
      } else {
        // Create a new note
        const { data } = await createNote({
          variables: {
            title: noteTitle,
            content: noteContent,
          }
        });
  
        // Capture the newly created note's ID
        newNoteId = data.createNote.id;
        console.log('New note ID:', newNoteId);
        // Now that we have a valid noteId, assign it to the selected category
        if (selectedCategory && newNoteId) {
          console.log('Assigning note to category:', selectedCategory);
          console.log('New note ID:', newNoteId);
          await addNoteToCategory({
            variables: {
              noteId: newNoteId,  // Use the new noteId here
              categoryId: selectedCategory,
            }
          });

          //refetchNoteCategories();  // Refetch categories after adding the note to a category
        }
      }
    } catch (error) {
      console.error('Error saving the note or assigning to category:', error);
      setErrorMessage('An error occurred while saving the note or assigning it to a category.');
    }
  };
  
  
  // Handle creating a new category
  const handleCreateCategory = async () => {
    if (newCategoryName.trim()) {
      await createCategory({
        variables: { name: newCategoryName }
      });
    }
  };

  return (
    <div className="mt-8 bg-white p-6 shadow rounded">
      <h2 className="text-2xl font-semibold mb-4">{noteId ? 'Edit Note' : 'Create Note'}</h2>

      {/* Input to edit note title */}
      <input
        type="text"
        placeholder="Note Title"
        className="w-full border p-2 rounded mb-4"
        value={noteTitle}
        onChange={handleTitleChange}
      />

      {/* Textarea to edit note content */}
      <textarea
        placeholder="Note Content"
        className="w-full h-60 border p-2 rounded mb-4 resize-none"
        value={noteContent}
        onChange={(e) => handleContentChange(e)}  // Update content locally without triggering updates on each keystroke
        rows="5"
      />

      {/* Display currently assigned categories */}
      {noteCategories.length > 0 && (
        <div className="mb-4">
          <h3 className="font-semibold mb-2">Assigned Categories:</h3>
          <ul>
            {noteCategories.map((category) => (
              <li key={category.id} className="text-sm text-gray-600">
                {category.name}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Dropdown to select category */}
      <div className="mb-4">
        <label className="block mb-2">Assign to Category</label>
        <select
          className="w-full border p-2 rounded"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">Select a Category</option>
          {categoriesData?.categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Input to create new category */}
      <div className="mb-4">
        <label className="block mb-2">Create New Category</label>
        <input
          type="text"
          placeholder="New Category"
          className="w-full border p-2 rounded"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
        />
        <button
          onClick={handleCreateCategory}
          className="mt-2 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-500"
        >
          Create Category
        </button>
      </div>

      {/* Error message display */}
      {errorMessage && <p className="text-red-500 mb-4">{errorMessage}</p>}

      {/* Save and preview buttons */}
      <div className="flex justify-between">
        <button
          onClick={handleSaveNoteContent}  // Call handleSaveNoteContent to either create or update
          className="w-1/2 bg-blue-600 text-white py-2 rounded hover:bg-blue-500"
        >
          {noteId ? 'Update Note' : 'Create Note'}
        </button>
        <button
          onClick={handleMarkdownPreview}
          className="w-1/2 bg-gray-600 text-white py-2 rounded ml-4 hover:bg-gray-500"
        >
          Preview Markdown
        </button>
      </div>

      {/* Markdown preview section */}
      {markdownContent && (
        <div className="mt-6">
          <h2 className="text-2xl font-semibold mb-4">Markdown Preview</h2>
          <div
            className="border p-4 rounded bg-gray-100"
            dangerouslySetInnerHTML={{ __html: markdownContent }}
            style={{ wordWrap: 'break-word' }}
          />
        </div>
      )}
    </div>
  );
};

// PropTypes validation
NoteEditor.propTypes = {
  noteId: PropTypes.string,
  noteTitle: PropTypes.string.isRequired,
  noteContent: PropTypes.string.isRequired,
  handleTitleChange: PropTypes.func.isRequired,
  handleContentChange: PropTypes.func.isRequired,
  handleMarkdownPreview: PropTypes.func.isRequired,
  markdownContent: PropTypes.string,
  sendUpdate: PropTypes.func,  // Real-time update function (Socket)
  receiveOperation: PropTypes.object,  // Operation received via Socket
  localOperations: PropTypes.array.isRequired,  // Local operations to handle OT
  refetchUserNotes: PropTypes.func.isRequired,  // Refetch user notes after update
};

export default NoteEditor;
