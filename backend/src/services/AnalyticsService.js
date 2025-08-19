const Content = require('../models/Content');
const User = require('../models/User');
const Analytics = require('../models/Analytics');
const mongoose = require('mongoose');

class AnalyticsService {
  /**
   * Track a content view event
   * @param {string} contentId - The ID of the content being viewed
   * @param {string} userId - The ID of the user viewing the content (optional)
   * @param {Object} metadata - Additional metadata about the view
   * @returns {Promise<Object>} The created analytics record
   */
  async trackContentView(contentId, userId = null, metadata = {}) {
    try {
      const analyticsData = {
        contentId,
        eventType: 'view',
        userId,
        metadata: {
          ...metadata,
          timestamp: new Date(),
          userAgent: metadata.userAgent || null,
          referrer: metadata.referrer || null,
          ip: metadata.ip || null
        }
      };

      const analytics = new Analytics(analyticsData);
      await analytics.save();

      // Update the content's view count
      await Content.findByIdAndUpdate(contentId, { $inc: { viewCount: 1 } });

      return analytics;
    } catch (error) {
      console.error('Error tracking content view:', error);
      throw error;
    }
  }

  /**
   * Track a content engagement event (like, share, comment, etc.)
   * @param {string} contentId - The ID of the content being engaged with
   * @param {string} userId - The ID of the user engaging with the content
   * @param {string} engagementType - The type of engagement (like, share, comment)
   * @param {Object} metadata - Additional metadata about the engagement
   * @returns {Promise<Object>} The created analytics record
   */
  async trackContentEngagement(contentId, userId, engagementType, metadata = {}) {
    try {
      const analyticsData = {
        contentId,
        userId,
        eventType: 'engagement',
        metadata: {
          engagementType,
          ...metadata,
          timestamp: new Date()
        }
      };

      const analytics = new Analytics(analyticsData);
      await analytics.save();

      // Update the content's engagement metrics
      const updateField = {};
      if (engagementType === 'like') {
        updateField.$inc = { likeCount: 1 };
      } else if (engagementType === 'share') {
        updateField.$inc = { shareCount: 1 };
      } else if (engagementType === 'comment') {
        updateField.$inc = { commentCount: 1 };
      }

      if (Object.keys(updateField).length > 0) {
        await Content.findByIdAndUpdate(contentId, updateField);
      }

      return analytics;
    } catch (error) {
      console.error('Error tracking content engagement:', error);
      throw error;
    }
  }

  /**
   * Track a conversion event related to content
   * @param {string} contentId - The ID of the content leading to conversion
   * @param {string} userId - The ID of the user who converted
   * @param {string} conversionType - The type of conversion
   * @param {Object} metadata - Additional metadata about the conversion
   * @returns {Promise<Object>} The created analytics record
   */
  async trackConversion(contentId, userId, conversionType, metadata = {}) {
    try {
      const analyticsData = {
        contentId,
        userId,
        eventType: 'conversion',
        metadata: {
          conversionType,
          ...metadata,
          timestamp: new Date(),
          value: metadata.value || 0
        }
      };

      const analytics = new Analytics(analyticsData);
      await analytics.save();

      // Update the content's conversion count
      await Content.findByIdAndUpdate(contentId, { $inc: { conversionCount: 1 } });

      return analytics;
    } catch (error) {
      console.error('Error tracking conversion:', error);
      throw error;
    }
  }

  /**
   * Get content performance metrics for a specific content
   * @param {string} contentId - The ID of the content
   * @param {Object} options - Options for filtering and aggregation
   * @returns {Promise<Object>} The performance metrics
   */
  async getContentPerformance(contentId, options = {}) {
    try {
      const { startDate, endDate } = options;
      
      const matchStage = {
        contentId: mongoose.Types.ObjectId(contentId)
      };

      if (startDate || endDate) {
        matchStage['metadata.timestamp'] = {};
        if (startDate) {
          matchStage['metadata.timestamp'].$gte = new Date(startDate);
        }
        if (endDate) {
          matchStage['metadata.timestamp'].$lte = new Date(endDate);
        }
      }

      const metrics = await Analytics.aggregate([
        { $match: matchStage },
        { $group: {
          _id: '$eventType',
          count: { $sum: 1 },
          uniqueUsers: { $addToSet: '$userId' }
        }},
        { $project: {
          _id: 0,
          eventType: '$_id',
          count: 1,
          uniqueUsers: { $size: '$uniqueUsers' }
        }}
      ]);

      // Get the content details
      const content = await Content.findById(contentId);

      return {
        content: {
          id: content._id,
          title: content.title,
          createdAt: content.createdAt,
          viewCount: content.viewCount || 0,
          likeCount: content.likeCount || 0,
          shareCount: content.shareCount || 0,
          commentCount: content.commentCount || 0,
          conversionCount: content.conversionCount || 0
        },
        metrics: metrics.reduce((acc, metric) => {
          acc[metric.eventType] = {
            total: metric.count,
            uniqueUsers: metric.uniqueUsers
          };
          return acc;
        }, {})
      };
    } catch (error) {
      console.error('Error getting content performance:', error);
      throw error;
    }
  }

  /**
   * Get user content performance metrics
   * @param {string} userId - The ID of the user
   * @param {Object} options - Options for filtering and aggregation
   * @returns {Promise<Object>} The performance metrics for all user content
   */
  async getUserContentPerformance(userId, options = {}) {
    try {
      const { startDate, endDate, limit = 10, skip = 0 } = options;
      
      // Get all content IDs for the user
      const userContents = await Content.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
      
      const contentIds = userContents.map(content => content._id);
      
      // Prepare match stage for analytics aggregation
      const matchStage = {
        contentId: { $in: contentIds.map(id => mongoose.Types.ObjectId(id)) }
      };

      if (startDate || endDate) {
        matchStage['metadata.timestamp'] = {};
        if (startDate) {
          matchStage['metadata.timestamp'].$gte = new Date(startDate);
        }
        if (endDate) {
          matchStage['metadata.timestamp'].$lte = new Date(endDate);
        }
      }

      // Aggregate analytics data
      const analyticsData = await Analytics.aggregate([
        { $match: matchStage },
        { $group: {
          _id: {
            contentId: '$contentId',
            eventType: '$eventType'
          },
          count: { $sum: 1 },
          uniqueUsers: { $addToSet: '$userId' }
        }},
        { $group: {
          _id: '$_id.contentId',
          metrics: {
            $push: {
              eventType: '$_id.eventType',
              count: '$count',
              uniqueUsers: { $size: '$uniqueUsers' }
            }
          }
        }}
      ]);

      // Map analytics data to content
      const contentPerformance = userContents.map(content => {
        const contentAnalytics = analyticsData.find(item => 
          item._id.toString() === content._id.toString()
        );

        return {
          content: {
            id: content._id,
            title: content.title,
            createdAt: content.createdAt,
            viewCount: content.viewCount || 0,
            likeCount: content.likeCount || 0,
            shareCount: content.shareCount || 0,
            commentCount: content.commentCount || 0,
            conversionCount: content.conversionCount || 0
          },
          metrics: contentAnalytics ? contentAnalytics.metrics.reduce((acc, metric) => {
            acc[metric.eventType] = {
              total: metric.count,
              uniqueUsers: metric.uniqueUsers
            };
            return acc;
          }, {}) : {}
        };
      });

      // Get total count for pagination
      const totalCount = await Content.countDocuments({ userId });

      return {
        contents: contentPerformance,
        pagination: {
          total: totalCount,
          limit,
          skip,
          hasMore: skip + limit < totalCount
        }
      };
    } catch (error) {
      console.error('Error getting user content performance:', error);
      throw error;
    }
  }

  /**
   * Get aggregated analytics for a dashboard
   * @param {string} userId - The ID of the user
   * @param {Object} options - Options for filtering and aggregation
   * @returns {Promise<Object>} Dashboard analytics data
   */
  async getDashboardAnalytics(userId, options = {}) {
    try {
      const { startDate, endDate } = options;
      
      // Get all content IDs for the user
      const userContents = await Content.find({ userId });
      const contentIds = userContents.map(content => content._id);
      
      if (contentIds.length === 0) {
        return {
          totalViews: 0,
          totalEngagements: 0,
          totalConversions: 0,
          topPerformingContent: [],
          recentActivity: [],
          performanceOverTime: []
        };
      }

      // Prepare match stage for analytics aggregation
      const matchStage = {
        contentId: { $in: contentIds.map(id => mongoose.Types.ObjectId(id)) }
      };

      if (startDate || endDate) {
        matchStage['metadata.timestamp'] = {};
        if (startDate) {
          matchStage['metadata.timestamp'].$gte = new Date(startDate);
        }
        if (endDate) {
          matchStage['metadata.timestamp'].$lte = new Date(endDate);
        }
      }

      // Get total metrics
      const totalMetrics = await Analytics.aggregate([
        { $match: matchStage },
        { $group: {
          _id: '$eventType',
          count: { $sum: 1 }
        }}
      ]);

      // Get top performing content
      const topContent = await Analytics.aggregate([
        { $match: matchStage },
        { $group: {
          _id: '$contentId',
          viewCount: {
            $sum: { $cond: [{ $eq: ['$eventType', 'view'] }, 1, 0] }
          },
          engagementCount: {
            $sum: { $cond: [{ $eq: ['$eventType', 'engagement'] }, 1, 0] }
          },
          conversionCount: {
            $sum: { $cond: [{ $eq: ['$eventType', 'conversion'] }, 1, 0] }
          }
        }},
        { $sort: { viewCount: -1 } },
        { $limit: 5 }
      ]);

      // Get content details for top content
      const topContentDetails = await Content.find({
        _id: { $in: topContent.map(item => item._id) }
      });

      // Get recent activity
      const recentActivity = await Analytics.find(matchStage)
        .sort({ 'metadata.timestamp': -1 })
        .limit(10)
        .populate('contentId', 'title');

      // Get performance over time (daily)
      const performanceOverTime = await Analytics.aggregate([
        { $match: matchStage },
        { $project: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$metadata.timestamp' } },
          eventType: 1
        }},
        { $group: {
          _id: {
            date: '$date',
            eventType: '$eventType'
          },
          count: { $sum: 1 }
        }},
        { $sort: { '_id.date': 1 } }
      ]);

      // Format the results
      return {
        totalViews: totalMetrics.find(m => m._id === 'view')?.count || 0,
        totalEngagements: totalMetrics.find(m => m._id === 'engagement')?.count || 0,
        totalConversions: totalMetrics.find(m => m._id === 'conversion')?.count || 0,
        topPerformingContent: topContent.map(item => {
          const contentDetails = topContentDetails.find(c => c._id.toString() === item._id.toString());
          return {
            id: item._id,
            title: contentDetails?.title || 'Unknown Content',
            viewCount: item.viewCount,
            engagementCount: item.engagementCount,
            conversionCount: item.conversionCount
          };
        }),
        recentActivity: recentActivity.map(activity => ({
          id: activity._id,
          contentId: activity.contentId._id,
          contentTitle: activity.contentId.title,
          eventType: activity.eventType,
          timestamp: activity.metadata.timestamp,
          metadata: activity.metadata
        })),
        performanceOverTime: performanceOverTime.reduce((acc, item) => {
          const date = item._id.date;
          const eventType = item._id.eventType;
          const count = item.count;
          
          const existingDate = acc.find(d => d.date === date);
          if (existingDate) {
            existingDate[eventType] = count;
          } else {
            const newEntry = { date };
            newEntry[eventType] = count;
            acc.push(newEntry);
          }
          
          return acc;
        }, [])
      };
    } catch (error) {
      console.error('Error getting dashboard analytics:', error);
      throw error;
    }
  }
}

module.exports = new AnalyticsService();