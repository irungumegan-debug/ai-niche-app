import React from 'react';
import { Box, Typography, Grid, Paper, CircularProgress } from '@mui/material';
import { 
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  RemoveRedEye as ViewsIcon,
  Share as ShareIcon,
  ThumbUp as LikesIcon,
  Link as ClicksIcon
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const AnalyticsOverview = ({ data }) => {
  // If no data is provided, show placeholder
  if (!data) {
    return (
      <Box sx={{ textAlign: 'center', py: 3 }}>
        <CircularProgress size={30} sx={{ mb: 2 }} />
        <Typography variant="body2" color="text.secondary">
          Loading analytics data...
        </Typography>
      </Box>
    );
  }
  
  // Sample data for the chart
  const chartData = data.dailyStats || [
    { name: 'Mon', views: 120, shares: 10, likes: 45, clicks: 65 },
    { name: 'Tue', views: 150, shares: 12, likes: 55, clicks: 75 },
    { name: 'Wed', views: 180, shares: 15, likes: 60, clicks: 90 },
    { name: 'Thu', views: 170, shares: 14, likes: 58, clicks: 85 },
    { name: 'Fri', views: 190, shares: 16, likes: 65, clicks: 95 },
    { name: 'Sat', views: 160, shares: 13, likes: 50, clicks: 80 },
    { name: 'Sun', views: 140, shares: 11, likes: 48, clicks: 70 }
  ];
  
  // Calculate percentage changes
  const calculateChange = (current, previous) => {
    if (!previous) return 0;
    return ((current - previous) / previous) * 100;
  };
  
  const stats = [
    {
      title: 'Views',
      value: data.totalViews || 1250,
      change: calculateChange(data.totalViews, data.previousViews) || 12.5,
      icon: <ViewsIcon />,
      color: '#3f51b5'
    },
    {
      title: 'Shares',
      value: data.totalShares || 85,
      change: calculateChange(data.totalShares, data.previousShares) || 8.2,
      icon: <ShareIcon />,
      color: '#f50057'
    },
    {
      title: 'Likes',
      value: data.totalLikes || 320,
      change: calculateChange(data.totalLikes, data.previousLikes) || -3.7,
      icon: <LikesIcon />,
      color: '#ff9800'
    },
    {
      title: 'Clicks',
      value: data.totalClicks || 450,
      change: calculateChange(data.totalClicks, data.previousClicks) || 15.3,
      icon: <ClicksIcon />,
      color: '#4caf50'
    }
  ];
  
  return (
    <Box>
      <Grid container spacing={2}>
        {stats.map((stat, index) => (
          <Grid item xs={6} sm={3} key={index}>
            <Paper 
              sx={{ 
                p: 1.5, 
                display: 'flex', 
                flexDirection: 'column',
                height: '100%',
                borderLeft: `4px solid ${stat.color}`
              }}
              elevation={0}
              variant="outlined"
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Typography variant="body2" color="text.secondary">
                  {stat.title}
                </Typography>
                <Box 
                  sx={{ 
                    color: stat.change >= 0 ? 'success.main' : 'error.main',
                    display: 'flex',
                    alignItems: 'center',
                    fontSize: '0.75rem'
                  }}
                >
                  {stat.change >= 0 ? <TrendingUpIcon fontSize="inherit" /> : <TrendingDownIcon fontSize="inherit" />}
                  {Math.abs(stat.change).toFixed(1)}%
                </Box>
              </Box>
              <Typography variant="h6" sx={{ mt: 1 }}>
                {stat.value.toLocaleString()}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
      
      <Box sx={{ height: 200, mt: 2 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis hide />
            <Tooltip 
              contentStyle={{ 
                borderRadius: 8, 
                border: 'none', 
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)' 
              }} 
            />
            <Bar dataKey="views" fill="#3f51b5" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
};

export default AnalyticsOverview;