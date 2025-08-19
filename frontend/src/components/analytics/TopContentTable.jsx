import React from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper,
  Typography,
  Box,
  Chip,
  useTheme
} from '@mui/material';
import { 
  VisibilityOutlined, 
  ThumbUpAltOutlined, 
  ShareOutlined, 
  MonetizationOnOutlined 
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

const TopContentTable = ({ data }) => {
  const theme = useTheme();

  if (!data || data.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
        <Typography variant="body2" color="textSecondary">
          No content data available
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper} elevation={0} sx={{ maxHeight: 400 }}>
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            <TableCell>Title</TableCell>
            <TableCell align="center">
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <VisibilityOutlined fontSize="small" sx={{ mr: 0.5, color: theme.palette.primary.main }} />
                <Typography variant="body2">Views</Typography>
              </Box>
            </TableCell>
            <TableCell align="center">
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ThumbUpAltOutlined fontSize="small" sx={{ mr: 0.5, color: theme.palette.success.main }} />
                <Typography variant="body2">Engagements</Typography>
              </Box>
            </TableCell>
            <TableCell align="center">
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MonetizationOnOutlined fontSize="small" sx={{ mr: 0.5, color: theme.palette.warning.main }} />
                <Typography variant="body2">Conversions</Typography>
              </Box>
            </TableCell>
            <TableCell align="center">Performance</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((content) => {
            // Calculate engagement rate (engagements / views * 100)
            const engagementRate = content.viewCount > 0 
              ? ((content.engagementCount || 0) / content.viewCount * 100).toFixed(1) 
              : 0;
              
            // Calculate conversion rate (conversions / views * 100)
            const conversionRate = content.viewCount > 0 
              ? ((content.conversionCount || 0) / content.viewCount * 100).toFixed(1) 
              : 0;
              
            // Determine performance rating based on conversion rate
            let performanceRating;
            let performanceColor;
            
            if (conversionRate >= 5) {
              performanceRating = 'Excellent';
              performanceColor = theme.palette.success.main;
            } else if (conversionRate >= 2) {
              performanceRating = 'Good';
              performanceColor = theme.palette.info.main;
            } else if (conversionRate >= 1) {
              performanceRating = 'Average';
              performanceColor = theme.palette.warning.main;
            } else {
              performanceRating = 'Poor';
              performanceColor = theme.palette.error.main;
            }
            
            return (
              <TableRow key={content.id} hover>
                <TableCell>
                  <Link 
                    to={`/content/${content.id}`} 
                    style={{ textDecoration: 'none', color: theme.palette.primary.main }}
                  >
                    <Typography variant="body2" noWrap sx={{ maxWidth: 250 }}>
                      {content.title}
                    </Typography>
                  </Link>
                </TableCell>
                <TableCell align="center">{content.viewCount || 0}</TableCell>
                <TableCell align="center">
                  {content.engagementCount || 0}
                  <Typography variant="caption" color="textSecondary" display="block">
                    {engagementRate}%
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  {content.conversionCount || 0}
                  <Typography variant="caption" color="textSecondary" display="block">
                    {conversionRate}%
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Chip 
                    label={performanceRating} 
                    size="small" 
                    sx={{ 
                      backgroundColor: `${performanceColor}20`,
                      color: performanceColor,
                      fontWeight: 'medium'
                    }} 
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TopContentTable;