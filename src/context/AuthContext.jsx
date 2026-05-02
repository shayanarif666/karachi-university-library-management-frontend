import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const AuthContext = createContext();

let socket = null;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const connectSocket = useCallback((userId) => {
    socket = io(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000');
    socket.emit('join', userId);

    socket.on('issueApproved', ({ bookTitle, dueDate }) => {
      toast.success(`"${bookTitle}" approved! Due: ${new Date(dueDate).toDateString()}`, { duration: 6000 });
    });

    socket.on('reservationAvailable', ({ bookTitle }) => {
      toast(`"${bookTitle}" is now available for pickup!`, { icon: '📚', duration: 6000 });
    });
  }, []);

  const disconnectSocket = () => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        setUser(res.data.data);
        connectSocket(res.data.data._id);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, [connectSocket]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { user: userData, accessToken, refreshToken } = res.data.data;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    setUser(userData);
    connectSocket(userData._id);
    return userData;
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    const { user: userData, accessToken, refreshToken } = res.data.data;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    setUser(userData);
    connectSocket(userData._id);
    return userData;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    disconnectSocket();
    setUser(null);
  };

  const updateUser = (updated) => setUser((prev) => ({ ...prev, ...updated }));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
