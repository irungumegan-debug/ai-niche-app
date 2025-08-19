import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  CircularProgress,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  useTheme,
  Switch,
  FormControlLabel
} from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import analyticsService from '../../services/analyticsService';
import { testAudienceAnalytics } from '../../utils/testAnalytics';

const AudienceAnalytics = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [audienceData, setAudienceData] = useState(null);
  const [timeframe, setTimeframe] = useState('month');
  const [testMode, setTestMode] = useState(false);
  const [cleanupTestMode, setCleanupTestMode] = useState(null);

  useEffect(() => {
    const fetchAudienceData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // In a real application, this would call the audience demographics endpoint
        const result = await analyticsService.getAudienceDemographics();
        setAudienceData(result);
      } catch (err) {
        console.error('Error fetching audience data:', err);
        setError('Failed to load audience data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchAudienceData();
  }, [timeframe]);
  
  // Effect for handling test mode
  useEffect(() => {
    if (testMode && !cleanupTestMode) {
      const enableTestMode = async () => {
        const cleanup = await testAudienceAnalytics();
        setCleanupTestMode(() => cleanup);
        
        // Fetch data again to get mock data
        try {
          setLoading(true);
          const result = await analyticsService.getAudienceDemographics();
          setAudienceData(result);
          setError(null);
        } catch (err) {
          console.error('Error fetching mock audience data:', err);
          setError('Failed to load mock audience data.');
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
          const result = await analyticsService.getAudienceDemographics();
          setAudienceData(result);
          setError(null);
        } catch (err) {
          console.error('Error fetching real audience data:', err);
          setError('Failed to load audience data. Please try again later.');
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
  }, [testMode]);

  const handleTimeframeChange = (event) => {
    setTimeframe(event.target.value);
  };

  // Sample data for demonstration
  const sampleDeviceData = [
    { name: 'Desktop', value: 58 },
    { name: 'Mobile', value: 35 },
    { name: 'Tablet', value: 7 }
  ];

  const sampleLocationData = [
    { name: 'United States', value: 45 },
    { name: 'United Kingdom', value: 15 },
    { name: 'Canada', value: 12 },
    { name: 'Australia', value: 8 },
    { name: 'Germany', value: 6 },
    { name: 'Other', value: 14 }
  ];

  const sampleAgeData = [
    { name: '18-24', value: 15 },
    { name: '25-34', value: 32 },
    { name: '35-44', value: 27 },
    { name: '45-54', value: 18 },
    { name: '55+', value: 8 }
  ];

  const sampleReferrerData = [
    { name: 'Direct', value: 30 },
    { name: 'Search', value: 25 },
    { name: 'Social', value: 20 },
    { name: 'Email', value: 15 },
    { name: 'Referral', value: 10 }
  ];

  const COLORS = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.info.main,
    theme.palette.warning.main,
    theme.palette.error.main,
    // Add more colors as needed
    '#8884d8',
    '#82ca9d',
    '#ffc658'
  ];

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius * 1.1;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill={theme.palette.text.primary}
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize={12}
      >
        {`${name} (${(percent * 100).toFixed(0)}%)`}
      </text>
    );
  };

  if (loading && !audienceData) {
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
          Audience Insights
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
              <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                Total Audience
              </Typography>
              <Typography variant="h4" component="div">
                {audienceData?.totalAudience || '10,245'}
              </Typography>
              <Typography variant="body2" color="success.main" sx={{ display: 'flex', alignItems: 'center' }}>
                +12.5% from last period
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                New Visitors
              </Typography>
              <Typography variant="h4" component="div">
                {audienceData?.newVisitors || '3,872'}
              </Typography>
              <Typography variant="body2" color="success.main" sx={{ display: 'flex', alignItems: 'center' }}>
                +8.2% from last period
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                Returning Visitors
              </Typography>
              <Typography variant="h4" component="div">
                {audienceData?.returningVisitors || '6,373'}
              </Typography>
              <Typography variant="body2" color="success.main" sx={{ display: 'flex', alignItems: 'center' }}>
                +15.3% from last period
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                Avg. Session Duration
              </Typography>
              <Typography variant="h4" component="div">
                {audienceData?.avgSessionDuration || '4:32'}
              </Typography>
              <Typography variant="body2" color="success.main" sx={{ display: 'flex', alignItems: 'center' }}>
                +0:45 from last period
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Device Distribution */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Device Distribution
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={audienceData?.deviceDistribution || sampleDeviceData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={renderCustomizedLabel}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {(audienceData?.deviceDistribution || sampleDeviceData).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Geographic Distribution */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Geographic Distribution
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={audienceData?.locationData || sampleLocationData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    tick={{ fontSize: 12 }}
                    width={80}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" name="Visitors" fill={theme.palette.primary.main} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Age Distribution */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Age Distribution
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={audienceData?.ageData || sampleAgeData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" name="Percentage" fill={theme.palette.secondary.main} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Traffic Sources */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Traffic Sources
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={audienceData?.referrerData || sampleReferrerData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={renderCustomizedLabel}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {(audienceData?.referrerData || sampleReferrerData).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AudienceAnalytics;