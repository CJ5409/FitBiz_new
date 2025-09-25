import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, LoginForm, RegisterForm, ApiResponse } from '../types';
import { firebaseService } from '../services/FirebaseService';
import { appInitializationService } from '../services/AppInitializationService';
import { databaseService } from '../services/DatabaseService';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (loginForm: LoginForm) => Promise<ApiResponse<User>>;
  signUp: (registerForm: RegisterForm) => Promise<ApiResponse<User>>;
  signOut: () => Promise<void>;
  updateUserProfile: (updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

const STORAGE_KEYS = {
  USER_DATA: 'userData',
  AUTH_TOKEN: 'authToken',
  ONBOARDING_COMPLETED: 'onboardingCompleted',
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      setIsLoading(true);

      // Initialize app services (database, etc.)
      await appInitializationService.initialize();

      // Check for stored user data
      const storedUserData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (storedUserData) {
        const userData = JSON.parse(storedUserData);
        setUser(userData);
      }

      // Firebase will handle auth state changes automatically
      // through the onAuthStateChanged listener in FirebaseService
    } catch (error) {
      console.error('Error initializing auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (loginForm: LoginForm): Promise<ApiResponse<User>> => {
    try {
      setIsLoading(true);

      const result = await firebaseService.signIn(loginForm);
      
      if (result.success && result.data) {
        setUser(result.data);
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(result.data));
        
        // Log analytics event
        firebaseService.logAnalyticsEvent('login', {
          method: 'email',
          success: true,
        });
      }

      return result;
    } catch (error: any) {
      // Only log authentication errors in development mode
      if (__DEV__) {
        console.log('Sign in info:', error.message || 'Authentication process interrupted');
      }
      return {
        success: false,
        error: error.message,
        message: 'An unexpected error occurred during sign in',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (registerForm: RegisterForm): Promise<ApiResponse<User>> => {
    try {
      setIsLoading(true);

      const result = await firebaseService.signUp(registerForm);
      
      if (result.success && result.data) {
        setUser(result.data);
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(result.data));
        
        // Log analytics event
        firebaseService.logAnalyticsEvent('sign_up', {
          method: 'email',
          success: true,
        });
      }

      return result;
    } catch (error: any) {
      // Only log authentication errors in development mode
      if (__DEV__) {
        console.log('Registration info:', error.message || 'Registration process interrupted');
      }
      
      return {
        success: false,
        error: error.message,
        message: 'An unexpected error occurred during registration',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async (): Promise<void> => {
    try {
      setIsLoading(true);

      // Sign out from Firebase
      await firebaseService.signOut();

      // Clear local storage
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER_DATA,
        STORAGE_KEYS.AUTH_TOKEN,
      ]);

      // Clear local state
      setUser(null);

      // Log analytics event
      firebaseService.logAnalyticsEvent('logout', {
        success: true,
      });
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserProfile = async (updates: Partial<User>): Promise<void> => {
    if (!user) {
      throw new Error('No user is currently signed in');
    }

    try {
      const updatedUser = { ...user, ...updates, updatedAt: new Date() };
      
      // Update local database
      await databaseService.updateUser(user.id, updates);
      
      // Update local state
      setUser(updatedUser);
      
      // Update stored user data
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(updatedUser));
      
      // TODO: Sync with Firebase/cloud if needed
      
      console.log('User profile updated successfully');
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  };

  const contextValue: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    signIn,
    signUp,
    signOut,
    updateUserProfile,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Utility functions for onboarding and app state
export const checkOnboardingStatus = async (): Promise<boolean> => {
  try {
    const completed = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETED);
    return completed === 'true';
  } catch (error) {
    console.error('Error checking onboarding status:', error);
    return false;
  }
};

export const setOnboardingCompleted = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETED, 'true');
  } catch (error) {
    console.error('Error setting onboarding completed:', error);
  }
};

export const clearAllUserData = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.USER_DATA,
      STORAGE_KEYS.AUTH_TOKEN,
      STORAGE_KEYS.ONBOARDING_COMPLETED,
    ]);
    console.log('All user data cleared');
  } catch (error) {
    console.error('Error clearing user data:', error);
  }
};