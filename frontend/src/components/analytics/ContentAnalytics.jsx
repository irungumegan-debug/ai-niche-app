import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  InputAdornment,
  CircularProgress,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Card,
  CardContent,
  Divider,
  useTheme,
  Switch,
  FormControlLabel
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { AuthContext } from '../../context/AuthContext';
import analyticsService from '../../services/analyticsService';
import TopContentTable from './TopContentTable';
import PerformanceChart from './PerformanceChart';
import { testContentAnalytics } from '../../utils/testAnalytics';

const ContentAnalytics = () => {
  const theme = useTheme();
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contentData, setContentData] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [timeframe, setTimeframe] = useState('month');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [selectedContent, setSelectedContent] = useState(null);
  const [contentDetails, setContentDetails] = useState(null);
  const [contentDetailsLoading, setContentDetailsLoading] = useState(false);
  const [testMode, setTestMode] = useState(false);
  const [cleanupTestMode, setCleanupTestMode] = useState(null);

  useEffect(() => {
    const fetchContentData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const result = await analyticsService.getUserContentPerformance({
          startDate: getStartDateFromTimeframe(timeframe),
          endDate: new Date(),
          limit,
          skip: (page - 1) * limit
        });
        
        setContentData(result);
      } catch (err) {
        console.error('Error fetching content analytics data:', err);
        setError('Failed to load content analytics data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchContentData();
  }, [timeframe, page, limit]);

  const getStartDateFromTimeframe = (timeframe) => {
    const startDate = new Date();
    
    switch (timeframe) {
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(startDate.getMonth() - 1);
    }
    
    return startDate;
  };

  const handleTimeframeChange = (event) => {
    setTimeframe(event.target.value);
    setPage(1); // Reset to first page when changing timeframe
  };
  
  const handleTestModeChange = async (isTestMode) => {
    if (isTestMode && !cleanupTestMode) {
      const cleanup = await testContentAnalytics();
      setCleanupTestMode(() => cleanup);
      
      // Fetch mock data
      try {
        setLoading(true);
        const result = await analyticsService.getUserContentPerformance({
          startDate: getStartDateFromTimeframe(timeframe),
          endDate: new Date(),
          limit,
          skip: (page - 1) * limit
        });
        setContentData(result);
        setError(null);
      } catch (err) {
        console.error('Error fetching mock content data:', err);
        setError('Failed to load mock content data.');
      } finally {
        setLoading(false);
      }
    } else if (!isTestMode && cleanupTestMode) {
      // Clean up test mode
      cleanupTestMode();
      setCleanupTestMode(null);
      
      // Fetch real data again
      const fetchContentData = async () => {
        try {
          setLoading(true);
          setError(null);
          
          const result = await analyticsService.getUserContentPerformance({
            startDate: getStartDateFromTimeframe(timeframe),
            endDate: new Date(),
            limit,
            skip: (page - 1) * limit
          });
          
          setContentData(result);
        } catch (err) {
          console.error('Error fetching content analytics data:', err);
          setError('Failed to load content analytics data. Please try again later.');
        } finally {
          setLoading(false);
        }
      };
      
      fetchContentData();
    }
  };
  
  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (cleanupTestMode) {
        cleanupTestMode();
      }
    };
  }, [cleanupTestMode]);

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleContentSelect = async (contentId) => {
    try {
      setContentDetailsLoading(true);
      setSelectedContent(contentId);
      
      const details = await analyticsService.getContentPerformance(contentId, {
        startDate: getStartDateFromTimeframe(timeframe),
        endDate: new Date()
      });
      
      setContentDetails(details);
    } catch (err) {
      console.error('Error fetching content details:', err);
    } finally {
      setContentDetailsLoading(false);
    }
  };

  // Filter content based on search term
  const filteredContent = contentData?.contents?.filter(item => 
    item.content.title.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (loading && !contentData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ textAlign: 'center', p: 3 }}>
        <Typography variant="h6" color="error" gutterBottom>
          {error}
        </Typography>
        <Button variant="contained" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Content Performance
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={testMode}
              onChange={(e) => {
                setTestMode(e.target.checked);
                handleTestModeChange(e.target.checked);
              }}
              color="primary"
            />
          }
          label="Test Mode"
        />
      </Box>

      {/* Filters and Search */}
      <Grid container spacing={2} sx={{ mb: 4 }} alignItems="center">
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search content..."
            value={searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            size="small"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <FormControl fullWidth size="small">
            <InputLabel id="timeframe-select-label">Timeframe</InputLabel>
            <Select
              labelId="timeframe-select-label"
              id="timeframe-select"
              value={timeframe}
              onChange={handleTimeframeChange}
              label="Timeframe"
            >
              <MenuItem value="week">Last 7 days</MenuItem>
              <MenuItem value="month">Last 30 days</MenuItem>
              <MenuItem value="quarter">Last 3 months</MenuItem>
              <MenuItem value="year">Last year</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Content List */}
        <Grid item xs={12} md={selectedContent ? 6 : 12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Your Content
            </Typography>
            
            {filteredContent.length > 0 ? (
              <>
                <TopContentTable 
                  data={filteredContent.map(item => ({
                    ...item.content,
                    engagementCount: item.content.likeCount + item.content.shareCount + item.content.commentCount,
                    onClick: () => handleContentSelect(item.content.id)
                  }))}
                />
                
                {/* Pagination */}
                {contentData?.pagination?.total > limit && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                    <Pagination
                      count={Math.ceil(contentData.pagination.total / limit)}
                      page={page}
                      onChange={handlePageChange}
                      color="primary"
                    />
                  </Box>
                )}
              </>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="textSecondary">
                  {searchTerm ? 'No content matches your search' : 'No content available'}
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Content Details */}
        {selectedContent && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              {contentDetailsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                  <CircularProgress />
                </Box>
              ) : contentDetails ? (
                <>
                  <Typography variant="h6" gutterBottom>
                    {contentDetails.content.title}
                  </Typography>
                  
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={6} sm={3}>
                      <Card variant="outlined">
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Typography variant="subtitle2" color="textSecondary">
                            Views
                          </Typography>
                          <Typography variant="h6">
                            {contentDetails.content.viewCount || 0}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    
                    <Grid item xs={6} sm={3}>
                      <Card variant="outlined">
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Typography variant="subtitle2" color="textSecondary">
                            Engagements
                          </Typography>
                          <Typography variant="h6">
                            {(contentDetails.content.likeCount || 0) + 
                             (contentDetails.content.shareCount || 0) + 
                             (contentDetails.content.commentCount || 0)}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    
                    <Grid item xs={6} sm={3}>
                      <Card variant="outlined">
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Typography variant="subtitle2" color="textSecondary">
                            Conversions
                          </Typography>
                          <Typography variant="h6">
                            {contentDetails.content.conversionCount || 0}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    
                    <Grid item xs={6} sm={3}>
                      <Card variant="outlined">
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Typography variant="subtitle2" color="textSecondary">
                            Conv. Rate
                          </Typography>
                          <Typography variant="h6">
                            {contentDetails.content.viewCount > 0 
                              ? ((contentDetails.content.conversionCount || 0) / contentDetails.content.viewCount * 100).toFixed(1) + '%'
                              : '0%'}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                  
                  <Divider sx={{ my: 3 }} />
                  
                  <Typography variant="subtitle1" gutterBottom>
                    Performance Over Time
                  </Typography>
                  
                  <Box sx={{ height: 300, mb: 3 }}>
                    {contentDetails.metrics?.performanceOverTime ? (
                      <PerformanceChart data={contentDetails.metrics.performanceOverTime} />
                    ) : (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <Typography variant="body2" color="textSecondary">
                          No performance data available
                        </Typography>
                      </Box>
                    )}
                  </Box>
                  
                  <Button 
                    variant="outlined" 
                    color="primary" 
                    onClick={() => setSelectedContent(null)}
                    sx={{ mt: 2 }}
                  >
                    Back to Content List
                  </Button>
                </>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body1" color="textSecondary">
                    Select content to view detailed analytics
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default ContentAnalytics;