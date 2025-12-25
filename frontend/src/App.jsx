// App.js
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { RememberMeProvider } from './RememberMeContext'; // Import the provider
import SignIn from './SignIn';
import SignUp from './SignUp';
import WordDoc from './WordDoc';
import UserSettings from './UserSettings';
import HomePage from './HomePage';

const App = () => {
    return (
        <RememberMeProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<SignIn />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="/worddoc/:noteId" element={<WordDoc />} />
                    <Route path="/worddoc" element={<WordDoc />} />
                    <Route path="/settings" element={<UserSettings />} />
                    <Route path="/homepage" element={<HomePage />} />
                    <Route path="/login" element={<SignIn />} />
                </Routes>
            </Router>
        </RememberMeProvider>
    );
};

export default App;
