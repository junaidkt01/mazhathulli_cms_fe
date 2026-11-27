import React, { createContext, useContext, useState, useEffect } from 'react';
import { AdminUser } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: AdminUser | null;
  token: string | null;
  login: (token: string, user: AdminUser) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('mazhathulli_cms_token');
  });

  const [user, setUser] = useState<AdminUser | null>(() => {
    const saved = localStorage.getItem('mazhathulli_cms_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (newToken: string, newUser: AdminUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('mazhathulli_cms_token', newToken);
    localStorage.setItem('mazhathulli_cms_user', JSON.stringify(newUser));
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (e) {
      // Ignore network error on logout
    }
    setToken(null);
    setUser(null);
    localStorage.removeItem('mazhathulli_cms_token');
    localStorage.removeItem('mazhathulli_cms_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
