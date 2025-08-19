import React from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  LinearProgress, 
  Tooltip, 
  Card, 
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import { 
  Check as CheckIcon,
  Close as CloseIcon,
  Warning as WarningIcon
} from '@mui/icons-material';

const SEOOverview = () => {
  // Sample SEO data
  const seoData = {
    overallScore: 78,
    metrics: [
      { name: 'Keyword Usage', score: 85 },
      { name: 'Readability', score: 72 },
      { name: 'Content Length', score: 90 },
      { name: 'Meta Data', score: 65 }
    ],
    recommendations: [
      { text: 'Add more internal links to improve site structure', status: 'warning' },
      { text: 'Optimize meta descriptions for better click-through rates', status: 'error' },
      { text: 'Content length meets recommended guidelines', status: 'success' },
      { text: 'Improve keyword density in headings', status: 'warning' }
    ]
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'success.main';
    if (score >= 60) return 'warning.main';
    return 'error.main';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckIcon fontSize="small" color="success" />;
      case 'warning':
        return <WarningIcon fontSize="small" color="warning" />;
      case 'error':
        return <CloseIcon fontSize="small" color="error" />;
      default:
        return null;
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6">Overall SEO Score</Typography>
        <Typography 
          variant="h6" 
          sx={{ color: getScoreColor(seoData.overallScore) }}
        >
          {seoData.overallScore}%
        </Typography>
      </Box>

      <Box sx={{ mb: 3 }}>
        <LinearProgress 
          variant="determinate" 
          value={seoData.overallScore} 
          sx={{ 
            height: 10, 
            borderRadius: 5,
            backgroundColor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              backgroundColor: getScoreColor(seoData.overallScore),
              borderRadius: 5
            }
          }}
        />
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {seoData.metrics.map((metric, index) => (
          <Grid item xs={6} key={index}>
            <Tooltip title={`${metric.score}% - ${metric.score >= 80 ? 'Good' : metric.score >= 60 ? 'Needs Improvement' : 'Poor'}`}>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2">{metric.name}</Typography>
                  <Typography variant="body2" sx={{ color: getScoreColor(metric.score) }}>
                    {metric.score}%
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={metric.score} 
                  sx={{ 
                    height: 4, 
                    borderRadius: 2,
                    backgroundColor: 'grey.200',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: getScoreColor(metric.score),
                      borderRadius: 2
                    }
                  }}
                />
              </Box>
            </Tooltip>
          </Grid>
        ))}
      </Grid>

      <Card variant="outlined">
        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Recommendations
          </Typography>
          <List dense disablePadding>
            {seoData.recommendations.map((rec, index) => (
              <ListItem key={index} disablePadding sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 30 }}>
                  {getStatusIcon(rec.status)}
                </ListItemIcon>
                <ListItemText 
                  primary={rec.text} 
                  primaryTypographyProps={{ variant: 'body2' }}
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SEOOverview;