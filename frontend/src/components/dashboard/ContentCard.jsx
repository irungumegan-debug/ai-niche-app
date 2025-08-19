import React from 'react';
import { 
  Card, 
  CardContent, 
  CardActions, 
  Typography, 
  Box, 
  Chip, 
  IconButton, 
  Menu,
  MenuItem,
  Tooltip
} from '@mui/material';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon, 
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon,
  ContentCopy as ContentCopyIcon,
  Share as ShareIcon
} from '@mui/icons-material';
import { Draggable } from 'react-beautiful-dnd';
import { formatDistanceToNow } from 'date-fns';

const ContentCard = ({ content, index }) => {
  const [anchorEl, setAnchorEl] = React.useState(null);
  
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  const getContentTypeIcon = (type) => {
    switch (type) {
      case 'article':
        return '📄';
      case 'social':
        return '📱';
      case 'email':
        return '✉️';
      case 'video':
        return '🎥';
      case 'image':
        return '🖼️';
      case 'audio':
        return '🎧';
      default:
        return '📝';
    }
  };
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'draft':
        return 'default';
      case 'published':
        return 'success';
      case 'scheduled':
        return 'info';
      case 'archived':
        return 'error';
      default:
        return 'default';
    }
  };
  
  const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return formatDistanceToNow(date, { addSuffix: true });
  };
  
  return (
    <Draggable draggableId={content._id} index={index}>
      {(provided, snapshot) => (
        <Card 
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          sx={{
            mb: 2,
            transition: 'all 0.3s ease',
            transform: snapshot.isDragging ? 'scale(1.02)' : 'scale(1)',
            boxShadow: snapshot.isDragging ? 6 : 1,
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <CardContent sx={{ flexGrow: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Chip 
                label={content.contentType} 
                size="small" 
                icon={<Box component="span">{getContentTypeIcon(content.contentType)}</Box>}
                sx={{ mr: 1 }}
              />
              <Chip 
                label={content.status} 
                size="small" 
                color={getStatusColor(content.status)}
              />
            </Box>
            
            <Typography variant="h6" component="h2" gutterBottom>
              {content.title}
            </Typography>
            
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {truncateText(content.description)}
            </Typography>
            
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
              {content.niche && (
                <Chip 
                  label={content.niche.name} 
                  size="small" 
                  variant="outlined"
                />
              )}
              {content.seo?.keywords?.slice(0, 2).map((keyword, i) => (
                <Chip 
                  key={i}
                  label={keyword}
                  size="small"
                  variant="outlined"
                  color="primary"
                />
              ))}
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" color="text.secondary">
                {formatDate(content.updatedAt)}
              </Typography>
              
              {content.analytics && (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Tooltip title="Views">
                    <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                      <VisibilityIcon fontSize="small" sx={{ mr: 0.5 }} />
                      {content.analytics.views || 0}
                    </Typography>
                  </Tooltip>
                  
                  <Tooltip title="Shares">
                    <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center' }}>
                      <ShareIcon fontSize="small" sx={{ mr: 0.5 }} />
                      {content.analytics.shares || 0}
                    </Typography>
                  </Tooltip>
                </Box>
              )}
            </Box>
          </CardContent>
          
          <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
            <Box>
              <Tooltip title="Edit">
                <IconButton size="small">
                  <EditIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Copy">
                <IconButton size="small">
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
            
            <IconButton 
              size="small" 
              onClick={handleMenuOpen}
              aria-label="more options"
              aria-controls="content-menu"
              aria-haspopup="true"
            >
              <MoreVertIcon fontSize="small" />
            </IconButton>
            
            <Menu
              id="content-menu"
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
            >
              <MenuItem onClick={handleMenuClose}>View Details</MenuItem>
              <MenuItem onClick={handleMenuClose}>Publish</MenuItem>
              <MenuItem onClick={handleMenuClose}>Schedule</MenuItem>
              <MenuItem onClick={handleMenuClose}>Optimize SEO</MenuItem>
              <MenuItem onClick={handleMenuClose}>Generate Variations</MenuItem>
              <MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
                <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
                Delete
              </MenuItem>
            </Menu>
          </CardActions>
        </Card>
      )}
    </Draggable>
  );
};

export default ContentCard;