const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

/**
 * Authentication controller
 */
const authController = {
  /**
   * Register a new user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async register(req, res) {
    try {
      const { email, password, name } = req.body;
      
      // Check if user already exists
      let user = await User.findOne({ email });
      
      if (user) {
        return res.status(400).json({ message: 'User already exists' });
      }
      
      // Create new user
      user = new User({
        email,
        password,
        name
      });
      
      await user.save();
      
      // Generate JWT token
      const token = generateToken(user._id);
      
      // Return user data without password
      const userData = user.toObject();
      delete userData.password;
      
      return res.status(201).json({
        token,
        user: userData
      });
    } catch (error) {
      console.error('Registration error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error during registration' 
      });
    }
  },
  
  /**
   * Login user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;
      
      // Check if user exists
      const user = await User.findOne({ email });
      
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }
      
      // Check password
      const isMatch = await user.comparePassword(password);
      
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }
      
      // Generate JWT token
      const token = generateToken(user._id);
      
      // Return user data without password
      const userData = user.toObject();
      delete userData.password;
      
      return res.status(200).json({
        token,
        user: userData
      });
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error during login' 
      });
    }
  },
  
  /**
   * Get current user profile
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProfile(req, res) {
    try {
      // User is already attached to req by auth middleware
      return res.status(200).json(req.user);
    } catch (error) {
      console.error('Get profile error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error fetching profile' 
      });
    }
  },
  
  /**
   * Update user profile
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const updates = req.body;
      
      // Prevent updating sensitive fields
      delete updates.password;
      delete updates.role;
      delete updates.subscription;
      delete updates.apiUsage;
      
      // Update user
      const user = await User.findByIdAndUpdate(
        userId,
        { $set: updates },
        { new: true, runValidators: true }
      ).select('-password');
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      return res.status(200).json(user);
    } catch (error) {
      console.error('Update profile error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error updating profile' 
      });
    }
  },
  
  /**
   * Change password
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async changePassword(req, res) {
    try {
      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;
      
      // Get user with password
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check current password
      const isMatch = await user.comparePassword(currentPassword);
      
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      
      // Update password
      user.password = newPassword;
      await user.save();
      
      return res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
      console.error('Change password error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error changing password' 
      });
    }
  },
  
  /**
   * Update brand voice settings
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateBrandVoice(req, res) {
    try {
      const userId = req.user.id;
      const brandVoiceSettings = req.body;
      
      // Update user
      const user = await User.findByIdAndUpdate(
        userId,
        { $set: { brandVoiceSettings } },
        { new: true, runValidators: true }
      ).select('-password');
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      return res.status(200).json(user.brandVoiceSettings);
    } catch (error) {
      console.error('Update brand voice error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error updating brand voice settings' 
      });
    }
  },
  
  /**
   * Update subscription
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateSubscription(req, res) {
    try {
      const userId = req.user.id;
      const { subscription, subscriptionExpiry } = req.body;
      
      // Validate subscription type
      if (!['free', 'pro', 'enterprise'].includes(subscription)) {
        return res.status(400).json({ message: 'Invalid subscription type' });
      }
      
      // Update monthly limit based on subscription
      let monthlyLimit = 10; // Default free tier
      
      if (subscription === 'pro') {
        monthlyLimit = 100;
      } else if (subscription === 'enterprise') {
        monthlyLimit = 1000;
      }
      
      // Update user
      const user = await User.findByIdAndUpdate(
        userId,
        { 
          $set: { 
            subscription, 
            subscriptionExpiry,
            'apiUsage.monthlyLimit': monthlyLimit
          } 
        },
        { new: true, runValidators: true }
      ).select('-password');
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      return res.status(200).json(user);
    } catch (error) {
      console.error('Update subscription error:', error);
      return res.status(500).json({ 
        message: error.message || 'Error updating subscription' 
      });
    }
  }
};

/**
 * Generate JWT token
 * @param {String} userId - User ID
 * @returns {String} JWT token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

module.exports = authController;