import React, { useState } from 'react';
import { Box, Tabs, Tab, Typography, Paper } from '@mui/material';
import AnalyticsDashboard from '../components/analytics/AnalyticsDashboard';
import ContentAnalytics from '../components/analytics/ContentAnalytics';
import AudienceAnalytics from '../components/analytics/AudienceAnalytics';

const AnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Paper sx={{ borderRadius: 0, boxShadow: 1 }}>
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange} 
          indicatorColor="primary"
          textColor="primary"
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Dashboard" />
          <Tab label="Content Performance" />
          <Tab label="Audience Insights" />
        </Tabs>
      </Paper>

      <TabPanel value={activeTab} index={0}>
        <AnalyticsDashboard />
      </TabPanel>
      <TabPanel value={activeTab} index={1}>
        <ContentAnalytics />
      </TabPanel>
      <TabPanel value={activeTab} index={2}>
        <AudienceAnalytics />
      </TabPanel>
    </Box>
  );
};

// TabPanel component for tab content
const TabPanel = (props) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`analytics-tabpanel-${index}`}
      aria-labelledby={`analytics-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box>
          {children}
        </Box>
      )}
    </div>
  );
};

export default AnalyticsPage;