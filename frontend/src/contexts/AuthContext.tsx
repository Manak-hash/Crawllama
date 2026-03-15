import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { healthService } from '@/services/healthService';
import type { AuthState } from '@/types/api';

interface AuthContextType extends AuthState {
  login: (apiKey: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    apiKey: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    // Check for existing API key on mount
    const storedApiKey = localStorage.getItem('crawllama_api_key');
    if (storedApiKey) {
      validateAndSetApiKey(storedApiKey);
    } else {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  const validateAndSetApiKey = async (apiKey: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const isValid = await healthService.validateApiKey(apiKey);
      if (isValid) {
        localStorage.setItem('crawllama_api_key', apiKey);
        setState({
          apiKey,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        localStorage.removeItem('crawllama_api_key');
        setState({
          apiKey: null,
          isAuthenticated: false,
          isLoading: false,
          error: 'Invalid API key',
        });
      }
    } catch (error: any) {
      localStorage.removeItem('crawllama_api_key');
      const errorMessage = error.detail || 'Failed to validate API key';
      setState({
        apiKey: null,
        isAuthenticated: false,
        isLoading: false,
        error: errorMessage.includes('No response from server')
          ? 'Cannot connect to CrawlLama server. Make sure the backend is running on port 8000.'
          : errorMessage,
      });
    }
  };

  const login = async (apiKey: string): Promise<boolean> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const isValid = await healthService.validateApiKey(apiKey);
      if (isValid) {
        localStorage.setItem('crawllama_api_key', apiKey);
        setState({
          apiKey,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        return true;
      } else {
        setState({
          apiKey: null,
          isAuthenticated: false,
          isLoading: false,
          error: 'Invalid API key',
        });
        return false;
      }
    } catch (error: any) {
      setState({
        apiKey: null,
        isAuthenticated: false,
        isLoading: false,
        error: error.detail || 'Failed to authenticate',
      });
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('crawllama_api_key');
    setState({
      apiKey: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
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
