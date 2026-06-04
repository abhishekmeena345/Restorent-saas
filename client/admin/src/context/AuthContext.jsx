import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api';

// Context create karo (Global state ka dabba)
const AuthContext = createContext();

// Custom hook (har component mein use karne ke liye)
export const useAuth = () => useContext(AuthContext);

// Provider component (App ko wrap karega)
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);      // Logged in user
  const [loading, setLoading] = useState(true);  // Loading state

  // Page load pe check karo: Token hai?
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  // User fetch karo (token se)
  const fetchUser = async () => {
    try {
      const res = await API.get('/auth/me');
      setUser(res.data.user);
    } catch (err) {
      // Token invalid hai
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  // Login function
  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  // Register function
  const register = async (userData) => {
    const res = await API.post('/auth/register', userData);
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};