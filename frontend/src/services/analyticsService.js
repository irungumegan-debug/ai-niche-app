import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class AnalyticsService {
  // Get auth token from local storage
  getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
    };
  }

  // Get dashboard analytics overview
  async getDashboardAnalytics() {
    try {
      const response = await axios.get(
        `${API_URL}/analytics/dashboard`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard analytics:', error);
      throw error;
    }
  }

  // Get analytics for a specific content item
  async getContentAnalytics(contentId) {
    try {
      const response = await axios.get(
        `${API_URL}/analytics/content/${contentId}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching analytics for content ID ${contentId}:`, error);
      throw error;
    }
  }

  // Get analytics for all content over a time period
  async getContentAnalyticsOverTime(timeframe = 'week', startDate = null, endDate = null) {
    try {
      const queryParams = new URLSearchParams({
        timeframe,
        ...(startDate && { startDate: startDate.toISOString() }),
        ...(endDate && { endDate: endDate.toISOString() }),
      }).toString();
      
      const response = await axios.get(
        `${API_URL}/analytics/content/timeline?${queryParams}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching content analytics over time:', error);
      throw error;
    }
  }

  // Get performance comparison between different content pieces
  async compareContentPerformance(contentIds) {
    try {
      const response = await axios.post(
        `${API_URL}/analytics/content/compare`,
        { contentIds },
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error comparing content performance:', error);
      throw error;
    }
  }

  // Get audience demographics data
  async getAudienceDemographics() {
    try {
      const response = await axios.get(
        `${API_URL}/analytics/audience/demographics`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching audience demographics:', error);
      throw error;
    }
  }

  // Get content engagement metrics (views, shares, likes, etc.)
  async getEngagementMetrics(timeframe = 'month') {
    try {
      const response = await axios.get(
        `${API_URL}/analytics/engagement?timeframe=${timeframe}`,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching engagement metrics:', error);
      throw error;
    }
  }

  // Track a new analytics event
  async trackEvent(eventData) {
    try {
      const response = await axios.post(
        `${API_URL}/analytics/track`,
        eventData,
        this.getAuthHeader()
      );
      return response.data;
    } catch (error) {
      console.error('Error tracking analytics event:', error);
      throw error;
    }
  }
}

export default new AnalyticsService();