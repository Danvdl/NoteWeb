/* eslint-disable react/prop-types */
// RememberMeContext.js
import { createContext, useState } from 'react';

export const RememberMeContext = createContext();

export const RememberMeProvider = ({ children }) => {
  const [rememberMe, setRememberMe] = useState(() => {
    // Check localStorage or sessionStorage to restore state
    const storedRememberMe = localStorage.getItem('rememberMe') === 'true';
    return storedRememberMe;
  });

  const toggleRememberMe = (value) => {
    setRememberMe(value);
    // Store the flag in localStorage
    localStorage.setItem('rememberMe', value);
  };

  return (
    <RememberMeContext.Provider value={{ rememberMe, toggleRememberMe }}>
      {children}
    </RememberMeContext.Provider>
  );
};
