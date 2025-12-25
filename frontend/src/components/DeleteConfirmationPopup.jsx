
import PropTypes from 'prop-types';

const DeleteConfirmationPopup = ({ noteToDelete, confirmDeleteNote, setIsDeletePopupOpen }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-6 rounded shadow-lg text-center">
        <p>
          Are you sure you want to delete <strong>{noteToDelete?.title}</strong>?
        </p>
        <div className="flex justify-around mt-4">
          <button onClick={confirmDeleteNote} className="bg-red-600 text-white py-2 px-4 rounded">
            Delete
          </button>
          <button onClick={() => setIsDeletePopupOpen(false)} className="bg-gray-600 text-white py-2 px-4 rounded">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// PropTypes validation
DeleteConfirmationPopup.propTypes = {
  noteToDelete: PropTypes.shape({
    title: PropTypes.string,
  }),
  confirmDeleteNote: PropTypes.func.isRequired,
  setIsDeletePopupOpen: PropTypes.func.isRequired,
};

export default DeleteConfirmationPopup;
