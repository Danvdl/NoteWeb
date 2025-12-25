import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faEdit, faTrashAlt } from '@fortawesome/free-solid-svg-icons';

const Sidebar = ({ isSidebarOpen, toggleSidebar, notes = [], handleEditNote, handleDeleteNote }) => {
  return (
    <div
      className={`fixed top-16 left-0 h-full bg-white shadow-lg p-4 transition-transform transform ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } w-64 z-20`}
    >
      <button className="mb-4" onClick={toggleSidebar}>
        <FontAwesomeIcon icon={faTimes} className="text-gray-500 text-2xl" />
      </button>
      <h2 className="text-xl font-semibold mb-4">Recent Notes</h2>
      {notes.length === 0 ? (
        <p>No notes available</p>
      ) : (
        notes.map((note) => (
          <div key={note.id} className="mb-2 border-b pb-2 flex items-center justify-between">
            <div onClick={() => handleEditNote(note)}>
              <h3 className="font-semibold cursor-pointer">{note.title}</h3>
              <p className="text-gray-500 truncate w-20 overflow-ellipsis">{note.content}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEditNote(note)} className="text-blue-600">
                <FontAwesomeIcon icon={faEdit} />
              </button>
              <button onClick={() => handleDeleteNote(note)} className="text-red-600">
                <FontAwesomeIcon icon={faTrashAlt} />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

Sidebar.propTypes = {
  isSidebarOpen: PropTypes.bool.isRequired,
  toggleSidebar: PropTypes.func.isRequired,
  notes: PropTypes.array,  // Changed to optional with default value
  handleEditNote: PropTypes.func.isRequired,
  handleDeleteNote: PropTypes.func.isRequired,
};

Sidebar.defaultProps = {
  notes: [],  // Provide a default empty array if notes is not passed
};

export default Sidebar;
