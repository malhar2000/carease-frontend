'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode
} from 'react';
import { api } from '@/api-service/api';
import { LOGIN_API, SIGNUP_API, REFRESH_TOKEN_API } from '@/constants/api-constants/auth';
import { setAuthTokens, clearAuthTokens, getAuthTokens, isAuthenticated } from '@/utils/cookies';
import {
  User,
  AuthContextType,
  LoginCredentials,
  SignupCredentials,
  AuthResponse,
  AuthTokens
} from '@/types/authTypes';
import toast from 'react-hot-toast';
import { USER_DATA } from '@/constants/appConstants';

// Create the context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// AuthProvider component
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Check if user is authenticated
  //   TODO : set data of user from api call of me
  const isAuthenticatedUser = isAuthenticated();

  // Login function
  const login = useCallback(async (credentials: LoginCredentials) => {
    try {
      setIsLoading(true);
      const response = await api({
        endpoint: LOGIN_API,
        payloadData: credentials
      });

      if (response.error) {
        return {
          success: false,
          message: response.message || 'Login failed'
        };
      }

      const authData: AuthResponse = response.data;
      console.log('authData: ', authData);
      console.log('response: ', response);

      // Store tokens in cookies
      setAuthTokens(authData.access_token, authData.refresh_token);

      // Store user data in localStorage
      //   localStorage.setItem(USER_DATA, JSON.stringify(authData.user));

      // Update state
      //   setUser(authData.user);

      toast.success(authData.message || 'Login successful');

      return {
        success: true,
        message: authData.message || 'Login successful'
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: 'An unexpected error occurred during login'
      };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Signup function
  const signup = useCallback(async (credentials: SignupCredentials) => {
    try {
      setIsLoading(true);
      const response = await api({
        endpoint: SIGNUP_API,
        payloadData: credentials
      });

      if (response.error) {
        return {
          success: false,
          message: response.message || 'Signup failed'
        };
      }

      const authData: AuthResponse = response.data;

      // Store tokens in cookies
      setAuthTokens(authData.access_token, authData.refresh_token);

      // Store user data in localStorage
      //   localStorage.setItem(USER_DATA, JSON.stringify(authData.user));

      // Update state
      //   setUser(authData.user);

      toast.success(authData.message || 'Account created successfully');

      return {
        success: true,
        message: authData.message || 'Account created successfully'
      };
    } catch (error) {
      console.error('Signup error:', error);
      return {
        success: false,
        message: 'An unexpected error occurred during signup'
      };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Logout function
  const logout = useCallback(() => {
    try {
      // Clear tokens from cookies
      clearTokens();

      // Clear user data from localStorage
      localStorage.removeItem(USER_DATA);

      // Clear state
      setUser(null);

      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, []);

  // Clear tokens
  const clearTokens = useCallback(() => {
    clearAuthTokens();
  }, []);

  // Update user data
  const updateUser = useCallback(
    (userData: Partial<User>) => {
      if (user) {
        const updatedUser = { ...user, ...userData };
        setUser(updatedUser);
        localStorage.setItem(USER_DATA, JSON.stringify(updatedUser));
      }
    },
    [user]
  );

  // Set user (for external updates)
  const setUserData = useCallback((userData: User | null) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem(USER_DATA, JSON.stringify(userData));
    } else {
      localStorage.removeItem('user');
    }
  }, []);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem(USER_DATA);
    if (storedUser && !user) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem(USER_DATA);
      }
    }
  }, [user]);

  const contextValue: AuthContextType = {
    // User state
    user,
    isAuthenticated: isAuthenticatedUser,
    isLoading,

    // Auth functions
    login,
    signup,
    logout,

    // Token management
    clearTokens,

    // User management
    updateUser,
    setUser: setUserData
  };

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Export the context for advanced usage
export { AuthContext };
