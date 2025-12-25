// SocketHandler.js
import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import io from 'socket.io-client';
import { transformOperation } from './OperationalTransformation';  // Implement OT logic

const SocketHandler = ({ selectedNote, onContentUpdate }) => {
  const socketRef = useRef(null);
  const localBuffer = useRef([]);  // Buffer to store local operations

  // Initialize WebSocket connection
  useEffect(() => {
    if (!socketRef.current) {
      socketRef.current = io('http://localhost:4000', {
        reconnectionAttempts: 5,
        timeout: 10000,
      });

      socketRef.current.on('connect', () => {
        console.log(`User connected: ${socketRef.current.id}`);
      });

      socketRef.current.on('disconnect', () => {
        console.log(`User disconnected: ${socketRef.current.id}`);
      });

      // Clean up when component unmounts
      return () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
          socketRef.current = null;
        }
      };
    }
  }, []);

  // Join a document room and handle updates
  useEffect(() => {
    if (selectedNote && socketRef.current) {
      socketRef.current.emit('join_document', selectedNote.id);
  
      socketRef.current.on('receive_document_update', (serverUpdate) => {
        const transformedUpdate = transformOperation(localBuffer.current, serverUpdate);
        localBuffer.current = [];  // Clear buffer after applying OT
        onContentUpdate(transformedUpdate.content);
      });
  
      return () => {
        if (socketRef.current) {
          socketRef.current.emit('leave_document', selectedNote.id);
          socketRef.current.off('receive_document_update');
        }
      };
    } else if (socketRef.current) {
      // Clean up in case of no selectedNote
      socketRef.current.off('receive_document_update');
    }
  }, [onContentUpdate, selectedNote]);
  
  

  // Send document updates to the server
  const sendUpdate = (operation) => {
    if (!selectedNote || !selectedNote.id) {
      console.error('No selected note or note ID is available.');
      return;  // Do not attempt to send an update if there is no selected note
    }
    localBuffer.current.push(operation); 
    console.log(`Sending update to server for document ${selectedNote.id}:`, operation); // Add to local buffer
    socketRef.current.emit('document_update', { documentId: selectedNote.id, operation });
  };

  return sendUpdate;
};

// PropTypes validation
SocketHandler.propTypes = {
  selectedNote: PropTypes.shape({
    id: PropTypes.string.isRequired,
  }).isRequired,
  onContentUpdate: PropTypes.func.isRequired,
};

export default SocketHandler;
