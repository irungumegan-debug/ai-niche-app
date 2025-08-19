import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Button,
  Alert,
  Divider,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Rating
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Info as InfoIcon,
  Lightbulb as LightbulbIcon,
  TrendingUp as TrendingUpIcon,
  Psychology as PsychologyIcon
} from '@mui/icons-material';
import { Radar } from 'react-chartjs-2';
import brandVoiceService from '../../services/brandVoiceService';

// Chart.js setup
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const BrandVoiceAnalysis = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const fetchAnalysis = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await brandVoiceService.analyzeBrandVoice();
      setAnalysis(data);
    } catch (err) {
      setError('Failed to load brand voice analysis');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchAnalysis();
  }, []);
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }
  
  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
        <Button 
          variant="outlined" 
          size="small" 
          onClick={fetchAnalysis} 
          sx={{ ml: 2 }}
          startIcon={<RefreshIcon />}
        >
          Retry
        </Button>
      </Alert>
    );
  }
  
  if (!analysis) {
    return (
      <Alert severity="info">
        No brand voice analysis available. Please make sure you have trained your brand voice first.
      </Alert>
    );
  }
  
  // Prepare radar chart data
  const radarData = {
    labels: ['Formality', 'Complexity', 'Emotion', 'Persuasiveness', 'Detail', 'Creativity'],
    datasets: [
      {
        label: 'Your Brand Voice',
        data: [
          analysis.metrics.formality,
          analysis.metrics.complexity,
          analysis.metrics.emotion,
          analysis.metrics.persuasiveness,
          analysis.metrics.detail,
          analysis.metrics.creativity
        ],
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(75, 192, 192, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(75, 192, 192, 1)'
      }
    ]
  };
  
  const radarOptions = {
    scales: {
      r: {
        angleLines: {
          display: true
        },
        suggestedMin: 0,
        suggestedMax: 10
      }
    },
    plugins: {
      legend: {
        position: 'bottom'
      }
    },
    maintainAspectRatio: false
  };
  
  return (
    <Box sx={{ width: '100%', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Brand Voice Analysis
        </Typography>
        <Button 
          variant="outlined" 
          startIcon={<RefreshIcon />} 
          onClick={fetchAnalysis}
        >
          Refresh Analysis
        </Button>
      </Box>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper elevation={1} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Voice Profile
            </Typography>
            <Box sx={{ height: 300, mt: 2 }}>
              <Radar data={radarData} options={radarOptions} />
            </Box>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper elevation={1} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Key Characteristics
            </Typography>
            <List>
              {analysis.characteristics.map((characteristic, index) => (
                <ListItem key={index} alignItems="flex-start">
                  <ListItemIcon>
                    <CheckIcon color="success" />
                  </ListItemIcon>
                  <ListItemText
                    primary={characteristic.name}
                    secondary={characteristic.description}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
        
        <Grid item xs={12}>
          <Paper elevation={1} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Detailed Analysis
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom>
                      <PsychologyIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                      Tone Analysis
                    </Typography>
                    <Typography variant="body2" paragraph>
                      {analysis.toneAnalysis}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {analysis.tones.map((tone, index) => (
                        <Chip 
                          key={index} 
                          label={tone} 
                          variant="outlined" 
                          color="primary" 
                          size="small" 
                        />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
                
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom>
                      <InfoIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                      Style Patterns
                    </Typography>
                    <List dense>
                      {analysis.stylePatterns.map((pattern, index) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <CheckIcon fontSize="small" />
                          </ListItemIcon>
                          <ListItemText primary={pattern} />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom>
                      <LightbulbIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                      Vocabulary Insights
                    </Typography>
                    <Typography variant="body2" paragraph>
                      {analysis.vocabularyInsights}
                    </Typography>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="subtitle2" gutterBottom>
                      Frequently Used Words
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {analysis.frequentWords.map((word, index) => (
                        <Chip 
                          key={index} 
                          label={word} 
                          variant="outlined" 
                          size="small" 
                        />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
                
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom>
                      <TrendingUpIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                      Consistency Score
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="h3">
                        {analysis.consistencyScore}/10
                      </Typography>
                      <Rating 
                        value={analysis.consistencyScore / 2} 
                        precision={0.5} 
                        readOnly 
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {analysis.consistencyScore >= 8 
                        ? 'Excellent consistency across your content samples.'
                        : analysis.consistencyScore >= 6
                          ? 'Good consistency with some variations in style.'
                          : 'Moderate consistency. Consider adding more similar samples.'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
        
        <Grid item xs={12}>
          <Paper elevation={1} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recommendations
            </Typography>
            <List>
              {analysis.recommendations.map((recommendation, index) => (
                <ListItem key={index} alignItems="flex-start">
                  <ListItemIcon>
                    <LightbulbIcon color="warning" />
                  </ListItemIcon>
                  <ListItemText
                    primary={recommendation.title}
                    secondary={recommendation.description}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BrandVoiceAnalysis;