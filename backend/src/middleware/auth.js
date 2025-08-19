const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication middleware
 */
const auth = {
  /**
   * Authenticate user by JWT token
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next function
   */
  authenticate: async (req, res, next) => {
    try {
      // Get token from header
      const token = req.header('Authorization')?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({ message: 'No authentication token, access denied' });
      }
      
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Check if user exists
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return res.status(401).json({ message: 'Token is not valid' });
      }
      
      // Add user to request
      req.user = user;
      next();
    } catch (error) {
      console.error('Authentication error:', error);
      return res.status(401).json({ message: 'Token is not valid' });
    }
  },
  
  /**
   * Check if user is admin
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next function
   */
  isAdmin: (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
      next();
    } else {
      return res.status(403).json({ message: 'Access denied, admin privileges required' });
    }
  },
  
  /**
   * Check subscription level
   * @param {Array} levels - Array of allowed subscription levels
   * @returns {Function} Middleware function
   */
  checkSubscription: (levels) => {
    return (req, res, next) => {
      if (req.user && levels.includes(req.user.subscription)) {
        next();
      } else {
        return res.status(403).json({ 
          message: 'Access denied, required subscription level not met',
          requiredSubscription: levels[0]
        });
      }
    };
  }
};

module.exports = auth;