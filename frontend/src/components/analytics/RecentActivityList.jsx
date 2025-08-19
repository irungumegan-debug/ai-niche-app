import React from 'react';
import {
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Typography,
  Box,
  Divider,
  useTheme
} from '@mui/material';
import {
  VisibilityOutlined,
  ThumbUpAltOutlined,
  ShareOutlined,
  CommentOutlined,
  MonetizationOnOutlined
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

const RecentActivityList = ({ activities }) => {
  const theme = useTheme();

  if (!activities || activities.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
        <Typography variant="body2" color="textSecondary">
          No recent activity data available
        </Typography>
      </Box>
    );
  }

  // Function to get icon based on event type
  const getEventIcon = (eventType, metadata) => {
    switch (eventType) {
      case 'view':
        return <VisibilityOutlined sx={{ color: theme.palette.primary.main }} />;
      case 'engagement':
        if (metadata?.engagementType === 'like') {
          return <ThumbUpAltOutlined sx={{ color: theme.palette.success.main }} />;
        } else if (metadata?.engagementType === 'share') {
          return <ShareOutlined sx={{ color: theme.palette.info.main }} />;
        } else if (metadata?.engagementType === 'comment') {
          return <CommentOutlined sx={{ color: theme.palette.secondary.main }} />;
        } else {
          return <ThumbUpAltOutlined sx={{ color: theme.palette.success.main }} />;
        }
      case 'conversion':
        return <MonetizationOnOutlined sx={{ color: theme.palette.warning.main }} />;
      default:
        return <VisibilityOutlined sx={{ color: theme.palette.primary.main }} />;
    }
  };

  // Function to format event description
  const getEventDescription = (activity) => {
    const { eventType, metadata } = activity;
    
    switch (eventType) {
      case 'view':
        return 'Content viewed';
      case 'engagement':
        if (metadata?.engagementType === 'like') {
          return 'Content liked';
        } else if (metadata?.engagementType === 'share') {
          return 'Content shared';
        } else if (metadata?.engagementType === 'comment') {
          return 'Comment added';
        } else {
          return 'Content engaged with';
        }
      case 'conversion':
        return `Conversion: ${metadata?.conversionType || 'Unknown'}`;
      default:
        return 'Activity recorded';
    }
  };

  // Function to format timestamp
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) {
      return 'Just now';
    } else if (diffMins < 60) {
      return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else if (diffDays < 7) {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <List sx={{ maxHeight: 400, overflow: 'auto' }}>
      {activities.map((activity, index) => (
        <React.Fragment key={activity.id || index}>
          {index > 0 && <Divider variant="inset" component="li" />}
          <ListItem alignItems="flex-start">
            <ListItemIcon sx={{ minWidth: 40 }}>
              {getEventIcon(activity.eventType, activity.metadata)}
            </ListItemIcon>
            <ListItemText
              primary={
                <Link 
                  to={`/content/${activity.contentId}`} 
                  style={{ textDecoration: 'none', color: theme.palette.primary.main }}
                >
                  <Typography variant="body2" component="span" sx={{ fontWeight: 'medium' }}>
                    {activity.contentTitle || 'Unknown Content'}
                  </Typography>
                </Link>
              }
              secondary={
                <React.Fragment>
                  <Typography
                    variant="body2"
                    color="textPrimary"
                    component="span"
                  >
                    {getEventDescription(activity)}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    component="div"
                  >
                    {formatTimestamp(activity.timestamp || activity.metadata?.timestamp)}
                  </Typography>
                </React.Fragment>
              }
            />
          </ListItem>
        </React.Fragment>
      ))}
    </List>
  );
};

export default RecentActivityList;