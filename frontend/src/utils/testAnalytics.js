/**
 * Test utility for analytics functionality
 * This file provides functions to test the analytics dashboard components
 */

import analyticsService from '../services/analyticsService';

/**
 * Generate mock analytics data for testing
 * @param {number} count - Number of data points to generate
 * @returns {Array} Array of mock analytics data
 */
export const generateMockAnalyticsData = (count = 30) => {
  const data = [];
  const today = new Date();
  
  for (let i = 0; i < count; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    
    data.push({
      date: date.toISOString().split('T')[0],
      views: Math.floor(Math.random() * 100) + 50,
      engagements: Math.floor(Math.random() * 50) + 10,
      conversions: Math.floor(Math.random() * 10) + 1
    });
  }
  
  return data.reverse(); // Return in chronological order
};

/**
 * Generate mock content items for testing
 * @param {number} count - Number of content items to generate
 * @returns {Array} Array of mock content items
 */
export const generateMockContentItems = (count = 10) => {
  const contentTypes = ['blog', 'social', 'email', 'ad'];
  const titles = [
    'How to Increase Your Website Traffic',
    'Top 10 SEO Strategies for 2023',
    'The Ultimate Guide to Content Marketing',
    'Why Your Business Needs a Social Media Strategy',
    'Email Marketing Tips That Actually Work',
    'Conversion Rate Optimization Techniques',
    'Building Your Brand Voice Online',
    'Understanding Your Target Audience',
    'Creating Engaging Content That Converts',
    'Analytics-Driven Marketing Decisions'
  ];
  
  return Array(count).fill().map((_, index) => ({
    id: `content-${index + 1}`,
    title: titles[index % titles.length],
    type: contentTypes[Math.floor(Math.random() * contentTypes.length)],
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    views: Math.floor(Math.random() * 1000) + 100,
    engagements: Math.floor(Math.random() * 500) + 50,
    conversions: Math.floor(Math.random() * 100) + 5,
    engagementRate: (Math.random() * 0.3 + 0.1).toFixed(2),
    conversionRate: (Math.random() * 0.1 + 0.01).toFixed(2)
  }));
};

/**
 * Generate mock recent activities for testing
 * @param {number} count - Number of activities to generate
 * @returns {Array} Array of mock activities
 */
export const generateMockRecentActivities = (count = 15) => {
  const eventTypes = ['view', 'like', 'share', 'comment', 'conversion'];
  const contentTitles = [
    'How to Increase Your Website Traffic',
    'Top 10 SEO Strategies for 2023',
    'The Ultimate Guide to Content Marketing',
    'Why Your Business Needs a Social Media Strategy',
    'Email Marketing Tips That Actually Work'
  ];
  
  return Array(count).fill().map((_, index) => {
    const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const contentTitle = contentTitles[Math.floor(Math.random() * contentTitles.length)];
    const timestamp = new Date(Date.now() - Math.floor(Math.random() * 24 * 60 * 60 * 1000));
    
    return {
      id: `activity-${index + 1}`,
      eventType,
      contentId: `content-${Math.floor(Math.random() * 5) + 1}`,
      contentTitle,
      timestamp: timestamp.toISOString(),
      metadata: eventType === 'conversion' ? { value: Math.floor(Math.random() * 100) + 10 } : {}
    };
  }).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
};

/**
 * Mock function to test the analytics dashboard
 * This can be used to simulate API responses when the backend is not available
 */
export const testAnalyticsDashboard = async () => {
  // Mock the analyticsService methods for testing
  const originalGetDashboardAnalytics = analyticsService.getDashboardAnalytics;
  
  analyticsService.getDashboardAnalytics = async () => {
    return {
      totalViews: 12458,
      totalEngagements: 3271,
      totalShares: 842,
      totalConversions: 356,
      performanceOverTime: generateMockAnalyticsData(30),
      topContent: generateMockContentItems(5),
      recentActivity: generateMockRecentActivities(10)
    };
  };
  
  console.log('Analytics dashboard test mode enabled');
  console.log('Using mock data for testing');
  
  // Return a cleanup function to restore the original method
  return () => {
    analyticsService.getDashboardAnalytics = originalGetDashboardAnalytics;
    console.log('Analytics dashboard test mode disabled');
  };
};

/**
 * Mock function to test the content analytics
 */
export const testContentAnalytics = async () => {
  // Mock the analyticsService methods for testing
  const originalGetContentAnalytics = analyticsService.getContentAnalytics;
  
  analyticsService.getContentAnalytics = async () => {
    return {
      content: generateMockContentItems(10),
      performanceOverTime: generateMockAnalyticsData(30)
    };
  };
  
  console.log('Content analytics test mode enabled');
  
  // Return a cleanup function
  return () => {
    analyticsService.getContentAnalytics = originalGetContentAnalytics;
    console.log('Content analytics test mode disabled');
  };
};

/**
 * Mock function to test the audience analytics
 */
export const testAudienceAnalytics = async () => {
  // Mock the analyticsService methods for testing
  const originalGetAudienceDemographics = analyticsService.getAudienceDemographics;
  
  analyticsService.getAudienceDemographics = async () => {
    return {
      totalAudience: '10,245',
      newVisitors: '3,872',
      returningVisitors: '6,373',
      avgSessionDuration: '4:32',
      deviceDistribution: [
        { name: 'Desktop', value: 58 },
        { name: 'Mobile', value: 35 },
        { name: 'Tablet', value: 7 }
      ],
      locationData: [
        { name: 'United States', value: 45 },
        { name: 'United Kingdom', value: 15 },
        { name: 'Canada', value: 12 },
        { name: 'Australia', value: 8 },
        { name: 'Germany', value: 6 },
        { name: 'Other', value: 14 }
      ],
      ageData: [
        { name: '18-24', value: 15 },
        { name: '25-34', value: 32 },
        { name: '35-44', value: 27 },
        { name: '45-54', value: 18 },
        { name: '55+', value: 8 }
      ],
      referrerData: [
        { name: 'Direct', value: 30 },
        { name: 'Search', value: 25 },
        { name: 'Social', value: 20 },
        { name: 'Email', value: 15 },
        { name: 'Referral', value: 10 }
      ]
    };
  };
  
  console.log('Audience analytics test mode enabled');
  
  // Return a cleanup function
  return () => {
    analyticsService.getAudienceDemographics = originalGetAudienceDemographics;
    console.log('Audience analytics test mode disabled');
  };
};