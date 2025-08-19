import React, { createContext, useState, useEffect, useContext } from 'react';
import contentService from '../services/contentService';
import analyticsService from '../services/analyticsService';

const DashboardContext = createContext();

export const useDashboard = () => useContext(DashboardContext);

export const DashboardProvider = ({ children }) => {
  // Dashboard layout state
  const [widgetLayout, setWidgetLayout] = useState([]);
  const [contentItems, setContentItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    contentType: 'all',
    status: 'all',
    searchQuery: '',
    sortBy: 'createdAt',
    sortDirection: 'desc',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [analyticsData, setAnalyticsData] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  // Default widget layout
  const defaultWidgetLayout = [
    { id: 'analytics-overview', type: 'analytics-overview', order: 0 },
    { id: 'recent-activity', type: 'recent-activity', order: 1 },
    { id: 'niche-insights', type: 'niche-insights', order: 2 },
    { id: 'seo-overview', type: 'seo-overview', order: 3 },
  ];

  // Initialize dashboard
  useEffect(() => {
    const initDashboard = async () => {
      try {
        setIsLoading(true);
        
        // Load saved layout from localStorage or use default
        const savedLayout = localStorage.getItem('dashboardWidgetLayout');
        if (savedLayout) {
          setWidgetLayout(JSON.parse(savedLayout));
        } else {
          setWidgetLayout(defaultWidgetLayout);
        }
        
        // Fetch content items
        await fetchContentItems();
        
        // Fetch analytics data
        await fetchAnalyticsData();
        
        setIsLoading(false);
      } catch (err) {
        console.error('Error initializing dashboard:', err);
        setError('Failed to load dashboard data. Please try again.');
        setIsLoading(false);
      }
    };
    
    initDashboard();
  }, []);

  // Fetch content items based on current filters and pagination
  const fetchContentItems = async () => {
    try {
      const { page, limit } = pagination;
      const response = await contentService.getUserContent(page, limit, filters);
      
      setContentItems(response.content);
      setPagination(prev => ({
        ...prev,
        total: response.total,
      }));
    } catch (err) {
      console.error('Error fetching content items:', err);
      setError('Failed to load content items. Please try again.');
    }
  };

  // Fetch analytics data
  const fetchAnalyticsData = async () => {
    try {
      const data = await analyticsService.getDashboardAnalytics();
      setAnalyticsData(data);
    } catch (err) {
      console.error('Error fetching analytics data:', err);
      // Don't set error state here to avoid blocking the entire dashboard
    }
  };

  // Update widget layout and save to localStorage
  const updateWidgetLayout = (newLayout) => {
    setWidgetLayout(newLayout);
    localStorage.setItem('dashboardWidgetLayout', JSON.stringify(newLayout));
  };

  // Reorder widgets
  const reorderWidgets = (startIndex, endIndex) => {
    const result = Array.from(widgetLayout);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    
    // Update order property
    const updatedLayout = result.map((item, index) => ({
      ...item,
      order: index,
    }));
    
    updateWidgetLayout(updatedLayout);
  };

  // Reorder content items
  const reorderContentItems = (startIndex, endIndex) => {
    const result = Array.from(contentItems);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    setContentItems(result);
    
    // In a real app, you might want to persist this order to the backend
    // This could be implemented with a separate API call
  };

  // Update filters and fetch content
  const updateFilters = (newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
    }));
    setPagination(prev => ({
      ...prev,
      page: 1, // Reset to first page when filters change
    }));
    fetchContentItems();
  };

  // Handle pagination change
  const handlePageChange = (newPage) => {
    setPagination(prev => ({
      ...prev,
      page: newPage,
    }));
    fetchContentItems();
  };

  // Refresh dashboard data
  const refreshDashboard = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        fetchContentItems(),
        fetchAnalyticsData(),
      ]);
    } catch (err) {
      console.error('Error refreshing dashboard:', err);
      setError('Failed to refresh dashboard data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Delete content item
  const deleteContentItem = async (contentId) => {
    try {
      await contentService.deleteContent(contentId);
      setContentItems(prev => prev.filter(item => item._id !== contentId));
    } catch (err) {
      console.error(`Error deleting content with ID ${contentId}:`, err);
      setError('Failed to delete content. Please try again.');
    }
  };

  // Context value
  const value = {
    widgetLayout,
    contentItems,
    isLoading,
    error,
    filters,
    pagination,
    analyticsData,
    viewMode,
    setViewMode,
    updateWidgetLayout,
    reorderWidgets,
    reorderContentItems,
    updateFilters,
    handlePageChange,
    refreshDashboard,
    deleteContentItem,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};

export default DashboardContext;