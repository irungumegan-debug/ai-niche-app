import React from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  IconButton, 
  Box,
  Tooltip
} from '@mui/material';
import { 
  DragIndicator as DragIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { Draggable } from 'react-beautiful-dnd';
import AnalyticsOverview from './AnalyticsOverview';
import RecentActivity from './RecentActivity';
import NicheInsights from './NicheInsights';
import SEOOverview from './SEOOverview';

const WidgetCard = ({ widget, index, analytics }) => {
  const renderWidgetContent = () => {
    switch (widget.type) {
      case 'analytics':
        return <AnalyticsOverview data={analytics} />;
      case 'activity':
        return <RecentActivity />;
      case 'niche':
        return <NicheInsights />;
      case 'seo':
        return <SEOOverview />;
      default:
        return null;
    }
  };
  
  return (
    <Draggable draggableId={widget.id} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          sx={{
            height: '100%',
            transition: 'all 0.3s ease',
            transform: snapshot.isDragging ? 'scale(1.02)' : 'scale(1)',
            boxShadow: snapshot.isDragging ? 6 : 1
          }}
        >
          <CardHeader
            title={widget.title}
            titleTypographyProps={{ variant: 'h6' }}
            action={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Tooltip title="Refresh">
                  <IconButton size="small">
                    <RefreshIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Widget Settings">
                  <IconButton size="small">
                    <SettingsIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Drag to reorder">
                  <IconButton 
                    size="small" 
                    {...provided.dragHandleProps}
                    sx={{ cursor: 'grab' }}
                  >
                    <DragIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            }
            sx={{
              backgroundColor: theme => theme.palette.background.default,
              borderBottom: theme => `1px solid ${theme.palette.divider}`
            }}
          />
          <CardContent>
            {renderWidgetContent()}
          </CardContent>
        </Card>
      )}
    </Draggable>
  );
};

export default WidgetCard;