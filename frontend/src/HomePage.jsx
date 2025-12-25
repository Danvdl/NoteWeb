import { useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { GET_NOTES_CREATED_BY_USER, GET_NOTES_USER_CAN_COLLABORATE_ON } from './graphql/note';
import Navbar from './Navbar';
import { useNavigate, useParams } from 'react-router-dom';
import { data } from 'browserslist';

const HomePage = () => {
  const { data: collaborationData, loading: loadingCollaborations, error: errorCollaborations } = useQuery(GET_NOTES_USER_CAN_COLLABORATE_ON);
  const { data: userNotesData, loading: loadingUserNotes, error: errorUserNotes } = useQuery(GET_NOTES_CREATED_BY_USER);
  const navigate = useNavigate();
  const { noteId } = useParams();

  useEffect(() => {
    if (userNotesData) {
      console.log('Fetched user notes:', userNotesData);
    }
    if (collaborationData) {
      console.log('Fetched collaboration notes:', collaborationData);
    }
  }, [userNotesData, collaborationData]);

  const openNote = () => {
    // Navigate to the WordDoc component with the noteId in the URL
    // navigate(`/worddoc/${noteId}`);
    navigate("/worddoc/" + {noteId});
  };

  return (
    <div className="h-fit min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />
      <div className="flex-grow flex flex-col justify-center items-center p-8 mb-48">
        <h1 className="text-5xl font-bold mb-8 text-gray-800 tracking-tight">Welcome Back!</h1>

        <div className="w-full max-w-4xl bg-white shadow-xl rounded-2xl p-8 mb-8 border border-gray-100">
          <h2 className="text-3xl font-bold mb-6 text-gray-800">Your Recent Notes</h2>
          {loadingUserNotes ? (
            <p>Loading your notes...</p>
          ) : errorUserNotes ? (
            <p>Error loading notes: {errorUserNotes.message}</p>
          ) : userNotesData && userNotesData.notesCreatedByUser.length > 0 ? (
            <ul className="space-y-4 list-none mr-8 truncate overflow-ellipsis">
              {userNotesData.notesCreatedByUser.map(note => (
                <li
                  key={note.id}
                  title={"Click to open " + note.title}
                  className="p-5 bg-gradient-to-r from-gray-50 to-white rounded-xl shadow-sm hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1 border border-gray-100"
                  onClick={() => openNote(note.id)}
                >
                  <h3 className="text-lg font-semibold text-gray-800">{note.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{note.content.slice(0, 50)}...</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>You don&apos;t have any recent notes. Start creating some!</p>
          )}
        </div>

        <div className="w-full max-w-4xl bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
          <h2 className="text-3xl font-bold mb-6 text-gray-800">Notes You&apos;re Collaborating On</h2>
          {loadingCollaborations ? (
            <p>Loading collaboration notes...</p>
          ) : errorCollaborations ? (
            <p>Error loading collaborations: {errorCollaborations.message}</p>
          ) : collaborationData && collaborationData.notesUserCanCollaborateOn.length > 0 ? (
            <ul className="space-y-4 list-none mr-8 truncate overflow-ellipsis">
              {collaborationData.notesUserCanCollaborateOn.map(note => (
                <li
                  key={note.id}
                  className="p-5 bg-gradient-to-r from-gray-50 to-white rounded-xl shadow-sm hover:shadow-lg transition-all cursor-pointer hover:-translate-y-1 border border-gray-100"
                  onClick={() => openNote(note.id)}
                >
                  <h3 className="text-lg font-semibold text-gray-800">{note.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{note.content.slice(0, 50)}...</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>You&apos;re not collaborating on any notes right now.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
