import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserCircle, faTimesCircle } from '@fortawesome/free-solid-svg-icons';
import { useMutation, useQuery } from '@apollo/client';
import { UPDATE_USER, GET_USER_BY_ID, DELETE_USER } from './graphql/user';
import Navbar from './Navbar';

const UserSettings = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [bio, setBio] = useState('');
    const [avatar_url, setAvatarUrl] = useState('');
    const [userAvatar, setUserAvatar] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [userId, setUserId] = useState('');
    const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    const [updateUser] = useMutation(UPDATE_USER);
    const [deleteUser] = useMutation(DELETE_USER);

    // Fetch user ID from local storage
    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (storedUser) {
            setUserId(storedUser.id || '');
            setAvatarUrl(storedUser.avatar_url); // Ensure id is never undefined
        }
    }, []);

    // Use Apollo's useQuery hook to fetch the user data
    const { data, loading, error: queryError } = useQuery(GET_USER_BY_ID, {
        variables: { id: userId },
        skip: !userId, // Skip the query if userId is not available yet
    });

    // Log the data returned by the API
    useEffect(() => {
        if (data) {
            console.log('Fetched user data from API:', data);
        }
    }, [data]);

    // Update state with fetched user data once it's available
    useEffect(() => {
        if (data && data.user) {
            console.log('Fetched user data:', data.user); // Log the entire user object
            setUsername(data.user.username || '');
            setEmail(data.user.email || '');
            setBio(data.user.bio || '');
            setAvatarUrl(data.user.avatar_url ); // Check if this value is correctly updated
        }
    }, [data]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
    
        console.log('Data being sent to updateUser mutation:', {
            id: userId,
            username,
            email,
            password: password || '',
            bio,
            avatar_url: avatar_url || userAvatar || '',
        });
    
        try {
            const { data } = await updateUser({
                variables: {
                    id: userId,
                    username,
                    email,
                    password: password || '',
                    bio,
                    avatar_url: avatar_url || userAvatar || '',
                },
            });
    
            if (data.updateUser) {
                console.log('Updated user data:', data.updateUser); // Log the updated user data
                setSuccess('User information updated successfully.');
                localStorage.setItem('user', JSON.stringify(data.updateUser)); // Update local storage with new user data
            } else {
                setError('Failed to update user information.');
            }
        } catch (error) {
            console.error('Error updating user:', error.message);
            setError('An error occurred while updating the user. Please try again.');
        }
    };
    

    const changeName = (e) => setUsername(e.target.value);
    const changeEmail = (e) => setEmail(e.target.value);
    const changePassword = (e) => setPassword(e.target.value);
    const changeBio = (e) => setBio(e.target.value);
    const changeAvatarUrl = (e) => setAvatarUrl(e.target.value);
    const changeAvatar = (e) => {
        if (e.target.files && e.target.files[0]) {
            setUserAvatar(URL.createObjectURL(e.target.files[0]));
        }
    };

    if (loading) return <p>Loading user data...</p>;
    if (queryError) return <p>Error fetching user data: {queryError.message}</p>;

    const handleDeleteAccount = async () => {
        setDeleteError('');
        try {
            await deleteUser({
                variables: { id: userId }
            });
            localStorage.removeItem('user');
            window.location.href = '/'; 
        } catch (error) {
            setDeleteError('An error occurred while deleting the account. Please try again.');
        }
    };

    const handleDeleteClick = () => {
        setIsDeletePopupOpen(true); 
    };

    const handleCancelDelete = () => {
        setIsDeletePopupOpen(false); 
    };

    return (
        <>
            <Navbar />
            <div className='flex items-center justify-center min-h-screen bg-gray-50'>
                <div className='w-full max-w-md h-auto mb-20 p-6 bg-white rounded-lg shadow-mg'>
                <Link to="/homepage" className='ml-96'>
                    <FontAwesomeIcon icon={faTimesCircle} className='text-2xl text-gray-500 hover:text-red-600'/>
                </Link>
                    <h1 className='mb-4 text-5xl font-semibold text-center text-blue-600'>User Settings</h1>

                    <form onSubmit={handleUpdate}>
                        <div className='mb-4'>
                            <input type='file' onChange={changeAvatar} className="hidden" id="useravatar" />
                            <button type='button' title='Avatar' onClick={() => document.getElementById('useravatar').click()}>
                                {avatar_url ? (
                                    <img
                                        alt="User Avatar"
                                        src={avatar_url}
                                        className="w-6/12 h-3/6 mt-4 border border-gray-300 ml-24"
                                    />
                                ) : (
                                    <FontAwesomeIcon icon={faUserCircle} className='w-full sm:w-52 ml-20 size-24 text-gray-400' />
                                )}
                            </button>

                            <label className='block mb-2 text-3xl font-medium text-gray-700 pt-2'>Username:</label>
                            <input
                                type='text'
                                value={username}
                                onChange={changeName}
                                className='w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300'
                                placeholder='Enter username'
                            />

                            <label className='block mb-2 text-3xl font-medium text-gray-700 pt-2'>Email:</label>
                            <input
                                type='email'
                                value={email}
                                onChange={changeEmail}
                                className='w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300'
                                placeholder='Enter email'
                            />

                            <label className='block mb-2 text-3xl font-medium text-gray-700 pt-4'>Password:</label>
                            <input
                                type='password'
                                value={password}
                                onChange={changePassword}
                                className='w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300'
                                placeholder='Enter new password'
                            />

                            <label className='block mb-2 text-3xl font-medium text-gray-700 pt-4'>Bio:</label>
                            <textarea
                                value={bio}
                                onChange={changeBio}
                                className='w-full p-2 border border-gray-300 rounded-lg focus:outline-none resize-none focus:ring focus:ring-blue-300'
                                placeholder='Enter your bio'
                            />

                            <label className='block mb-2 text-3xl font-medium text-gray-700 pt-4'>Avatar URL:</label>
                            <input
                                type='text'
                                value={avatar_url}
                                onChange={changeAvatarUrl}
                                className='w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300'
                                placeholder='Enter avatar URL'
                            />
                        </div>

                        {error && <p className='text-red-500 text-sm mb-4'>{error}</p>}
                        {success && <p className='text-green-500 text-sm mb-4'>{success}</p>}

                        <button type='submit' className='w-full sm:w-6/12 flex m-auto text-xl justify-center p-2 text-white bg-blue-600 rounded-lg hover:bg-blue-400'>
                            Apply
                        </button>

                        {/* Delete Account Button */}
                        <button type='button' onClick={handleDeleteClick} className='w-full sm:w-6/12 flex m-auto mt-4 text-xl justify-center p-2 text-white bg-red-600 rounded-lg hover:bg-red-500'>
                            Delete Account
                        </button>
                    </form>

                    {/* Confirmation Popup */}
                     {isDeletePopupOpen && (
                        <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-75">
                            <div className="bg-white p-6 rounded shadow-lg text-center">
                                <h2 className="text-xl font-bold mb-4">Are you sure you want to delete your account?</h2>
                                <p className="text-gray-700 mb-6">This action cannot be undone.</p>
                                {deleteError && <p className="text-red-500 mb-4">{deleteError}</p>}
                                <div className="flex justify-between">
                                    <button onClick={handleDeleteAccount} className="bg-red-600 text-white py-2 px-4 rounded hover:bg-red-500">
                                        Yes, Delete
                                    </button>
                                    <button onClick={handleCancelDelete} className="bg-gray-600 text-white py-2 px-4 rounded hover:bg-gray-500">
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </>
    );
};

export default UserSettings;

