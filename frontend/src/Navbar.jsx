import { Link, useNavigate } from 'react-router-dom'; // useNavigate instead of useHistory


const Navbar = () => {
  const navigate = useNavigate(); // useNavigate hook
  const user = JSON.parse(localStorage.getItem('user')); // Assuming you store user data in localStorage

  const handleSignOut = () => {
    localStorage.removeItem('user'); // Clear user data
    navigate('/login'); // Redirect to login page
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 text-white shadow-lg backdrop-blur-sm">
      <div className="container mx-auto flex justify-between items-center">
        {/* Avatar section */}
        <div className="flex items-center space-x-4">
          <img
            src={user?.avatar_url || 'https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-vector-illustration_561158-3408.jpg?w=826'}
            alt="User avatar"
            className="w-10 h-10 rounded-full cursor-pointer border-2 border-white/30 hover:border-white transition-all hover:scale-105"
            onClick={() => navigate('/settings')}
          />
          <h1 className="text-2xl font-bold tracking-tight">NoteWeb</h1>
        </div>

        {/* Navigation links */}
        <ul className="flex mr-16 space-x-8 items-center">
          <li>
            <Link to="/homepage" className="hover:text-white/80 transition-colors font-medium">
              Home
            </Link>
          </li>
          <li>
            <Link to="/worddoc" className="hover:text-white/80 transition-colors font-medium">
              Editor
            </Link>
          </li>
        </ul>

        {/* Sign out button */}
        <button
          onClick={handleSignOut}
          className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg transition-all hover:shadow-md font-medium"
        >
          Sign Out
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
