import  { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import { REGISTER_USER } from './graphql/user';
import './index.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

const SignUp = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const [registerUser] = useMutation(REGISTER_USER);
    const [iconVisible, setIconVisible] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validation logic
        if (!email.includes('@') || password.length < 6) {
            setError('Please enter a valid email and password with at least 6 characters');
            return;
        } else if (password !== confirmPassword) {
            setError('Passwords do not match!');
            return;
        } else if (username.length < 4) {
            setError('Username must be at least 4 characters');
            return;
        }

        try {
            const { data } = await registerUser({ variables: { username, email, password } });
            if (data && data.registerUser) {
                // Registration successful, navigate to the Sign In page
                navigate('/'); // Redirect to the SignIn page for the user to log in
            } else {
                setError('Registration failed. Please try again.');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        }
    };

    const handlePasswordVisible = () => {
        setIconVisible(!iconVisible);
    }

    return (
        <div className="flex justify-center items-center h-screen bg-word-back bg-no-repeat bg-center bg-cover backdrop-blur-sm">
            <div className="w-full max-w-md h-auto p-8 space-y-4 bg-white shadow-md rounded">
                <h1 className="mb-4 text-5xl font-semibold text-center text-blue-600">Sign Up</h1>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block mb-2 text-3xl font-medium text-gray-700 pt-2">
                            Username
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder='Enter username'
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block mb-2 text-3xl font-medium text-gray-700 pt-2">
                            Email
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder='Enter email'
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                    </div>
                    <div className="mb-4 relative">
                        <label className="block mb-2 text-3xl font-medium text-gray-700 pt-2">
                            Password
                        </label>
                        <input
                            type={iconVisible ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder='Enter password'
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                        <button type='button' onClick={handlePasswordVisible} className='absolute right-2 top-16 mt-3 transform -translate-y-1/2 text-gray-500'>
                            <FontAwesomeIcon icon={iconVisible ? faEyeSlash : faEye} className='text-2xl pl-2'/>
                        </button>
                    </div>
                    <div className="mb-4">
                        <label className="block mb-2 text-3xl font-medium text-gray-700 pt-2">
                            Confirm Password
                        </label>
                        <input
                            type={iconVisible ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder='Confirm password'
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                    </div>

                    {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

                    <button type="submit" className="w-6/12 flex m-auto text-xl justify-center p-2 text-white bg-blue-600 rounded-lg hover:bg-blue-400">
                        Sign Up
                    </button>

                    <p className='ml-16 mt-4 flex gap-4'>Already have an account? <Link to='/' className='text-blue-400 space-x-5 underline hover:bg-blue-200'>Sign In</Link></p>
                </form>
            </div>
        </div>
    );
};

export default SignUp;