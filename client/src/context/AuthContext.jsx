import { createContext, useReducer, useEffect, useCallback } from 'react';
import api from '../services/api';

export const AuthContext = createContext(null);

const initialState = {
  user: null,
  isLoading: true,
  isAuthenticated: false,
  mustChangePassword: false,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_LOADING':
      return { ...state, isLoading: true };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isLoading: false,
        isAuthenticated: true,
        mustChangePassword: action.payload.isFirstLogin || false,
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        user: null,
        isLoading: false,
        isAuthenticated: false,
        mustChangePassword: false,
      };
    case 'PASSWORD_CHANGED':
      return {
        ...state,
        mustChangePassword: false,
        user: { ...state.user, isFirstLogin: false },
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isLoading: false,
        isAuthenticated: false,
        mustChangePassword: false,
      };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Rehydrate session on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data } = await api.get('/auth/me');
        if (data.success) {
          dispatch({ type: 'AUTH_SUCCESS', payload: data.data });
        } else {
          dispatch({ type: 'AUTH_FAILURE' });
        }
      } catch {
        dispatch({ type: 'AUTH_FAILURE' });
      }
    };
    checkAuth();
  }, []);

  const login = useCallback(async (rollNo, password) => {
    dispatch({ type: 'AUTH_LOADING' });
    try {
      const { data } = await api.post('/auth/login', { rollNo, password });
      if (data.success) {
        // Fetch full user profile
        const { data: meData } = await api.get('/auth/me');
        dispatch({ type: 'AUTH_SUCCESS', payload: meData.data });
        return { success: true, data: data.data };
      }
    } catch (error) {
      dispatch({ type: 'AUTH_FAILURE' });
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Even if logout API fails, clear state
    }
    dispatch({ type: 'LOGOUT' });
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    const { data } = await api.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    if (data.success) {
      dispatch({ type: 'PASSWORD_CHANGED' });
    }
    return data;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
