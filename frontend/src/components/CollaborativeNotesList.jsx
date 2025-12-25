
import PropTypes from 'prop-types';
import { useQuery } from '@apollo/client';
import { GET_NOTES_USER_CAN_COLLABORATE_ON } from '../graphql/note.js';

const CollaborativeNotesList = ({ user, handleOpenCollaborativeNote }) => {
  const { data, loading, error } = useQuery(GET_NOTES_USER_CAN_COLLABORATE_ON, {
    onError: (err) => console.error("Error fetching collaborative notes:", err),
  });

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading collaborative notes.</p>;

  if (data?.notesUserCanCollaborateOn.length > 0) {
    return (
      <div className="mt-6 bg-white p-6 shadow rounded">
        <h2 className="text-xl font-semibold mb-4">Collaborative Notes</h2>
        <ul>
          {data.notesUserCanCollaborateOn.map((note) => {
            const userRole = note.collaborators.find(collab => collab.userId === user.id)?.role || 'viewer';
            return (
              <li
                key={note.id}
                className="flex items-center mb-4 p-4 border rounded hover:bg-gray-100 cursor-pointer"
                onClick={() => handleOpenCollaborativeNote(note, userRole)}
              >
                <div className="flex-1">
                  <h3 className="text-lg font-bold">{note.title}</h3>
                  <p className="text-sm text-gray-600">
                    {userRole === 'editor' ? 'You are an editor' : 'You are a viewer'}
                  </p>
                </div>
                <button className="ml-auto text-blue-600 hover:underline">
                  {userRole === 'editor' ? 'Edit' : 'View'}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  } else {
    return <p>No notes available for collaboration.</p>;
  }
};

// PropTypes validation
CollaborativeNotesList.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.string.isRequired,
  }).isRequired,
  handleOpenCollaborativeNote: PropTypes.func.isRequired,
};

export default CollaborativeNotesList;
