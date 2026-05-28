import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  // Handle HTML document theme classes
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Fetch current user details on load if token is available
  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (token) {
        try {
          const response = await api.get('/api/auth/me');
          setUser(response.data);
        } catch (error) {
          console.error("Session expired or invalid token", error);
          logout();
        }
      }
      setLoading(false);
    };
    fetchCurrentUser();
  }, [token]);

  const login = async (email, password) => {
    try {
      const response = await api.post('/api/auth/login', { email, password });
      const { access_token } = response.data;
      localStorage.setItem('token', access_token);
      setToken(access_token);
      
      // Fetch user profile immediately with new token
      const userRes = await api.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${access_token}` }
      });
      setUser(userRes.data);
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.detail || "Incorrect email or password. Please try again.";
      return { success: false, error: msg };
    }
  };

  const register = async (fullName, email, password) => {
    try {
      await api.post('/api/auth/register', {
        full_name: fullName,
        email,
        password
      });
      // Auto login on register
      return await login(email, password);
    } catch (error) {
      const msg = error.response?.data?.detail || "Registration failed. Email might already be taken.";
      return { success: false, error: msg };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (data) => {
    try {
      const response = await api.put('/api/users/update-profile', data);
      setUser(response.data);
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.detail || "Failed to update profile information.";
      return { success: false, error: msg };
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      theme,
      login,
      register,
      logout,
      updateProfile,
      toggleTheme
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
