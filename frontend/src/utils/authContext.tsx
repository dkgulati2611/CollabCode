"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { decodeJWT } from './jwt';
import axios from 'axios';

export type User = {
  accessToken: string;
  refreshToken: string;
  id: string;
  email?: string;
  name?: string;
  temp?: boolean;
};

interface UserData {
  email: string;
  name: string;
  id: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (accessToken: string, refreshToken: string, userData: UserData) => void;
  logout: () => Promise<void>;
  checkAuth: () => void;
  refreshAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);

  const checkAuth = useCallback(() => {
    if (typeof window !== 'undefined') {
      const accessToken = localStorage.getItem('accessToken');
      const refreshToken = localStorage.getItem('refreshToken');
      const userData = localStorage.getItem('userData');
      
      if (accessToken && refreshToken && userData) {
        const decoded = decodeJWT(accessToken);
        if (decoded) {
          const parsedUserData = JSON.parse(userData);
          setUser({
            accessToken,
            refreshToken,
            id: decoded.id,
            email: decoded.email,
            name: parsedUserData.name
          });
        } else {
          // Access token is expired, try to refresh
          refreshAccessToken().then(newToken => {
            if (!newToken) {
              // Refresh failed, clear everything
              localStorage.removeItem('accessToken');
              localStorage.removeItem('refreshToken');
              localStorage.removeItem('userData');
              setUser(null);
            }
          });
        }
      } else {
        setUser(null);
      }
    }
  }, []);

  const refreshAccessToken = async (): Promise<string | null> => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) return null;

      const response = await axios.post('http://localhost:4000/api/auth/refresh', {
        refreshToken
      });

      const { accessToken, user: userData } = response.data;
      
      // Update localStorage
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('userData', JSON.stringify(userData));
      
      // Update state
      const decoded = decodeJWT(accessToken);
      if (decoded) {
        setUser(prev => prev ? {
          ...prev,
          accessToken,
          id: decoded.id,
          email: decoded.email,
          name: userData.name
        } : null);
      }
      
      return accessToken;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return null;
    }
  };

  const login = (accessToken: string, refreshToken: string, userData: UserData) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('userData', JSON.stringify(userData));
    checkAuth();
  };

  const logout = async () => {
    try {
      const accessToken = localStorage.getItem('accessToken');
      if (accessToken) {
        // Call the logout API
        await axios.post('http://localhost:4000/api/auth/logout', {}, {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
      }
    } catch (error) {
      // Even if the API call fails, we should still logout locally
      console.error('Logout API call failed:', error);
    } finally {
      // Always remove the tokens from localStorage and update state
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('userData');
      setUser(null);
    }
  };

  // Create axios interceptor for automatic token refresh
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => {
        // Check if we got a new access token in the response headers
        const newAccessToken = response.headers['x-new-access-token'];
        if (newAccessToken) {
          localStorage.setItem('accessToken', newAccessToken);
          const decoded = decodeJWT(newAccessToken);
          if (decoded) {
            setUser(prev => prev ? {
              ...prev,
              accessToken: newAccessToken,
              id: decoded.id,
              email: decoded.email
            } : null);
          }
        }
        return response;
      },
      async (error) => {
        const originalRequest = error.config;
        
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          
          const newToken = await refreshAccessToken();
          if (newToken) {
            originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
            return axios(originalRequest);
          }
        }
        
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  useEffect(() => {
    setMounted(true);
    checkAuth();

    // Listen for storage changes (from other tabs)
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'accessToken' || e.key === 'refreshToken' || e.key === 'userData') {
        checkAuth();
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, [checkAuth]);

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    checkAuth,
    refreshAccessToken
  };

  if (!mounted) {
    return null; // or a loading spinner
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 