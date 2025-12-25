import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useLazyQuery, useMutation } from '@apollo/client';
import { GET_COLLABORATIONS_FOR_NOTE, ADD_COLLABORATOR, REMOVE_COLLABORATOR } from '../graphql/note.js';
import { GET_PUBLIC_USER } from '../graphql/user.js';

const CollaboratorsSection = ({ selectedNote }) => {
  const [searchUsername, setSearchUsername] = useState('');
  const [publicUserInfo, setPublicUserInfo] = useState({}); // Store public user info here
  const [selectedRole, setSelectedRole] = useState('viewer'); // Track the selected role
  const [showDeletePopup, setShowDeletePopup] = useState(false); // State to show/hide delete confirmation popup
  const [collaboratorToRemove, setCollaboratorToRemove] = useState(null); // Store the collaborator to remove

  const [getCollaborations, { data, loading, error, refetch }] = useLazyQuery(GET_COLLABORATIONS_FOR_NOTE, {
    fetchPolicy: 'network-only', // Ensure fetching fresh data
  });
  const [getUserByUsername, { data: userData, error: userError }] = useLazyQuery(GET_PUBLIC_USER);
  const [fetchPublicUserInfo] = useLazyQuery(GET_PUBLIC_USER, {
    onCompleted: (data) => {
      setPublicUserInfo((prev) => ({
        ...prev,
        [data.publicUser.username]: data.publicUser,
      }));
    },
    onError: (error) => {
      console.error("Error fetching public user info:", error);
    },
  });

  const [addCollaborator] = useMutation(ADD_COLLABORATOR, {
    onCompleted: () => {
      refetch(); // Refetch collaborators after adding
    },
    onError: (error) => {
      console.error("Error adding collaborator:", error);
    }
  });

  const [removeCollaborator] = useMutation(REMOVE_COLLABORATOR, {
    onCompleted: () => {
      refetch(); // Refetch collaborators after removal
      setShowDeletePopup(false); // Close the popup after removal
    },
    onError: (error) => {
      console.error("Error removing collaborator:", error);
    }
  });

  // Periodic refetch every 30 seconds to keep data updated
  useEffect(() => {
    if (selectedNote) {
      getCollaborations({ variables: { noteId: selectedNote.id } });

      const intervalId = setInterval(() => {
        refetch(); // Refetch collaborations every 30 seconds
      }, 30000);

      return () => clearInterval(intervalId); // Cleanup on component unmount
    }
  }, [selectedNote, getCollaborations, refetch]);

  useEffect(() => {
    if (data?.note?.collaborators) {
      // Fetch public user info for each collaborator
      data.note.collaborators.forEach((collab) => {
        if (!publicUserInfo[collab.user.username]) {
          fetchPublicUserInfo({ variables: { username: collab.user.username } });
        }
      });
    }
  }, [data, fetchPublicUserInfo, publicUserInfo]);

  if (loading) return <p>Loading collaborators...</p>;
  if (error) return <p>Error loading collaborators.</p>;

  const handleSearchUser = (e) => {
    setSearchUsername(e.target.value);
    if (e.target.value) {
      getUserByUsername({ variables: { username: e.target.value } });
    }
  };

  const handleAddCollaborator = (user) => {
    addCollaborator({
      variables: {
        noteId: selectedNote.id,
        userId: user.id,
        role: selectedRole,
      }
    });
  };

  const handleRemoveCollaboratorClick = (userId) => {
    setCollaboratorToRemove(userId);
    setShowDeletePopup(true);
  };

  const confirmRemoveCollaborator = () => {
    removeCollaborator({
      variables: { noteId: selectedNote.id, userId: collaboratorToRemove }
    });
  };

  const cancelRemoveCollaborator = () => {
    setCollaboratorToRemove(null);
    setShowDeletePopup(false);
  };

  return (
    <div className="mt-6 bg-white p-4 shadow rounded">
      <h2 className="text-xl font-semibold mb-4">Collaborators</h2>

      {/* Display current collaborators */}
      <ul>
        {data?.note.collaborators.map((collab) => {
          const userPublicInfo = publicUserInfo[collab.user.username] || {};
          return (
            <li key={collab.user.id} className="flex items-center mb-2">
              <img
                src={userPublicInfo.avatar_url || 'default-avatar-url.jpg'}
                alt="avatar"
                className="w-10 h-10 rounded-full mr-2"
              />
              <div>
                <p className="font-semibold">{collab.user.username}</p>
                <p className="text-gray-600">{collab.role}</p>
              </div>
              <button
                className="ml-auto text-red-600 hover:underline"
                onClick={() => handleRemoveCollaboratorClick(collab.user.id)}
              >
                Remove
              </button>
            </li>
          );
        })}
      </ul>

      {/* Search and add new collaborators */}
      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-2">Add New Collaborator</h3>
        <input
          type="text"
          placeholder="Search user by username"
          value={searchUsername}
          onChange={handleSearchUser}
          className="w-full border p-2 rounded mb-4"
        />
        {userError && <p className="text-red-500">Error searching for users.</p>}
        {userData?.publicUser && (
          <div className="flex items-center justify-between mb-2 p-2 border rounded">
            <div className="flex items-center">
              <img
                src={userData.publicUser.avatar_url || 'default-avatar-url.jpg'}
                alt="avatar"
                className="w-10 h-10 rounded-full mr-2"
              />
              <div>
                <p className="font-semibold">{userData.publicUser.username}</p>
                <p className="text-gray-600">{userData.publicUser.bio}</p>
              </div>
            </div>

            {/* Role selection with radio buttons */}
            <div className="flex items-center">
              <label className="mr-2">
                <input
                  type="radio"
                  value="editor"
                  checked={selectedRole === 'editor'}
                  onChange={(e) => setSelectedRole(e.target.value)}
                />
                Editor
              </label>
              <label>
                <input
                  type="radio"
                  value="viewer"
                  checked={selectedRole === 'viewer'}
                  onChange={(e) => setSelectedRole(e.target.value)}
                />
                Viewer
              </label>
            </div>

            <button
              onClick={() => handleAddCollaborator(userData.publicUser)}
              className="ml-auto text-blue-600 hover:underline"
            >
              Add Collaborator
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Popup */}
      {showDeletePopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded shadow-lg">
            <h3 className="text-xl mb-4">Confirm Removal</h3>
            <p>Are you sure you want to remove this collaborator?</p>
            <div className="flex justify-end mt-4">
              <button
                className="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-400 mr-2"
                onClick={confirmRemoveCollaborator}
              >
                Confirm
              </button>
              <button
                className="bg-gray-300 py-2 px-4 rounded hover:bg-gray-200"
                onClick={cancelRemoveCollaborator}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// PropTypes validation
CollaboratorsSection.propTypes = {
  selectedNote: PropTypes.shape({
    id: PropTypes.string.isRequired,
  }).isRequired,
};

export default CollaboratorsSection;
