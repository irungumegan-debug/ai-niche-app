import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class AuthService {
  // Register a new user
  async register(userData) {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, userData);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      console.error('Error during registration:', error);
      throw error;
    }
  }

  // Login user
  async login(email, password) {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { email, password });
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  }

  // Logout user
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  // Get current user
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    return JSON.parse(userStr);
  }

  // Get auth token from local storage
  getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
    };
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!localStorage.getItem('token');
  }

  // Get user profile
  async getUserProfile() {
    try {
      const response = await axios.get(
        `${API_URL}/auth/profile`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  // Update user profile
  async updateUserProfile(profileData) {
    try {
      const response = await axios.put(
        `${API_URL}/auth/profile`,
        profileData,
        this.getAuthHeader()
      );
      // Update stored user data if it exists
      const currentUser = this.getCurrentUser();
      if (currentUser) {
        localStorage.setItem(
          'user',
          JSON.stringify({ ...currentUser, ...response.data })
        );
      }
      return response.data;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  // Change password
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await axios.put(
        `${API_URL}/auth/change-password`,
        { currentPassword, newPassword },
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  }

  // Update brand voice settings
  async updateBrandVoice(brandVoiceData) {
    try {
      const response = await axios.put(
        `${API_URL}/auth/brand-voice`,
        brandVoiceData,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error updating brand voice settings:', error);
      throw error;
    }
  }

  // Get subscription details
  async getSubscription() {
    try {
      const response = await axios.get(
        `${API_URL}/auth/subscription`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching subscription details:', error);
      throw error;
    }
  }

  // Update subscription
  async updateSubscription(subscriptionData) {
    try {
      const response = await axios.put(
        `${API_URL}/auth/subscription`,
        subscriptionData,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error updating subscription:', error);
      throw error;
    }
  }
}

export default new AuthService();