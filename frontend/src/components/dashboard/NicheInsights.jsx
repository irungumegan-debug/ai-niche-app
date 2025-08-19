import React from 'react';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Chip, 
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import { 
  TrendingUp as TrendingUpIcon,
  Group as GroupIcon,
  Public as PublicIcon,
  Lightbulb as LightbulbIcon,
  Tag as TagIcon
} from '@mui/icons-material';

const NicheInsights = () => {
  // Sample niche data
  const nicheData = {
    name: 'Sustainable Home Decor',
    audience: 'Environmentally conscious homeowners, 25-45',
    region: 'North America, Western Europe',
    trendingKeywords: ['eco-friendly furniture', 'upcycled decor', 'sustainable materials', 'zero waste home'],
    contentIdeas: [
      'How to Identify Truly Sustainable Home Products',
      '10 DIY Upcycled Decor Projects',
      'The Environmental Impact of Your Furniture Choices'
    ]
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        {nicheData.name}
      </Typography>
      
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={6}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent sx={{ p: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <GroupIcon fontSize="small" color="primary" sx={{ mr: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  Target Audience
                </Typography>
              </Box>
              <Typography variant="body2">{nicheData.audience}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent sx={{ p: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <PublicIcon fontSize="small" color="primary" sx={{ mr: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  Target Region
                </Typography>
              </Box>
              <Typography variant="body2">{nicheData.region}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <TrendingUpIcon fontSize="small" color="primary" sx={{ mr: 1 }} />
          <Typography variant="body2" color="text.secondary">
            Trending Keywords
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {nicheData.trendingKeywords.map((keyword, index) => (
            <Chip 
              key={index} 
              label={keyword} 
              size="small" 
              variant="outlined"
              sx={{ fontSize: '0.75rem' }}
            />
          ))}
        </Box>
      </Box>
      
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <LightbulbIcon fontSize="small" color="primary" sx={{ mr: 1 }} />
          <Typography variant="body2" color="text.secondary">
            Content Ideas
          </Typography>
        </Box>
        <List dense disablePadding>
          {nicheData.contentIdeas.map((idea, index) => (
            <React.Fragment key={index}>
              <ListItem disablePadding sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 24 }}>
                  <TagIcon fontSize="small" color="action" />
                </ListItemIcon>
                <ListItemText 
                  primary={idea} 
                  primaryTypographyProps={{ variant: 'body2' }}
                />
              </ListItem>
              {index < nicheData.contentIdeas.length - 1 && (
                <Divider component="li" variant="inset" />
              )}
            </React.Fragment>
          ))}
        </List>
      </Box>
    </Box>
  );
};

export default NicheInsights;