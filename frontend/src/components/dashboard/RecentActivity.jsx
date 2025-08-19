import React from 'react';
import { Box, Typography, List, ListItem, ListItemText, ListItemAvatar, Avatar, Divider } from '@mui/material';
import { 
  Edit as EditIcon,
  Publish as PublishIcon,
  Delete as DeleteIcon,
  Create as CreateIcon,
  Share as ShareIcon
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

const RecentActivity = () => {
  // Sample activity data
  const activities = [
    {
      id: 1,
      type: 'create',
      title: 'Created new article',
      description: 'How to Optimize Your Content for SEO',
      timestamp: new Date(Date.now() - 1000 * 60 * 30) // 30 minutes ago
    },
    {
      id: 2,
      type: 'publish',
      title: 'Published content',
      description: '10 Tips for Digital Marketing Success',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2) // 2 hours ago
    },
    {
      id: 3,
      type: 'edit',
      title: 'Edited article',
      description: 'The Future of AI in Content Creation',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5) // 5 hours ago
    },
    {
      id: 4,
      type: 'share',
      title: 'Shared content',
      description: 'Sustainable Fashion Trends 2023',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8) // 8 hours ago
    },
    {
      id: 5,
      type: 'delete',
      title: 'Deleted draft',
      description: 'Untitled Draft',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24) // 1 day ago
    }
  ];
  
  const getActivityIcon = (type) => {
    switch (type) {
      case 'create':
        return <CreateIcon sx={{ color: 'success.main' }} />;
      case 'publish':
        return <PublishIcon sx={{ color: 'info.main' }} />;
      case 'edit':
        return <EditIcon sx={{ color: 'primary.main' }} />;
      case 'share':
        return <ShareIcon sx={{ color: 'secondary.main' }} />;
      case 'delete':
        return <DeleteIcon sx={{ color: 'error.main' }} />;
      default:
        return <CreateIcon />;
    }
  };
  
  const formatTime = (date) => {
    return formatDistanceToNow(date, { addSuffix: true });
  };
  
  return (
    <Box>
      <List sx={{ width: '100%', p: 0 }}>
        {activities.map((activity, index) => (
          <React.Fragment key={activity.id}>
            <ListItem alignItems="flex-start" sx={{ px: 0 }}>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'background.paper' }}>
                  {getActivityIcon(activity.type)}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={activity.title}
                secondary={
                  <React.Fragment>
                    <Typography
                      component="span"
                      variant="body2"
                      color="text.primary"
                      sx={{ display: 'block' }}
                    >
                      {activity.description}
                    </Typography>
                    <Typography
                      component="span"
                      variant="caption"
                      color="text.secondary"
                    >
                      {formatTime(activity.timestamp)}
                    </Typography>
                  </React.Fragment>
                }
              />
            </ListItem>
            {index < activities.length - 1 && <Divider variant="inset" component="li" />}
          </React.Fragment>
        ))}
      </List>
    </Box>
  );
};

export default RecentActivity;