import React, { createContext, useState, useEffect, useContext } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [subscription, setSubscription] = useState(null);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      try {
        setLoading(true);
        const user = authService.getCurrentUser();
        
        if (user) {
          setCurrentUser(user);
          setIsAuthenticated(true);
          
          // Fetch additional user data
          await fetchUserProfile();
          await fetchSubscription();
        }
      } catch (err) {
        console.error('Error initializing auth:', err);
        setError('Authentication error. Please log in again.');
        authService.logout();
      } finally {
        setLoading(false);
      }
    };
    
    initAuth();
  }, []);

  // Fetch user profile
  const fetchUserProfile = async () => {
    try {
      const profile = await authService.getUserProfile();
      setUserProfile(profile);
    } catch (err) {
      console.error('Error fetching user profile:', err);
      // Don't set error state here to avoid blocking the entire app
    }
  };

  // Fetch subscription details
  const fetchSubscription = async () => {
    try {
      const sub = await authService.getSubscription();
      setSubscription(sub);
    } catch (err) {
      console.error('Error fetching subscription details:', err);
      // Don't set error state here to avoid blocking the entire app
    }
  };

  // Register a new user
  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await authService.register(userData);
      
      setCurrentUser(response.user);
      setIsAuthenticated(true);
      await fetchUserProfile();
      await fetchSubscription();
      
      return response;
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Login user
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await authService.login(email, password);
      
      setCurrentUser(response.user);
      setIsAuthenticated(true);
      await fetchUserProfile();
      await fetchSubscription();
      
      return response;
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Logout user
  const logout = () => {
    authService.logout();
    setCurrentUser(null);
    setUserProfile(null);
    setSubscription(null);
    setIsAuthenticated(false);
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      setLoading(true);
      setError(null);
      
      const updatedProfile = await authService.updateUserProfile(profileData);
      setUserProfile(updatedProfile);
      
      // Update current user with new profile data
      setCurrentUser(prev => ({
        ...prev,
        name: updatedProfile.name,
        email: updatedProfile.email,
      }));
      
      return updatedProfile;
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.response?.data?.message || 'Failed to update profile. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Change password
  const changePassword = async (currentPassword, newPassword) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await authService.changePassword(currentPassword, newPassword);
      return response;
    } catch (err) {
      console.error('Error changing password:', err);
      setError(err.response?.data?.message || 'Failed to change password. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update brand voice settings
  const updateBrandVoice = async (brandVoiceData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await authService.updateBrandVoice(brandVoiceData);
      
      // Update user profile with new brand voice settings
      setUserProfile(prev => ({
        ...prev,
        brandVoice: response.brandVoice,
      }));
      
      return response;
    } catch (err) {
      console.error('Error updating brand voice settings:', err);
      setError(err.response?.data?.message || 'Failed to update brand voice settings. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update subscription
  const updateSubscription = async (subscriptionData) => {
    try {
      setLoading(true);
      setError(null);
      
      const updatedSubscription = await authService.updateSubscription(subscriptionData);
      setSubscription(updatedSubscription);
      
      return updatedSubscription;
    } catch (err) {
      console.error('Error updating subscription:', err);
      setError(err.response?.data?.message || 'Failed to update subscription. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Context value
  const value = {
    currentUser,
    loading,
    error,
    isAuthenticated,
    userProfile,
    subscription,
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    updateBrandVoice,
    updateSubscription,
    refreshUserData: async () => {
      await fetchUserProfile();
      await fetchSubscription();
    },
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;