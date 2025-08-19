import React from 'react';
import {
  Box,
  Typography,
  Button,
  Avatar,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Notifications as NotificationsIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon
} from '@mui/icons-material';

const DashboardHeader = ({ user, onCreateContent }) => {
  const [anchorEl, setAnchorEl] = React.useState(null);
  
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  const getSubscriptionColor = (subscription) => {
    switch (subscription) {
      case 'pro':
        return 'primary';
      case 'enterprise':
        return 'secondary';
      default:
        return 'default';
    }
  };
  
  return (
    <Box sx={{ mb: 4, mt: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Dashboard
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
              Welcome back,
            </Typography>
            <Typography variant="body2" fontWeight="bold">
              {user?.name || 'User'}
            </Typography>
            {user?.subscription && (
              <Chip 
                label={user.subscription.toUpperCase()} 
                size="small" 
                color={getSubscriptionColor(user.subscription)}
                sx={{ ml: 1 }}
              />
            )}
          </Box>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title="Notifications">
            <IconButton sx={{ mr: 1 }}>
              <NotificationsIcon />
            </IconButton>
          </Tooltip>
          
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={onCreateContent}
          >
            Create Content
          </Button>
        </Box>
      </Box>
      
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          backgroundColor: 'background.paper',
          borderRadius: 1,
          p: 1
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton>
            <SearchIcon />
          </IconButton>
          
          <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
          
          <IconButton onClick={handleMenuOpen}>
            <FilterIcon />
          </IconButton>
          
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={handleMenuClose}>All Content</MenuItem>
            <MenuItem onClick={handleMenuClose}>Articles</MenuItem>
            <MenuItem onClick={handleMenuClose}>Social Media</MenuItem>
            <MenuItem onClick={handleMenuClose}>Images</MenuItem>
            <MenuItem onClick={handleMenuClose}>Videos</MenuItem>
            <MenuItem onClick={handleMenuClose}>Audio</MenuItem>
            <Divider />
            <MenuItem onClick={handleMenuClose}>Published</MenuItem>
            <MenuItem onClick={handleMenuClose}>Drafts</MenuItem>
            <MenuItem onClick={handleMenuClose}>Archived</MenuItem>
          </Menu>
        </Box>
        
        <Box>
          <Tooltip title="Grid View">
            <IconButton>
              <ViewModuleIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="List View">
            <IconButton>
              <ViewListIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardHeader;