import  { useState } from 'react';
import PropTypes from 'prop-types';
import { useLazyQuery } from '@apollo/client';
import { GET_PUBLIC_USER } from '../graphql/user.js';

const SearchUserSection = ({ handleAddCollaborator, selectedRole, handleRoleChange }) => {
  const [searchUsername, setSearchUsername] = useState('');
  const [getUserByUsername, { data, error }] = useLazyQuery(GET_PUBLIC_USER);

  const handleSearchUser = (e) => {
    setSearchUsername(e.target.value);
    if (e.target.value) {
      getUserByUsername({ variables: { username: e.target.value } });
    }
  };

  return (
    <div className="mt-6 bg-white p-4 shadow rounded">
      <h2 className="text-xl font-semibold mb-4">Add Collaborator</h2>
      <input
        type="text"
        placeholder="Search user by username"
        className="w-full border p-2 rounded mb-4"
        value={searchUsername}
        onChange={handleSearchUser}
      />
      {error && <p>Error searching for users.</p>}
      <div>
        {data?.publicUser && (
          <div className="flex items-center justify-between mb-2 p-2 border rounded">
            <div className="flex items-center">
              <img
                src={data.publicUser.avatar_url || 'default-avatar-url.jpg'}
                alt="avatar"
                className="w-10 h-10 rounded-full mr-2"
              />
              <div>
                <p className="font-semibold">{data.publicUser.username}</p>
                <p className="text-gray-600">{data.publicUser.bio}</p>
              </div>
            </div>
            <div className="flex items-center">
              <div className="mr-4">
                <label className="mr-2">
                  <input
                    type="radio"
                    value="editor"
                    checked={selectedRole === 'editor'}
                    onChange={handleRoleChange}
                  />
                  Editor
                </label>
                <label>
                  <input
                    type="radio"
                    value="viewer"
                    checked={selectedRole === 'viewer'}
                    onChange={handleRoleChange}
                  />
                  Viewer
                </label>
              </div>
              <button onClick={() => handleAddCollaborator(data.publicUser)} className="text-blue-500 hover:underline">
                Add
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// PropTypes validation
SearchUserSection.propTypes = {
  handleAddCollaborator: PropTypes.func.isRequired,
  selectedRole: PropTypes.string.isRequired,
  handleRoleChange: PropTypes.func.isRequired,
};

export default SearchUserSection;
