import { useState,useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useLazyQuery } from '@apollo/client';
import { LOGIN_USER, GET_USER_BY_ID } from './graphql/user.js';
import './index.css'; // Ensure this is present
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { RememberMeContext } from './RememberMeContext';

const SignIn = () => {
    const { rememberMe, toggleRememberMe } = useContext(RememberMeContext);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const [loginUser] = useMutation(LOGIN_USER);
    const [fetchUser] = useLazyQuery(GET_USER_BY_ID); // Add lazy query to fetch user details
    const [iconVisible,  setIconVisible] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Clear any existing token before sending the login request
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        console.log('Attempting login with:', { username, password });

        // Validation
        if (!username || password.length < 6) {
            console.error('Validation failed: Invalid username or password');
            setError('Please enter a valid username and password with at least 6 characters');
            return;
        }

        try {
            console.log('Sending login mutation with variables:', { username, password });

            const { data } = await loginUser({ variables: { username, password } });

            console.log('Login response data:', data);

            if (data && data.login && data.login.token) {
                console.log('Login successful, token received:', data.login.token);
                localStorage.setItem('token', data.login.token); // Save the token for future requests
                localStorage.setItem('user', JSON.stringify(data.login.user)); // Save the user info (including ID) to local storage

                // Fetch user details after login to get the latest data
                const userId = data.login.user.id;
                const userData = await fetchUser({ variables: { id: userId } });
                console.log('Fetched user data after login:', userData);

                navigate('/homepage'); // Redirect to homepage after login
            } else {
                console.error('Login failed: No token received');
                setError('Invalid username or password. Please try again.');
            }
        } catch (err) {
            console.error('Error during login mutation:', err.message);
            setError('An error occurred. Please try again.');
        }
    };

    const handlePasswordVisible = () => {
        setIconVisible(!iconVisible);
    }

    return (
        <div className='flex items-center justify-center min-h-screen bg-gray-50 bg-word-back bg-no-repeat bg-center bg-cover backdrop-blur-sm'>
            <div className='w-full max-w-md h-auto p-6 bg-white rounded-lg shadow-mg'>
                <h1 className='mb-4 text-5xl font-semibold text-center text-blue-600'>Login</h1>
                <form onSubmit={handleSubmit}>
                    <div className='mb-4 relative'>
                        <label className='block mb-2 text-3xl font-medium text-gray-700 pt-2'>Username:</label>
                        <input
                            type='text'
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className='w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300'
                            placeholder='Enter username'
                            required
                        />
                        <label className='block mb-2 text-3xl font-medium text-gray-700 pt-4'>Password:</label>
                        <input
                            type={iconVisible ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className='w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300'
                            placeholder='Enter password'
                            required
                        />
                        <button type='button' onClick={handlePasswordVisible} className='absolute right-2 top-40 mt-4 transform -translate-y-1/2 text-gray-500'>
                            <FontAwesomeIcon icon={iconVisible ? faEyeSlash : faEye} className='text-2xl pl-2'/>
                        </button>
                    </div>
                    {error && <p className='text-red-600 text-sm overflow-hidden'>{error}</p>}
                    <input
                        type='checkbox'
                        checked={rememberMe}
                        onChange={(e) => toggleRememberMe(e.target.checked)}  // Set global "Remember Me" flag
                    />
                    <label className='pl-2'>Remember me</label>
                    <button type='submit' className='w-full sm:w-6/12 flex m-auto text-xl justify-center p-2 mt-4 text-white bg-blue-600 rounded-lg hover:bg-blue-400'>
                        Sign In
                    </button>
                    <p className='m-auto mt-4 flex justify-center gap-4'>Don&apos;t have an account?<Link to='/SignUp' className='text-blue-400 space-x-5 underline hover:bg-blue-200'>Sign Up</Link></p>
                </form>
            </div>
        </div>
    );
};

export default SignIn;