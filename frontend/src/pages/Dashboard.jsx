import React, { useState, useEffect } from 'react';
import { Box, Container, Grid, Typography, Paper, Button, CircularProgress } from '@mui/material';
import { DragDropContext, Droppable } from 'react-beautiful-dnd';
import ContentCard from '../components/dashboard/ContentCard';
import WidgetCard from '../components/dashboard/WidgetCard';
import CreateContentModal from '../components/modals/CreateContentModal';
import { useAuth } from '../context/AuthContext';
import { fetchUserContent, updateContentOrder } from '../services/contentService';
import { fetchUserAnalytics } from '../services/analyticsService';
import AnalyticsOverview from '../components/dashboard/AnalyticsOverview';
import RecentActivity from '../components/dashboard/RecentActivity';
import NicheInsights from '../components/dashboard/NicheInsights';
import SEOOverview from '../components/dashboard/SEOOverview';
import DashboardHeader from '../components/dashboard/DashboardHeader';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [contents, setContents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [dashboardLayout, setDashboardLayout] = useState({
    widgets: [
      { id: 'analytics-overview', title: 'Analytics Overview', type: 'analytics', order: 0 },
      { id: 'recent-activity', title: 'Recent Activity', type: 'activity', order: 1 },
      { id: 'niche-insights', title: 'Niche Insights', type: 'niche', order: 2 },
      { id: 'seo-overview', title: 'SEO Overview', type: 'seo', order: 3 },
    ],
    contentSection: { id: 'content-section', title: 'Your Content', type: 'content', order: 4 }
  });

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        // Load user's saved dashboard layout if available
        const savedLayout = localStorage.getItem(`dashboard-layout-${user.id}`);
        if (savedLayout) {
          setDashboardLayout(JSON.parse(savedLayout));
        }
        
        // Fetch user's content
        const contentData = await fetchUserContent();
        setContents(contentData);
        
        // Fetch analytics data
        const analyticsData = await fetchUserAnalytics();
        setAnalytics(analyticsData);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadDashboardData();
  }, [user.id]);
  
  const handleDragEnd = (result) => {
    const { source, destination, type } = result;
    
    // Dropped outside the list
    if (!destination) {
      return;
    }
    
    // Handle widget reordering
    if (type === 'widget') {
      const reorderedWidgets = Array.from(dashboardLayout.widgets);
      const [removed] = reorderedWidgets.splice(source.index, 1);
      reorderedWidgets.splice(destination.index, 0, removed);
      
      // Update order property
      const updatedWidgets = reorderedWidgets.map((widget, index) => ({
        ...widget,
        order: index
      }));
      
      const newLayout = {
        ...dashboardLayout,
        widgets: updatedWidgets
      };
      
      setDashboardLayout(newLayout);
      localStorage.setItem(`dashboard-layout-${user.id}`, JSON.stringify(newLayout));
    }
    
    // Handle content reordering
    if (type === 'content') {
      const reorderedContent = Array.from(contents);
      const [removed] = reorderedContent.splice(source.index, 1);
      reorderedContent.splice(destination.index, 0, removed);
      
      // Update order property
      const updatedContent = reorderedContent.map((content, index) => ({
        ...content,
        order: index
      }));
      
      setContents(updatedContent);
      
      // Save new order to backend
      updateContentOrder(updatedContent.map(c => ({ id: c._id, order: c.order })));
    }
  };
  
  const handleCreateContent = (newContent) => {
    setContents([newContent, ...contents]);
    setCreateModalOpen(false);
  };
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }
  
  return (
    <Container maxWidth="xl">
      <DashboardHeader 
        user={user} 
        onCreateContent={() => setCreateModalOpen(true)} 
      />
      
      <DragDropContext onDragEnd={handleDragEnd}>
        {/* Widgets Section */}
        <Droppable droppableId="widgets" type="widget" direction="horizontal">
          {(provided) => (
            <Grid 
              container 
              spacing={3} 
              ref={provided.innerRef} 
              {...provided.droppableProps}
              sx={{ mb: 4 }}
            >
              {dashboardLayout.widgets.map((widget, index) => (
                <Grid item xs={12} md={6} lg={3} key={widget.id}>
                  <WidgetCard 
                    widget={widget} 
                    index={index} 
                    analytics={analytics}
                  />
                </Grid>
              ))}
              {provided.placeholder}
            </Grid>
          )}
        </Droppable>
        
        {/* Content Section */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5">{dashboardLayout.contentSection.title}</Typography>
            <Button 
              variant="contained" 
              color="primary"
              onClick={() => setCreateModalOpen(true)}
            >
              Create New Content
            </Button>
          </Box>
          
          <Droppable droppableId="content" type="content">
            {(provided) => (
              <Grid 
                container 
                spacing={3} 
                ref={provided.innerRef} 
                {...provided.droppableProps}
              >
                {contents.length > 0 ? (
                  contents.map((content, index) => (
                    <Grid item xs={12} md={6} lg={4} key={content._id}>
                      <ContentCard 
                        content={content} 
                        index={index} 
                      />
                    </Grid>
                  ))
                ) : (
                  <Grid item xs={12}>
                    <Box sx={{ textAlign: 'center', py: 5 }}>
                      <Typography variant="body1" color="textSecondary">
                        You haven't created any content yet. Click the button above to get started!
                      </Typography>
                    </Box>
                  </Grid>
                )}
                {provided.placeholder}
              </Grid>
            )}
          </Droppable>
        </Paper>
      </DragDropContext>
      
      <CreateContentModal 
        open={createModalOpen} 
        onClose={() => setCreateModalOpen(false)}
        onCreateContent={handleCreateContent}
      />
    </Container>
  );
};

export default Dashboard;