import React, { useState, useEffect, useContext } from 'react';
import { 
  Box, 
  Grid, 
  Paper, 
  Typography, 
  Card, 
  CardContent,
  CircularProgress,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useTheme,
  Switch,
  FormControlLabel
} from '@mui/material';
import { 
  VisibilityOutlined, 
  ThumbUpAltOutlined, 
  ShareOutlined, 
  MonetizationOnOutlined 
} from '@mui/icons-material';
import { AuthContext } from '../../context/AuthContext';
import analyticsService from '../../services/analyticsService';
import PerformanceChart from './PerformanceChart';
import TopContentTable from './TopContentTable';
import RecentActivityList from './RecentActivityList';
import { testAnalyticsDashboard } from '../../utils/testAnalytics';

const AnalyticsDashboard = () => {
  const theme = useTheme();
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [timeframe, setTimeframe] = useState('month');
  const [testMode, setTestMode] = useState(false);
  const [cleanupTestMode, setCleanupTestMode] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get current date
        const endDate = new Date();
        let startDate;
        
        // Calculate start date based on timeframe
        switch (timeframe) {
          case 'week':
            startDate = new Date();
            startDate.setDate(startDate.getDate() - 7);
            break;
          case 'month':
            startDate = new Date();
            startDate.setMonth(startDate.getMonth() - 1);
            break;
          case 'quarter':
            startDate = new Date();
            startDate.setMonth(startDate.getMonth() - 3);
            break;
          case 'year':
            startDate = new Date();
            startDate.setFullYear(startDate.getFullYear() - 1);
            break;
          default:
            startDate = new Date();
            startDate.setMonth(startDate.getMonth() - 1);
        }
        
        const dashboardData = await analyticsService.getDashboardAnalytics();
        setAnalytics(dashboardData);
      } catch (err) {
        console.error('Error fetching analytics data:', err);
        setError('Failed to load analytics data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [timeframe]);
  
  // Effect for handling test mode
  useEffect(() => {
    if (testMode && !cleanupTestMode) {
      const enableTestMode = async () => {
        const cleanup = await testAnalyticsDashboard();
        setCleanupTestMode(() => cleanup);
        
        // Fetch data again to get mock data
        try {
          setLoading(true);
          const result = await analyticsService.getDashboardAnalytics();
          setAnalytics(result);
          setError(null);
        } catch (err) {
          console.error('Error fetching mock analytics data:', err);
          setError('Failed to load mock analytics data.');
        } finally {
          setLoading(false);
        }
      };
      
      enableTestMode();
    } else if (!testMode && cleanupTestMode) {
      // Clean up test mode
      cleanupTestMode();
      setCleanupTestMode(null);
      
      // Fetch real data again
      const fetchRealData = async () => {
        try {
          setLoading(true);
          const result = await analyticsService.getDashboardAnalytics();
          setAnalytics(result);
          setError(null);
        } catch (err) {
          console.error('Error fetching real analytics data:', err);
          setError('Failed to load analytics data. Please try again later.');
        } finally {
          setLoading(false);
        }
      };
      
      fetchRealData();
    }
    
    // Cleanup function
    return () => {
      if (cleanupTestMode) {
        cleanupTestMode();
      }
    };
  }, [testMode, timeframe]);

  const handleTimeframeChange = (event) => {
    setTimeframe(event.target.value);
  };

  if (loading) {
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Analytics Dashboard
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={testMode}
                onChange={(e) => setTestMode(e.target.checked)}
                color="primary"
              />
            }
            label="Test Mode"
          />
          <FormControl variant="outlined" size="small" sx={{ minWidth: 150 }}>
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
        </Box>
      </Box>

      {/* Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                    Total Views
                  </Typography>
                  <Typography variant="h4" component="div">
                    {analytics?.totalViews || 0}
                  </Typography>
                </Box>
                <VisibilityOutlined sx={{ fontSize: 40, color: theme.palette.primary.main, opacity: 0.7 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                    Engagements
                  </Typography>
                  <Typography variant="h4" component="div">
                    {analytics?.totalEngagements || 0}
                  </Typography>
                </Box>
                <ThumbUpAltOutlined sx={{ fontSize: 40, color: theme.palette.success.main, opacity: 0.7 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                    Shares
                  </Typography>
                  <Typography variant="h4" component="div">
                    {analytics?.totalShares || 0}
                  </Typography>
                </Box>
                <ShareOutlined sx={{ fontSize: 40, color: theme.palette.info.main, opacity: 0.7 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                    Conversions
                  </Typography>
                  <Typography variant="h4" component="div">
                    {analytics?.totalConversions || 0}
                  </Typography>
                </Box>
                <MonetizationOnOutlined sx={{ fontSize: 40, color: theme.palette.warning.main, opacity: 0.7 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Performance Chart */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Performance Over Time
        </Typography>
        <Box sx={{ height: 300 }}>
          {analytics?.performanceOverTime ? (
            <PerformanceChart data={analytics.performanceOverTime} />
          ) : (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              <Typography variant="body2" color="textSecondary">
                No performance data available
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      <Grid container spacing={3}>
        {/* Top Performing Content */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Top Performing Content
            </Typography>
            {analytics?.topPerformingContent?.length > 0 ? (
              <TopContentTable data={analytics.topPerformingContent} />
            ) : (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                <Typography variant="body2" color="textSecondary">
                  No content performance data available
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Recent Activity
            </Typography>
            {analytics?.recentActivity?.length > 0 ? (
              <RecentActivityList activities={analytics.recentActivity} />
            ) : (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                <Typography variant="body2" color="textSecondary">
                  No recent activity data available
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsDashboard;